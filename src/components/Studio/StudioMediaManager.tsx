import React, { useState, useEffect, useMemo } from 'react';
import {
  ManagedPlayerProfile,
  ManagedTeamProfile,
  MatchState,
  PlayerRole
} from '../../types/cricket';
import {
  uploadPlayerPhoto,
  uploadTeamFlag,
  fetchCustomMedia,
  editMatchDetails,
  fetchAdminMediaBackup,
  restoreAdminMediaBackup,
  autoFetchFreePlayerPhotos
} from '../../services/api';
import {
  saveStoredPlayerPhoto,
  getStoredPlayerPhoto,
  saveStoredTeamFlag,
  getStoredTeamFlag,
  listStoredPlayerPhotos,
  listStoredTeamFlags,
  dataUrlToBlob
} from '../../utils/mediaStorage';
import { useContent } from '../../context/ContentContext';
import {
  deleteManagedPlayerFromFirestore,
  deleteManagedTeamFromFirestore,
  sanitizeFirestoreId,
  saveManagedPlayerToFirestore,
  saveManagedTeamToFirestore,
  uploadImageAsset
} from '../../services/firebaseContentService';
import { normalizePlayerName, normalizeTeamCode } from '../../data/playersRegistry';
import { PlayerAvatar } from '../PlayerAvatar';
import { TeamFlag } from '../TeamFlag';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import {
  Upload,
  Flag,
  Users,
  Search,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Save,
  Trash2,
  Download,
  RotateCcw,
  FolderUp,
  Sparkles,
  X
} from 'lucide-react';

interface StudioMediaManagerProps {
  match: MatchState | null;
  adminPin: string;
  isAuthorized: boolean;
  onRefresh: () => void;
}

interface PlayerEntry {
  id: string;
  key: string;
  originalName: string;
  name: string;
  teamCode: string;
  role: PlayerRole;
  roleTag: string;
  apiRole: 'striker' | 'nonStriker' | 'bowler' | 'player';
  imageUrl?: string;
  isCustom?: boolean;
}

const ROLES: PlayerRole[] = ['Batter', 'Bowler', 'All-rounder', 'Wicketkeeper'];

const KNOWN_TEAM_PREFIXES = new Set([
  'PAK', 'IND', 'AUS', 'ENG', 'NZ', 'SA', 'RSA', 'SL', 'BAN', 'WI', 'AFG',
  'IRE', 'ZIM', 'NED', 'SCO', 'USA', 'UAE', 'NEP', 'OMA', 'CAN', 'NAM',
  'CSK', 'MI', 'RCB', 'KKR', 'SRH', 'RR', 'DC', 'PBKS', 'GT', 'LSG',
  'LQ', 'KK', 'IU', 'PZ', 'MS', 'QG', 'SIX', 'HEA', 'STR', 'THU', 'REN', 'STA', 'HUR'
]);

interface BulkPlayerQueueItem {
  queueId: string;
  file: File;
  previewUrl: string;
  name: string;
  teamCode: string;
  role: PlayerRole;
}

function toTitleCaseName(raw: string): string {
  return raw
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function parseFilenameToPlayer(
  filename: string,
  defaultTeam: string
): { name: string; teamCode: string } {
  const base = filename.replace(/\.[^/.]+$/, '').trim();
  const parenTeam = base.match(/\(([A-Za-z]{2,5})\)\s*$/);
  let extractedTeam = (defaultTeam || 'CRX').trim().toUpperCase() || 'CRX';
  let namePart = base;

  if (parenTeam) {
    extractedTeam = normalizeTeamCode(parenTeam[1]) || parenTeam[1].toUpperCase();
    namePart = base.slice(0, parenTeam.index).trim();
  }

  namePart = namePart
    .replace(/\(\d+\)\s*$/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = namePart.split(' ').filter(Boolean);
  if (words.length >= 2 && KNOWN_TEAM_PREFIXES.has(words[0].toUpperCase())) {
    extractedTeam = normalizeTeamCode(words[0]) || words[0].toUpperCase();
    namePart = words.slice(1).join(' ');
  }

  const finalName = toTitleCaseName(namePart) || 'Player';
  return { name: finalName, teamCode: extractedTeam };
}

export const StudioMediaManager: React.FC<StudioMediaManagerProps> = ({
  match,
  adminPin,
  isAuthorized,
  onRefresh
}) => {
  const {
    players: cloudPlayers,
    teams: cloudTeams,
    isFirebaseAdmin,
    upsertBackupPlayer,
    removeBackupPlayer,
    upsertBackupTeam,
    removeBackupTeam
  } = useContent();

  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Editable drafts for each player card
  const [playerDrafts, setPlayerDrafts] = useState<
    Record<string, { name: string; role: PlayerRole; imageUrl: string }>
  >({});

  // Editable drafts for batting & bowling teams
  const [teamDrafts, setTeamDrafts] = useState<{
    batting: { name: string; code: string; logoUrl: string };
    bowling: { name: string; code: string; logoUrl: string };
  }>({
    batting: { name: '', code: '', logoUrl: '' },
    bowling: { name: '', code: '', logoUrl: '' }
  });

  // Add new player state
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerTeam, setNewPlayerTeam] = useState('');
  const [newPlayerRole, setNewPlayerRole] = useState<PlayerRole>('Batter');
  const [newPlayerUrl, setNewPlayerUrl] = useState('');

  // Add/update custom team state
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamCode, setNewTeamCode] = useState('');
  const [newTeamLogoUrl, setNewTeamLogoUrl] = useState('');

  const [serverCustomPlayers, setServerCustomPlayers] = useState<Record<string, string>>({});

  // Bulk multi-player upload & backup state
  const [bulkDefaultTeam, setBulkDefaultTeam] = useState('PAK');
  const [bulkDefaultRole, setBulkDefaultRole] = useState<PlayerRole>('Batter');
  const [bulkQueue, setBulkQueue] = useState<BulkPlayerQueueItem[]>([]);
  const [isDragOverBulk, setIsDragOverBulk] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{
    active: boolean;
    mode: 'upload' | 'restore' | 'autofetch' | 'export';
    done: number;
    total: number;
    label: string;
  } | null>(null);

  // Confirm delete modal target
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'player'; item: PlayerEntry }
    | { kind: 'team'; id: string; label: string; side?: 'batting' | 'bowling'; code: string; name: string }
    | null
  >(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchCustomMedia().then((res) => {
      setServerCustomPlayers(res.players || {});
    });
  }, []);

  const bulkQueueRef = React.useRef<BulkPlayerQueueItem[]>([]);
  bulkQueueRef.current = bulkQueue;

  useEffect(() => {
    return () => {
      bulkQueueRef.current.forEach((item) => {
        try {
          URL.revokeObjectURL(item.previewUrl);
        } catch {}
      });
    };
  }, []);

  useEffect(() => {
    if (!match) return;
    setTeamDrafts({
      batting: {
        name: match.battingTeam.name || '',
        code: match.battingTeam.code || '',
        logoUrl:
          getStoredTeamFlag(match.battingTeam.name, match.battingTeam.code) ||
          (match.battingTeam.logoUrl && !match.battingTeam.logoUrl.startsWith('/api/team/flag/')
            ? match.battingTeam.logoUrl
            : '')
      },
      bowling: {
        name: match.bowlingTeam.name || '',
        code: match.bowlingTeam.code || '',
        logoUrl:
          getStoredTeamFlag(match.bowlingTeam.name, match.bowlingTeam.code) ||
          (match.bowlingTeam.logoUrl && !match.bowlingTeam.logoUrl.startsWith('/api/team/flag/')
            ? match.bowlingTeam.logoUrl
            : '')
      }
    });
    if (!newPlayerTeam && match.battingTeam?.code) {
      setNewPlayerTeam(match.battingTeam.code);
    }
  }, [match]);

  // Build unified deduplicated list of match players + Firebase managed players
  const allPlayers: PlayerEntry[] = useMemo(() => {
    const map = new Map<string, PlayerEntry>();

    const inferRole = (tag: string, explicit?: PlayerRole): PlayerRole => {
      if (explicit && ROLES.includes(explicit)) return explicit;
      if (tag.toLowerCase().includes('bowl')) return 'Bowler';
      return 'Batter';
    };

    const addPlayer = (
      name: string | undefined,
      teamCode: string,
      roleTag: string,
      apiRole: PlayerEntry['apiRole'],
      imageUrl?: string,
      explicitId?: string,
      explicitRole?: PlayerRole,
      isCustom = false
    ) => {
      if (!name || !name.trim()) return;
      const clean = normalizePlayerName(name);
      if (!clean) return;
      const existing = map.get(clean);
      const stored = getStoredPlayerPhoto(name, teamCode);
      const effectiveUrl = stored || imageUrl;
      const docId = explicitId || sanitizeFirestoreId(`${teamCode || 'crx'}_${clean}`, 'player');

      if (!existing) {
        map.set(clean, {
          id: docId,
          key: clean,
          originalName: name.trim(),
          name: name.trim(),
          teamCode: teamCode || 'CRX',
          role: inferRole(roleTag, explicitRole),
          roleTag,
          apiRole,
          imageUrl: effectiveUrl,
          isCustom
        });
      } else {
        map.set(clean, {
          ...existing,
          id: explicitId || existing.id,
          name: isCustom ? name.trim() : existing.name,
          role: explicitRole || existing.role,
          roleTag: apiRole !== 'player' && existing.apiRole === 'player' ? roleTag : existing.roleTag,
          apiRole: apiRole !== 'player' ? apiRole : existing.apiRole,
          imageUrl: effectiveUrl || existing.imageUrl,
          isCustom: existing.isCustom || isCustom
        });
      }
    };

    if (match) {
      const batCode = match.battingTeam?.code || 'BAT';
      const bowlCode = match.bowlingTeam?.code || 'BWL';

      addPlayer(match.striker?.name, batCode, 'Striker (On Strike)', 'striker', match.striker?.imageUrl);
      addPlayer(match.nonStriker?.name, batCode, 'Non-Striker', 'nonStriker', match.nonStriker?.imageUrl);
      addPlayer(match.currentBowler?.name, bowlCode, 'Current Bowler', 'bowler', match.currentBowler?.imageUrl);

      [match.scorecards?.firstInnings, match.scorecards?.secondInnings].forEach((inn) => {
        if (!inn) return;
        const innBat = inn.teamCode || batCode;
        const innBowl = innBat === batCode ? bowlCode : batCode;
        inn.batting?.forEach((b) => addPlayer(b.name, innBat, `${innBat} Batter`, 'player', b.imageUrl));
        inn.bowling?.forEach((bw) => addPlayer(bw.name, innBowl, `${innBowl} Bowler`, 'player', bw.imageUrl));
      });
    }

    Object.entries(serverCustomPlayers)
      .sort(([a], [b]) => (a.includes(':') ? 0 : 1) - (b.includes(':') ? 0 : 1))
      .forEach(([k, url]) => {
        if (k.includes(':')) {
          const [tCode, pName] = k.split(':');
          addPlayer(pName, tCode, `${tCode} Custom`, 'player', url, undefined, undefined, true);
        } else {
          addPlayer(k, 'CRX', 'Custom Saved', 'player', url, undefined, undefined, true);
        }
      });

    // Apply Firestore managed profiles (source of truth for name, role, photo)
    cloudPlayers.forEach((cp) => {
      const matchKey = normalizePlayerName(cp.originalName || cp.name);
      const existing = map.get(matchKey);
      if (existing) {
        map.set(matchKey, {
          ...existing,
          id: cp.id,
          name: cp.name,
          role: cp.role,
          teamCode: cp.teamCode || existing.teamCode,
          imageUrl: cp.imageUrl || existing.imageUrl,
          isCustom: true
        });
      } else {
        addPlayer(cp.name, cp.teamCode || 'CRX', `${cp.teamCode || 'CRX'} ${cp.role}`, 'player', cp.imageUrl, cp.id, cp.role, true);
      }
    });

    return Array.from(map.values());
  }, [match, serverCustomPlayers, cloudPlayers]);

  const filteredPlayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allPlayers;
    return allPlayers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.teamCode.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q)
    );
  }, [allPlayers, searchQuery]);

  if (!isAuthorized) return null;

  const getPlayerDraft = (player: PlayerEntry) => {
    const d = playerDrafts[player.key];
    return {
      name: d?.name ?? player.name,
      role: d?.role ?? player.role,
      imageUrl:
        d?.imageUrl ??
        (player.imageUrl &&
        !player.imageUrl.startsWith('/api/player/photo?') &&
        !player.imageUrl.startsWith('data:')
          ? player.imageUrl
          : '')
    };
  };

  const setPlayerDraftField = (
    player: PlayerEntry,
    patch: Partial<{ name: string; role: PlayerRole; imageUrl: string }>
  ) => {
    const cur = getPlayerDraft(player);
    setPlayerDrafts((prev) => ({
      ...prev,
      [player.key]: { ...cur, ...patch }
    }));
  };

  const savePlayerUnified = async (
    player: PlayerEntry,
    nextName: string,
    nextRole: PlayerRole,
    nextImageUrl: string,
    compressedBackupDataUrl?: string
  ) => {
    const cleanName = nextName.trim() || player.name;
    const backupImg = nextImageUrl && !nextImageUrl.startsWith('data:')
      ? nextImageUrl
      : compressedBackupDataUrl || nextImageUrl;

    // 1. Browser localStorage cache
    saveStoredPlayerPhoto(player.originalName, player.teamCode, backupImg);
    if (cleanName !== player.originalName) {
      saveStoredPlayerPhoto(cleanName, player.teamCode, backupImg);
    }

    // 2. Live Express server match + upload sync
    await uploadPlayerPhoto(
      {
        role: player.apiRole,
        imageDataUrl:
          nextImageUrl.startsWith('data:') && compressedBackupDataUrl?.startsWith('data:')
            ? compressedBackupDataUrl
            : undefined,
        imageUrl: nextImageUrl.startsWith('data:') ? '' : nextImageUrl,
        playerName: cleanName,
        teamCode: player.teamCode
      },
      adminPin
    );

    if (cleanName !== player.originalName && player.apiRole !== 'player') {
      await editMatchDetails(
        player.apiRole === 'striker'
          ? { strikerName: cleanName }
          : player.apiRole === 'nonStriker'
          ? { nonStrikerName: cleanName }
          : { bowlerName: cleanName },
        adminPin
      );
    }

    // 3. ContentContext + Firebase Firestore (preserve valid cloud URL if fallback was data:)
    const existingCloud = cloudPlayers.find((cp) => cp.id === player.id);
    const firestoreUrl =
      nextImageUrl && !nextImageUrl.startsWith('data:') && !nextImageUrl.startsWith('/api/player/photo?')
        ? nextImageUrl
        : existingCloud?.imageUrl || '';

    const profile: ManagedPlayerProfile = {
      id: player.id,
      name: cleanName,
      originalName: player.originalName,
      role: nextRole,
      teamCode: player.teamCode,
      imageUrl: firestoreUrl,
      updatedAt: Date.now()
    };
    upsertBackupPlayer(profile);

    if (isFirebaseAdmin) {
      await saveManagedPlayerToFirestore(profile);
    }
  };

  const handlePlayerPhotoFile = async (player: PlayerEntry, file?: File) => {
    if (!file) return;
    setBusyKey(`player:${player.key}`);
    setFeedback(null);
    try {
      const draft = getPlayerDraft(player);
      const uploaded = await uploadImageAsset(file, 'players', player.id, adminPin, 300);
      await savePlayerUnified(player, draft.name, draft.role, uploaded.url, uploaded.dataUrl);
      setPlayerDraftField(player, { imageUrl: uploaded.url.startsWith('data:') ? '' : uploaded.url });
      setFeedback({
        text: uploaded.storedInFirebase
          ? `${draft.name} ki compressed photo Firebase Storage & Firestore mein save ho gayi!`
          : `${draft.name} ki photo compress & local/server par save hui (${uploaded.storageError || 'Firebase Cloud ke liye Google Admin Sign-in zaroori hai'}).`,
        type: 'success'
      });
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Player photo upload failed', type: 'error' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleSavePlayerCard = async (player: PlayerEntry) => {
    const draft = getPlayerDraft(player);
    setBusyKey(`player:${player.key}`);
    setFeedback(null);
    try {
      const candidate = draft.imageUrl.trim() || player.imageUrl || '';
      const urlToSave = candidate.startsWith('/api/player/photo?') ? '' : candidate;
      await savePlayerUnified(player, draft.name, draft.role, urlToSave);
      setFeedback({
        text: `${draft.name} (${draft.role}) save ho gaya aur sab screens par update ho gaya!`,
        type: 'success'
      });
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Failed to save player', type: 'error' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddCustomPlayer = async (file?: File) => {
    const cleanName = newPlayerName.trim();
    if (!cleanName) {
      setFeedback({ text: 'Pehle player ka naam likhein.', type: 'error' });
      return;
    }
    const tCode = (newPlayerTeam || match?.battingTeam?.code || 'CRX').trim().toUpperCase();
    const docId = sanitizeFirestoreId(`${tCode}_${cleanName}_${Date.now()}`, 'player');
    setBusyKey('new-player');
    setFeedback(null);
    try {
      let finalUrl = newPlayerUrl.trim();
      let backupDataUrl: string | undefined;

      if (file) {
        const uploaded = await uploadImageAsset(file, 'players', docId, adminPin, 300);
        finalUrl = uploaded.url;
        backupDataUrl = uploaded.dataUrl;
      }

      if (backupDataUrl || finalUrl) {
        saveStoredPlayerPhoto(cleanName, tCode, backupDataUrl || finalUrl);
      }

      await uploadPlayerPhoto(
        {
          role: 'player',
          imageDataUrl: backupDataUrl,
          imageUrl: finalUrl,
          playerName: cleanName,
          teamCode: tCode
        },
        adminPin
      );

      const profile: ManagedPlayerProfile = {
        id: docId,
        name: cleanName,
        originalName: cleanName,
        role: newPlayerRole,
        teamCode: tCode,
        imageUrl: finalUrl,
        updatedAt: Date.now()
      };
      upsertBackupPlayer(profile);
      if (isFirebaseAdmin) {
        await saveManagedPlayerToFirestore(profile);
      }

      setServerCustomPlayers((prev) => ({
        ...prev,
        [`${tCode}:${normalizePlayerName(cleanName)}`]: backupDataUrl || finalUrl
      }));
      setNewPlayerName('');
      setNewPlayerUrl('');
      setFeedback({
        text: `${cleanName} (${newPlayerRole}) add aur save ho gaya!`,
        type: 'success'
      });
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Custom player add failed', type: 'error' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveTeam = async (side: 'batting' | 'bowling', file?: File) => {
    if (!match) return;
    const draft = teamDrafts[side];
    const cleanName = draft.name.trim() || (side === 'batting' ? match.battingTeam.name : match.bowlingTeam.name);
    const cleanCode = (draft.code.trim() || (side === 'batting' ? match.battingTeam.code : match.bowlingTeam.code)).toUpperCase();
    const docId = sanitizeFirestoreId(`team_${cleanCode}`, 'team');

    setBusyKey(`team:${side}`);
    setFeedback(null);
    try {
      let finalLogoUrl = draft.logoUrl.trim();
      let dataUrl: string | undefined;
      if (file) {
        const uploaded = await uploadImageAsset(file, 'teams', docId, adminPin, 256);
        finalLogoUrl = uploaded.url;
        dataUrl = uploaded.dataUrl;
      }

      saveStoredTeamFlag(cleanCode, cleanName, dataUrl || finalLogoUrl);

      await uploadTeamFlag(
        {
          role: side,
          teamCode: cleanCode,
          teamName: cleanName,
          imageDataUrl: dataUrl,
          imageUrl: finalLogoUrl
        },
        adminPin
      );

      await editMatchDetails(
        side === 'batting'
          ? { battingTeamName: cleanName, battingTeamCode: cleanCode }
          : { bowlingTeamName: cleanName, bowlingTeamCode: cleanCode },
        adminPin
      );

      const teamProfile: ManagedTeamProfile = {
        id: docId,
        code: cleanCode,
        name: cleanName,
        logoUrl: finalLogoUrl,
        updatedAt: Date.now()
      };
      upsertBackupTeam(teamProfile);
      if (isFirebaseAdmin) {
        await saveManagedTeamToFirestore(teamProfile);
      }

      setTeamDrafts((prev) => ({
        ...prev,
        [side]: { name: cleanName, code: cleanCode, logoUrl: finalLogoUrl }
      }));

      setFeedback({
        text: `${cleanName} (${cleanCode}) team details & flag/logo save ho gayi!`,
        type: 'success'
      });
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Team save failed', type: 'error' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddExtraTeam = async (file?: File) => {
    const cleanName = newTeamName.trim();
    const cleanCode = newTeamCode.trim().toUpperCase();
    if (!cleanName || !cleanCode) {
      setFeedback({ text: 'Team ka naam aur short code (e.g. IND, PAK) likhein.', type: 'error' });
      return;
    }
    const docId = sanitizeFirestoreId(`team_${cleanCode}`, 'team');
    setBusyKey('new-team');
    setFeedback(null);
    try {
      let logoUrl = newTeamLogoUrl.trim();
      let dataUrl: string | undefined;
      if (file) {
        const uploaded = await uploadImageAsset(file, 'teams', docId, adminPin, 256);
        logoUrl = uploaded.url;
        dataUrl = uploaded.dataUrl;
      }
      if (dataUrl || logoUrl) {
        saveStoredTeamFlag(cleanCode, cleanName, dataUrl || logoUrl);
      }
      const profile: ManagedTeamProfile = {
        id: docId,
        code: cleanCode,
        name: cleanName,
        logoUrl,
        updatedAt: Date.now()
      };
      upsertBackupTeam(profile);
      if (isFirebaseAdmin) {
        await saveManagedTeamToFirestore(profile);
      }
      setNewTeamName('');
      setNewTeamCode('');
      setNewTeamLogoUrl('');
      setFeedback({ text: `${cleanName} (${cleanCode}) team save ho gayi!`, type: 'success' });
    } catch (err: any) {
      setFeedback({ text: err.message || 'Team add failed', type: 'error' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.kind === 'player') {
        const p = deleteTarget.item;
        saveStoredPlayerPhoto(p.originalName, p.teamCode, '');
        saveStoredPlayerPhoto(p.name, p.teamCode, '');
        await uploadPlayerPhoto(
          {
            role: p.apiRole,
            imageUrl: '',
            playerName: p.name,
            teamCode: p.teamCode
          },
          adminPin
        );
        removeBackupPlayer(p.id);
        if (isFirebaseAdmin) {
          await deleteManagedPlayerFromFirestore(p.id);
        }
        setFeedback({ text: `${p.name} ki custom profile delete/reset ho gayi.`, type: 'success' });
      } else {
        saveStoredTeamFlag(deleteTarget.code, deleteTarget.name, '');
        if (deleteTarget.side) {
          await uploadTeamFlag(
            {
              role: deleteTarget.side,
              teamCode: deleteTarget.code,
              teamName: deleteTarget.name,
              imageUrl: ''
            },
            adminPin
          );
        }
        removeBackupTeam(deleteTarget.id);
        if (isFirebaseAdmin) {
          await deleteManagedTeamFromFirestore(deleteTarget.id);
        }
        setFeedback({ text: `${deleteTarget.label} custom flag/record delete ho gaya.`, type: 'success' });
      }
      setDeleteTarget(null);
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Delete failed', type: 'error' });
    } finally {
      setIsDeleting(false);
    }
  };

  const enqueueBulkFiles = (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      setFeedback({ text: 'Sirf image files (PNG, JPG, WEBP) select karein.', type: 'error' });
      return;
    }
    const added: BulkPlayerQueueItem[] = files.map((file, idx) => {
      const parsed = parseFilenameToPlayer(file.name, bulkDefaultTeam);
      return {
        queueId: `${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        name: parsed.name,
        teamCode: parsed.teamCode,
        role: bulkDefaultRole
      };
    });
    setBulkQueue((prev) => [...prev, ...added]);
    setFeedback(null);
  };

  const removeBulkQueueItem = (queueId: string) => {
    setBulkQueue((prev) => {
      const target = prev.find((x) => x.queueId === queueId);
      if (target) {
        try {
          URL.revokeObjectURL(target.previewUrl);
        } catch {}
      }
      return prev.filter((x) => x.queueId !== queueId);
    });
  };

  const clearBulkQueue = () => {
    setBulkQueue((prev) => {
      prev.forEach((x) => {
        try {
          URL.revokeObjectURL(x.previewUrl);
        } catch {}
      });
      return [];
    });
  };

  const handleBulkUploadAll = async () => {
    if (bulkQueue.length === 0) return;
    setFeedback(null);
    const items = [...bulkQueue];
    let successCount = 0;
    let firebaseCount = 0;
    const failedNames: string[] = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const cleanName = item.name.trim() || 'Player';
      const tCode = (item.teamCode || 'CRX').trim().toUpperCase() || 'CRX';
      const cleanKey = normalizePlayerName(cleanName);
      const existingMatch = allPlayers.find(
        (p) =>
          p.key === cleanKey &&
          (p.teamCode === tCode || p.teamCode === 'CRX' || tCode === 'CRX')
      );
      const docId =
        existingMatch?.id || sanitizeFirestoreId(`${tCode}_${cleanKey || cleanName}`, 'player');

      setBulkProgress({
        active: true,
        mode: 'upload',
        done: i,
        total: items.length,
        label: `Uploading ${cleanName} (${tCode})...`
      });

      try {
        const uploaded = await uploadImageAsset(item.file, 'players', docId, adminPin, 300);
        const backupImg = uploaded.url.startsWith('data:')
          ? uploaded.dataUrl
          : uploaded.url;

        saveStoredPlayerPhoto(cleanName, tCode, backupImg);

        await uploadPlayerPhoto(
          {
            role: existingMatch?.apiRole || 'player',
            imageDataUrl: uploaded.url.startsWith('data:') ? uploaded.dataUrl : undefined,
            imageUrl: uploaded.url.startsWith('data:') ? '' : uploaded.url,
            playerName: cleanName,
            teamCode: tCode
          },
          adminPin
        );

        const profile: ManagedPlayerProfile = {
          id: docId,
          name: cleanName,
          originalName: existingMatch?.originalName || cleanName,
          role: item.role,
          teamCode: tCode,
          imageUrl:
            uploaded.url && !uploaded.url.startsWith('data:')
              ? uploaded.url
              : existingMatch?.imageUrl || '',
          updatedAt: Date.now()
        };
        upsertBackupPlayer(profile);

        if (isFirebaseAdmin) {
          await saveManagedPlayerToFirestore(profile);
          if (uploaded.storedInFirebase) firebaseCount++;
        }

        setServerCustomPlayers((prev) => ({
          ...prev,
          [`${tCode}:${cleanKey}`]: backupImg
        }));

        successCount++;
        removeBulkQueueItem(item.queueId);
      } catch (err) {
        console.warn(`Bulk upload failed for ${cleanName}:`, err);
        failedNames.push(cleanName);
      }
    }

    setBulkProgress(null);
    onRefresh();
    if (failedNames.length === 0) {
      setFeedback({
        text: `${successCount} player photos successfully upload & save ho gayin${
          firebaseCount > 0 ? ` (${firebaseCount} Firebase Cloud mein synced)` : ''
        }! Ab har live match mein naam ke hisaab se khud set hongi.`,
        type: 'success'
      });
    } else {
      setFeedback({
        text: `${successCount} upload huin, ${failedNames.length} fail huin (${failedNames.join(', ')}).`,
        type: 'error'
      });
    }
  };

  const handleExportFullBackup = async () => {
    setFeedback(null);
    setBulkProgress({
      active: true,
      mode: 'export',
      done: 0,
      total: 1,
      label: 'Server aur Cloud backup tayyar ho raha hai...'
    });
    try {
      const serverBackup = await fetchAdminMediaBackup(adminPin, true);
      const localPlayers = listStoredPlayerPhotos();
      const localTeams = listStoredTeamFlags();

      const mergedPlayersMap = new Map<
        string,
        {
          id?: string;
          name: string;
          originalName?: string;
          teamCode: string;
          role: PlayerRole;
          imageUrl: string;
          imageDataUrl?: string;
        }
      >();

      const addBackupPlayer = (entry: {
        id?: string;
        name: string;
        originalName?: string;
        teamCode?: string;
        role?: string;
        imageUrl?: string;
        imageDataUrl?: string;
      }) => {
        const cleanName = (entry.name || '').trim();
        const norm = normalizePlayerName(cleanName);
        if (!norm) return;
        const tCode = (entry.teamCode || 'CRX').trim().toUpperCase() || 'CRX';
        const key = `${tCode}:${norm}`;
        const fallbackKey = `CRX:${norm}`;
        const prev = mergedPlayersMap.get(key) || mergedPlayersMap.get(fallbackKey);
        if (tCode !== 'CRX' && mergedPlayersMap.has(fallbackKey)) {
          mergedPlayersMap.delete(fallbackKey);
        }
        const img = (entry.imageUrl || '').trim();
        const dataUrl = entry.imageDataUrl || (img.startsWith('data:') ? img : undefined);
        mergedPlayersMap.set(key, {
          id: entry.id || prev?.id,
          name: cleanName || prev?.name || norm,
          originalName: entry.originalName || prev?.originalName || cleanName,
          teamCode: tCode !== 'CRX' ? tCode : prev?.teamCode || 'CRX',
          role: ROLES.includes(entry.role as PlayerRole)
            ? (entry.role as PlayerRole)
            : prev?.role || 'Batter',
          imageUrl: img && !img.startsWith('data:') ? img : prev?.imageUrl || '',
          imageDataUrl: dataUrl || prev?.imageDataUrl
        });
      };

      Object.entries(localPlayers)
        .sort(([a], [b]) => (a.includes(':') ? 0 : 1) - (b.includes(':') ? 0 : 1))
        .forEach(([k, url]) => {
          if (!url) return;
          if (k.includes(':')) {
            const [t, n] = k.split(':');
            addBackupPlayer({ name: toTitleCaseName(n), teamCode: t, imageUrl: url });
          } else {
            addBackupPlayer({ name: toTitleCaseName(k), teamCode: 'CRX', imageUrl: url });
          }
        });

      serverBackup.players.forEach((sp) => {
        addBackupPlayer({
          name: toTitleCaseName(sp.name),
          teamCode: sp.teamCode,
          imageUrl: sp.imageUrl,
          imageDataUrl: sp.imageDataUrl
        });
      });

      cloudPlayers.forEach((cp) => {
        addBackupPlayer({
          id: cp.id,
          name: cp.name,
          originalName: cp.originalName,
          teamCode: cp.teamCode,
          role: cp.role,
          imageUrl: cp.imageUrl
        });
      });

      const mergedTeamsMap = new Map<
        string,
        { id?: string; code: string; name: string; logoUrl: string; imageDataUrl?: string }
      >();

      Object.entries(localTeams).forEach(([k, url]) => {
        if (!url || k.length > 12) return;
        const code = k.toUpperCase();
        mergedTeamsMap.set(code, {
          code,
          name: code,
          logoUrl: url.startsWith('data:') ? '' : url,
          imageDataUrl: url.startsWith('data:') ? url : undefined
        });
      });

      serverBackup.teams.forEach((st) => {
        const code = (st.code || '').toUpperCase();
        if (!code) return;
        const prev = mergedTeamsMap.get(code);
        mergedTeamsMap.set(code, {
          id: prev?.id,
          code,
          name: st.name || prev?.name || code,
          logoUrl: st.logoUrl && !st.logoUrl.startsWith('data:') ? st.logoUrl : prev?.logoUrl || '',
          imageDataUrl: st.imageDataUrl || prev?.imageDataUrl
        });
      });

      cloudTeams.forEach((ct) => {
        const code = (ct.code || '').toUpperCase();
        if (!code) return;
        const prev = mergedTeamsMap.get(code);
        mergedTeamsMap.set(code, {
          id: ct.id,
          code,
          name: ct.name || prev?.name || code,
          logoUrl: ct.logoUrl || prev?.logoUrl || '',
          imageDataUrl: prev?.imageDataUrl
        });
      });

      const payload = {
        version: 1,
        app: 'Live Cricket HD',
        exportedAt: new Date().toISOString(),
        players: Array.from(mergedPlayersMap.values()),
        teams: Array.from(mergedTeamsMap.values())
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `cricket-players-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);

      setFeedback({
        text: `Full backup download ho gaya (${payload.players.length} players, ${payload.teams.length} teams)!`,
        type: 'success'
      });
    } catch (err: any) {
      setFeedback({ text: err?.message || 'Backup export failed', type: 'error' });
    } finally {
      setBulkProgress(null);
    }
  };

  const handleImportFullBackup = async (file?: File) => {
    if (!file) return;
    setFeedback(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawPlayers: any[] = Array.isArray(parsed?.players) ? parsed.players : [];
      const rawTeams: any[] = Array.isArray(parsed?.teams) ? parsed.teams : [];
      if (rawPlayers.length === 0 && rawTeams.length === 0) {
        setFeedback({ text: 'Backup file mein koi valid player ya team record nahi mila.', type: 'error' });
        return;
      }

      const CHUNK = 25;
      let totalRestoredPlayers = 0;
      let totalRestoredTeams = 0;

      for (let i = 0; i < Math.max(1, rawPlayers.length); i += CHUNK) {
        const playerSlice = rawPlayers.slice(i, i + CHUNK);
        const teamSlice = i === 0 ? rawTeams : [];
        setBulkProgress({
          active: true,
          mode: 'restore',
          done: i,
          total: rawPlayers.length || 1,
          label: `Restoring backup (${Math.min(i + playerSlice.length, rawPlayers.length)} / ${rawPlayers.length} players)...`
        });

        const res = await restoreAdminMediaBackup(
          { players: playerSlice, teams: teamSlice },
          adminPin
        );
        totalRestoredPlayers += res.restoredCount;
        totalRestoredTeams += res.restoredTeamCount;

        for (let j = 0; j < res.restoredPlayers.length; j++) {
          const rp = res.restoredPlayers[j];
          const srcItem = playerSlice[j];
          let finalCloudUrl = rp.imageUrl;

          // If signed into Firebase Admin and item only had local dataUrl or server path, upload to Firebase Storage too
          if (
            isFirebaseAdmin &&
            (!finalCloudUrl.startsWith('https://') || finalCloudUrl.startsWith('/api/player/uploaded/')) &&
            srcItem?.imageDataUrl?.startsWith('data:image/')
          ) {
            try {
              const blob = dataUrlToBlob(srcItem.imageDataUrl);
              const f = new File([blob], `${rp.name}.jpg`, { type: blob.type || 'image/jpeg' });
              const docId = sanitizeFirestoreId(`${rp.teamCode}_${rp.name}`, 'player');
              const uploaded = await uploadImageAsset(f, 'players', docId, adminPin, 300);
              if (uploaded.storedInFirebase) {
                finalCloudUrl = uploaded.url;
              }
            } catch {}
          }

          saveStoredPlayerPhoto(rp.name, rp.teamCode, finalCloudUrl);
          const cleanNorm = normalizePlayerName(rp.name);
          setServerCustomPlayers((prev) => ({
            ...prev,
            [`${rp.teamCode}:${cleanNorm}`]: finalCloudUrl
          }));
          const docId = sanitizeFirestoreId(srcItem?.id || `${rp.teamCode}_${cleanNorm}`, 'player');
          const profile: ManagedPlayerProfile = {
            id: docId,
            name: rp.name,
            originalName: srcItem?.originalName || rp.name,
            role: ROLES.includes(rp.role as PlayerRole) ? (rp.role as PlayerRole) : 'Batter',
            teamCode: rp.teamCode,
            imageUrl: finalCloudUrl.startsWith('data:') ? '' : finalCloudUrl,
            updatedAt: Date.now()
          };
          upsertBackupPlayer(profile);
          if (isFirebaseAdmin) {
            await saveManagedPlayerToFirestore(profile);
          }
        }

        for (const rt of res.restoredTeams) {
          saveStoredTeamFlag(rt.code, rt.name, rt.logoUrl);
          const tId = sanitizeFirestoreId(`team_${rt.code}`, 'team');
          const tProfile: ManagedTeamProfile = {
            id: tId,
            code: rt.code,
            name: rt.name,
            logoUrl: rt.logoUrl.startsWith('data:') ? '' : rt.logoUrl,
            updatedAt: Date.now()
          };
          upsertBackupTeam(tProfile);
          if (isFirebaseAdmin) {
            await saveManagedTeamToFirestore(tProfile);
          }
        }
      }

      onRefresh();
      setFeedback({
        text: `Backup successfully restore ho gaya (${totalRestoredPlayers} players, ${totalRestoredTeams} teams)!`,
        type: 'success'
      });
    } catch (err: any) {
      setFeedback({ text: err?.message || 'Backup restore failed', type: 'error' });
    } finally {
      setBulkProgress(null);
    }
  };

  const handleAutoFetchMissingPhotos = async () => {
    const missing = allPlayers
      .filter((p) => !p.imageUrl || p.imageUrl.startsWith('/api/player/photo?'))
      .map((p) => ({ name: p.name, teamCode: p.teamCode }));

    if (missing.length === 0) {
      setFeedback({ text: 'Maujooda sab players ke paas pehle se photo saved hai.', type: 'success' });
      return;
    }

    setFeedback(null);
    setBulkProgress({
      active: true,
      mode: 'autofetch',
      done: 0,
      total: missing.length,
      label: `Free API (Wikimedia / CREX) se ${missing.length} players ki photos dhundi ja rahi hain...`
    });
    try {
      const res = await autoFetchFreePlayerPhotos(missing, adminPin, true);
      const updatedMap: Record<string, string> = {};
      for (const item of res.results) {
        if (item.found && item.imageUrl) {
          const cleanNorm = normalizePlayerName(item.name);
          saveStoredPlayerPhoto(item.name, item.teamCode, item.imageUrl);
          updatedMap[`${item.teamCode}:${cleanNorm}`] = item.imageUrl;

          const existing = allPlayers.find((p) => p.key === cleanNorm);
          const profile: ManagedPlayerProfile = {
            id: existing?.id || sanitizeFirestoreId(`${item.teamCode}_${cleanNorm}`, 'player'),
            name: item.name,
            originalName: existing?.originalName || item.name,
            role: existing?.role || 'Batter',
            teamCode: item.teamCode,
            imageUrl: item.imageUrl,
            updatedAt: Date.now()
          };
          upsertBackupPlayer(profile);
          if (isFirebaseAdmin && item.imageUrl.startsWith('http')) {
            await saveManagedPlayerToFirestore(profile);
          }
        }
      }
      if (Object.keys(updatedMap).length > 0) {
        setServerCustomPlayers((prev) => ({ ...prev, ...updatedMap }));
      }
      onRefresh();
      setFeedback({
        text: `${res.checkedCount} players check huay: ${res.foundCount} ki free Wikimedia/CREX photos mil gayin aur save ho gayin! Baqi missing players ki photo aap Bulk Upload se daal sakte hain.`,
        type: 'success'
      });
    } catch (err: any) {
      setFeedback({ text: err?.message || 'Auto-fetch failed', type: 'error' });
    } finally {
      setBulkProgress(null);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/40 border border-emerald-800 text-emerald-300'
              : 'bg-rose-950/40 border border-rose-800 text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 1. Teams: Name + Flag/Logo Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">
                Teams: Names, Flags &amp; Logos
              </h3>
              <p className="text-xs text-slate-400">
                Teams ka naam aur flag/logo badlein — Broadcast, OBS Overlay aur Android app par foran update hoga.
              </p>
            </div>
          </div>
        </div>

        {match ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                { side: 'batting' as const, label: 'Batting Team', team: match.battingTeam },
                { side: 'bowling' as const, label: 'Bowling Team', team: match.bowlingTeam }
              ]
            ).map(({ side, label, team }) => {
              const isSideBusy = busyKey === `team:${side}`;
              const draft = teamDrafts[side];
              const docId = sanitizeFirestoreId(`team_${draft.code || team.code}`, 'team');
              return (
                <div
                  key={side}
                  className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <TeamFlag
                      teamName={draft.name || team.name}
                      teamCode={draft.code || team.code}
                      logoUrl={draft.logoUrl || team.logoUrl}
                      size="lg"
                      className="border-2 border-sky-400/50"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                        {label}
                      </div>
                      <div className="text-sm font-black text-white truncate">
                        {draft.name || team.name} ({draft.code || team.code})
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="col-span-2">
                      <label className="text-[10px] text-slate-400 block mb-1">Team Name</label>
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) =>
                          setTeamDrafts((prev) => ({
                            ...prev,
                            [side]: { ...prev[side], name: e.target.value }
                          }))
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Code</label>
                      <input
                        type="text"
                        value={draft.code}
                        onChange={(e) =>
                          setTeamDrafts((prev) => ({
                            ...prev,
                            [side]: { ...prev[side], code: e.target.value.toUpperCase() }
                          }))
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Flag / Logo URL</label>
                    <input
                      type="url"
                      value={draft.logoUrl}
                      onChange={(e) =>
                        setTeamDrafts((prev) => ({
                          ...prev,
                          [side]: { ...prev[side], logoUrl: e.target.value }
                        }))
                      }
                      placeholder="https://... Team Logo / Flag URL"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono placeholder:text-slate-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="flex-1 cursor-pointer px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center justify-center gap-1.5">
                      <Upload className="w-3.5 h-3.5 text-sky-400" />
                      <span>{isSideBusy ? 'Uploading...' : 'Upload Logo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={isSideBusy}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleSaveTeam(side, f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      disabled={isSideBusy}
                      onClick={() => handleSaveTeam(side)}
                      className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                    <button
                      type="button"
                      disabled={isSideBusy}
                      title="Delete custom team flag"
                      onClick={() =>
                        setDeleteTarget({
                          kind: 'team',
                          id: docId,
                          label: draft.name || team.name,
                          side,
                          code: draft.code || team.code,
                          name: draft.name || team.name
                        })
                      }
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white border border-slate-700 disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-xs text-slate-400 bg-slate-950 p-4 rounded-xl border border-slate-800">
            Active match connect karne par live teams yahan dikhengi.
          </div>
        )}

        {/* Add Custom Team Row */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Additional Team Flag / Name Save Karein</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
            <input
              type="text"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              placeholder="Team Name (e.g. Pakistan)"
              className="sm:col-span-4 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
            />
            <input
              type="text"
              value={newTeamCode}
              onChange={(e) => setNewTeamCode(e.target.value.toUpperCase())}
              placeholder="Code (PAK)"
              className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
            />
            <input
              type="url"
              value={newTeamLogoUrl}
              onChange={(e) => setNewTeamLogoUrl(e.target.value)}
              placeholder="Logo URL (optional)"
              className="sm:col-span-4 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
            />
            <div className="sm:col-span-2 flex gap-1.5">
              <label className="flex-1 cursor-pointer px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold border border-slate-700 flex items-center justify-center gap-1">
                <Upload className="w-3.5 h-3.5 text-sky-400" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleAddExtraTeam(f);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                disabled={busyKey === 'new-team' || !newTeamName.trim() || !newTeamCode.trim()}
                onClick={() => handleAddExtraTeam()}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </div>

          {cloudTeams.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/70">
              {cloudTeams.map((ct) => (
                <div
                  key={ct.id}
                  className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs"
                >
                  <TeamFlag teamName={ct.name} teamCode={ct.code} logoUrl={ct.logoUrl} size="xs" />
                  <span className="font-bold text-white">{ct.name}</span>
                  <span className="text-slate-400 font-mono">({ct.code})</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        kind: 'team',
                        id: ct.id,
                        label: ct.name,
                        code: ct.code,
                        name: ct.name
                      })
                    }
                    className="text-slate-500 hover:text-rose-400 ml-1"
                    title="Delete team"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Players: Photo, Name & Role Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">
                Players: Photo, Name &amp; Role ({allPlayers.length} Players)
              </h3>
              <p className="text-xs text-slate-400">
                Har player ki photo upload ya URL, naam aur role edit karke Save karein.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search player, team, role..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Bulk Multi-Player Upload + Backup / Restore + Free Auto-Fetch */}
        <div className="bg-slate-950/90 border border-sky-500/25 rounded-xl p-4 space-y-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/30">
                <FolderUp className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-sky-300">
                  Bulk Upload &amp; Full Backup (Auto Match By Player Name)
                </h4>
                <p className="text-[11px] text-slate-400">
                  File ka naam player ke naam par rakhein (jaise <span className="font-mono text-slate-200">Babar Azam.png</span> ya <span className="font-mono text-slate-200">PAK_Shaheen Afridi.jpg</span>) aur ek saath upload karein.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={Boolean(bulkProgress?.active)}
                onClick={handleAutoFetchMissingPhotos}
                className="px-3 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/35 text-violet-200 border border-violet-500/40 text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-50"
                title="Free Wikimedia/Wikipedia aur CREX API se missing players ki photos auto-fetch karein"
              >
                <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                <span>Auto-Fetch Free Photos</span>
              </button>
              <button
                type="button"
                disabled={Boolean(bulkProgress?.active)}
                onClick={handleExportFullBackup}
                className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-200 border border-emerald-500/40 text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Download Backup (.json)</span>
              </button>
              <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/35 text-amber-200 border border-amber-500/40 text-[11px] font-bold flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>Restore Backup</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  disabled={Boolean(bulkProgress?.active)}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImportFullBackup(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          {bulkProgress?.active && (
            <div className="bg-slate-900 border border-sky-500/40 rounded-lg p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-sky-300">{bulkProgress.label}</span>
                <span className="font-mono text-slate-300">
                  {bulkProgress.done}/{bulkProgress.total}
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(8, Math.round((bulkProgress.done / Math.max(1, bulkProgress.total)) * 100))
                    )}%`
                  }}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center text-xs">
            <div className="sm:col-span-3">
              <label className="text-[10px] text-slate-400 block mb-1">Default Team Code</label>
              <input
                type="text"
                value={bulkDefaultTeam}
                onChange={(e) => setBulkDefaultTeam(e.target.value.toUpperCase())}
                placeholder="PAK, IND, AUS..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="text-[10px] text-slate-400 block mb-1">Default Role</label>
              <select
                value={bulkDefaultRole}
                onChange={(e) => setBulkDefaultRole(e.target.value as PlayerRole)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-6">
              <label className="text-[10px] text-slate-400 block mb-1">
                Select Multiple Team Photos (PNG / JPG / WEBP)
              </label>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOverBulk(true);
                }}
                onDragLeave={() => setIsDragOverBulk(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOverBulk(false);
                  if (e.dataTransfer.files?.length) enqueueBulkFiles(e.dataTransfer.files);
                }}
                className={`cursor-pointer w-full px-3 py-1.5 rounded-lg border border-dashed flex items-center justify-center gap-2 font-bold transition-colors ${
                  isDragOverBulk
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-600 text-slate-200'
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-sky-400" />
                <span>Choose Multiple Images or Drop Here</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  disabled={Boolean(bulkProgress?.active)}
                  onChange={(e) => {
                    if (e.target.files?.length) enqueueBulkFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          {bulkQueue.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-300">
                  Upload Queue ({bulkQueue.length} Players Ready — Naam check/edit karke Upload dabain)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={Boolean(bulkProgress?.active)}
                    onClick={clearBulkQueue}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(bulkProgress?.active)}
                    onClick={handleBulkUploadAll}
                    className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-black flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Upload &amp; Save All ({bulkQueue.length})</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
                {bulkQueue.map((item) => (
                  <div
                    key={item.queueId}
                    className="bg-slate-900 border border-slate-800 rounded-lg p-2 flex items-center gap-2"
                  >
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="w-10 h-10 rounded-full object-cover border border-sky-500/40 shrink-0 bg-slate-950"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          setBulkQueue((prev) =>
                            prev.map((q) =>
                              q.queueId === item.queueId ? { ...q, name: e.target.value } : q
                            )
                          )
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-0.5 text-[11px] font-bold text-white"
                      />
                      <div className="flex gap-1">
                        <input
                          type="text"
                          value={item.teamCode}
                          onChange={(e) =>
                            setBulkQueue((prev) =>
                              prev.map((q) =>
                                q.queueId === item.queueId
                                  ? { ...q, teamCode: e.target.value.toUpperCase() }
                                  : q
                              )
                            )
                          }
                          className="w-14 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-[10px] font-mono text-sky-300"
                        />
                        <select
                          value={item.role}
                          onChange={(e) =>
                            setBulkQueue((prev) =>
                              prev.map((q) =>
                                q.queueId === item.queueId
                                  ? { ...q, role: e.target.value as PlayerRole }
                                  : q
                              )
                            )
                          }
                          className="flex-1 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-[10px] text-slate-200"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeBulkQueueItem(item.queueId)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                      title="Remove from queue"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Add New Player Row */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Naya Player Add Karein (Name, Role, Team &amp; Photo)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              placeholder="Player Name (e.g. Virat Kohli)"
              className="sm:col-span-3 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
            />
            <select
              value={newPlayerRole}
              onChange={(e) => setNewPlayerRole(e.target.value as PlayerRole)}
              className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newPlayerTeam}
              onChange={(e) => setNewPlayerTeam(e.target.value.toUpperCase())}
              placeholder="Team (IND)"
              className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
            />
            <input
              type="url"
              value={newPlayerUrl}
              onChange={(e) => setNewPlayerUrl(e.target.value)}
              placeholder="Image URL (optional)"
              className="sm:col-span-3 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
            />
            <div className="sm:col-span-2 flex gap-1.5">
              <label className="flex-1 cursor-pointer px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold border border-slate-700 flex items-center justify-center gap-1">
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleAddCustomPlayer(f);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                disabled={busyKey === 'new-player' || !newPlayerName.trim()}
                onClick={() => handleAddCustomPlayer()}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </div>
        </div>

        {/* All Players Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredPlayers.map((player) => {
            const isBusy = busyKey === `player:${player.key}`;
            const draft = getPlayerDraft(player);

            const ring =
              player.apiRole === 'striker'
                ? 'gold'
                : player.apiRole === 'bowler'
                ? 'green'
                : 'blue';

            return (
              <div
                key={player.key}
                className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2.5"
              >
                <div className="flex items-center gap-3">
                  <PlayerAvatar
                    name={draft.name}
                    teamCode={player.teamCode}
                    imageUrl={draft.imageUrl || player.imageUrl}
                    size="md"
                    ringVariant={ring}
                    showJerseyNumber={false}
                    showStrikeBadge={false}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <span className="font-bold text-sky-300">{player.teamCode}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-400 truncate">{player.roleTag}</span>
                    </div>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) => setPlayerDraftField(player, { name: e.target.value })}
                      placeholder="Player Name"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs font-bold text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <select
                    value={draft.role}
                    onChange={(e) =>
                      setPlayerDraftField(player, { role: e.target.value as PlayerRole })
                    }
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    type="url"
                    value={draft.imageUrl}
                    onChange={(e) => setPlayerDraftField(player, { imageUrl: e.target.value })}
                    placeholder="Image URL"
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white font-mono placeholder:text-slate-500"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="flex-1 cursor-pointer px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold border border-slate-700 flex items-center justify-center gap-1">
                    <Upload className="w-3 h-3 text-emerald-400" />
                    <span>{isBusy ? 'Saving...' : 'Photo Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={isBusy}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handlePlayerPhotoFile(player, f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSavePlayerCard(player)}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold flex items-center gap-1 disabled:opacity-50"
                  >
                    <Save className="w-3 h-3" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    title="Delete / Reset player media"
                    onClick={() => setDeleteTarget({ kind: 'player', item: player })}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white border border-slate-700 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Are you sure?"
        itemName={
          deleteTarget?.kind === 'player' ? deleteTarget.item.name : deleteTarget?.label
        }
        isDeleting={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
