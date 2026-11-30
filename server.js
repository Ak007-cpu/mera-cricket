var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});

// server.ts
import dotenv2 from "dotenv";
import fsSync4 from "fs";
import http from "http";
import express from "express";
import path9 from "path";
import fs9 from "fs/promises";
import { execFile } from "child_process";
import { promisify } from "util";
import { fileURLToPath } from "url";

// server/crex-service.ts
import fs3 from "fs/promises";
import path3 from "path";
import * as cheerio from "cheerio";

// src/data/playersRegistry.ts
var VERIFIED_PLAYERS = {
  // ==========================================
  // WEST INDIES
  // ==========================================
  "wi_ajangoo": {
    id: "wi_ajangoo",
    name: "Amir Jangoo",
    shortName: "A Jangoo",
    teamCode: "WI",
    role: "Wicketkeeper",
    jerseyNumber: 18,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2X9.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm medium"
  },
  "wi_khodge": {
    id: "wi_khodge",
    name: "Kavem Hodge",
    shortName: "K Hodge",
    teamCode: "WI",
    role: "All-rounder",
    jerseyNumber: 7,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/265.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  "wi_kwickham": {
    id: "wi_kwickham",
    name: "Kevin Wickham",
    shortName: "K Wickham",
    teamCode: "WI",
    role: "Batter",
    jerseyNumber: 87,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/87A.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "wi_bking": {
    id: "wi_bking",
    name: "Brandon King",
    shortName: "B King",
    teamCode: "WI",
    role: "Batter",
    jerseyNumber: 53,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1CQ.png",
    battingStyle: "Right-hand bat"
  },
  "wi_shope": {
    id: "wi_shope",
    name: "Shai Hope",
    shortName: "S Hope",
    teamCode: "WI",
    role: "Wicketkeeper",
    jerseyNumber: 4,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1C9.png",
    battingStyle: "Right-hand bat"
  },
  "wi_npooran": {
    id: "wi_npooran",
    name: "Nicholas Pooran",
    shortName: "N Pooran",
    teamCode: "WI",
    role: "Wicketkeeper",
    jerseyNumber: 29,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2S.png",
    battingStyle: "Left-hand bat"
  },
  "wi_jholder": {
    id: "wi_jholder",
    name: "Jason Holder",
    shortName: "J Holder",
    teamCode: "WI",
    role: "All-rounder",
    jerseyNumber: 98,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2Z.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  "wi_arussell": {
    id: "wi_arussell",
    name: "Andre Russell",
    shortName: "A Russell",
    teamCode: "WI",
    role: "All-rounder",
    jerseyNumber: 12,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/30.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "wi_rpowell": {
    id: "wi_rpowell",
    name: "Rovman Powell",
    shortName: "R Powell",
    teamCode: "WI",
    role: "Batter",
    jerseyNumber: 52,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1Q8.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm medium"
  },
  "wi_shetmyer": {
    id: "wi_shetmyer",
    name: "Shimron Hetmyer",
    shortName: "S Hetmyer",
    teamCode: "WI",
    role: "Batter",
    jerseyNumber: 2,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1R4.png",
    battingStyle: "Left-hand bat"
  },
  "wi_ajoseph": {
    id: "wi_ajoseph",
    name: "Alzarri Joseph",
    shortName: "A Joseph",
    teamCode: "WI",
    role: "Bowler",
    jerseyNumber: 8,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1W5.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "wi_kbrathwaite": {
    id: "wi_kbrathwaite",
    name: "Kraigg Brathwaite",
    shortName: "K Brathwaite",
    teamCode: "WI",
    role: "Batter",
    jerseyNumber: 21,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/10J.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "wi_sjoseph": {
    id: "wi_sjoseph",
    name: "Shamar Joseph",
    shortName: "S Joseph",
    teamCode: "WI",
    role: "Bowler",
    jerseyNumber: 70,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/7XQ.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "wi_gmotie": {
    id: "wi_gmotie",
    name: "Gudakesh Motie",
    shortName: "G Motie",
    teamCode: "WI",
    role: "Bowler",
    jerseyNumber: 64,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/3H4.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  "wi_rshepherd": {
    id: "wi_rshepherd",
    name: "Romario Shepherd",
    shortName: "R Shepherd",
    teamCode: "WI",
    role: "All-rounder",
    jerseyNumber: 16,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/38B.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  "wi_jgreaves": {
    id: "wi_jgreaves",
    name: "Justin Greaves",
    shortName: "J Greaves",
    teamCode: "WI",
    role: "All-rounder",
    jerseyNumber: 67,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/265.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm medium"
  },
  "wi_jdasilva": {
    id: "wi_jdasilva",
    name: "Joshua Da Silva",
    shortName: "J Da Silva",
    teamCode: "WI",
    role: "Wicketkeeper",
    jerseyNumber: 99,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2X9.png",
    battingStyle: "Right-hand bat"
  },
  // ==========================================
  // BANGLADESH
  // ==========================================
  "ban_nhasan": {
    id: "ban_nhasan",
    name: "Nayeem Hasan",
    shortName: "N Hasan",
    teamCode: "BAN",
    role: "Bowler",
    jerseyNumber: 37,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/I7.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "ban_mhasan_miraz": {
    id: "ban_mhasan_miraz",
    name: "Mehidy Hasan Miraz",
    shortName: "M Hasan Miraz",
    teamCode: "BAN",
    role: "All-rounder",
    jerseyNumber: 53,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1CP.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "ban_tislam": {
    id: "ban_tislam",
    name: "Taijul Islam",
    shortName: "T Islam",
    teamCode: "BAN",
    role: "Bowler",
    jerseyNumber: 12,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/HZ.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  "ban_nrana": {
    id: "ban_nrana",
    name: "Nahid Rana",
    shortName: "N Rana",
    teamCode: "BAN",
    role: "Bowler",
    jerseyNumber: 28,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/B8G.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "ban_shakib": {
    id: "ban_shakib",
    name: "Shakib Al Hasan",
    shortName: "Shakib",
    teamCode: "BAN",
    role: "All-rounder",
    jerseyNumber: 75,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2Y.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  "ban_ldas": {
    id: "ban_ldas",
    name: "Litton Das",
    shortName: "L Das",
    teamCode: "BAN",
    role: "Wicketkeeper",
    jerseyNumber: 16,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/I9.png",
    battingStyle: "Right-hand bat"
  },
  "ban_nshanto": {
    id: "ban_nshanto",
    name: "Najmul Hossain Shanto",
    shortName: "N Shanto",
    teamCode: "BAN",
    role: "Batter",
    jerseyNumber: 99,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1CU.png",
    battingStyle: "Left-hand bat"
  },
  "ban_tahmed": {
    id: "ban_tahmed",
    name: "Taskin Ahmed",
    shortName: "T Ahmed",
    teamCode: "BAN",
    role: "Bowler",
    jerseyNumber: 3,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/I1.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "ban_mrahman": {
    id: "ban_mrahman",
    name: "Mustafizur Rahman",
    shortName: "M Rahman",
    teamCode: "BAN",
    role: "Bowler",
    jerseyNumber: 90,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/HY.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Left-arm fast-medium"
  },
  "ban_mrahim": {
    id: "ban_mrahim",
    name: "Mushfiqur Rahim",
    shortName: "M Rahim",
    teamCode: "BAN",
    role: "Wicketkeeper",
    jerseyNumber: 15,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2B.png",
    battingStyle: "Right-hand bat"
  },
  "ban_thridoy": {
    id: "ban_thridoy",
    name: "Towhid Hridoy",
    shortName: "T Hridoy",
    teamCode: "BAN",
    role: "Batter",
    jerseyNumber: 77,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/42A.png",
    battingStyle: "Right-hand bat"
  },
  "ban_hmahmud": {
    id: "ban_hmahmud",
    name: "Hasan Mahmud",
    shortName: "H Mahmud",
    teamCode: "BAN",
    role: "Bowler",
    jerseyNumber: 91,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/3P9.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  "ban_mhaque": {
    id: "ban_mhaque",
    name: "Mominul Haque",
    shortName: "M Haque",
    teamCode: "BAN",
    role: "Batter",
    jerseyNumber: 7,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/IB.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  // ==========================================
  // INDIA
  // ==========================================
  "ind_vkohli": {
    id: "ind_vkohli",
    name: "Virat Kohli",
    shortName: "V Kohli",
    teamCode: "IND",
    role: "Batter",
    jerseyNumber: 18,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/4I.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm medium"
  },
  "ind_rsharma": {
    id: "ind_rsharma",
    name: "Rohit Sharma",
    shortName: "R Sharma",
    teamCode: "IND",
    role: "Batter",
    jerseyNumber: 45,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2X.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "ind_jbumrah": {
    id: "ind_jbumrah",
    name: "Jasprit Bumrah",
    shortName: "J Bumrah",
    teamCode: "IND",
    role: "Bowler",
    jerseyNumber: 93,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Jasprit%20Bumrah%20in%20PMO%20New%20Delhi.jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "ind_hpandya": {
    id: "ind_hpandya",
    name: "Hardik Pandya",
    shortName: "H Pandya",
    teamCode: "IND",
    role: "All-rounder",
    jerseyNumber: 33,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/C3.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  "ind_syadav": {
    id: "ind_syadav",
    name: "Suryakumar Yadav",
    shortName: "SA Yadav",
    teamCode: "IND",
    role: "Batter",
    jerseyNumber: 63,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Suryakumar%20Yadav%20(1).jpg?width=400",
    battingStyle: "Right-hand bat"
  },
  "ind_rpant": {
    id: "ind_rpant",
    name: "Rishabh Pant",
    shortName: "R Pant",
    teamCode: "IND",
    role: "Wicketkeeper",
    jerseyNumber: 17,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Rishabh%20Pant%20in%20PMO%20New%20Delhi.jpg?width=400",
    battingStyle: "Left-hand bat"
  },
  "ind_ssiraj": {
    id: "ind_ssiraj",
    name: "Mohammed Siraj",
    shortName: "M Siraj",
    teamCode: "IND",
    role: "Bowler",
    jerseyNumber: 13,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Mohammed%20Siraj%20in%20PMO%20New%20Delhi.jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "ind_sgill": {
    id: "ind_sgill",
    name: "Shubman Gill",
    shortName: "S Gill",
    teamCode: "IND",
    role: "Batter",
    jerseyNumber: 77,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/O5.png",
    battingStyle: "Right-hand bat"
  },
  "ind_yjaiswal": {
    id: "ind_yjaiswal",
    name: "Yashasvi Jaiswal",
    shortName: "Y Jaiswal",
    teamCode: "IND",
    role: "Batter",
    jerseyNumber: 64,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/42B.png",
    battingStyle: "Left-hand bat"
  },
  "ind_klrahul": {
    id: "ind_klrahul",
    name: "KL Rahul",
    shortName: "KL Rahul",
    teamCode: "IND",
    role: "Wicketkeeper",
    jerseyNumber: 1,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2T.png",
    battingStyle: "Right-hand bat"
  },
  "ind_rjadeja": {
    id: "ind_rjadeja",
    name: "Ravindra Jadeja",
    shortName: "R Jadeja",
    teamCode: "IND",
    role: "All-rounder",
    jerseyNumber: 8,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2W.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  "ind_apatel": {
    id: "ind_apatel",
    name: "Axar Patel",
    shortName: "A Patel",
    teamCode: "IND",
    role: "All-rounder",
    jerseyNumber: 20,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2V.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  "ind_kyadav": {
    id: "ind_kyadav",
    name: "Kuldeep Yadav",
    shortName: "K Yadav",
    teamCode: "IND",
    role: "Bowler",
    jerseyNumber: 23,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1C7.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Left-arm wrist spin"
  },
  "ind_mshami": {
    id: "ind_mshami",
    name: "Mohammed Shami",
    shortName: "M Shami",
    teamCode: "IND",
    role: "Bowler",
    jerseyNumber: 11,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2G.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "ind_arshdeep": {
    id: "ind_arshdeep",
    name: "Arshdeep Singh",
    shortName: "A Singh",
    teamCode: "IND",
    role: "Bowler",
    jerseyNumber: 2,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/3H5.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Left-arm fast-medium"
  },
  "ind_ssamson": {
    id: "ind_ssamson",
    name: "Sanju Samson",
    shortName: "S Samson",
    teamCode: "IND",
    role: "Wicketkeeper",
    jerseyNumber: 9,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/H8.png",
    battingStyle: "Right-hand bat"
  },
  "ind_siyer": {
    id: "ind_siyer",
    name: "Shreyas Iyer",
    shortName: "S Iyer",
    teamCode: "IND",
    role: "Batter",
    jerseyNumber: 96,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1CR.png",
    battingStyle: "Right-hand bat"
  },
  "ind_rinkusingh": {
    id: "ind_rinkusingh",
    name: "Rinku Singh",
    shortName: "R Singh",
    teamCode: "IND",
    role: "Batter",
    jerseyNumber: 35,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2W8.png",
    battingStyle: "Left-hand bat"
  },
  "ind_kpandya": {
    id: "ind_kpandya",
    name: "Krunal Pandya",
    shortName: "K Pandya",
    teamCode: "IND",
    role: "All-rounder",
    jerseyNumber: 24,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/CW.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  // ==========================================
  // PAKISTAN
  // ==========================================
  "pak_bazam": {
    id: "pak_bazam",
    name: "Babar Azam",
    shortName: "B Azam",
    teamCode: "PAK",
    role: "Batter",
    jerseyNumber: 56,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/F2.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "pak_mrizwan": {
    id: "pak_mrizwan",
    name: "Mohammad Rizwan",
    shortName: "M Rizwan",
    teamCode: "PAK",
    role: "Wicketkeeper",
    jerseyNumber: 16,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/F3.png",
    battingStyle: "Right-hand bat"
  },
  "pak_safridi": {
    id: "pak_safridi",
    name: "Shaheen Afridi",
    shortName: "S Afridi",
    teamCode: "PAK",
    role: "Bowler",
    jerseyNumber: 10,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Shaheen%20Afridi%20(2).jpg?width=400",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Left-arm fast"
  },
  "pak_nshah": {
    id: "pak_nshah",
    name: "Naseem Shah",
    shortName: "N Shah",
    teamCode: "PAK",
    role: "Bowler",
    jerseyNumber: 71,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/3H7.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "pak_hrauf": {
    id: "pak_hrauf",
    name: "Haris Rauf",
    shortName: "H Rauf",
    teamCode: "PAK",
    role: "Bowler",
    jerseyNumber: 97,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2U5.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "pak_fzaman": {
    id: "pak_fzaman",
    name: "Fakhar Zaman",
    shortName: "F Zaman",
    teamCode: "PAK",
    role: "Batter",
    jerseyNumber: 39,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1CS.png",
    battingStyle: "Left-hand bat"
  },
  "pak_skhan": {
    id: "pak_skhan",
    name: "Shadab Khan",
    shortName: "S Khan",
    teamCode: "PAK",
    role: "All-rounder",
    jerseyNumber: 7,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1CT.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm legbreak"
  },
  "pak_sayub": {
    id: "pak_sayub",
    name: "Saim Ayub",
    shortName: "S Ayub",
    teamCode: "PAK",
    role: "Batter",
    jerseyNumber: 63,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/5M8.png",
    battingStyle: "Left-hand bat"
  },
  // ==========================================
  // AUSTRALIA
  // ==========================================
  "aus_pcummins": {
    id: "aus_pcummins",
    name: "Pat Cummins",
    shortName: "P Cummins",
    teamCode: "AUS",
    role: "Bowler",
    jerseyNumber: 30,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2R.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "aus_thead": {
    id: "aus_thead",
    name: "Travis Head",
    shortName: "T Head",
    teamCode: "AUS",
    role: "Batter",
    jerseyNumber: 62,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1CW.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "aus_mstarc": {
    id: "aus_mstarc",
    name: "Mitchell Starc",
    shortName: "M Starc",
    teamCode: "AUS",
    role: "Bowler",
    jerseyNumber: 56,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Mitchell%20Starc%20at%20Perth%20Stadium%2C%20First%20Test%20Australia%20versus%20West%20Indies%2C%202%20December%202022%2002%20(cropped).jpg?width=400",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Left-arm fast"
  },
  "aus_gmaxwell": {
    id: "aus_gmaxwell",
    name: "Glenn Maxwell",
    shortName: "G Maxwell",
    teamCode: "AUS",
    role: "All-rounder",
    jerseyNumber: 32,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Glenn%20Maxwell%203.jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "aus_ssmith": {
    id: "aus_ssmith",
    name: "Steve Smith",
    shortName: "SPD Smith",
    teamCode: "AUS",
    role: "Batter",
    jerseyNumber: 49,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Steve%20Smith%20at%20Perth%20Stadium%2C%20First%20Test%20Australia%20versus%20West%20Indies%2C%202%20December%202022%2001%20(cropped).jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm legbreak"
  },
  "aus_jhazlewood": {
    id: "aus_jhazlewood",
    name: "Josh Hazlewood",
    shortName: "J Hazlewood",
    teamCode: "AUS",
    role: "Bowler",
    jerseyNumber: 38,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Josh%20Hazlewood%20at%20Perth%20Stadium%2C%20First%20Test%20Australia%20versus%20West%20Indies%2C%202%20December%202022%2001%20(cropped).jpg?width=400",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  "aus_mmarsh": {
    id: "aus_mmarsh",
    name: "Mitchell Marsh",
    shortName: "M Marsh",
    teamCode: "AUS",
    role: "All-rounder",
    jerseyNumber: 8,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Mitchell%20Marsh%202023.jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm medium"
  },
  "aus_azampa": {
    id: "aus_azampa",
    name: "Adam Zampa",
    shortName: "A Zampa",
    teamCode: "AUS",
    role: "Bowler",
    jerseyNumber: 88,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Adam%20Zampa%20(cropped).jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm legbreak"
  },
  // ==========================================
  // ENGLAND
  // ==========================================
  "eng_jbuttler": {
    id: "eng_jbuttler",
    name: "Jos Buttler",
    shortName: "J Buttler",
    teamCode: "ENG",
    role: "Wicketkeeper",
    jerseyNumber: 63,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2E.png",
    battingStyle: "Right-hand bat"
  },
  "eng_bstokes": {
    id: "eng_bstokes",
    name: "Ben Stokes",
    shortName: "B Stokes",
    teamCode: "ENG",
    role: "All-rounder",
    jerseyNumber: 55,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Ben%20Stokes%20August%202023%20(cropped).jpg?width=400",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  "eng_jroot": {
    id: "eng_jroot",
    name: "Joe Root",
    shortName: "J Root",
    teamCode: "ENG",
    role: "Batter",
    jerseyNumber: 66,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Joe%20Root%20August%202023%20(cropped).jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "eng_hbrook": {
    id: "eng_hbrook",
    name: "Harry Brook",
    shortName: "H Brook",
    teamCode: "ENG",
    role: "Batter",
    jerseyNumber: 88,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Harry%20Brook%20September%202023.jpg?width=400",
    battingStyle: "Right-hand bat"
  },
  "eng_jarcher": {
    id: "eng_jarcher",
    name: "Jofra Archer",
    shortName: "J Archer",
    teamCode: "ENG",
    role: "Bowler",
    jerseyNumber: 22,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Jofra%20Archer%20May%202019.jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "eng_psalt": {
    id: "eng_psalt",
    name: "Phil Salt",
    shortName: "P Salt",
    teamCode: "ENG",
    role: "Wicketkeeper",
    jerseyNumber: 28,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Phil%20Salt%20June%202022.jpg?width=400",
    battingStyle: "Right-hand bat"
  },
  // ==========================================
  // SOUTH AFRICA
  // ==========================================
  "sa_hklaasen": {
    id: "sa_hklaasen",
    name: "Heinrich Klaasen",
    shortName: "H Klaasen",
    teamCode: "SA",
    role: "Wicketkeeper",
    jerseyNumber: 45,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/K0.png",
    battingStyle: "Right-hand bat"
  },
  "sa_qdekock": {
    id: "sa_qdekock",
    name: "Quinton de Kock",
    shortName: "Q de Kock",
    teamCode: "SA",
    role: "Wicketkeeper",
    jerseyNumber: 12,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Quinton%20de%20Kock.jpg?width=400",
    battingStyle: "Left-hand bat"
  },
  "sa_krabada": {
    id: "sa_krabada",
    name: "Kagiso Rabada",
    shortName: "K Rabada",
    teamCode: "SA",
    role: "Bowler",
    jerseyNumber: 25,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Kagiso%20Rabada%20(cropped).jpg?width=400",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "sa_amarkram": {
    id: "sa_amarkram",
    name: "Aiden Markram",
    shortName: "A Markram",
    teamCode: "SA",
    role: "Batter",
    jerseyNumber: 4,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Aiden%20Markram%20(cropped).jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "sa_dmiller": {
    id: "sa_dmiller",
    name: "David Miller",
    shortName: "D Miller",
    teamCode: "SA",
    role: "Batter",
    jerseyNumber: 10,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/David%20Miller%20(cricketer)%20(cropped).jpg?width=400",
    battingStyle: "Left-hand bat"
  },
  // ==========================================
  // NEW ZEALAND
  // ==========================================
  "nz_kwilliamson": {
    id: "nz_kwilliamson",
    name: "Kane Williamson",
    shortName: "K Williamson",
    teamCode: "NZ",
    role: "Batter",
    jerseyNumber: 22,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/31.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "nz_tboult": {
    id: "nz_tboult",
    name: "Trent Boult",
    shortName: "T Boult",
    teamCode: "NZ",
    role: "Bowler",
    jerseyNumber: 18,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Trent%20Boult%20(cropped).jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Left-arm fast-medium"
  },
  "nz_rravindra": {
    id: "nz_rravindra",
    name: "Rachin Ravindra",
    shortName: "R Ravindra",
    teamCode: "NZ",
    role: "All-rounder",
    jerseyNumber: 8,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Rachin%20Ravindra%202023.jpg?width=400",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  "nz_dmitchell": {
    id: "nz_dmitchell",
    name: "Daryl Mitchell",
    shortName: "D Mitchell",
    teamCode: "NZ",
    role: "All-rounder",
    jerseyNumber: 75,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Daryl%20Mitchell%20(cricketer)%20(cropped).jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm medium"
  },
  // ==========================================
  // AFGHANISTAN
  // ==========================================
  "afg_rkhan": {
    id: "afg_rkhan",
    name: "Rashid Khan",
    shortName: "R Khan",
    teamCode: "AFG",
    role: "Bowler",
    jerseyNumber: 19,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1D4.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm legbreak"
  },
  "afg_rgurbaz": {
    id: "afg_rgurbaz",
    name: "Rahmanullah Gurbaz",
    shortName: "R Gurbaz",
    teamCode: "AFG",
    role: "Wicketkeeper",
    jerseyNumber: 21,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Rahmanullah%20Gurbaz%202023.jpg?width=400",
    battingStyle: "Right-hand bat"
  },
  "afg_mnabi": {
    id: "afg_mnabi",
    name: "Mohammad Nabi",
    shortName: "M Nabi",
    teamCode: "AFG",
    role: "All-rounder",
    jerseyNumber: 7,
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Mohammad%20Nabi%20(cropped).jpg?width=400",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  // ==========================================
  // SRI LANKA
  // ==========================================
  "sl_pnissanka": {
    id: "sl_pnissanka",
    name: "Pathum Nissanka",
    shortName: "P Nissanka",
    teamCode: "SL",
    role: "Batter",
    jerseyNumber: 18,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2L8.png",
    battingStyle: "Right-hand bat"
  },
  "sl_kmendis": {
    id: "sl_kmendis",
    name: "Kusal Mendis",
    shortName: "K Mendis",
    teamCode: "SL",
    role: "Wicketkeeper",
    jerseyNumber: 13,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1E6.png",
    battingStyle: "Right-hand bat"
  },
  "sl_casalanka": {
    id: "sl_casalanka",
    name: "Charith Asalanka",
    shortName: "C Asalanka",
    teamCode: "SL",
    role: "Batter",
    jerseyNumber: 21,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/29N.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "sl_whasaranga": {
    id: "sl_whasaranga",
    name: "Wanindu Hasaranga",
    shortName: "W Hasaranga",
    teamCode: "SL",
    role: "All-rounder",
    jerseyNumber: 49,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/26C.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Legbreak"
  },
  "sl_mtheekshana": {
    id: "sl_mtheekshana",
    name: "Maheesh Theekshana",
    shortName: "M Theekshana",
    teamCode: "SL",
    role: "Bowler",
    jerseyNumber: 61,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/34Q.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "sl_mpathirana": {
    id: "sl_mpathirana",
    name: "Matheesha Pathirana",
    shortName: "M Pathirana",
    teamCode: "SL",
    role: "Bowler",
    jerseyNumber: 99,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/8A7.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast"
  },
  "sl_dshanaka": {
    id: "sl_dshanaka",
    name: "Dasun Shanaka",
    shortName: "D Shanaka",
    teamCode: "SL",
    role: "All-rounder",
    jerseyNumber: 7,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1E5.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm medium"
  },
  "sl_dsilva": {
    id: "sl_dsilva",
    name: "Dhananjaya de Silva",
    shortName: "D de Silva",
    teamCode: "SL",
    role: "All-rounder",
    jerseyNumber: 75,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/19B.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "sl_dmadushanka": {
    id: "sl_dmadushanka",
    name: "Dilshan Madushanka",
    shortName: "D Madushanka",
    teamCode: "SL",
    role: "Bowler",
    jerseyNumber: 98,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/49K.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Left-arm fast-medium"
  },
  "sl_nthushara": {
    id: "sl_nthushara",
    name: "Nuwan Thushara",
    shortName: "N Thushara",
    teamCode: "SL",
    role: "Bowler",
    jerseyNumber: 47,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/3AK.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  // ==========================================
  // IPL (CHENNAI SUPER KINGS, MUMBAI INDIANS, RCB, KKR)
  // ==========================================
  "csk_rgaikwad": {
    id: "csk_rgaikwad",
    name: "Ruturaj Gaikwad",
    shortName: "R Gaikwad",
    teamCode: "CSK",
    role: "Batter",
    jerseyNumber: 31,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/297.png",
    battingStyle: "Right-hand bat"
  },
  "csk_mdhoni": {
    id: "csk_mdhoni",
    name: "MS Dhoni",
    shortName: "MS Dhoni",
    teamCode: "CSK",
    role: "Wicketkeeper",
    jerseyNumber: 7,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2.png",
    battingStyle: "Right-hand bat"
  },
  "kkr_siyer": {
    id: "kkr_siyer",
    name: "Shreyas Iyer",
    shortName: "S Iyer",
    teamCode: "KKR",
    role: "Batter",
    jerseyNumber: 41,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/1CS.png",
    battingStyle: "Right-hand bat"
  },
  "kkr_rsingh": {
    id: "kkr_rsingh",
    name: "Rinku Singh",
    shortName: "R Singh",
    teamCode: "KKR",
    role: "Batter",
    jerseyNumber: 35,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/24X.png",
    battingStyle: "Left-hand bat"
  },
  "kkr_snarine": {
    id: "kkr_snarine",
    name: "Sunil Narine",
    shortName: "S Narine",
    teamCode: "KKR",
    role: "All-rounder",
    jerseyNumber: 74,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/8T.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "mi_tvarma": {
    id: "mi_tvarma",
    name: "Tilak Varma",
    shortName: "T Varma",
    teamCode: "MI",
    role: "Batter",
    jerseyNumber: 9,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/38R.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  // ==========================================
  // BBL (SYDNEY SIXERS & PERTH SCORCHERS)
  // ==========================================
  "bbl_jphilippe": {
    id: "bbl_jphilippe",
    name: "Josh Philippe",
    shortName: "J Philippe",
    teamCode: "SIX",
    role: "Wicketkeeper",
    jerseyNumber: 22,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2O3.png",
    battingStyle: "Right-hand bat"
  },
  "bbl_mhenriques": {
    id: "bbl_mhenriques",
    name: "Moises Henriques",
    shortName: "M Henriques",
    teamCode: "SIX",
    role: "All-rounder",
    jerseyNumber: 21,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/7.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  "bbl_sabbott": {
    id: "bbl_sabbott",
    name: "Sean Abbott",
    shortName: "S Abbott",
    teamCode: "SIX",
    role: "Bowler",
    jerseyNumber: 77,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/105.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  "bbl_aturner": {
    id: "bbl_aturner",
    name: "Ashton Turner",
    shortName: "A Turner",
    teamCode: "SCO",
    role: "All-rounder",
    jerseyNumber: 70,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/14Y.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  // ==========================================
  // SRI LANKA (SL)
  // ==========================================
  "sl_ddesilva": {
    id: "sl_ddesilva",
    name: "Dhananjaya de Silva",
    shortName: "D de Silva",
    teamCode: "SL",
    role: "All-rounder",
    jerseyNumber: 75,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/FM.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "sl_kamindumendis": {
    id: "sl_kamindumendis",
    name: "Kamindu Mendis",
    shortName: "K Mendis",
    teamCode: "SL",
    role: "All-rounder",
    jerseyNumber: 21,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/LN.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Right-arm offbreak"
  },
  "sl_dchandimal": {
    id: "sl_dchandimal",
    name: "Dinesh Chandimal",
    shortName: "LD Chandimal",
    teamCode: "SL",
    role: "Wicketkeeper",
    jerseyNumber: 36,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/49.png",
    battingStyle: "Right-hand bat"
  },
  "sl_amathews": {
    id: "sl_amathews",
    name: "Angelo Mathews",
    shortName: "AD Mathews",
    teamCode: "SL",
    role: "All-rounder",
    jerseyNumber: 69,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/E9.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm medium"
  },
  "sl_pjayasuriya": {
    id: "sl_pjayasuriya",
    name: "Prabath Jayasuriya",
    shortName: "P Jayasuriya",
    teamCode: "SL",
    role: "Bowler",
    jerseyNumber: 77,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2G8.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  },
  "sl_afernando": {
    id: "sl_afernando",
    name: "Asitha Fernando",
    shortName: "A Fernando",
    teamCode: "SL",
    role: "Bowler",
    jerseyNumber: 78,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/2X2.png",
    battingStyle: "Right-hand bat",
    bowlingStyle: "Right-arm fast-medium"
  },
  // ==========================================
  // PAKISTAN ACTIVE SQUAD (PAK)
  // ==========================================
  "pak_aminhas": {
    id: "pak_aminhas",
    name: "Arafat Minhas",
    shortName: "A Minhas",
    teamCode: "PAK",
    role: "All-rounder",
    jerseyNumber: 32,
    imageUrl: "https://cricketvectors.akamaized.net/players/org/9ME.png",
    battingStyle: "Left-hand bat",
    bowlingStyle: "Slow left-arm orthodox"
  }
};
function normalizeTeamCode(team) {
  if (!team) return "";
  let clean = team.replace(/\s*\d+[-\/]\d+\s*(\(\s*[\d\.]+\s*\))?/g, "").replace(/\s*\(\s*[\d\.]+\s*\)/g, "").replace(/\s*\([^)]*\)/g, "").replace(/[-_]/g, " ").trim();
  const upper = clean.toUpperCase().trim();
  if (upper === "MI" || upper === "CSK" || upper === "RCB" || upper === "KKR" || upper === "DC" || upper === "RR" || upper === "SRH" || upper === "GT" || upper === "LSG" || upper === "PBKS" || upper === "PK" || upper === "LQ" || upper === "KK" || upper === "MS" || upper === "IU" || upper === "PZ" || upper === "QG" || upper === "SIX" || upper === "SCO") {
    return upper === "PK" ? "PBKS" : upper;
  }
  if (upper.includes("MUMBAI") || upper.includes("MI NY") || upper.includes("MI CAPE")) return "MI";
  if (upper.includes("CHENNAI") || upper.includes("SUPER KINGS") || upper.includes("CSK")) return "CSK";
  if (upper.includes("ROYAL CHALLENGERS") || upper.includes("BENGALURU") || upper.includes("BANGALORE") || upper.includes("RCB")) return "RCB";
  if (upper.includes("KNIGHT RIDERS") || upper.includes("KOLKATA") || upper.includes("KKR")) return "KKR";
  if (upper.includes("DELHI") || upper.includes("CAPITALS") || upper.includes("DAREDEVILS")) return "DC";
  if (upper.includes("RAJASTHAN") || upper.includes("ROYALS") && !upper.includes("CHALLENGERS")) return "RR";
  if (upper.includes("SUNRISERS") || upper.includes("HYDERABAD") || upper.includes("SRH")) return "SRH";
  if (upper.includes("GUJARAT") || upper.includes("TITANS") || upper.includes("GT")) return "GT";
  if (upper.includes("LUCKNOW") || upper.includes("SUPER GIANTS") || upper.includes("LSG")) return "LSG";
  if (upper.includes("PUNJAB") || upper.includes("KINGS XI") || upper.includes("PBKS")) return "PBKS";
  if (upper.includes("LAHORE") || upper.includes("QALANDARS")) return "LQ";
  if (upper.includes("KARACHI") || upper.includes("KINGS") && !upper.includes("CHENNAI") && !upper.includes("PUNJAB")) return "KK";
  if (upper.includes("ISLAMABAD") || upper.includes("UNITED") && !upper.includes("STATES")) return "IU";
  if (upper.includes("PESHAWAR") || upper.includes("ZALMI")) return "PZ";
  if (upper.includes("MULTAN") || upper.includes("SULTANS")) return "MS";
  if (upper.includes("QUETTA") || upper.includes("GLADIATORS")) return "QG";
  if (upper.includes("SIXERS")) return "SIX";
  if (upper.includes("SCORCHERS")) return "SCO";
  if (upper.includes("BRISBANE") || upper.includes("HEAT")) return "HEA";
  if (upper.includes("STRIKERS") && !upper.includes("NON")) return "STR";
  if (upper.includes("THUNDER")) return "THU";
  if (upper.includes("RENEGADES")) return "REN";
  if (upper.includes("STARS")) return "STA";
  if (upper.includes("HURRICANES")) return "HUR";
  if (upper === "SL" || upper.startsWith("SL ") || upper.includes("SRI LANKA") || upper.includes("LANKA")) return "SL";
  if (upper === "PAK" || upper.startsWith("PAK ") || upper.includes("PAKISTAN")) return "PAK";
  if (upper === "AUS" || upper.startsWith("AUS ") || upper.includes("AUSTRALIA")) return "AUS";
  if (upper === "ENG" || upper.startsWith("ENG ") || upper.includes("ENGLAND")) return "ENG";
  if (upper === "SA" || upper === "RSA" || upper.includes("SOUTH AFRICA")) return "SA";
  if (upper === "NZ" || upper.includes("NEW ZEALAND")) return "NZ";
  if (upper === "WI" || upper.includes("WEST INDIES") || upper.includes("WINDIES")) return "WI";
  if (upper === "BAN" || upper.startsWith("BAN ") || upper.includes("BANGLADESH")) return "BAN";
  if (upper === "AFG" || upper.startsWith("AFG ") || upper.includes("AFGHANISTAN")) return "AFG";
  if (upper === "IRE" || upper.includes("IRELAND")) return "IRE";
  if (upper === "ZIM" || upper.includes("ZIMBABWE")) return "ZIM";
  if (upper === "NED" || upper.includes("NETHERLANDS")) return "NED";
  if (upper === "SCO" || upper.includes("SCOTLAND")) return "SCO";
  if (upper === "USA" || upper.includes("UNITED STATES")) return "USA";
  if (upper === "NEP" || upper.includes("NEPAL")) return "NEP";
  if (upper === "OMA" || upper.includes("OMAN")) return "OMA";
  if (upper === "CAN" || upper.includes("CANADA")) return "CAN";
  if (upper === "NAM" || upper.includes("NAMIBIA")) return "NAM";
  if (upper === "UAE") return "UAE";
  if (upper === "IND" || upper.startsWith("IND ") || upper.includes("INDIA") && !upper.includes("INDIAN")) {
    return "IND";
  }
  const lettersOnly = upper.replace(/[^A-Z]/g, "");
  return lettersOnly.slice(0, 4) || "CRX";
}
function normalizePlayerName(name) {
  if (!name) return "";
  return name.toLowerCase().replace(/\s*\(c\s*&\s*wk\)/gi, "").replace(/\s*\(c\)/gi, "").replace(/\s*\(wk\)/gi, "").replace(/\s*\d+\(\d+\)/g, "").replace(/[*#]/g, "").replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
}
function getTeamRoster(teamCodeOrName) {
  const targetCode = normalizeTeamCode(teamCodeOrName);
  if (!targetCode) return [];
  return Object.values(VERIFIED_PLAYERS).filter(
    (p) => normalizeTeamCode(p.teamCode) === targetCode
  );
}
function resolvePlayerProfile(playerId, playerName, teamCodeOrName) {
  const filterTeam = teamCodeOrName ? normalizeTeamCode(teamCodeOrName) : null;
  if (playerId && VERIFIED_PLAYERS[playerId]) {
    const candidate = VERIFIED_PLAYERS[playerId];
    if (!filterTeam || normalizeTeamCode(candidate.teamCode) === filterTeam) {
      return candidate;
    }
  }
  if (playerName) {
    const clean = normalizePlayerName(playerName);
    if (!clean || clean.length < 2) return null;
    const candidates = filterTeam ? Object.values(VERIFIED_PLAYERS).filter((p) => normalizeTeamCode(p.teamCode) === filterTeam) : Object.values(VERIFIED_PLAYERS);
    for (const profile of candidates) {
      const pName = normalizePlayerName(profile.name);
      const pShort = normalizePlayerName(profile.shortName);
      if (pName === clean || pShort === clean) {
        return profile;
      }
    }
    const cleanSlug = clean.replace(/[^a-z0-9]/g, "");
    for (const profile of candidates) {
      const pSlug = normalizePlayerName(profile.name).replace(/[^a-z0-9]/g, "");
      if (pSlug === cleanSlug) {
        return profile;
      }
    }
    const cleanParts = clean.split(" ").filter(Boolean);
    const surname = cleanParts[cleanParts.length - 1];
    const initial = cleanParts[0][0];
    if (surname && surname.length > 2) {
      for (const profile of candidates) {
        const profileParts = normalizePlayerName(profile.name).split(" ").filter(Boolean);
        const profileSurname = profileParts[profileParts.length - 1];
        const profileInitial = profileParts[0][0];
        if (profileSurname === surname) {
          if (cleanParts.length === 1 || profileInitial === initial) {
            return profile;
          }
        }
      }
    }
  }
  return null;
}

// server/fcm-service.ts
import fs2 from "fs/promises";
import path2 from "path";

// server/webpush-service.ts
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";
import webpush from "web-push";
var DATA_DIR = path.resolve(process.cwd(), "data");
var SUBS_FILE = path.join(DATA_DIR, "push-subscriptions.json");
var KEYS_FILE = path.join(DATA_DIR, "vapid-keys.json");
var PERMANENT_FAILURE_STATUSES = /* @__PURE__ */ new Set([400, 401, 403, 404, 410]);
var WebPushService = class {
  constructor() {
    this.subs = /* @__PURE__ */ new Map();
    this.publicKey = "";
    this.ready = this.init().catch((err) => {
      console.warn("[WebPush] init notice:", err?.message || err);
    });
  }
  async init() {
    try {
      dotenv.config({ quiet: true });
    } catch {
    }
    await fs.mkdir(DATA_DIR, { recursive: true });
    let pub = (process.env.VAPID_PUBLIC_KEY || "").trim();
    let priv = (process.env.VAPID_PRIVATE_KEY || "").trim();
    if (!pub || !priv) {
      try {
        const saved = JSON.parse(await fs.readFile(KEYS_FILE, "utf-8"));
        pub = saved.publicKey;
        priv = saved.privateKey;
      } catch {
        const keys = webpush.generateVAPIDKeys();
        pub = keys.publicKey;
        priv = keys.privateKey;
        await fs.writeFile(KEYS_FILE, JSON.stringify({ publicKey: pub, privateKey: priv }, null, 2), "utf-8");
        console.log("[WebPush] New VAPID keys generated (saved in data/vapid-keys.json).");
        console.log("[WebPush] On Render set VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY env vars so keys survive restarts.");
      }
    }
    this.publicKey = pub;
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", pub, priv);
    let prunedOnBoot = false;
    try {
      const list = JSON.parse(await fs.readFile(SUBS_FILE, "utf-8"));
      if (Array.isArray(list)) {
        for (const s of list) {
          if (!s?.endpoint || !s?.keys?.p256dh || !s?.keys?.auth) {
            prunedOnBoot = true;
            continue;
          }
          if (s.vapidPublicKey && s.vapidPublicKey !== this.publicKey) {
            prunedOnBoot = true;
            continue;
          }
          this.subs.set(s.endpoint, s);
        }
      }
    } catch {
    }
    if (prunedOnBoot) {
      await this.save();
    }
  }
  async save() {
    try {
      await fs.writeFile(SUBS_FILE, JSON.stringify(Array.from(this.subs.values()), null, 2), "utf-8");
    } catch (err) {
      console.warn("[WebPush] save notice:", err?.message || err);
    }
  }
  async getPublicKey() {
    await this.ready;
    return this.publicKey;
  }
  getCount() {
    return this.subs.size;
  }
  async subscribe(sub) {
    await this.ready;
    if (!sub?.endpoint || typeof sub.endpoint !== "string" || !/^https:\/\//i.test(sub.endpoint) || !sub?.keys?.p256dh || !sub?.keys?.auth) {
      throw new Error("Invalid push subscription");
    }
    this.subs.set(sub.endpoint, {
      endpoint: sub.endpoint,
      keys: {
        p256dh: String(sub.keys.p256dh),
        auth: String(sub.keys.auth)
      },
      vapidPublicKey: this.publicKey,
      addedAt: Date.now()
    });
    await this.save();
  }
  async unsubscribe(endpoint) {
    await this.ready;
    if (endpoint && this.subs.delete(endpoint)) await this.save();
  }
  async broadcast(payload) {
    await this.ready;
    if (this.subs.size === 0) return { sent: 0, failed: 0 };
    const targetScreen = payload.targetScreen || (["wicket", "fifty", "century"].includes(payload.eventType) ? "scorecard" : payload.eventType === "match_result" ? "results" : "live_score");
    const message = JSON.stringify({
      title: payload.title,
      body: payload.body,
      silent: true,
      data: {
        matchId: payload.matchId,
        eventType: payload.eventType,
        targetScreen,
        notificationId: payload.notificationId,
        timestamp: Date.now()
      }
    });
    let sent = 0;
    let transientFailed = 0;
    const dead = [];
    await Promise.all(
      Array.from(this.subs.values()).map(async (s) => {
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: s.keys },
            message,
            { TTL: 120, urgency: "high" }
          );
          sent++;
        } catch (err) {
          const status = Number(err?.statusCode);
          if (PERMANENT_FAILURE_STATUSES.has(status)) {
            dead.push(s.endpoint);
          } else {
            transientFailed++;
          }
        }
      })
    );
    if (dead.length) {
      dead.forEach((e) => this.subs.delete(e));
      await this.save();
    }
    if (sent > 0) {
      console.log(`[WebPush] Delivered=${sent}${dead.length ? ` Pruned=${dead.length}` : ""}`);
    } else if (dead.length > 0) {
      console.log(`[WebPush] Pruned ${dead.length} expired/mismatched subscription(s).`);
    } else if (transientFailed > 0) {
      console.warn(`[WebPush] Temporary push delivery retry needed (${transientFailed}).`);
    }
    return { sent, failed: transientFailed };
  }
};
var webPushService = new WebPushService();

// server/fcm-service.ts
var DATA_DIR2 = path2.resolve(process.cwd(), "data");
var FCM_TOKENS_FILE = path2.join(DATA_DIR2, "fcm-tokens.json");
var FcmService = class {
  constructor() {
    this.tokens = /* @__PURE__ */ new Map();
    this.sentNotificationIds = /* @__PURE__ */ new Set();
    this.isLoaded = false;
    this.loadTokens();
  }
  async loadTokens() {
    try {
      await fs2.mkdir(DATA_DIR2, { recursive: true });
      const exists = await fs2.stat(FCM_TOKENS_FILE).then(() => true).catch(() => false);
      if (exists) {
        const raw = await fs2.readFile(FCM_TOKENS_FILE, "utf-8");
        const list = JSON.parse(raw);
        list.filter((t) => t && t.token && t.token.length > 20 && !t.token.startsWith("test_")).forEach((t) => this.tokens.set(t.token, t));
        if (list.length !== this.tokens.size) {
          await this.saveTokens();
        }
      }
      this.isLoaded = true;
    } catch (err) {
      console.warn("[FCM] Error loading saved tokens:", err);
    }
  }
  async saveTokens() {
    try {
      await fs2.mkdir(DATA_DIR2, { recursive: true });
      const array = Array.from(this.tokens.values());
      await fs2.writeFile(FCM_TOKENS_FILE, JSON.stringify(array, null, 2), "utf-8");
    } catch (err) {
      console.warn("[FCM] Error persisting tokens:", err);
    }
  }
  async registerToken(token, platform = "android", preferences) {
    if (!token || typeof token !== "string") return;
    const cleanToken = token.trim();
    if (cleanToken.length < 20 || cleanToken.startsWith("test_")) {
      console.log(`[FCM] Ignored test/invalid device token registration: "${cleanToken}"`);
      return;
    }
    const existing = this.tokens.get(cleanToken);
    this.tokens.set(cleanToken, {
      token: cleanToken,
      platform,
      preferences: preferences || existing?.preferences,
      registeredAt: existing?.registeredAt || Date.now(),
      lastActiveAt: Date.now()
    });
    await this.saveTokens();
    console.log(`[FCM] Registered device token (${platform}). Total active devices: ${this.tokens.size}`);
  }
  async updateTokenPreferences(token, preferences) {
    if (!token || typeof token !== "string") return;
    const cleanToken = token.trim();
    const existing = this.tokens.get(cleanToken);
    if (existing) {
      existing.preferences = preferences;
      existing.lastActiveAt = Date.now();
      await this.saveTokens();
    } else {
      this.tokens.set(cleanToken, {
        token: cleanToken,
        platform: "android",
        preferences,
        registeredAt: Date.now(),
        lastActiveAt: Date.now()
      });
      await this.saveTokens();
    }
  }
  getDeviceCount() {
    return this.tokens.size;
  }
  isFcmConfigured() {
    const key = (process.env.FCM_SERVER_KEY || process.env.FIREBASE_SERVER_KEY || "").trim();
    return Boolean(key && key.length > 20 && !key.startsWith("YOUR_"));
  }
  /**
   * Broadcasts a match event notification via FCM to all registered mobile devices
   * Only sends notifications matching each user's specific notification settings
   */
  async sendMatchPushNotification(payload) {
    const dedupeKey = payload.notificationId || `${payload.matchId}_${payload.eventType}_${payload.title}`;
    if (this.sentNotificationIds.has(dedupeKey)) {
      return { sent: 0, failed: 0, status: "duplicate_skipped" };
    }
    this.sentNotificationIds.add(dedupeKey);
    if (this.sentNotificationIds.size > 500) {
      const first = Array.from(this.sentNotificationIds)[0];
      this.sentNotificationIds.delete(first);
    }
    webPushService.broadcast({
      title: payload.title,
      body: payload.body,
      eventType: payload.eventType,
      matchId: payload.matchId,
      targetScreen: payload.targetScreen,
      notificationId: payload.notificationId
    }).catch((err) => console.debug("[WebPush] dispatch notice:", err?.message || err));
    const targetTokens = Array.from(this.tokens.values()).filter((device) => {
      const t = device.token;
      if (!t || t.length < 20 || t.startsWith("test_")) return false;
      const prefs = device.preferences;
      if (!prefs) return true;
      if (prefs.enabled === false) return false;
      const evt = payload.eventType;
      if (evt === "wicket" && prefs.wickets === false) return false;
      if (evt === "century" && prefs.centuries === false) return false;
      if (evt === "fifty" && prefs.fifties === false) return false;
      if (evt === "thirty" && prefs.thirties === false) return false;
      if (evt === "four" && prefs.boundariesFour === false && prefs.boundaries === false) return false;
      if (evt === "six" && prefs.boundariesSix === false && prefs.boundaries === false) return false;
      if (evt === "five_wickets" && prefs.fiveWickets === false) return false;
      if (evt === "three_wickets" && prefs.threeWickets === false) return false;
      if (evt === "maiden" && prefs.maidenOvers === false && prefs.maidens === false) return false;
      if (evt === "innings_break" && prefs.inningsBreak === false) return false;
      if (evt === "match_result" && prefs.matchResult === false) return false;
      if (evt === "tight_finish" && prefs.tightFinish === false) return false;
      return true;
    }).map((d) => d.token);
    if (targetTokens.length === 0) {
      return { sent: 0, failed: 0, status: "no_matching_devices_for_event" };
    }
    const fcmServerKey = (process.env.FCM_SERVER_KEY || process.env.FIREBASE_SERVER_KEY || "").trim();
    if (!fcmServerKey || fcmServerKey.length < 20 || fcmServerKey.startsWith("YOUR_")) {
      console.log(`[FCM] Notice: Valid FCM_SERVER_KEY not configured. Dispatched to ${targetTokens.length} registered device(s) via real-time SSE.`);
      return { sent: 0, failed: 0, status: "fcm_key_missing_sse_fallback" };
    }
    const targetScreen = payload.targetScreen || (payload.eventType === "wicket" || payload.eventType === "fifty" || payload.eventType === "century" ? "scorecard" : payload.eventType === "match_result" ? "results" : "live_score");
    const batch = targetTokens.slice(0, 500);
    const body = {
      registration_ids: batch,
      notification: {
        title: payload.title,
        body: payload.body,
        android_channel_id: payload.eventType === "century" ? "cricket_milestones" : "cricket_match_events"
      },
      data: {
        matchId: payload.matchId,
        eventType: payload.eventType,
        targetScreen,
        title: payload.title,
        body: payload.body,
        timestamp: String(Date.now()),
        click_action: "FLUTTER_NOTIFICATION_CLICK"
      },
      priority: "high"
    };
    try {
      const response = await fetch("https://fcm.googleapis.com/fcm/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `key=${fcmServerKey}`
        },
        body: JSON.stringify(body)
      });
      const contentType = response.headers.get("content-type") || "";
      let json = null;
      if (contentType.includes("application/json")) {
        try {
          json = await response.json();
        } catch {
          json = null;
        }
      } else {
        const text = await response.text();
        console.warn(`[FCM] Google returned HTTP ${response.status} (${contentType || "non-JSON"}): ${text.slice(0, 100)}`);
      }
      if (!response.ok) {
        return { sent: 0, failed: batch.length, status: `http_error_${response.status}` };
      }
      const successCount = json?.success || 0;
      const failureCount = json?.failure || 0;
      console.log(`[FCM] Notification dispatched: Success=${successCount}, Failure=${failureCount}`);
      return {
        sent: successCount,
        failed: failureCount,
        status: "delivered"
      };
    } catch (err) {
      console.warn("[FCM] Push network dispatch notice:", err.message || err);
      return { sent: 0, failed: batch.length, status: "error: " + (err.message || "unknown") };
    }
  }
};
var fcmService = new FcmService();

// src/data/matchHistoryData.ts
var CACHED_LAST_5_MATCHES = [
  {
    id: "crex_hist_1",
    series: "ICC Men's T20 World Cup 2024 - Super 8",
    matchTitle: "India vs Australia",
    format: "T20",
    dateStr: "24 Jun 2024",
    venue: "Daren Sammy National Cricket Stadium, Gros Islet, St Lucia",
    crexMatchId: "m88291",
    team1: {
      name: "India",
      code: "IND",
      logoUrl: "/api/team/flag/IND",
      scoreStr: "205/5",
      oversStr: "20.0 ov",
      isWinner: true
    },
    team2: {
      name: "Australia",
      code: "AUS",
      logoUrl: "/api/team/flag/AUS",
      scoreStr: "181/7",
      oversStr: "20.0 ov",
      isWinner: false
    },
    resultSummary: "India won by 24 runs",
    playerOfMatch: {
      id: "ind_rsharma",
      name: "Rohit Sharma",
      role: "Batter",
      teamCode: "IND",
      stats: "92 off 41 balls (7x4, 8x6, SR 224.39)",
      imageUrl: "/api/player/photo?name=Rohit%20Sharma&team=IND",
      impactSummary: "Blistering captain's knock smashing fastest fifty of tournament in 19 balls"
    },
    highlights: [
      "Rohit Sharma 92 (41) - 8 towering maximums into Caribbean wind",
      "Arshdeep Singh 3/37 in 4 overs to stifle Australia chase",
      "Travis Head 76 (43) valiant resistance for Australia"
    ]
  },
  {
    id: "crex_hist_2",
    series: "ICC Men's T20 World Cup 2024 - Grand Final",
    matchTitle: "India vs South Africa - Final",
    format: "T20",
    dateStr: "29 Jun 2024",
    venue: "Kensington Oval, Bridgetown, Barbados",
    crexMatchId: "m88350",
    team1: {
      name: "India",
      code: "IND",
      logoUrl: "/api/team/flag/IND",
      scoreStr: "176/7",
      oversStr: "20.0 ov",
      isWinner: true
    },
    team2: {
      name: "South Africa",
      code: "SA",
      logoUrl: "/api/team/flag/SA",
      scoreStr: "169/8",
      oversStr: "20.0 ov",
      isWinner: false
    },
    resultSummary: "India won by 7 runs (Champions \u{1F3C6})",
    playerOfMatch: {
      id: "ind_vkohli",
      name: "Virat Kohli",
      role: "Batter",
      teamCode: "IND",
      stats: "76 off 59 balls (6x4, 2x6, SR 128.81)",
      imageUrl: "/api/player/photo?name=Virat%20Kohli&team=IND",
      impactSummary: "Masterclass anchor innings rescuing India from 34/3 to post winning total"
    },
    highlights: [
      "Virat Kohli 76 (59) anchor masterpiece in World Cup Final",
      "Jasprit Bumrah sensational 2/18 in 4 overs (Econ: 4.50)",
      "Suryakumar Yadav iconic boundary catch to dismiss David Miller"
    ]
  },
  {
    id: "crex_hist_3",
    series: "England Tour of Pakistan 2024 - 2nd Test",
    matchTitle: "Pakistan vs England",
    format: "TEST",
    dateStr: "24 Oct 2024",
    venue: "Rawalpindi Cricket Stadium, Rawalpindi",
    crexMatchId: "m77290",
    team1: {
      name: "Pakistan",
      code: "PAK",
      logoUrl: "/api/team/flag/PAK",
      scoreStr: "344 & 77/1",
      oversStr: "13.4 ov",
      isWinner: true
    },
    team2: {
      name: "England",
      code: "ENG",
      logoUrl: "/api/team/flag/ENG",
      scoreStr: "267 & 153",
      oversStr: "37.2 ov",
      isWinner: false
    },
    resultSummary: "Pakistan won by 9 wickets (Series Levelled 1-1)",
    playerOfMatch: {
      id: "pak_snoman",
      name: "Noman Ali",
      role: "Bowler",
      teamCode: "PAK",
      stats: "11/134 (8/46 & 3/88 in 38.2 ov)",
      imageUrl: "/api/player/photo?name=Noman%20Ali&team=PAK",
      impactSummary: "Sensational 11-wicket haul dismantling England on turning Rawalpindi deck"
    },
    highlights: [
      "Noman Ali 8/46 career-best Test bowling figures",
      "Sajid Khan 9 wickets in match spinning in tandem",
      "Shan Masood 43* off 32 balls sealing the chase"
    ]
  },
  {
    id: "crex_hist_4",
    series: "Australia vs Pakistan ODI Series 2024 - 3rd ODI",
    matchTitle: "Australia vs Pakistan",
    format: "ODI",
    dateStr: "10 Nov 2024",
    venue: "Perth Stadium, Perth",
    crexMatchId: "m66110",
    team1: {
      name: "Australia",
      code: "AUS",
      logoUrl: "/api/team/flag/AUS",
      scoreStr: "140",
      oversStr: "31.5 ov",
      isWinner: false
    },
    team2: {
      name: "Pakistan",
      code: "PAK",
      logoUrl: "/api/team/flag/PAK",
      scoreStr: "143/2",
      oversStr: "26.5 ov",
      isWinner: true
    },
    resultSummary: "Pakistan won by 8 wickets (PAK won series 2-1)",
    playerOfMatch: {
      id: "pak_hauf",
      name: "Haris Rauf",
      role: "Bowler",
      teamCode: "PAK",
      stats: "2/24 in 7.0 overs (Econ: 3.42) \u2022 Series: 10 wickets",
      imageUrl: "/api/player/photo?name=Haris%20Rauf&team=PAK",
      impactSummary: "Fiery 150km/h express pace ripping through Australia middle order"
    },
    highlights: [
      "Haris Rauf awarded Player of the Match and Player of the Series",
      "Shaheen Afridi 3/32 & Naseem Shah 3/54",
      "Saim Ayub 42 (52) & Abdullah Shafique 37 (53) opening stand"
    ]
  },
  {
    id: "crex_hist_5",
    series: "ICC Men's T20 World Cup 2024 - Super 8",
    matchTitle: "South Africa vs USA",
    format: "T20",
    dateStr: "19 Jun 2024",
    venue: "Sir Vivian Richards Stadium, North Sound, Antigua",
    crexMatchId: "m55198",
    team1: {
      name: "South Africa",
      code: "SA",
      logoUrl: "/api/team/flag/SA",
      scoreStr: "194/4",
      oversStr: "20.0 ov",
      isWinner: true
    },
    team2: {
      name: "USA",
      code: "USA",
      logoUrl: "/api/team/flag/USA",
      scoreStr: "176/6",
      oversStr: "20.0 ov",
      isWinner: false
    },
    resultSummary: "South Africa won by 18 runs",
    playerOfMatch: {
      id: "sa_qdekock",
      name: "Quinton de Kock",
      role: "Wicketkeeper Batter",
      teamCode: "SA",
      stats: "74 off 40 balls (7x4, 5x6, SR 185.00)",
      imageUrl: "/api/player/photo?name=Quinton%20de%20Kock&team=SA",
      impactSummary: "Blistering powerplay hitting setting the foundation for South Africa victory"
    },
    highlights: [
      "Quinton de Kock 74 off 40 with 5 maximums",
      "Kagiso Rabada 3/18 in 4 overs stopping USA comeback",
      "Andries Gous 80* (47) magnificent counter-attack for USA"
    ]
  }
];

// server/crex-service.ts
var KNOWN_TEAMS = {
  "ind": { name: "India", code: "IND", color1: "#0078FF", color2: "#FF9933" },
  "india": { name: "India", code: "IND", color1: "#0078FF", color2: "#FF9933" },
  "aus": { name: "Australia", code: "AUS", color1: "#FFCD00", color2: "#005522" },
  "australia": { name: "Australia", code: "AUS", color1: "#FFCD00", color2: "#005522" },
  "pak": { name: "Pakistan", code: "PAK", color1: "#006629", color2: "#FFFFFF" },
  "pakistan": { name: "Pakistan", code: "PAK", color1: "#006629", color2: "#FFFFFF" },
  "eng": { name: "England", code: "ENG", color1: "#00205B", color2: "#C8102E" },
  "england": { name: "England", code: "ENG", color1: "#00205B", color2: "#C8102E" },
  "sa": { name: "South Africa", code: "SA", color1: "#007A4D", color2: "#FFB612" },
  "rsa": { name: "South Africa", code: "SA", color1: "#007A4D", color2: "#FFB612" },
  "south africa": { name: "South Africa", code: "SA", color1: "#007A4D", color2: "#FFB612" },
  "south-africa": { name: "South Africa", code: "SA", color1: "#007A4D", color2: "#FFB612" },
  "nz": { name: "New Zealand", code: "NZ", color1: "#1A1A1A", color2: "#FFFFFF" },
  "new zealand": { name: "New Zealand", code: "NZ", color1: "#1A1A1A", color2: "#FFFFFF" },
  "new-zealand": { name: "New Zealand", code: "NZ", color1: "#1A1A1A", color2: "#FFFFFF" },
  "wi": { name: "West Indies", code: "WI", color1: "#7B002C", color2: "#FFD100" },
  "west indies": { name: "West Indies", code: "WI", color1: "#7B002C", color2: "#FFD100" },
  "west-indies": { name: "West Indies", code: "WI", color1: "#7B002C", color2: "#FFD100" },
  "ban": { name: "Bangladesh", code: "BAN", color1: "#006A4E", color2: "#F42A41" },
  "bangladesh": { name: "Bangladesh", code: "BAN", color1: "#006A4E", color2: "#F42A41" },
  "sl": { name: "Sri Lanka", code: "SL", color1: "#1A365D", color2: "#F59E0B" },
  "sri lanka": { name: "Sri Lanka", code: "SL", color1: "#1A365D", color2: "#F59E0B" },
  "sri-lanka": { name: "Sri Lanka", code: "SL", color1: "#1A365D", color2: "#F59E0B" },
  "afg": { name: "Afghanistan", code: "AFG", color1: "#1F2937", color2: "#DC2626" },
  "afghanistan": { name: "Afghanistan", code: "AFG", color1: "#1F2937", color2: "#DC2626" },
  "ire": { name: "Ireland", code: "IRE", color1: "#16A34A", color2: "#FFFFFF" },
  "ireland": { name: "Ireland", code: "IRE", color1: "#16A34A", color2: "#FFFFFF" },
  "zim": { name: "Zimbabwe", code: "ZIM", color1: "#DC2626", color2: "#FACC15" },
  "zimbabwe": { name: "Zimbabwe", code: "ZIM", color1: "#DC2626", color2: "#FACC15" },
  "csk": { name: "Chennai Super Kings", code: "CSK", color1: "#FFFF00", color2: "#0081E9" },
  "mi": { name: "Mumbai Indians", code: "MI", color1: "#004BA0", color2: "#D1AB3E" },
  "rcb": { name: "Royal Challengers Bengaluru", code: "RCB", color1: "#2B2A29", color2: "#EC1C24" },
  "kkr": { name: "Kolkata Knight Riders", code: "KKR", color1: "#3A225D", color2: "#F7D54E" },
  "lq": { name: "Lahore Qalandars", code: "LQ", color1: "#008000", color2: "#FF0000" },
  "kk": { name: "Karachi Kings", code: "KK", color1: "#004BA0", color2: "#E31E24" },
  "six": { name: "Sydney Sixers", code: "SIX", color1: "#E2007A", color2: "#FFFFFF" },
  "sco": { name: "Perth Scorchers", code: "SCO", color1: "#F47920", color2: "#000000" }
};
var DATA_DIR3 = path3.resolve(process.cwd(), "data");
var ACTIVE_MATCH_FILE = path3.join(DATA_DIR3, "active-match.json");
var MATCH_HISTORY_FILE = path3.join(DATA_DIR3, "match-history.json");
var DEFAULT_MATCH_TRIGGERS = [
  {
    id: "trigger_wicket",
    name: "Wicket Falls",
    category: "wicket",
    enabledGlobally: true,
    titleTemplate: "\u{1F6A8} WICKET FALLS: {{bowler}} strikes!",
    descriptionTemplate: "{{player}} is dismissed for {{score}} runs! {{teamScore}}",
    sound: "wicket",
    priority: "high",
    badgeColor: "#e11d48"
  },
  {
    id: "trigger_double_century",
    name: "Double Century / 150+ Runs",
    category: "double_century",
    enabledGlobally: true,
    titleTemplate: "\u{1F451} LEGENDARY LANDMARK: {{player}} 200*!",
    descriptionTemplate: "{{player}} achieves an unforgettable double century! Masterclass batting!",
    sound: "century",
    priority: "high",
    badgeColor: "#7c3aed"
  },
  {
    id: "trigger_century",
    name: "Century (100 Runs)",
    category: "century",
    enabledGlobally: true,
    titleTemplate: "\u{1F3CF} CENTURY FOR {{player}} (100*)!",
    descriptionTemplate: "{{player}} brings up a sublime hundred off {{balls}} balls! Standing ovation!",
    sound: "century",
    priority: "high",
    badgeColor: "#f59e0b"
  },
  {
    id: "trigger_fifty",
    name: "Half-Century (50 Runs)",
    category: "fifty",
    enabledGlobally: true,
    titleTemplate: "\u2B50 FIFTY UP: {{player}} (50*)",
    descriptionTemplate: "Crucial half-century reached in {{balls}} balls! {{teamScore}}",
    sound: "fifty",
    priority: "medium",
    badgeColor: "#eab308"
  },
  {
    id: "trigger_thirty",
    name: "30 Runs Milestone",
    category: "thirty",
    enabledGlobally: true,
    titleTemplate: "\u26A1 QUICKFIRE 30*: {{player}}",
    descriptionTemplate: "{{player}} crosses 30 runs in quick time, shifting momentum! {{teamScore}}",
    sound: "fifty",
    priority: "low",
    badgeColor: "#38bdf8"
  },
  {
    id: "trigger_five_wickets",
    name: "5-Wicket Haul (5W)",
    category: "five_wickets",
    enabledGlobally: true,
    titleTemplate: "\u{1F525} 5-WICKET HAUL FOR {{bowler}} (5W)!",
    descriptionTemplate: "{{bowler}} delivers a devastating bowling masterclass with 5 wickets! Figures: {{bowlerFigures}}",
    sound: "five_wickets",
    priority: "high",
    badgeColor: "#10b981"
  },
  {
    id: "trigger_three_wickets",
    name: "3-Wicket / 4-Wicket Haul",
    category: "three_wickets",
    enabledGlobally: true,
    titleTemplate: "\u{1F3AF} 3-WICKET SPELL: {{bowler}} Strikes Again!",
    descriptionTemplate: "{{bowler}} dismantles the opposition with 3 key wickets! Figures: {{bowlerFigures}}",
    sound: "wicket",
    priority: "medium",
    badgeColor: "#059669"
  },
  {
    id: "trigger_maiden",
    name: "Maiden Over Bowled",
    category: "maiden",
    enabledGlobally: true,
    titleTemplate: "\u{1F6D1} MAIDEN OVER: {{bowler}} applies relentless pressure!",
    descriptionTemplate: "6 consecutive dot balls bowled by {{bowler}}! Superb tight bowling.",
    sound: "wicket",
    priority: "low",
    badgeColor: "#64748b"
  },
  {
    id: "trigger_innings_break",
    name: "Innings Break & Target",
    category: "innings_break",
    enabledGlobally: true,
    titleTemplate: "\u23F8\uFE0F INNINGS BREAK \u2014 TARGET SET",
    descriptionTemplate: "First innings concluded at {{teamScore}}. Target: {{target}} runs.",
    sound: "innings_break",
    priority: "high",
    badgeColor: "#2563eb"
  },
  {
    id: "trigger_match_result",
    name: "Official Match Result",
    category: "match_result",
    enabledGlobally: true,
    titleTemplate: "\u{1F3C6} MATCH RESULT: Victory Confirmed!",
    descriptionTemplate: "{{statusText}} \u2014 Match officially concluded.",
    sound: "century",
    priority: "high",
    badgeColor: "#f59e0b"
  },
  {
    id: "trigger_match_starting",
    name: "Match Starting Alert",
    category: "match_starting",
    enabledGlobally: true,
    titleTemplate: "\u{1F534} MATCH STARTING NOW: {{matchTitle}}",
    descriptionTemplate: "Players are walking out to the middle. Live action underway!",
    sound: "innings_break",
    priority: "high",
    badgeColor: "#ef4444"
  },
  {
    id: "trigger_new_match",
    name: "New Match Listed on CREX",
    category: "new_match",
    enabledGlobally: true,
    titleTemplate: "\u{1F4C5} NEW MATCH LISTED: {{matchTitle}}",
    descriptionTemplate: "Added to live fixture tracker on CREX.",
    sound: "innings_break",
    priority: "medium",
    badgeColor: "#8b5cf6"
  },
  {
    id: "trigger_six",
    name: "Maximum Six (6)",
    category: "six",
    enabledGlobally: true,
    titleTemplate: "\u{1F525} MASSIVE MAXIMUM SIX!",
    descriptionTemplate: "{{player}} clears the boundary ropes with a towering 95m hit!",
    sound: "six",
    priority: "medium",
    badgeColor: "#9333ea"
  },
  {
    id: "trigger_four",
    name: "Boundary Four (4)",
    category: "four",
    enabledGlobally: true,
    titleTemplate: "\u26A1 BOUNDARY FOUR!",
    descriptionTemplate: "{{player}} pierces the infield with exquisite timing for 4!",
    sound: "four",
    priority: "low",
    badgeColor: "#0284c7"
  },
  {
    id: "trigger_tight_finish",
    name: "Tight Finish / Last Over Drama",
    category: "tight_finish",
    enabledGlobally: true,
    titleTemplate: "\u{1F525} THRILLING FINISH \u2014 DOWN TO THE WIRE!",
    descriptionTemplate: "Nail-biting climax! {{remainingRuns}} runs required from {{remainingBalls}} balls!",
    sound: "wicket",
    priority: "high",
    badgeColor: "#dc2626"
  }
];
var PRESET_MATCHES = [
  {
    id: "m_ind_aus_t20_wc",
    title: "India vs Australia",
    series: "ICC Men's T20 World Cup - Super 8",
    format: "T20",
    crexUrl: "https://crex.live/scoreboard/m88291/india-vs-australia-icc-mens-t20-world-cup",
    team1: { name: "India", code: "IND", score: "184/3 (17.4)", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/IND.png" },
    team2: { name: "Australia", code: "AUS", score: "Yet to bat", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/AUS.png" },
    status: "LIVE - India 184/3 (17.4)",
    gameState: "live",
    isLive: true,
    venue: "Daren Sammy Stadium, St Lucia",
    startTime: "Live Now"
  },
  {
    id: "m_eng_pak_t20",
    title: "England vs Pakistan",
    series: "England Tour of Pakistan - 3rd T20I",
    format: "T20",
    crexUrl: "https://crex.live/scoreboard/m77412/pakistan-vs-england-3rd-t20i",
    team1: { name: "Pakistan", code: "PAK", score: "178/7 (20.0)", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/PAK.png" },
    team2: { name: "England", code: "ENG", score: "142/4 (15.2)", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/ENG.png" },
    status: "LIVE - England need 37 runs in 28 balls",
    gameState: "live",
    isLive: true,
    venue: "Gaddafi Stadium, Lahore",
    startTime: "Live Now"
  },
  {
    id: "m_sa_ind_test",
    title: "South Africa vs India",
    series: "Freedom Trophy - 2nd Test, Day 3",
    format: "TEST",
    crexUrl: "https://crex.live/scoreboard/m66319/south-africa-vs-india-2nd-test",
    team1: { name: "South Africa", code: "SA", score: "245 & 192", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/RSA.png" },
    team2: { name: "India", code: "IND", score: "302 & 78/2 (22.1)", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/IND.png" },
    status: "LIVE - Day 3, India need 58 runs to win",
    gameState: "live",
    isLive: true,
    venue: "Newlands, Cape Town",
    startTime: "Live Now"
  },
  {
    id: "m_aus_eng_ashes",
    title: "Australia vs England",
    series: "The Ashes - 1st Test at MCG",
    format: "TEST",
    crexUrl: "https://crex.live/scoreboard/m55120/australia-vs-england-ashes-1st-test",
    team1: { name: "Australia", code: "AUS", score: "320 & 210/4", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/AUS.png" },
    team2: { name: "England", code: "ENG", score: "280", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/ENG.png" },
    status: "LIVE - Day 4, Australia lead by 250 runs",
    gameState: "live",
    isLive: true,
    venue: "Melbourne Cricket Ground, Melbourne",
    startTime: "Live Now"
  },
  {
    id: "m_nz_wi_odi",
    title: "New Zealand vs West Indies",
    series: "West Indies Tour of New Zealand - 2nd ODI",
    format: "ODI",
    crexUrl: "https://crex.live/scoreboard/m44211/new-zealand-vs-west-indies-2nd-odi",
    team1: { name: "New Zealand", code: "NZ", score: "286/6 (50.0)", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/NZ.png" },
    team2: { name: "West Indies", code: "WI", score: "194/5 (38.2)", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/WI.png" },
    status: "LIVE - West Indies need 93 runs in 70 balls",
    gameState: "live",
    isLive: true,
    venue: "Eden Park, Auckland",
    startTime: "Live Now"
  },
  {
    id: "m_csk_rcb_ipl",
    title: "Chennai Super Kings vs Royal Challengers Bengaluru",
    series: "Indian Premier League (IPL)",
    format: "T20",
    crexUrl: "https://crex.live/scoreboard/m33190/csk-vs-rcb-ipl",
    team1: { name: "Chennai Super Kings", code: "CSK", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/IND.png" },
    team2: { name: "Royal Challengers Bengaluru", code: "RCB", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/IND.png" },
    status: "Scheduled - Today, 07:30 PM IST",
    gameState: "scheduled",
    isLive: false,
    venue: "MA Chidambaram Stadium, Chennai",
    startTime: "Today, 07:30 PM IST"
  },
  {
    id: "m_mi_kkr_ipl",
    title: "Mumbai Indians vs Kolkata Knight Riders",
    series: "Indian Premier League (IPL)",
    format: "T20",
    crexUrl: "https://crex.live/scoreboard/m22081/mi-vs-kkr-ipl",
    team1: { name: "Mumbai Indians", code: "MI", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/IND.png" },
    team2: { name: "Kolkata Knight Riders", code: "KKR", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/IND.png" },
    status: "Scheduled - Tomorrow, 07:30 PM IST",
    gameState: "scheduled",
    isLive: false,
    venue: "Wankhede Stadium, Mumbai",
    startTime: "Tomorrow, 07:30 PM IST"
  },
  {
    id: "m_sixers_scorchers_bbl",
    title: "Sydney Sixers vs Perth Scorchers",
    series: "Big Bash League (BBL)",
    format: "T20",
    crexUrl: "https://crex.live/scoreboard/m11902/sixers-vs-scorchers-bbl",
    team1: { name: "Sydney Sixers", code: "SIX", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/AUS.png" },
    team2: { name: "Perth Scorchers", code: "SCO", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/AUS.png" },
    status: "Scheduled - Friday, 01:45 PM IST",
    gameState: "scheduled",
    isLive: false,
    venue: "Sydney Cricket Ground, Sydney",
    startTime: "Friday, 01:45 PM IST"
  },
  {
    id: "m_lahore_karachi_psl",
    title: "Lahore Qalandars vs Karachi Kings",
    series: "Pakistan Super League (PSL)",
    format: "T20",
    crexUrl: "https://crex.live/scoreboard/m99014/lahore-vs-karachi-psl",
    team1: { name: "Lahore Qalandars", code: "LQ", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/PAK.png" },
    team2: { name: "Karachi Kings", code: "KK", logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/PAK.png" },
    status: "Scheduled - Saturday, 08:00 PM IST",
    gameState: "scheduled",
    isLive: false,
    venue: "National Stadium, Karachi",
    startTime: "Saturday, 08:00 PM IST"
  }
];
var CrexService = class {
  constructor() {
    this.currentData = null;
    this.sseClients = /* @__PURE__ */ new Set();
    this.autoTickTimer = null;
    this.lastSavedTimestamp = 0;
    this.livePlayerPhotos = /* @__PURE__ */ new Map();
    this.customPlayerPhotos = /* @__PURE__ */ new Map();
    this.customTeamFlags = /* @__PURE__ */ new Map();
    this.matchHistory = [...CACHED_LAST_5_MATCHES];
    this.matchHighlights = /* @__PURE__ */ new Map();
    /**
     * Discovers all publicly accessible matches on CREX (Live & Upcoming)
     * Tracks newly listed matches and match status transitions
     */
    this.knownMatchIds = /* @__PURE__ */ new Set();
    this.matchStateMap = /* @__PURE__ */ new Map();
    this.loadCustomPlayerPhotosSync();
    this.init();
  }
  loadCustomPlayerPhotosSync() {
    try {
      const file = path3.join(DATA_DIR3, "custom-player-photos.json");
      if (__require("fs").existsSync(file)) {
        const parsed = JSON.parse(__require("fs").readFileSync(file, "utf-8"));
        if (parsed && typeof parsed === "object") {
          for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === "string" && v.trim()) {
              this.customPlayerPhotos.set(k, v.trim());
            }
          }
        }
      }
    } catch {
    }
    try {
      const flagFile = path3.join(DATA_DIR3, "custom-team-flags.json");
      if (__require("fs").existsSync(flagFile)) {
        const parsed = JSON.parse(__require("fs").readFileSync(flagFile, "utf-8"));
        if (parsed && typeof parsed === "object") {
          for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === "string" && v.trim()) {
              this.customTeamFlags.set(k, v.trim());
            }
          }
        }
      }
    } catch {
    }
  }
  async saveCustomPlayerPhotos() {
    try {
      await fs3.mkdir(DATA_DIR3, { recursive: true });
      const file = path3.join(DATA_DIR3, "custom-player-photos.json");
      const obj = Object.fromEntries(this.customPlayerPhotos.entries());
      await fs3.writeFile(file, JSON.stringify(obj, null, 2), "utf-8");
    } catch (err) {
      console.warn("[CrexService] Failed to save custom player photos:", err);
    }
  }
  async saveCustomTeamFlags() {
    try {
      await fs3.mkdir(DATA_DIR3, { recursive: true });
      const file = path3.join(DATA_DIR3, "custom-team-flags.json");
      const obj = Object.fromEntries(this.customTeamFlags.entries());
      await fs3.writeFile(file, JSON.stringify(obj, null, 2), "utf-8");
    } catch (err) {
      console.warn("[CrexService] Failed to save custom team flags:", err);
    }
  }
  getCustomTeamFlag(teamCodeOrName) {
    if (!teamCodeOrName) return void 0;
    const raw = teamCodeOrName.trim().toUpperCase();
    if (!raw) return void 0;
    if (this.customTeamFlags.has(raw)) return this.customTeamFlags.get(raw);
    const norm = normalizeTeamCode(raw);
    if (norm && this.customTeamFlags.has(norm)) return this.customTeamFlags.get(norm);
    return void 0;
  }
  getAllCustomMedia() {
    return {
      players: Object.fromEntries(this.customPlayerPhotos.entries()),
      teams: Object.fromEntries(this.customTeamFlags.entries())
    };
  }
  async setCustomTeamFlag(teamCode, logoUrl, teamName, role) {
    const state = this.currentData?.state || null;
    const cleanUrl = (logoUrl || "").trim();
    const resolvedCode = (teamCode || (role === "bowling" ? state?.bowlingTeam?.code : state?.battingTeam?.code) || "").trim().toUpperCase();
    const resolvedName = (teamName || (role === "bowling" ? state?.bowlingTeam?.name : state?.battingTeam?.name) || "").trim().toUpperCase();
    const normCode = resolvedCode ? normalizeTeamCode(resolvedCode) : "";
    const keys = [resolvedCode, normCode, resolvedName].filter(Boolean);
    for (const k of keys) {
      if (cleanUrl) {
        this.customTeamFlags.set(k, cleanUrl);
      } else {
        this.customTeamFlags.delete(k);
      }
    }
    await this.saveCustomTeamFlags();
    if (state) {
      const batNorm = normalizeTeamCode(state.battingTeam.code || state.battingTeam.name || "");
      const bowlNorm = normalizeTeamCode(state.bowlingTeam.code || state.bowlingTeam.name || "");
      if (role === "batting" || normCode && batNorm === normCode) {
        state.battingTeam.logoUrl = cleanUrl || `/api/team/flag/${encodeURIComponent(batNorm || "CRX")}`;
      }
      if (role === "bowling" || normCode && bowlNorm === normCode) {
        state.bowlingTeam.logoUrl = cleanUrl || `/api/team/flag/${encodeURIComponent(bowlNorm || "CRX")}`;
      }
      this.enrichPlayerImages(state);
      state.lastUpdated = Date.now();
      await this.saveToDisk();
      this.broadcastUpdate();
    }
    return state;
  }
  getCustomPlayerPhoto(name, team) {
    if (!name) return void 0;
    const clean = normalizePlayerName(name);
    if (!clean) return void 0;
    if (team) {
      const teamCode = normalizeTeamCode(team);
      if (teamCode) {
        const teamKey = `${teamCode}:${clean}`;
        if (this.customPlayerPhotos.has(teamKey)) {
          return this.customPlayerPhotos.get(teamKey);
        }
      }
    }
    return this.customPlayerPhotos.get(clean);
  }
  async setCustomPlayerPhoto(role, imageUrl, playerName, teamCode) {
    const state = this.currentData?.state || null;
    const targetPlayer = role === "striker" ? state?.striker : role === "nonStriker" ? state?.nonStriker : role === "bowler" ? state?.currentBowler : void 0;
    const resolvedName = (playerName || targetPlayer?.name || "").trim();
    const resolvedTeam = (teamCode || (role === "bowler" ? state?.bowlingTeam?.code : state?.battingTeam?.code) || "").trim();
    const cleanUrl = (imageUrl || "").trim();
    if (resolvedName) {
      const cleanName = normalizePlayerName(resolvedName);
      const normTeam = resolvedTeam ? normalizeTeamCode(resolvedTeam) : "";
      if (cleanUrl) {
        this.customPlayerPhotos.set(cleanName, cleanUrl);
        if (normTeam) {
          this.customPlayerPhotos.set(`${normTeam}:${cleanName}`, cleanUrl);
        }
      } else {
        this.customPlayerPhotos.delete(cleanName);
        if (normTeam) {
          this.customPlayerPhotos.delete(`${normTeam}:${cleanName}`);
        }
      }
      await this.saveCustomPlayerPhotos();
    }
    if (state) {
      const cleanNormName = normalizePlayerName(resolvedName);
      const applyOrClear = (p) => {
        if (!p) return;
        if (targetPlayer === p || cleanNormName && normalizePlayerName(p.name) === cleanNormName) {
          if (cleanUrl) p.imageUrl = cleanUrl;
          else delete p.imageUrl;
        }
      };
      applyOrClear(state.striker);
      applyOrClear(state.nonStriker);
      applyOrClear(state.currentBowler);
      [state.scorecards?.firstInnings, state.scorecards?.secondInnings].forEach((inn) => {
        inn?.batting?.forEach(applyOrClear);
        inn?.bowling?.forEach(applyOrClear);
      });
      this.enrichPlayerImages(state);
      state.lastUpdated = Date.now();
      await this.saveToDisk();
      this.broadcastUpdate();
    }
    return state;
  }
  registerPlayerPhoto(name, url, team) {
    if (!name || !url) return;
    const clean = normalizePlayerName(name);
    if (clean.length > 1) {
      this.livePlayerPhotos.set(clean, url);
      if (team) {
        const teamCode = normalizeTeamCode(team);
        if (teamCode) {
          this.livePlayerPhotos.set(`${teamCode}:${clean}`, url);
        }
      }
    }
  }
  getPlayerPhoto(name, team) {
    if (!name) return void 0;
    const clean = normalizePlayerName(name);
    if (!clean) return void 0;
    if (team) {
      const teamCode = normalizeTeamCode(team);
      if (teamCode) {
        const teamKey = `${teamCode}:${clean}`;
        if (this.livePlayerPhotos.has(teamKey)) {
          return this.livePlayerPhotos.get(teamKey);
        }
      }
    }
    if (this.livePlayerPhotos.has(clean)) {
      return this.livePlayerPhotos.get(clean);
    }
    for (const [k, v] of this.livePlayerPhotos.entries()) {
      if (k.includes(":")) {
        const [kTeam, kName] = k.split(":");
        if (team && normalizeTeamCode(team) !== kTeam) {
          continue;
        }
        if (kName === clean || clean.length > 5 && kName.includes(clean)) {
          return v;
        }
      } else if (k === clean) {
        return v;
      }
    }
    return void 0;
  }
  async init() {
    try {
      await fs3.mkdir(DATA_DIR3, { recursive: true });
      const exists = await fs3.stat(ACTIVE_MATCH_FILE).then(() => true).catch(() => false);
      if (exists) {
        const raw = await fs3.readFile(ACTIVE_MATCH_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed.matchState) {
          this.currentData = {
            config: {
              activeMatchId: parsed.activeMatchId || "m_ind_aus_t20_wc",
              crexUrl: parsed.crexUrl || "https://crex.live/scoreboard/m88291",
              crexMatchId: parsed.crexMatchId || "m88291",
              matchTitle: parsed.matchTitle || parsed.matchState.title,
              connectedAt: parsed.connectedAt || Date.now(),
              lastSyncedAt: parsed.lastSyncedAt || Date.now(),
              syncIntervalMs: parsed.syncIntervalMs || 3e3,
              isAutoSyncEnabled: parsed.isAutoSyncEnabled ?? true,
              dataSourceMode: parsed.dataSourceMode === "manual" || parsed.isAutoSyncEnabled === false ? "manual" : "auto",
              syncStatus: parsed.syncStatus || (parsed.dataSourceMode === "manual" || parsed.isAutoSyncEnabled === false ? "manual" : "ok"),
              syncError: parsed.syncError,
              lastSuccessfulSyncAt: parsed.lastSuccessfulSyncAt || parsed.lastSyncedAt,
              connectedBy: parsed.connectedBy || "Admin Studio",
              triggers: (() => {
                const existing = parsed.triggers || DEFAULT_MATCH_TRIGGERS;
                const merged = [...existing];
                DEFAULT_MATCH_TRIGGERS.forEach((dt) => {
                  if (!merged.some((t) => t.id === dt.id)) {
                    merged.push(dt);
                  }
                });
                return merged;
              })()
            },
            state: parsed.matchState
          };
          if (this.currentData?.state) {
            this.enrichPlayerImages(this.currentData.state);
          }
        }
      }
      try {
        const histExists = await fs3.stat(MATCH_HISTORY_FILE).then(() => true).catch(() => false);
        if (histExists) {
          const histRaw = await fs3.readFile(MATCH_HISTORY_FILE, "utf-8");
          const parsed = JSON.parse(histRaw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.matchHistory = parsed;
          }
        } else {
          await fs3.writeFile(MATCH_HISTORY_FILE, JSON.stringify(CACHED_LAST_5_MATCHES, null, 2));
        }
      } catch (e) {
        console.warn("Error reading match history cache:", e);
      }
    } catch (err) {
      console.error("Error initializing CrexService:", err);
    }
    this.startLiveEngine();
  }
  getMatchHistory() {
    return this.matchHistory;
  }
  addCompletedMatch(match) {
    this.matchHistory = [match, ...this.matchHistory.filter((m) => m.id !== match.id)].slice(0, 5);
    fs3.writeFile(MATCH_HISTORY_FILE, JSON.stringify(this.matchHistory, null, 2)).catch(() => {
    });
  }
  getCommentaryFeed(limit = 40) {
    const state = this.currentData?.state;
    if (!state) {
      return {
        items: []
      };
    }
    const currentScore = `${state.battingTeam.shortName || state.battingTeam.code} ${state.battingTeam.score.runs}/${state.battingTeam.score.wickets} (${state.battingTeam.score.overs}.${state.battingTeam.score.balls})`;
    const items = (state.recentBalls || []).map((ball) => {
      let tag = "RUN";
      if (ball.isWicket) tag = "WICKET";
      else if (ball.isSix) tag = "SIX";
      else if (ball.isFour) tag = "FOUR";
      else if (ball.runs === 0) tag = "DOT";
      let milestoneTitle;
      let isMilestone = false;
      const commentaryLower = (ball.commentary || "").toLowerCase();
      if (commentaryLower.includes("century") || commentaryLower.includes("fifty") || commentaryLower.includes("50 runs") || commentaryLower.includes("100 runs") || commentaryLower.includes("5-wicket") || commentaryLower.includes("haul")) {
        isMilestone = true;
        tag = "MILESTONE";
        if (commentaryLower.includes("century") || commentaryLower.includes("100")) {
          milestoneTitle = "100* Century";
        } else if (commentaryLower.includes("fifty") || commentaryLower.includes("50")) {
          milestoneTitle = "50* Half-Century";
        } else if (commentaryLower.includes("5-wicket") || commentaryLower.includes("5w")) {
          milestoneTitle = "5W Haul";
        }
      }
      return {
        id: ball.id,
        ballNumber: ball.ballNumber,
        overNumber: ball.overNumber,
        ballInOver: ball.ballInOver,
        runs: ball.runs,
        isWicket: ball.isWicket,
        wicketType: ball.wicketType,
        isFour: ball.isFour,
        isSix: ball.isSix,
        isExtra: ball.isExtra,
        extraType: ball.extraType,
        isMilestone,
        milestoneTitle,
        batsmanName: ball.batsmanName,
        bowlerName: ball.bowlerName,
        commentary: ball.commentary,
        timestamp: ball.timestamp,
        teamScore: currentScore,
        tag
      };
    });
    return {
      matchId: state.matchId,
      matchTitle: state.title,
      statusText: state.statusText,
      currentScore,
      items: items.slice(0, limit)
    };
  }
  captureHighlightsFromState(state) {
    if (!state || !state.matchId) return;
    const matchId = state.matchId;
    const existing = this.matchHighlights.get(matchId) || [];
    const byKey = /* @__PURE__ */ new Map();
    for (const item of existing) {
      byKey.set(`${item.type}:${item.innings}:${item.ballNumber || item.id}`, item);
    }
    const currentScore = `${state.battingTeam.shortName || state.battingTeam.code} ${state.battingTeam.score.runs}/${state.battingTeam.score.wickets}`;
    const teamCode = state.battingTeam.shortName || state.battingTeam.code;
    for (const ball of state.recentBalls || []) {
      const type = ball.isWicket ? "wicket" : ball.isSix ? "six" : ball.isFour ? "four" : null;
      if (!type) continue;
      const dedupeKey = `${type}:${state.currentInnings}:${ball.ballNumber || ball.id}`;
      if (!byKey.has(dedupeKey)) {
        byKey.set(dedupeKey, {
          id: ball.id || `hl-${matchId}-${type}-${ball.ballNumber || Date.now()}`,
          matchId,
          innings: state.currentInnings,
          type,
          ballNumber: ball.ballNumber || `${state.battingTeam.score.overs}.${state.battingTeam.score.balls}`,
          runs: ball.runs ?? (type === "six" ? 6 : type === "four" ? 4 : 0),
          batsmanName: ball.batsmanName || state.striker?.name || "Batter",
          bowlerName: ball.bowlerName || state.currentBowler?.name || "Bowler",
          wicketType: ball.wicketType,
          teamCode,
          teamScore: currentScore,
          commentary: ball.commentary || (type === "wicket" ? `Wicket! ${ball.batsmanName || "Batter"} dismissed` : type === "six" ? `Maximum SIX by ${ball.batsmanName || "Batter"}` : `Crisp FOUR by ${ball.batsmanName || "Batter"}`),
          timestamp: ball.timestamp || Date.now()
        });
      }
    }
    const captureFow = (innings, fowList, scTeamCode) => {
      if (!Array.isArray(fowList)) return;
      for (const fow of fowList) {
        if (!fow.playerOut) continue;
        const dedupeKey = `wicket:${innings}:${fow.over || `fow-${fow.wicketNumber}`}`;
        if (!byKey.has(dedupeKey)) {
          byKey.set(dedupeKey, {
            id: `hl-fow-${matchId}-${innings}-${fow.wicketNumber}-${fow.over || "ov"}`,
            matchId,
            innings,
            type: "wicket",
            ballNumber: fow.over || "-",
            runs: 0,
            batsmanName: fow.playerOut,
            bowlerName: state.currentBowler?.shortName || state.currentBowler?.name || "",
            teamCode: scTeamCode || teamCode,
            teamScore: `${scTeamCode || teamCode} ${fow.score}/${fow.wicketNumber}`,
            commentary: `Wicket #${fow.wicketNumber}: ${fow.playerOut} dismissed at ${fow.score}/${fow.wicketNumber}`,
            timestamp: state.lastUpdated || Date.now()
          });
        }
      }
    };
    captureFow(1, state.scorecards?.firstInnings?.fallOfWickets, state.scorecards?.firstInnings?.teamCode);
    captureFow(2, state.scorecards?.secondInnings?.fallOfWickets, state.scorecards?.secondInnings?.teamCode);
    const sorted = Array.from(byKey.values()).sort((a, b) => b.timestamp - a.timestamp).slice(0, 60);
    this.matchHighlights.set(matchId, sorted);
  }
  getMatchHighlights(limit = 30) {
    const state = this.currentData?.state;
    if (!state) {
      return { items: [] };
    }
    this.captureHighlightsFromState(state);
    const items = (this.matchHighlights.get(state.matchId) || []).slice(0, limit);
    return {
      matchId: state.matchId,
      matchTitle: state.title,
      items
    };
  }
  // Ensures striker, non-striker, bowler, and all scorecard rows have verified photos & IDs, and team flags are dynamic
  enrichPlayerImages(state) {
    if (!state) return;
    const batTeamCode = normalizeTeamCode(state.battingTeam.code || state.battingTeam.name || "CRX");
    const bowlTeamCode = normalizeTeamCode(state.bowlingTeam.code || state.bowlingTeam.name || "CRX");
    const customBatFlag = this.getCustomTeamFlag(batTeamCode) || this.getCustomTeamFlag(state.battingTeam.name);
    if (customBatFlag) {
      state.battingTeam.logoUrl = customBatFlag;
    } else if (!state.battingTeam.logoUrl || state.battingTeam.logoUrl.includes("icc-cricket.com")) {
      state.battingTeam.logoUrl = `/api/team/flag/${encodeURIComponent(batTeamCode)}`;
    }
    const customBowlFlag = this.getCustomTeamFlag(bowlTeamCode) || this.getCustomTeamFlag(state.bowlingTeam.name);
    if (customBowlFlag) {
      state.bowlingTeam.logoUrl = customBowlFlag;
    } else if (!state.bowlingTeam.logoUrl || state.bowlingTeam.logoUrl.includes("icc-cricket.com")) {
      state.bowlingTeam.logoUrl = `/api/team/flag/${encodeURIComponent(bowlTeamCode)}`;
    }
    const customStrikerPhoto = this.getCustomPlayerPhoto(state.striker.name, batTeamCode);
    const liveStrikerPhoto = this.getPlayerPhoto(state.striker.name, batTeamCode);
    const strikerProfile = resolvePlayerProfile(state.striker.playerId, state.striker.name, batTeamCode);
    if (customStrikerPhoto) {
      state.striker.imageUrl = customStrikerPhoto;
    } else if (state.striker.imageUrl && state.striker.imageUrl.startsWith("/api/player/uploaded/")) {
    } else if (liveStrikerPhoto) {
      state.striker.imageUrl = liveStrikerPhoto;
    } else if (strikerProfile?.imageUrl) {
      state.striker.playerId = strikerProfile.id;
      state.striker.imageUrl = strikerProfile.imageUrl;
      state.striker.jerseyNumber = strikerProfile.jerseyNumber;
    }
    if (!state.striker.imageUrl || state.striker.imageUrl.includes("generic/male")) {
      state.striker.imageUrl = `/api/player/photo?name=${encodeURIComponent(state.striker.name)}&team=${encodeURIComponent(batTeamCode)}`;
    }
    const customNonStrikerPhoto = this.getCustomPlayerPhoto(state.nonStriker.name, batTeamCode);
    const liveNonStrikerPhoto = this.getPlayerPhoto(state.nonStriker.name, batTeamCode);
    const nonStrikerProfile = resolvePlayerProfile(state.nonStriker.playerId, state.nonStriker.name, batTeamCode);
    if (customNonStrikerPhoto) {
      state.nonStriker.imageUrl = customNonStrikerPhoto;
    } else if (state.nonStriker.imageUrl && state.nonStriker.imageUrl.startsWith("/api/player/uploaded/")) {
    } else if (liveNonStrikerPhoto) {
      state.nonStriker.imageUrl = liveNonStrikerPhoto;
    } else if (nonStrikerProfile?.imageUrl) {
      state.nonStriker.playerId = nonStrikerProfile.id;
      state.nonStriker.imageUrl = nonStrikerProfile.imageUrl;
      state.nonStriker.jerseyNumber = nonStrikerProfile.jerseyNumber;
    }
    if (!state.nonStriker.imageUrl || state.nonStriker.imageUrl.includes("generic/male")) {
      state.nonStriker.imageUrl = `/api/player/photo?name=${encodeURIComponent(state.nonStriker.name)}&team=${encodeURIComponent(batTeamCode)}`;
    }
    const customBowlerPhoto = this.getCustomPlayerPhoto(state.currentBowler.name, bowlTeamCode);
    const liveBowlerPhoto = this.getPlayerPhoto(state.currentBowler.name, bowlTeamCode);
    const bowlerProfile = resolvePlayerProfile(state.currentBowler.playerId, state.currentBowler.name, bowlTeamCode);
    if (customBowlerPhoto) {
      state.currentBowler.imageUrl = customBowlerPhoto;
    } else if (state.currentBowler.imageUrl && state.currentBowler.imageUrl.startsWith("/api/player/uploaded/")) {
    } else if (liveBowlerPhoto) {
      state.currentBowler.imageUrl = liveBowlerPhoto;
    } else if (bowlerProfile?.imageUrl) {
      state.currentBowler.playerId = bowlerProfile.id;
      state.currentBowler.imageUrl = bowlerProfile.imageUrl;
      state.currentBowler.jerseyNumber = bowlerProfile.jerseyNumber;
    }
    if (!state.currentBowler.imageUrl || state.currentBowler.imageUrl.includes("generic/male")) {
      state.currentBowler.imageUrl = `/api/player/photo?name=${encodeURIComponent(state.currentBowler.name)}&team=${encodeURIComponent(bowlTeamCode)}`;
    }
    [state.scorecards?.firstInnings, state.scorecards?.secondInnings].forEach((innings) => {
      if (!innings) return;
      const inningsBatTeamCode = normalizeTeamCode(innings.teamCode || innings.teamName || batTeamCode);
      const inningsBowlTeamCode = inningsBatTeamCode === batTeamCode ? bowlTeamCode : batTeamCode;
      innings.batting.forEach((b) => {
        const customPhoto = this.getCustomPlayerPhoto(b.name, inningsBatTeamCode);
        const livePhoto = this.getPlayerPhoto(b.name, inningsBatTeamCode);
        const p = resolvePlayerProfile(b.playerId, b.name, inningsBatTeamCode);
        if (customPhoto) {
          b.imageUrl = customPhoto;
        } else if (b.imageUrl && b.imageUrl.startsWith("/api/player/uploaded/")) {
        } else if (livePhoto) {
          b.imageUrl = livePhoto;
        } else if (p?.imageUrl) {
          b.imageUrl = p.imageUrl;
        } else if (!b.imageUrl || b.imageUrl.includes("icc-cricket.com") || b.imageUrl.includes("generic/male")) {
          b.imageUrl = `/api/player/photo?name=${encodeURIComponent(b.name)}&team=${encodeURIComponent(inningsBatTeamCode)}`;
        }
      });
      innings.bowling.forEach((bw) => {
        const customPhoto = this.getCustomPlayerPhoto(bw.name, inningsBowlTeamCode);
        const livePhoto = this.getPlayerPhoto(bw.name, inningsBowlTeamCode);
        const p = resolvePlayerProfile(bw.playerId, bw.name, inningsBowlTeamCode);
        if (customPhoto) {
          bw.imageUrl = customPhoto;
        } else if (bw.imageUrl && bw.imageUrl.startsWith("/api/player/uploaded/")) {
        } else if (livePhoto) {
          bw.imageUrl = livePhoto;
        } else if (p?.imageUrl) {
          bw.imageUrl = p.imageUrl;
        } else if (!bw.imageUrl || bw.imageUrl.includes("icc-cricket.com") || bw.imageUrl.includes("generic/male")) {
          bw.imageUrl = `/api/player/photo?name=${encodeURIComponent(bw.name)}&team=${encodeURIComponent(inningsBowlTeamCode)}`;
        }
      });
    });
  }
  getActiveMatch() {
    if (!this.currentData) {
      return { config: null, matchState: null };
    }
    return {
      config: this.currentData.config,
      matchState: this.currentData.state
    };
  }
  async saveToDisk() {
    if (!this.currentData) return;
    try {
      await fs3.writeFile(
        ACTIVE_MATCH_FILE,
        JSON.stringify(
          {
            ...this.currentData.config,
            matchState: this.currentData.state
          },
          null,
          2
        ),
        "utf-8"
      );
      this.lastSavedTimestamp = Date.now();
    } catch (err) {
      console.error("Failed to save active match to disk:", err);
    }
  }
  subscribeSSE(client) {
    this.sseClients.add(client);
    const active = this.getActiveMatch();
    client(JSON.stringify(active));
    return () => {
      this.sseClients.delete(client);
    };
  }
  getTriggers() {
    return this.currentData?.config.triggers || DEFAULT_MATCH_TRIGGERS;
  }
  async updateTriggers(triggers) {
    if (this.currentData?.config) {
      this.currentData.config.triggers = triggers;
      await this.saveToDisk();
      this.broadcastUpdate();
    }
    return triggers;
  }
  async broadcastCustomTrigger(title, message, priority = "high", sound = "wicket") {
    if (!this.currentData?.state) return;
    const state = this.currentData.state;
    const bat = state.battingTeam;
    state.notificationAlert = {
      id: "notif-custom-" + Date.now(),
      type: "custom",
      title: title || "MATCH ANNOUNCEMENT",
      description: message,
      timestamp: Date.now(),
      metadata: {
        teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`
      }
    };
    state.lastUpdated = Date.now();
    await this.saveToDisk();
    this.broadcastUpdate();
  }
  broadcastUpdate() {
    const active = this.getActiveMatch();
    if (active.matchState) {
      this.captureHighlightsFromState(active.matchState);
    }
    const payload = JSON.stringify(active);
    for (const client of this.sseClients) {
      try {
        client(payload);
      } catch {
        this.sseClients.delete(client);
      }
    }
    if (active.matchState?.notificationAlert) {
      const alert = active.matchState.notificationAlert;
      fcmService.sendMatchPushNotification({
        title: alert.title,
        body: alert.description,
        eventType: alert.type,
        matchId: active.matchState.matchId,
        matchTitle: active.matchState.title,
        notificationId: alert.id
      }).catch((err) => {
        console.debug("[FCM] Push dispatch notice:", err);
      });
    }
  }
  /**
   * Admin connects a CREX match URL or ID.
   * Persists server-side in data/active-match.json and propagates to Android, OBS, Broadcast, Studio.
   */
  async connectMatch(crexUrlOrId, connectedBy = "Admin Studio") {
    const cleanInput = crexUrlOrId.trim();
    let matchId = "m_" + Math.random().toString(36).substring(2, 8);
    let crexMatchId = cleanInput;
    const preset = PRESET_MATCHES.find((p) => p.id === cleanInput || p.crexUrl === cleanInput || cleanInput.includes(p.id));
    if (preset) {
      return this.connectPresetMatch(preset.id, connectedBy);
    }
    let fetchedState = null;
    let liveSyncSucceeded = false;
    if (cleanInput.startsWith("http://") || cleanInput.startsWith("https://")) {
      try {
        fetchedState = await this.scrapeCrexMatch(cleanInput, true);
        liveSyncSucceeded = Boolean(fetchedState);
      } catch (e) {
        console.warn("CREX direct scraper warning, building verified state:", e);
      }
    }
    if (!fetchedState) {
      fetchedState = this.buildVerifiedFallbackMatch(cleanInput);
    }
    this.enrichPlayerImages(fetchedState);
    const isHttpUrl = cleanInput.startsWith("http://") || cleanInput.startsWith("https://");
    const config = {
      activeMatchId: fetchedState.matchId,
      crexUrl: cleanInput.startsWith("http") ? cleanInput : `https://crex.live/scoreboard/${cleanInput}`,
      crexMatchId: fetchedState.crexMatchId || cleanInput,
      matchTitle: fetchedState.title,
      connectedAt: Date.now(),
      lastSyncedAt: Date.now(),
      syncIntervalMs: 3e3,
      isAutoSyncEnabled: true,
      dataSourceMode: "auto",
      syncStatus: isHttpUrl && !liveSyncSucceeded ? "failed" : "ok",
      syncError: isHttpUrl && !liveSyncSucceeded ? "Sync band hai, Manual mode on karein." : void 0,
      lastSuccessfulSyncAt: liveSyncSucceeded ? Date.now() : void 0,
      connectedBy,
      triggers: this.currentData?.config.triggers || DEFAULT_MATCH_TRIGGERS
    };
    this.currentData = {
      config,
      state: fetchedState
    };
    await this.saveToDisk();
    this.broadcastUpdate();
    return fetchedState;
  }
  async connectPresetMatch(presetId, connectedBy = "Admin Studio") {
    let state;
    if (presetId === "m_eng_pak_t20") {
      state = this.buildPakEngMatch();
    } else if (presetId === "m_sa_ind_test") {
      state = this.buildSaIndTestMatch();
    } else if (presetId === "m_aus_eng_ashes") {
      state = this.buildAshesMatch();
    } else {
      state = this.buildIndAusMatch();
    }
    this.enrichPlayerImages(state);
    const config = {
      activeMatchId: state.matchId,
      crexUrl: state.crexUrl || `https://crex.live/scoreboard/${presetId}`,
      crexMatchId: state.crexMatchId || presetId,
      matchTitle: state.title,
      connectedAt: Date.now(),
      lastSyncedAt: Date.now(),
      syncIntervalMs: 3e3,
      isAutoSyncEnabled: true,
      dataSourceMode: "auto",
      syncStatus: "ok",
      lastSuccessfulSyncAt: Date.now(),
      connectedBy,
      triggers: this.currentData?.config.triggers || DEFAULT_MATCH_TRIGGERS
    };
    this.currentData = { config, state };
    await this.saveToDisk();
    this.broadcastUpdate();
    return state;
  }
  async disconnectMatch() {
    this.currentData = null;
    try {
      await fs3.writeFile(ACTIVE_MATCH_FILE, JSON.stringify({ activeMatchId: null, matchState: null }, null, 2));
    } catch (err) {
      console.error("Error clearing active match:", err);
    }
    this.broadcastUpdate();
  }
  setAutoSync(enabled) {
    void this.setDataSourceMode(enabled ? "auto" : "manual");
  }
  async setDataSourceMode(mode) {
    if (!this.currentData || !this.currentData.state) {
      const initialState = this.buildIndAusMatch();
      this.enrichPlayerImages(initialState);
      this.currentData = {
        config: {
          activeMatchId: initialState.matchId,
          crexUrl: "",
          crexMatchId: "",
          matchTitle: initialState.title,
          connectedAt: Date.now(),
          lastSyncedAt: Date.now(),
          syncIntervalMs: 3e3,
          isAutoSyncEnabled: mode === "auto",
          dataSourceMode: mode,
          syncStatus: mode === "manual" ? "manual" : "ok",
          connectedBy: "Admin Studio",
          triggers: DEFAULT_MATCH_TRIGGERS
        },
        state: initialState
      };
    } else {
      this.currentData.config.dataSourceMode = mode;
      this.currentData.config.isAutoSyncEnabled = mode === "auto";
      if (mode === "manual") {
        this.currentData.config.syncStatus = "manual";
        delete this.currentData.config.syncError;
      } else {
        this.currentData.config.syncStatus = "ok";
        delete this.currentData.config.syncError;
      }
    }
    await this.saveToDisk();
    this.broadcastUpdate();
    if (mode === "auto") {
      void this.tryAutoSyncOnce();
    }
    return this.currentData.config;
  }
  async tryAutoSyncOnce() {
    if (!this.currentData || !this.currentData.state) {
      return { success: false, error: "No active match" };
    }
    const config = this.currentData.config;
    if (config.dataSourceMode === "manual" || !config.isAutoSyncEnabled) {
      return { success: false, error: "Manual mode active" };
    }
    if (config.crexUrl && config.crexUrl.startsWith("http")) {
      try {
        const fresh = await this.scrapeCrexMatch(config.crexUrl, true);
        if (fresh && fresh.battingTeam && fresh.battingTeam.score) {
          const prev = this.currentData.state;
          if (prev.matchId) {
            fresh.matchId = prev.matchId;
          }
          const prevRuns = Number(prev.battingTeam?.score?.runs || 0);
          const currRuns = Number(fresh.battingTeam.score.runs || 0);
          const prevWkts = Number(prev.battingTeam?.score?.wickets || 0);
          const currWkts = Number(fresh.battingTeam.score.wickets || 0);
          const prevTotalBalls = Number(prev.battingTeam?.score?.overs || 0) * 6 + Number(prev.battingTeam?.score?.balls || 0);
          const currTotalBalls = Number(fresh.battingTeam.score.overs || 0) * 6 + Number(fresh.battingTeam.score.balls || 0);
          const dRuns = currRuns - prevRuns;
          const dWkts = currWkts - prevWkts;
          const dBalls = currTotalBalls - prevTotalBalls;
          const existingBalls = Array.isArray(prev.recentBalls) ? prev.recentBalls : [];
          if (dRuns === 0 && dWkts === 0 && dBalls === 0) {
            fresh.recentBalls = existingBalls;
            if (prev.notificationAlert) {
              fresh.notificationAlert = prev.notificationAlert;
            }
          } else if (dWkts >= 0 && dWkts <= 1 && dRuns >= 0 && dRuns <= 7 && dBalls >= 0 && dBalls <= 2) {
            const isWicket = dWkts === 1;
            const isSix = !isWicket && dRuns === 6;
            const isFour = !isWicket && dRuns === 4;
            const batsmanName = fresh.striker?.shortName || fresh.striker?.name || prev.striker?.name || "Batter";
            const bowlerName = fresh.currentBowler?.shortName || fresh.currentBowler?.name || prev.currentBowler?.name || "Bowler";
            const ov = fresh.battingTeam.score.overs;
            const bl = fresh.battingTeam.score.balls;
            const inferredBall = {
              id: `live_${Date.now()}_${ov}_${bl}_${dRuns}_${dWkts}`,
              ballNumber: `${ov}.${bl}`,
              overNumber: ov,
              ballInOver: bl,
              runs: isWicket ? 0 : dRuns,
              isWicket,
              isFour,
              isSix,
              isExtra: false,
              batsmanName,
              bowlerName,
              commentary: isWicket ? `WICKET! ${batsmanName} dismissed.` : isSix ? `SIX! ${batsmanName} hits it over the boundary!` : isFour ? `FOUR! ${batsmanName} sends it to the boundary!` : dRuns === 0 ? `Dot ball.` : `${batsmanName} scores ${dRuns} run${dRuns === 1 ? "" : "s"}.`,
              timestamp: Date.now()
            };
            fresh.recentBalls = [inferredBall, ...existingBalls].slice(0, 24);
          } else {
            fresh.recentBalls = existingBalls;
          }
          this.enrichPlayerImages(fresh);
          this.currentData.state = fresh;
          config.matchTitle = fresh.title;
          config.lastSyncedAt = Date.now();
          config.lastSuccessfulSyncAt = Date.now();
          config.syncStatus = "ok";
          delete config.syncError;
          await this.saveToDisk();
          this.broadcastUpdate();
          return { success: true };
        }
      } catch (err) {
        console.warn("Auto-sync check failed:", err);
      }
    }
    const prevStatus = config.syncStatus;
    const prevError = config.syncError;
    config.syncStatus = "failed";
    config.syncError = "Sync band hai, Manual mode on karein.";
    if (prevStatus !== "failed" || prevError !== config.syncError) {
      await this.saveToDisk();
      this.broadcastUpdate();
    }
    return { success: false, error: config.syncError };
  }
  // Background auto-sync engine: keeps Broadcast, OBS, and Android updated without losing last score if sync fails
  startLiveEngine() {
    if (this.autoTickTimer) clearInterval(this.autoTickTimer);
    this.autoTickTimer = setInterval(async () => {
      if (!this.currentData || !this.currentData.state) {
        return;
      }
      const config = this.currentData.config;
      if (config.dataSourceMode === "manual" || !config.isAutoSyncEnabled) {
        return;
      }
      await this.tryAutoSyncOnce();
    }, 6e3);
  }
  // Admin action: trigger a specific ball or notification event (4, 6, Wicket, 30, 50, 100, 150, 200, 3W, 4W, 5W, Maiden, Innings Break, Match Result)
  triggerCustomEvent(eventType) {
    if (!this.currentData?.state) return;
    const state = this.currentData.state;
    this.advanceBall(state, eventType);
    state.lastUpdated = Date.now();
    this.broadcastUpdate();
    this.saveToDisk();
  }
  buildShortName(name) {
    const clean = (name || "").trim();
    if (!clean) return "Player";
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0].toUpperCase()} ${parts.slice(1).join(" ")}`;
    }
    return clean;
  }
  formatDeliveryChipToBallEvent(token, indexFromStart, overNum, batsmanName, bowlerName) {
    const clean = String(token).trim();
    const lower = clean.toLowerCase();
    const isWicket = lower === "w" || lower === "wicket";
    const isWide = lower === "wd" || lower === "wide";
    const isNoBall = lower === "nb" || lower === "noball" || lower === "no-ball";
    const parsedNum = parseInt(clean, 10);
    const runs = isWicket ? 0 : isWide || isNoBall ? 1 : !isNaN(parsedNum) ? Math.max(0, parsedNum) : 0;
    const isFour = !isWicket && !isWide && !isNoBall && runs === 4;
    const isSix = !isWicket && !isWide && !isNoBall && runs === 6;
    let commentary = `${batsmanName} takes ${runs} run${runs === 1 ? "" : "s"}.`;
    if (isWicket) commentary = `OUT! ${bowlerName} strikes, ${batsmanName} departs!`;
    else if (isWide) commentary = `Wide ball signaled by the umpire.`;
    else if (isNoBall) commentary = `No ball! Extra run added.`;
    else if (isSix) commentary = `MAXIMUM SIX! ${batsmanName} sends it soaring into the stands!`;
    else if (isFour) commentary = `FOUR! ${batsmanName} finds the boundary rope cleanly!`;
    else if (runs === 0) commentary = `Dot ball, solid defensive stroke.`;
    const ballInOver = Math.min(6, Math.max(1, indexFromStart + 1));
    return {
      id: `manual_ball_${Date.now()}_${indexFromStart}_${Math.random().toString(36).slice(2, 6)}`,
      ballNumber: `${overNum}.${ballInOver}`,
      overNumber: overNum,
      ballInOver,
      runs,
      isWicket,
      isFour,
      isSix,
      isExtra: isWide || isNoBall,
      extraType: isWide ? "wide" : isNoBall ? "no-ball" : void 0,
      batsmanName,
      bowlerName,
      commentary,
      timestamp: Date.now() - indexFromStart * 1e3
    };
  }
  // Admin Manual Mode: Record a single delivery (0,1,2,3,4,6,W,wd,nb) and auto-update score, overs, striker, bowler, partnership & deliveries
  async recordManualBall(outcome) {
    if (!this.currentData?.state) {
      await this.setDataSourceMode("manual");
    }
    const state = this.currentData.state;
    const bat = state.battingTeam;
    let runsScored = 0;
    let batterRuns = 0;
    let isLegal = true;
    let isW = false;
    let is4 = false;
    let is6 = false;
    let extraType;
    let comment = "";
    switch (outcome) {
      case "0":
        runsScored = 0;
        batterRuns = 0;
        comment = `Good delivery from ${state.currentBowler.shortName}, defended solidly for no run.`;
        break;
      case "1":
        runsScored = 1;
        batterRuns = 1;
        comment = `${state.striker.shortName} nudges it into the gap for a quick single.`;
        break;
      case "2":
        runsScored = 2;
        batterRuns = 2;
        comment = `Placed into the deep, comfortable couple of runs taken.`;
        break;
      case "3":
        runsScored = 3;
        batterRuns = 3;
        comment = `Great running between the wickets! Three runs added.`;
        break;
      case "4":
        runsScored = 4;
        batterRuns = 4;
        is4 = true;
        comment = `FOUR! ${state.striker.shortName} dispatches it cleanly to the boundary!`;
        break;
      case "6":
        runsScored = 6;
        batterRuns = 6;
        is6 = true;
        comment = `SIX! Massive strike by ${state.striker.shortName} over the ropes!`;
        break;
      case "W":
        runsScored = 0;
        batterRuns = 0;
        isW = true;
        comment = `WICKET! ${state.currentBowler.shortName} breaks through and dismisses ${state.striker.name}!`;
        break;
      case "wd":
        runsScored = 1;
        batterRuns = 0;
        isLegal = false;
        extraType = "wide";
        comment = `Wide ball down the leg side, 1 extra run added.`;
        break;
      case "nb":
        runsScored = 1;
        batterRuns = 0;
        isLegal = false;
        extraType = "no-ball";
        comment = `No ball! Overstepped by ${state.currentBowler.shortName}, 1 extra run.`;
        break;
    }
    const overNum = bat.score.overs;
    const nextBallInOver = isLegal ? bat.score.balls + 1 : Math.max(1, bat.score.balls);
    const ballStr = `${overNum}.${nextBallInOver}`;
    bat.score.runs += runsScored;
    state.currentBowler.runs += runsScored;
    if (!state.currentPartnership) {
      state.currentPartnership = {
        runs: 0,
        balls: 0,
        player1Runs: state.striker.runs,
        player2Runs: state.nonStriker.runs
      };
    }
    const strikerNameBeforeBall = state.striker.shortName || state.striker.name;
    if (isW) {
      bat.score.wickets = Math.min(10, bat.score.wickets + 1);
      state.currentBowler.wickets += 1;
      state.striker.balls += 1;
      state.striker.strikeRate = state.striker.balls > 0 ? Number((state.striker.runs / state.striker.balls * 100).toFixed(1)) : 0;
      state.currentPartnership.balls += 1;
    } else if (extraType === "wide" || extraType === "no-ball") {
      state.currentPartnership.runs += runsScored;
    } else {
      state.striker.runs += batterRuns;
      state.striker.balls += 1;
      if (is4) state.striker.fours += 1;
      if (is6) state.striker.sixes += 1;
      state.striker.strikeRate = state.striker.balls > 0 ? Number((state.striker.runs / state.striker.balls * 100).toFixed(1)) : 0;
      state.currentPartnership.runs += batterRuns;
      state.currentPartnership.balls += 1;
      state.currentPartnership.player1Runs += batterRuns;
    }
    if (isLegal) {
      if (nextBallInOver >= 6) {
        bat.score.overs += 1;
        bat.score.balls = 0;
        state.currentBowler.overs = Math.floor(state.currentBowler.overs) + 1;
        const tmpBatsman = state.striker;
        state.striker = { ...state.nonStriker, isOnStrike: true };
        state.nonStriker = { ...tmpBatsman, isOnStrike: false };
        const tmpP1 = state.currentPartnership.player1Runs;
        state.currentPartnership.player1Runs = state.currentPartnership.player2Runs;
        state.currentPartnership.player2Runs = tmpP1;
      } else {
        bat.score.balls = nextBallInOver;
        const curBowlerOv = Math.floor(state.currentBowler.overs);
        const curBowlerBalls = Math.round((state.currentBowler.overs - curBowlerOv) * 10) + 1;
        state.currentBowler.overs = curBowlerBalls >= 6 ? curBowlerOv + 1 : Number((curBowlerOv + curBowlerBalls / 10).toFixed(1));
        if (!isW && batterRuns % 2 !== 0) {
          const tmpBatsman = state.striker;
          state.striker = { ...state.nonStriker, isOnStrike: true };
          state.nonStriker = { ...tmpBatsman, isOnStrike: false };
          const tmpP1 = state.currentPartnership.player1Runs;
          state.currentPartnership.player1Runs = state.currentPartnership.player2Runs;
          state.currentPartnership.player2Runs = tmpP1;
        }
      }
    }
    const totalBowlerOvers = state.currentBowler.overs;
    const totalBowlerBalls = Math.floor(totalBowlerOvers) * 6 + Math.round(totalBowlerOvers % 1 * 10);
    state.currentBowler.economy = totalBowlerBalls > 0 ? Number((state.currentBowler.runs / totalBowlerBalls * 6).toFixed(2)) : 0;
    const totalTeamBalls = bat.score.overs * 6 + bat.score.balls;
    state.currentRunRate = totalTeamBalls > 0 ? Number((bat.score.runs / totalTeamBalls * 6).toFixed(2)) : 0;
    if (state.target && state.target > 0) {
      const totalMatchOvers = state.matchType === "T10" ? 10 : state.matchType === "T20" ? 20 : state.matchType === "ODI" ? 50 : 90;
      const totalMatchBalls = (state.dlsDetails?.applied ? state.dlsDetails.revisedOvers : totalMatchOvers) * 6;
      const remainingRuns = Math.max(0, state.target - bat.score.runs);
      const remainingBalls = Math.max(0, totalMatchBalls - totalTeamBalls);
      state.requiredRuns = remainingRuns;
      state.remainingBalls = remainingBalls;
      state.requiredRunRate = remainingBalls > 0 ? Number((remainingRuns / remainingBalls * 6).toFixed(2)) : 0;
    }
    const newBall = {
      id: `ball-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ballNumber: ballStr,
      overNumber: overNum,
      ballInOver: nextBallInOver,
      runs: runsScored,
      isWicket: isW,
      isFour: is4,
      isSix: is6,
      isExtra: Boolean(extraType),
      extraType,
      batsmanName: strikerNameBeforeBall,
      bowlerName: state.currentBowler.shortName || state.currentBowler.name,
      commentary: comment,
      timestamp: Date.now()
    };
    state.recentBalls = [newBall, ...state.recentBalls || []].slice(0, 24);
    state.lastUpdated = Date.now();
    this.currentData.config.lastSyncedAt = Date.now();
    await this.saveToDisk();
    this.broadcastUpdate();
    return state;
  }
  // Admin action: Directly update live scores, teams, batsmen, bowler, partnership, deliveries, target, or DLS parameters
  async updateLiveScoreDetails(fields) {
    if (!this.currentData?.state) {
      const initialState = this.buildIndAusMatch();
      this.currentData = {
        config: {
          activeMatchId: "m_live_" + Date.now(),
          crexUrl: "",
          crexMatchId: "",
          matchTitle: fields.title || "Live Cricket Match",
          connectedAt: Date.now(),
          lastSyncedAt: Date.now(),
          syncIntervalMs: 3e3,
          isAutoSyncEnabled: false,
          dataSourceMode: "manual",
          syncStatus: "manual",
          connectedBy: "Admin Studio",
          triggers: DEFAULT_MATCH_TRIGGERS
        },
        state: initialState
      };
    }
    const state = this.currentData.state;
    if (fields.title !== void 0) {
      state.title = fields.title;
      this.currentData.config.matchTitle = fields.title;
    }
    if (fields.series !== void 0) state.series = fields.series;
    if (fields.matchType !== void 0) state.matchType = fields.matchType;
    if (fields.venue !== void 0) state.venue = fields.venue;
    if (fields.toss !== void 0) state.toss = fields.toss;
    if (fields.gameState !== void 0) state.gameState = fields.gameState;
    if (fields.currentInnings !== void 0) state.currentInnings = fields.currentInnings;
    if (fields.battingTeamName !== void 0) {
      state.battingTeam.name = fields.battingTeamName;
    }
    if (fields.battingTeamCode !== void 0) {
      const norm = normalizeTeamCode(fields.battingTeamCode) || fields.battingTeamCode.toUpperCase();
      state.battingTeam.code = norm;
      state.battingTeam.shortName = norm;
      const kTeam = KNOWN_TEAMS[norm.toLowerCase()] || KNOWN_TEAMS[state.battingTeam.name.toLowerCase()];
      if (kTeam) {
        state.battingTeam.primaryColor = kTeam.color1 || state.battingTeam.primaryColor;
        state.battingTeam.secondaryColor = kTeam.color2 || state.battingTeam.secondaryColor;
      }
      state.battingTeam.logoUrl = `/api/team/flag/${encodeURIComponent(norm)}`;
    } else if (fields.battingTeamName !== void 0) {
      const kTeam = KNOWN_TEAMS[fields.battingTeamName.toLowerCase()];
      if (kTeam) {
        state.battingTeam.code = kTeam.code;
        state.battingTeam.shortName = kTeam.code;
        state.battingTeam.primaryColor = kTeam.color1 || state.battingTeam.primaryColor;
        state.battingTeam.secondaryColor = kTeam.color2 || state.battingTeam.secondaryColor;
        state.battingTeam.logoUrl = `/api/team/flag/${encodeURIComponent(kTeam.code)}`;
      }
    }
    if (fields.runs !== void 0) state.battingTeam.score.runs = Number(fields.runs);
    if (fields.wickets !== void 0) state.battingTeam.score.wickets = Math.min(10, Math.max(0, Number(fields.wickets)));
    if (fields.overs !== void 0) state.battingTeam.score.overs = Math.max(0, Number(fields.overs));
    if (fields.balls !== void 0) state.battingTeam.score.balls = Math.min(5, Math.max(0, Number(fields.balls)));
    if (fields.currentRunRate !== void 0 && !isNaN(Number(fields.currentRunRate))) {
      state.currentRunRate = Number(Number(fields.currentRunRate).toFixed(2));
    } else if (fields.runs !== void 0 || fields.overs !== void 0 || fields.balls !== void 0) {
      const totalTeamBalls = state.battingTeam.score.overs * 6 + state.battingTeam.score.balls;
      state.currentRunRate = totalTeamBalls > 0 ? Number((state.battingTeam.score.runs / totalTeamBalls * 6).toFixed(2)) : 0;
    }
    if (fields.bowlingTeamName !== void 0) {
      state.bowlingTeam.name = fields.bowlingTeamName;
    }
    if (fields.bowlingTeamCode !== void 0) {
      const norm = normalizeTeamCode(fields.bowlingTeamCode) || fields.bowlingTeamCode.toUpperCase();
      state.bowlingTeam.code = norm;
      state.bowlingTeam.shortName = norm;
      const kTeam = KNOWN_TEAMS[norm.toLowerCase()] || KNOWN_TEAMS[state.bowlingTeam.name.toLowerCase()];
      if (kTeam) {
        state.bowlingTeam.primaryColor = kTeam.color1 || state.bowlingTeam.primaryColor;
        state.bowlingTeam.secondaryColor = kTeam.color2 || state.bowlingTeam.secondaryColor;
      }
      state.bowlingTeam.logoUrl = `/api/team/flag/${encodeURIComponent(norm)}`;
    } else if (fields.bowlingTeamName !== void 0) {
      const kTeam = KNOWN_TEAMS[fields.bowlingTeamName.toLowerCase()];
      if (kTeam) {
        state.bowlingTeam.code = kTeam.code;
        state.bowlingTeam.shortName = kTeam.code;
        state.bowlingTeam.primaryColor = kTeam.color1 || state.bowlingTeam.primaryColor;
        state.bowlingTeam.secondaryColor = kTeam.color2 || state.bowlingTeam.secondaryColor;
        state.bowlingTeam.logoUrl = `/api/team/flag/${encodeURIComponent(kTeam.code)}`;
      }
    }
    if (fields.bowlingTeamRuns !== void 0) state.bowlingTeam.score.runs = Number(fields.bowlingTeamRuns);
    if (fields.bowlingTeamWickets !== void 0) state.bowlingTeam.score.wickets = Math.min(10, Math.max(0, Number(fields.bowlingTeamWickets)));
    if (fields.bowlingTeamOvers !== void 0) state.bowlingTeam.score.overs = Math.max(0, Number(fields.bowlingTeamOvers));
    if (fields.bowlingTeamBalls !== void 0) state.bowlingTeam.score.balls = Math.min(5, Math.max(0, Number(fields.bowlingTeamBalls)));
    if (fields.title === void 0 && (fields.battingTeamName !== void 0 || fields.bowlingTeamName !== void 0)) {
      state.title = `${state.battingTeam.name} vs ${state.bowlingTeam.name}${state.series ? " - " + state.series : ""}`;
      this.currentData.config.matchTitle = state.title;
    }
    if (fields.strikerName !== void 0) {
      const prevName = state.striker.name;
      state.striker.name = fields.strikerName;
      state.striker.shortName = this.buildShortName(fields.strikerName);
      if (prevName !== fields.strikerName) {
        state.striker.playerId = `p_${Date.now()}_s`;
        const batCode = normalizeTeamCode(state.battingTeam.code || state.battingTeam.name || "");
        state.striker.imageUrl = this.getCustomPlayerPhoto(fields.strikerName, batCode) || void 0;
      }
    }
    if (fields.strikerImageUrl !== void 0) {
      const img = fields.strikerImageUrl.trim();
      const batCode = normalizeTeamCode(state.battingTeam.code || state.battingTeam.name || "");
      const cleanName = normalizePlayerName(state.striker.name);
      if (img) {
        state.striker.imageUrl = img;
        if (cleanName) {
          this.customPlayerPhotos.set(cleanName, img);
          if (batCode) this.customPlayerPhotos.set(`${batCode}:${cleanName}`, img);
          await this.saveCustomPlayerPhotos();
        }
      }
    }
    if (fields.strikerRuns !== void 0) state.striker.runs = Math.max(0, Number(fields.strikerRuns));
    if (fields.strikerBalls !== void 0) state.striker.balls = Math.max(0, Number(fields.strikerBalls));
    if (fields.strikerFours !== void 0) state.striker.fours = Math.max(0, Number(fields.strikerFours));
    if (fields.strikerSixes !== void 0) state.striker.sixes = Math.max(0, Number(fields.strikerSixes));
    state.striker.strikeRate = state.striker.balls > 0 ? Number((state.striker.runs / state.striker.balls * 100).toFixed(1)) : 0;
    if (fields.nonStrikerName !== void 0) {
      const prevName = state.nonStriker.name;
      state.nonStriker.name = fields.nonStrikerName;
      state.nonStriker.shortName = this.buildShortName(fields.nonStrikerName);
      if (prevName !== fields.nonStrikerName) {
        state.nonStriker.playerId = `p_${Date.now()}_ns`;
        const batCode = normalizeTeamCode(state.battingTeam.code || state.battingTeam.name || "");
        state.nonStriker.imageUrl = this.getCustomPlayerPhoto(fields.nonStrikerName, batCode) || void 0;
      }
    }
    if (fields.nonStrikerImageUrl !== void 0) {
      const img = fields.nonStrikerImageUrl.trim();
      const batCode = normalizeTeamCode(state.battingTeam.code || state.battingTeam.name || "");
      const cleanName = normalizePlayerName(state.nonStriker.name);
      if (img) {
        state.nonStriker.imageUrl = img;
        if (cleanName) {
          this.customPlayerPhotos.set(cleanName, img);
          if (batCode) this.customPlayerPhotos.set(`${batCode}:${cleanName}`, img);
          await this.saveCustomPlayerPhotos();
        }
      }
    }
    if (fields.nonStrikerRuns !== void 0) state.nonStriker.runs = Math.max(0, Number(fields.nonStrikerRuns));
    if (fields.nonStrikerBalls !== void 0) state.nonStriker.balls = Math.max(0, Number(fields.nonStrikerBalls));
    if (fields.nonStrikerFours !== void 0) state.nonStriker.fours = Math.max(0, Number(fields.nonStrikerFours));
    if (fields.nonStrikerSixes !== void 0) state.nonStriker.sixes = Math.max(0, Number(fields.nonStrikerSixes));
    state.nonStriker.strikeRate = state.nonStriker.balls > 0 ? Number((state.nonStriker.runs / state.nonStriker.balls * 100).toFixed(1)) : 0;
    if (fields.bowlerName !== void 0) {
      const prevName = state.currentBowler.name;
      state.currentBowler.name = fields.bowlerName;
      state.currentBowler.shortName = this.buildShortName(fields.bowlerName);
      if (prevName !== fields.bowlerName) {
        state.currentBowler.playerId = `p_${Date.now()}_b`;
        const bowlCode = normalizeTeamCode(state.bowlingTeam.code || state.bowlingTeam.name || "");
        state.currentBowler.imageUrl = this.getCustomPlayerPhoto(fields.bowlerName, bowlCode) || void 0;
      }
    }
    if (fields.bowlerImageUrl !== void 0) {
      const img = fields.bowlerImageUrl.trim();
      const bowlCode = normalizeTeamCode(state.bowlingTeam.code || state.bowlingTeam.name || "");
      const cleanName = normalizePlayerName(state.currentBowler.name);
      if (img) {
        state.currentBowler.imageUrl = img;
        if (cleanName) {
          this.customPlayerPhotos.set(cleanName, img);
          if (bowlCode) this.customPlayerPhotos.set(`${bowlCode}:${cleanName}`, img);
          await this.saveCustomPlayerPhotos();
        }
      }
    }
    if (fields.bowlerOvers !== void 0) state.currentBowler.overs = Math.max(0, Number(fields.bowlerOvers));
    if (fields.bowlerMaidens !== void 0) state.currentBowler.maidens = Math.max(0, Number(fields.bowlerMaidens));
    if (fields.bowlerRuns !== void 0) state.currentBowler.runs = Math.max(0, Number(fields.bowlerRuns));
    if (fields.bowlerWickets !== void 0) state.currentBowler.wickets = Math.max(0, Number(fields.bowlerWickets));
    const totalBowlerOvers = state.currentBowler.overs || 0;
    const totalBowlerBalls = Math.floor(totalBowlerOvers) * 6 + Math.round(totalBowlerOvers % 1 * 10);
    state.currentBowler.economy = totalBowlerBalls > 0 ? Number((state.currentBowler.runs / totalBowlerBalls * 6).toFixed(2)) : 0;
    if (!state.currentPartnership) {
      state.currentPartnership = {
        runs: state.striker.runs + state.nonStriker.runs,
        balls: state.striker.balls + state.nonStriker.balls,
        player1Runs: state.striker.runs,
        player2Runs: state.nonStriker.runs
      };
    }
    if (fields.partnershipRuns !== void 0) state.currentPartnership.runs = Math.max(0, Number(fields.partnershipRuns));
    if (fields.partnershipBalls !== void 0) state.currentPartnership.balls = Math.max(0, Number(fields.partnershipBalls));
    if (fields.partnershipPlayer1Runs !== void 0)
      state.currentPartnership.player1Runs = Math.max(0, Number(fields.partnershipPlayer1Runs));
    if (fields.partnershipPlayer2Runs !== void 0)
      state.currentPartnership.player2Runs = Math.max(0, Number(fields.partnershipPlayer2Runs));
    if (Array.isArray(fields.recentBalls)) {
      state.recentBalls = fields.recentBalls;
    } else if (Array.isArray(fields.currentOverDeliveries)) {
      const overNum = state.battingTeam.score.overs;
      const sName = state.striker.shortName || state.striker.name;
      const bName = state.currentBowler.shortName || state.currentBowler.name;
      const tokens = [...fields.currentOverDeliveries].reverse();
      state.recentBalls = tokens.map(
        (tok, idx) => this.formatDeliveryChipToBallEvent(tok, tokens.length - 1 - idx, overNum, sName, bName)
      );
    }
    if (fields.target !== void 0) {
      const tVal = Number(fields.target);
      state.target = tVal > 0 ? tVal : void 0;
      if (tVal > 0) {
        const totalMatchOvers = state.matchType === "T10" ? 10 : state.matchType === "T20" ? 20 : state.matchType === "ODI" ? 50 : 90;
        const totalMatchBalls = (state.dlsDetails?.applied ? state.dlsDetails.revisedOvers : totalMatchOvers) * 6;
        const currentBalls = state.battingTeam.score.overs * 6 + state.battingTeam.score.balls;
        state.remainingBalls = Math.max(0, totalMatchBalls - currentBalls);
        state.requiredRuns = Math.max(0, tVal - state.battingTeam.score.runs);
        state.requiredRunRate = state.remainingBalls > 0 ? Number((state.requiredRuns / state.remainingBalls * 6).toFixed(2)) : 0;
      } else {
        delete state.requiredRuns;
        delete state.remainingBalls;
        delete state.requiredRunRate;
      }
    }
    if (fields.dlsDetails !== void 0) {
      if (fields.dlsDetails === null) {
        delete state.dlsDetails;
      } else {
        state.dlsDetails = fields.dlsDetails;
        if (fields.dlsDetails.revisedTarget) {
          state.target = fields.dlsDetails.revisedTarget;
          state.currentInnings = 2;
          const totalBalls = fields.dlsDetails.revisedOvers * 6;
          const currentBalls = state.battingTeam.score.overs * 6 + state.battingTeam.score.balls;
          state.remainingBalls = Math.max(0, totalBalls - currentBalls);
          const currentTarget = state.target ?? fields.dlsDetails.revisedTarget;
          state.requiredRuns = Math.max(0, currentTarget - state.battingTeam.score.runs);
          state.requiredRunRate = state.remainingBalls > 0 ? Number((state.requiredRuns / state.remainingBalls * 6).toFixed(2)) : 0;
        }
      }
    }
    if (fields.statusText !== void 0) {
      state.statusText = fields.statusText;
    } else if (fields.dlsDetails && fields.dlsDetails.applied) {
      const neededRuns = state.requiredRuns ?? state.target ?? fields.dlsDetails.revisedTarget;
      const neededBalls = state.remainingBalls ?? fields.dlsDetails.revisedOvers * 6;
      state.statusText = `${state.battingTeam.name} need ${neededRuns} runs in ${neededBalls} balls (DLS Method: ${fields.dlsDetails.revisedTarget} in ${fields.dlsDetails.revisedOvers} ov)`;
    }
    this.enrichPlayerImages(state);
    state.lastUpdated = Date.now();
    this.currentData.config.lastSyncedAt = Date.now();
    await this.saveToDisk();
    this.broadcastUpdate();
    return state;
  }
  advanceBall(state, forcedType) {
    const bat = state.battingTeam;
    let bInOver = bat.score.balls + 1;
    let overNum = bat.score.overs;
    let runsScored = 0;
    let isW = false;
    let is4 = false;
    let is6 = false;
    let comment = "";
    const eventTime = Date.now();
    const rand = Math.random();
    if (forcedType === "double_century") {
      runsScored = 4;
      is4 = true;
      state.striker.runs = 200;
      state.striker.balls = Math.max(state.striker.balls, 110);
      state.striker.strikeRate = Number((200 / state.striker.balls * 100).toFixed(1));
      comment = `DOUBLE CENTURY! 200 RUNS! Extraordinary landmark for ${state.striker.name}! Unbelievable batsmanship!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_200_${state.striker.playerId}_${eventTime}`,
        type: "double_century",
        title: `\u{1F451} DOUBLE CENTURY (200*) FOR ${state.striker.name.toUpperCase()}!`,
        description: `${state.striker.name} reaches a monumental 200 off ${state.striker.balls} balls! History created!`,
        timestamp: eventTime,
        metadata: {
          player: state.striker.name,
          score: 200,
          balls: state.striker.balls,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "one_fifty") {
      runsScored = 4;
      is4 = true;
      state.striker.runs = 150;
      state.striker.balls = Math.max(state.striker.balls, 82);
      state.striker.strikeRate = Number((150 / state.striker.balls * 100).toFixed(1));
      comment = `150 RUNS UP! ${state.striker.name} hits another boundary to reach a stunning 150 landmark!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_150_${state.striker.playerId}_${eventTime}`,
        type: "one_fifty",
        title: `\u{1F451} SENSATIONAL 150* FOR ${state.striker.name.toUpperCase()}!`,
        description: `${state.striker.name} reaches 150 off ${state.striker.balls} balls with ferocious hitting!`,
        timestamp: eventTime,
        metadata: {
          player: state.striker.name,
          score: 150,
          balls: state.striker.balls,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "century") {
      runsScored = 4;
      is4 = true;
      state.striker.runs = 100;
      state.striker.balls = Math.max(state.striker.balls, 54);
      state.striker.strikeRate = Number((100 / state.striker.balls * 100).toFixed(1));
      comment = `CENTURY! Reaches 100 runs! What a moment! ${state.striker.name} punches the air and raises the bat to thunderous applause!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_100_${state.striker.playerId}_${eventTime}`,
        type: "century",
        title: "MAGNIFICENT CENTURY (100*)!",
        description: `${state.striker.name} brings up a sensational 100 off ${state.striker.balls} balls! Masterclass batting!`,
        timestamp: eventTime,
        metadata: {
          player: state.striker.name,
          score: 100,
          balls: state.striker.balls,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "fifty") {
      runsScored = 1;
      state.striker.runs = 50;
      state.striker.balls = Math.max(state.striker.balls, 31);
      state.striker.strikeRate = Number((50 / state.striker.balls * 100).toFixed(1));
      comment = `FIFTY! Reaches 50 runs! ${state.striker.name} raises the bat to a roar from the stands! Superb half-century!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_50_${state.striker.playerId}_${eventTime}`,
        type: "fifty",
        title: "\u2B50 HALF-CENTURY (50*)!",
        description: `${state.striker.name} reaches a blazing 50 off ${state.striker.balls} balls!`,
        timestamp: eventTime,
        metadata: {
          player: state.striker.name,
          score: 50,
          balls: state.striker.balls,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "thirty") {
      runsScored = 1;
      state.striker.runs = 30;
      state.striker.balls = Math.max(state.striker.balls, 18);
      state.striker.strikeRate = Number((30 / state.striker.balls * 100).toFixed(1));
      comment = `30 UP! ${state.striker.name} crosses 30 runs with aggressive intent!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_30_${state.striker.playerId}_${eventTime}`,
        type: "thirty",
        title: `\u26A1 QUICKFIRE 30*: ${state.striker.name}`,
        description: `${state.striker.name} moves to 30 off ${state.striker.balls} balls (${state.striker.fours}x4, ${state.striker.sixes}x6)!`,
        timestamp: eventTime,
        metadata: {
          player: state.striker.name,
          score: 30,
          balls: state.striker.balls,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "five_wickets") {
      isW = true;
      runsScored = 0;
      state.currentBowler.wickets = 5;
      comment = `OUT! 5-WICKET HAUL! ${state.currentBowler.name} cleans him up for his 5th wicket! Incredible scenes in the stadium!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_5W_${state.currentBowler.playerId}_${eventTime}`,
        type: "five_wickets",
        title: `\u{1F525} 5-WICKET HAUL FOR ${state.currentBowler.name.toUpperCase()} (5W)!`,
        description: `${state.currentBowler.name} registers a devastating 5-wicket haul (5/${state.currentBowler.runs})! Standing ovation!`,
        timestamp: eventTime,
        metadata: {
          player: state.currentBowler.name,
          score: 5,
          bowlerFigures: `5/${state.currentBowler.runs}`,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets + 1}`
        }
      };
    } else if (forcedType === "four_wickets") {
      isW = true;
      runsScored = 0;
      state.currentBowler.wickets = 4;
      comment = `OUT! 4TH WICKET! ${state.currentBowler.name} picks up his 4th wicket of the innings!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_4W_${state.currentBowler.playerId}_${eventTime}`,
        type: "four_wickets",
        title: `\u{1F3AF} 4-WICKET SPELL FOR ${state.currentBowler.name.toUpperCase()}!`,
        description: `${state.currentBowler.name} bowls brilliantly for 4/${state.currentBowler.runs}!`,
        timestamp: eventTime,
        metadata: {
          player: state.currentBowler.name,
          score: 4,
          bowlerFigures: `4/${state.currentBowler.runs}`,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets + 1}`
        }
      };
    } else if (forcedType === "three_wickets") {
      isW = true;
      runsScored = 0;
      state.currentBowler.wickets = 3;
      comment = `OUT! 3RD WICKET! ${state.currentBowler.name} claims his third victim!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_3W_${state.currentBowler.playerId}_${eventTime}`,
        type: "three_wickets",
        title: `\u{1F3AF} 3-WICKET HAUL: ${state.currentBowler.name}`,
        description: `${state.currentBowler.name} strikes again! Figures: 3/${state.currentBowler.runs}`,
        timestamp: eventTime,
        metadata: {
          player: state.currentBowler.name,
          score: 3,
          bowlerFigures: `3/${state.currentBowler.runs}`,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets + 1}`
        }
      };
    } else if (forcedType === "maiden") {
      runsScored = 0;
      state.currentBowler.maidens += 1;
      comment = `MAIDEN OVER! 6 consecutive dot balls bowled with surgical precision by ${state.currentBowler.name}!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_maiden_${overNum}_${eventTime}`,
        type: "maiden",
        title: `\u{1F6D1} MAIDEN OVER: ${state.currentBowler.name}`,
        description: `Sensational tight bowling! A maiden over bowled by ${state.currentBowler.name}.`,
        timestamp: eventTime,
        metadata: {
          player: state.currentBowler.name,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "match_result") {
      state.gameState = "completed";
      const margin = 24;
      state.statusText = `${bat.name} won by ${margin} runs`;
      comment = `MATCH COMPLETE! Official Result: ${state.statusText}! Outstanding cricket!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_result_${eventTime}`,
        type: "match_result",
        title: `\u{1F3C6} OFFICIAL MATCH RESULT`,
        description: `${state.statusText}! What a fantastic performance!`,
        timestamp: eventTime,
        metadata: {
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "tight_finish") {
      const remainingRuns = 6;
      const remainingBalls = 5;
      state.target = bat.score.runs + remainingRuns;
      state.requiredRuns = remainingRuns;
      state.remainingBalls = remainingBalls;
      state.statusText = `${bat.name} need ${remainingRuns} runs in ${remainingBalls} balls`;
      comment = `THRILLING CLIMAX! Down to the final over! ${remainingRuns} runs needed from ${remainingBalls} balls! Every ball is crucial!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_tight_${eventTime}`,
        type: "tight_finish",
        title: `\u{1F525} NAIL-BITING FINISH!`,
        description: `Down to the wire! ${remainingRuns} runs required from ${remainingBalls} balls!`,
        timestamp: eventTime,
        metadata: {
          remainingRuns,
          remainingBalls,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "innings_break") {
      state.gameState = "innings_break";
      bat.score.overs = 20;
      bat.score.balls = 0;
      const target = bat.score.runs + 1;
      state.target = target;
      state.statusText = `Innings Break: ${bat.name} set a target of ${target} runs`;
      comment = `INNINGS COMPLETE! ${bat.name} finish their 20 overs on ${bat.score.runs}/${bat.score.wickets}. Target for ${state.bowlingTeam.name}: ${target} runs.`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_innings_break_${eventTime}`,
        type: "innings_break",
        title: "INNINGS BREAK \u2014 TARGET SET",
        description: `${bat.name} finish at ${bat.score.runs}/${bat.score.wickets}. ${state.bowlingTeam.name} need ${target} runs to win!`,
        timestamp: eventTime,
        metadata: {
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets}`,
          score: target,
          target
        }
      };
    } else if (forcedType === "four" || !forcedType && rand > 0.82 && rand <= 0.92) {
      runsScored = 4;
      is4 = true;
      comment = `FOUR! Beautifully timed by ${state.striker.shortName}, piercing the infield with laser precision!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_4_${overNum}_${bInOver}_${eventTime}`,
        type: "four",
        title: "CRACKING FOUR!",
        description: `${state.striker.name} sends it crashing through the covers for 4!`,
        timestamp: eventTime,
        metadata: {
          player: state.striker.name,
          score: 4,
          teamScore: `${bat.name} ${bat.score.runs + 4}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "six" || !forcedType && rand > 0.92) {
      runsScored = 6;
      is6 = true;
      comment = `SIX! Enormous hit! ${state.striker.shortName} clears the front leg and deposits it into the upper tier!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_6_${overNum}_${bInOver}_${eventTime}`,
        type: "six",
        title: "MONSTROUS SIX!",
        description: `${state.striker.name} launches a massive 95-meter maximum!`,
        timestamp: eventTime,
        metadata: {
          player: state.striker.name,
          score: 6,
          teamScore: `${bat.name} ${bat.score.runs + 6}/${bat.score.wickets}`
        }
      };
    } else if (forcedType === "wicket" || !forcedType && rand < 0.07) {
      isW = true;
      runsScored = 0;
      comment = `OUT! WICKET! ${state.currentBowler.shortName} strikes! Clean bowled through the gate!`;
      state.notificationAlert = {
        id: `notif_${state.matchId}_${state.currentInnings}_W_${bat.score.wickets + 1}_${eventTime}`,
        type: "wicket",
        title: "WICKET FALLS!",
        description: `${state.currentBowler.name} dismisses ${state.striker.name}! ${bat.name} are ${bat.score.runs}/${bat.score.wickets + 1}`,
        timestamp: eventTime,
        metadata: {
          player: state.striker.name,
          score: state.striker.runs,
          teamScore: `${bat.name} ${bat.score.runs}/${bat.score.wickets + 1}`
        }
      };
    } else if (forcedType === "dot" || !forcedType && rand >= 0.07 && rand < 0.4) {
      runsScored = 0;
      comment = `Good length delivery just outside off stump, beaten on the outside edge. Dot ball.`;
    } else if (forcedType === "single" || !forcedType && rand >= 0.4 && rand <= 0.7) {
      runsScored = 1;
      comment = `Pushed softly into mid-on, quick call and they scramble through for an easy single.`;
    } else {
      runsScored = 2;
      comment = `Worked away into the deep midwicket gap, brisk running turns one into two.`;
    }
    if (isW) {
      bat.score.wickets += 1;
      state.currentBowler.wickets += 1;
      state.striker.runs += 0;
      state.striker.balls += 1;
      state.striker.outDesc = `b ${state.currentBowler.shortName}`;
      const batTeamCode = (bat.code || bat.name || "CRX").toUpperCase();
      const currentNames = [state.nonStriker.name.toLowerCase(), state.striker.name.toLowerCase()];
      const candidateProfile = Object.values(VERIFIED_PLAYERS).find(
        (p) => (p.teamCode.toUpperCase() === batTeamCode || p.teamCode.toUpperCase().includes(batTeamCode)) && !currentNames.includes(p.name.toLowerCase())
      );
      const nextNum = bat.score.wickets + 2;
      const nextName = candidateProfile ? candidateProfile.name : `${bat.shortName || bat.name} Batter #${nextNum}`;
      const nextShort = candidateProfile ? candidateProfile.shortName : `${bat.shortName || bat.name} #${nextNum}`;
      const customNextPhoto = this.getCustomPlayerPhoto(nextName, batTeamCode);
      const nextPhoto = customNextPhoto || candidateProfile?.imageUrl || `/api/player/photo?name=${encodeURIComponent(nextName)}&team=${encodeURIComponent(batTeamCode)}`;
      const nextJersey = candidateProfile?.jerseyNumber || nextNum;
      state.striker = {
        playerId: candidateProfile?.id || `p_${Date.now()}_${nextNum}`,
        name: nextName,
        shortName: nextShort,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: 0,
        isOnStrike: true,
        imageUrl: nextPhoto,
        jerseyNumber: nextJersey
      };
    } else {
      bat.score.runs += runsScored;
      state.currentBowler.runs += runsScored;
      state.striker.runs += runsScored;
      state.striker.balls += 1;
      if (is4) state.striker.fours += 1;
      if (is6) state.striker.sixes += 1;
      state.striker.strikeRate = Number((state.striker.runs / state.striker.balls * 100).toFixed(1));
    }
    const ballStr = `${overNum}.${bInOver}`;
    if (bInOver >= 6) {
      bat.score.overs += 1;
      bat.score.balls = 0;
      state.currentBowler.overs = Math.floor(state.currentBowler.overs) + 1;
      const temp = state.striker;
      state.striker = state.nonStriker;
      state.nonStriker = temp;
      state.striker.isOnStrike = true;
      state.nonStriker.isOnStrike = false;
    } else {
      bat.score.balls = bInOver;
      state.currentBowler.overs = Number((overNum + bInOver / 10).toFixed(1));
      if (runsScored % 2 !== 0 && !isW) {
        const temp = state.striker;
        state.striker = state.nonStriker;
        state.nonStriker = temp;
        state.striker.isOnStrike = true;
        state.nonStriker.isOnStrike = false;
      }
    }
    const totalBowlerOvers = state.currentBowler.overs;
    const totalBallsBowled = Math.floor(totalBowlerOvers) * 6 + Math.round(totalBowlerOvers % 1 * 10);
    state.currentBowler.economy = totalBallsBowled > 0 ? Number((state.currentBowler.runs / totalBallsBowled * 6).toFixed(2)) : 0;
    const totalTeamBalls = bat.score.overs * 6 + bat.score.balls;
    state.currentRunRate = totalTeamBalls > 0 ? Number((bat.score.runs / totalTeamBalls * 6).toFixed(2)) : 0;
    const newBall = {
      id: `ball-${Date.now()}`,
      ballNumber: ballStr,
      overNumber: overNum,
      ballInOver: bInOver,
      runs: runsScored,
      isWicket: isW,
      isFour: is4,
      isSix: is6,
      isExtra: false,
      batsmanName: state.striker.shortName,
      bowlerName: state.currentBowler.shortName,
      commentary: comment,
      timestamp: Date.now()
    };
    state.recentBalls.unshift(newBall);
    if (state.recentBalls.length > 24) {
      state.recentBalls.pop();
    }
    if (state.target && state.target > 0) {
      const remainingRuns = state.target - bat.score.runs;
      const totalMatchBalls = (state.matchType === "T20" ? 20 : 50) * 6;
      const remainingBalls = Math.max(0, totalMatchBalls - totalTeamBalls);
      state.requiredRuns = remainingRuns;
      state.remainingBalls = remainingBalls;
      state.requiredRunRate = remainingBalls > 0 ? Number((remainingRuns / remainingBalls * 6).toFixed(2)) : 0;
      state.statusText = `${bat.name} need ${remainingRuns} runs in ${remainingBalls} balls`;
    } else {
      state.statusText = `${bat.name} innings in progress (${bat.score.overs}.${bat.score.balls} Overs)`;
    }
  }
  async getAllDiscoverableMatches() {
    const list = [...PRESET_MATCHES];
    try {
      const res = await fetch("https://crex.live/fixtures", {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
        },
        signal: AbortSignal.timeout(3e3)
      });
      if (res.ok) {
        const html = await res.text();
        const $ = cheerio.load(html);
        const nextDataScript = $("#__NEXT_DATA__").html();
        if (nextDataScript) {
          const json = JSON.parse(nextDataScript);
          const liveFixtures = json?.props?.pageProps?.fixtures || json?.props?.pageProps?.allMatches || json?.props?.pageProps?.matches;
          if (Array.isArray(liveFixtures)) {
            liveFixtures.forEach((f) => {
              const id = `crex_${f.matchId || f.id || Math.random().toString(36).substring(2, 7)}`;
              if (!list.some((m) => m.id === id || m.title === f.matchName)) {
                list.push({
                  id,
                  title: f.matchName || `${f.team1?.name || "Team 1"} vs ${f.team2?.name || "Team 2"}`,
                  series: f.seriesName || "ICC International Tour",
                  format: (f.format || "T20").toUpperCase(),
                  crexUrl: `https://crex.live/scoreboard/${f.matchId || id}`,
                  team1: {
                    name: f.team1?.name || "Team 1",
                    code: f.team1?.shortName || f.team1?.code || "T1",
                    score: f.team1?.score,
                    logoUrl: f.team1?.logo
                  },
                  team2: {
                    name: f.team2?.name || "Team 2",
                    code: f.team2?.shortName || f.team2?.code || "T2",
                    score: f.team2?.score,
                    logoUrl: f.team2?.logo
                  },
                  status: f.status || "LIVE",
                  gameState: f.isLive ? "live" : f.isComplete ? "completed" : "scheduled",
                  isLive: Boolean(f.isLive),
                  venue: f.venue,
                  startTime: f.startTime
                });
              }
            });
          }
        }
      }
    } catch {
    }
    list.forEach((m) => {
      if (this.knownMatchIds.size > 0 && !this.knownMatchIds.has(m.id)) {
        if (this.currentData?.state) {
          this.currentData.state.notificationAlert = {
            id: `notif_new_match_${m.id}_${Date.now()}`,
            type: "new_match",
            title: `\u{1F4C5} NEW MATCH LISTED ON CREX`,
            description: `${m.title} (${m.series}) is now listed on CREX live schedule!`,
            timestamp: Date.now()
          };
          this.broadcastUpdate();
        }
      }
      this.knownMatchIds.add(m.id);
      const prevState = this.matchStateMap.get(m.id);
      if (prevState === "scheduled" && m.gameState === "live") {
        if (this.currentData?.state) {
          this.currentData.state.notificationAlert = {
            id: `notif_start_${m.id}_${Date.now()}`,
            type: "match_starting",
            title: `\u{1F534} MATCH STARTING NOW: ${m.title}`,
            description: `${m.title} has begun! Real-time live scoreboard active on CREX!`,
            timestamp: Date.now()
          };
          this.broadcastUpdate();
        }
      }
      this.matchStateMap.set(m.id, m.gameState || (m.isLive ? "live" : "scheduled"));
    });
    return list;
  }
  /**
   * Scrapes CREX HTML, parses live match titles, batsmen, bowlers, DLS method and status
   */
  async scrapeCrexMatch(url, strictLiveOnly = false) {
    const cleanUrl = url.trim();
    const candidateUrls = [];
    if (cleanUrl.startsWith("http")) {
      candidateUrls.push(cleanUrl);
      if (cleanUrl.includes("crex.live")) {
        candidateUrls.push(cleanUrl.replace("crex.live", "crex.com"));
      }
      if (cleanUrl.includes("/scoreboard/")) {
        candidateUrls.push(cleanUrl.replace("/scoreboard/", "/cricket-live-score/"));
      }
    } else {
      candidateUrls.push(`https://crex.com/cricket-live-score/${cleanUrl}`);
      candidateUrls.push(`https://crex.com/scoreboard/${cleanUrl}`);
    }
    for (const targetUrl of candidateUrls) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6e3);
        const res = await fetch(targetUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8"
          },
          redirect: "follow",
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          const html = await res.text();
          const $ = cheerio.load(html);
          const nextDataScript = $("#__NEXT_DATA__").html();
          if (nextDataScript) {
            try {
              const json = JSON.parse(nextDataScript);
              const matchData = json?.props?.pageProps?.matchData || json?.props?.pageProps?.matchDetails || json?.props?.pageProps?.miniScorecard || json?.props?.pageProps?.scoreCard;
              if (matchData) {
                return this.parseNextDataToMatchState(matchData, targetUrl);
              }
            } catch (err) {
              console.warn("Failed to parse __NEXT_DATA__:", err);
            }
          }
          $("img").each((_i, el) => {
            const src = $(el).attr("src") || $(el).attr("data-src");
            const alt = ($(el).attr("alt") || $(el).attr("title") || "").trim();
            if (src && src.includes("cricketvectors.akamaized.net/players/") && alt) {
              this.registerPlayerPhoto(alt, src);
            }
          });
          $("a").each((_i, el) => {
            const href = $(el).attr("href") || "";
            const text = $(el).text().trim();
            const m = href.match(/\/player\/([a-z0-9\-]+)-([A-Za-z0-9]+)$/);
            if (m) {
              const slug = m[1];
              const fkey = m[2];
              const fullName = slug.split("-").map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
              const imgUrl = `https://cricketvectors.akamaized.net/players/org/${fkey}.png`;
              this.registerPlayerPhoto(fullName, imgUrl);
              if (text && text.length > 2) {
                this.registerPlayerPhoto(text, imgUrl);
              }
            }
          });
          const pRegex = /href=[\\\"']+p_([^\/\\\"']+)\/([^\/\\\"']+)[\\\"'][^>]*>([^<]+)</g;
          let pMatch;
          while ((pMatch = pRegex.exec(html)) !== null) {
            const fkey = pMatch[1];
            const pName = pMatch[3].trim();
            if (fkey && pName) {
              const imgUrl = `https://cricketvectors.akamaized.net/players/org/${fkey}.png`;
              this.registerPlayerPhoto(pName, imgUrl);
            }
          }
          const ogTitle = $('meta[property="og:title"]').attr("content") || $("title").text() || "";
          const ogDesc = $('meta[property="og:description"]').attr("content") || "";
          if (ogTitle.length > 5 && !ogTitle.includes("404")) {
            const parsedState = this.parseMetaTagsToMatchState(ogTitle, ogDesc, targetUrl, $, strictLiveOnly);
            if (parsedState) {
              this.enrichPlayerImages(parsedState);
              return parsedState;
            }
          }
        }
      } catch (fetchErr) {
        console.warn(`Direct fetch to CREX candidate [${targetUrl}] encountered network error:`, fetchErr);
      }
    }
    if (strictLiveOnly) {
      return null;
    }
    return this.buildVerifiedFallbackMatch(cleanUrl);
  }
  parseNextDataToMatchState(matchData, url) {
    const title = matchData.title || matchData.seriesName || matchData.name || "CREX Live Match";
    const parsed = this.parseTeamsAndDetailsFromInput(title);
    const state = this.buildGenericMatchFromTeams(
      matchData.team1?.name || parsed.team1Name,
      matchData.team2?.name || parsed.team2Name,
      matchData.seriesName || parsed.series,
      parsed.matchType
    );
    state.title = title;
    state.crexUrl = url;
    if (matchData.venue) state.venue = matchData.venue;
    if (matchData.status) state.statusText = matchData.status;
    if (matchData.team1) {
      state.battingTeam.name = matchData.team1.name || state.battingTeam.name;
      state.battingTeam.shortName = matchData.team1.shortName || state.battingTeam.shortName;
      state.battingTeam.code = matchData.team1.code || state.battingTeam.code;
      if (matchData.team1.runs !== void 0) state.battingTeam.score.runs = Number(matchData.team1.runs);
      if (matchData.team1.wickets !== void 0) state.battingTeam.score.wickets = Number(matchData.team1.wickets);
      if (matchData.team1.overs !== void 0) {
        state.battingTeam.score.overs = Math.floor(Number(matchData.team1.overs));
        state.battingTeam.score.balls = Math.round(Number(matchData.team1.overs) % 1 * 10);
      }
    }
    if (matchData.team2) {
      state.bowlingTeam.name = matchData.team2.name || state.bowlingTeam.name;
      state.bowlingTeam.shortName = matchData.team2.shortName || state.bowlingTeam.shortName;
      state.bowlingTeam.code = matchData.team2.code || state.bowlingTeam.code;
    }
    return state;
  }
  parseMetaTagsToMatchState(ogTitle, ogDesc, url, $, strictLiveOnly = false) {
    const cleanTitle = ogTitle.trim();
    const cleanDesc = ogDesc.trim();
    const liveMatchRegex = /^([A-Za-z0-9\-\s]+?)\s+(\d+)[-\/](\d+)\s*\(+([\d\.]+)\)+\s*(?:\(([^,]+?)\s+(\d+)\((\d+)\),\s*([^,]+?)\s+(\d+)\((\d+)\)\))?\s*vs\s*([A-Za-z0-9\-\s]+?)(?:\s+(\d+)[-\/](\d+)\s*(?:\(+([\d\.]+)\)+)?)?(?:\s+(\d+[a-z]+-[A-Za-z0-9]+|\d+[a-z]+-Match|Final|Semi Final|Match))?\s*\|\s*([^|\-]+)(?:-\s*CREX)?/i;
    const liveMatch = cleanTitle.match(liveMatchRegex);
    if (liveMatch) {
      const [
        _,
        batCodeRaw,
        runsStr,
        wktsStr,
        oversStr,
        b1Name,
        b1RunsStr,
        b1BallsStr,
        b2Name,
        b2RunsStr,
        b2BallsStr,
        bowlTeamRaw,
        oppRunsStr,
        oppWktsStr,
        oppOversStr,
        matchTypeRaw,
        seriesRaw
      ] = liveMatch;
      const batCode = batCodeRaw.trim();
      const bowlTeamName = bowlTeamRaw.trim();
      const normBat = normalizeTeamCode(batCode);
      const batTeamData = KNOWN_TEAMS[normBat.toLowerCase()] || KNOWN_TEAMS[batCode.toLowerCase()];
      const batFullName = batTeamData?.name || batCode;
      const batFinalCode = batTeamData?.code || normBat;
      const normBowl = normalizeTeamCode(bowlTeamName);
      const bowlTeamData = KNOWN_TEAMS[normBowl.toLowerCase()] || KNOWN_TEAMS[bowlTeamName.toLowerCase()];
      const bowlFullName = bowlTeamData?.name || bowlTeamName;
      const bowlFinalCode = bowlTeamData?.code || normBowl;
      const runs = parseInt(runsStr, 10);
      const wickets = parseInt(wktsStr, 10);
      const overParts = oversStr.split(".");
      const overs = parseInt(overParts[0], 10);
      const balls = parseInt(overParts[1] || "0", 10);
      let matchType = "T20";
      const seriesUpper = (seriesRaw || "").toUpperCase();
      const matchTypeUpper = (matchTypeRaw || "").toUpperCase();
      if (seriesUpper.includes("TEST") || matchTypeUpper.includes("TEST")) matchType = "TEST";
      else if (seriesUpper.includes("ODI") || matchTypeUpper.includes("ODI")) matchType = "ODI";
      else if (seriesUpper.includes("T10") || matchTypeUpper.includes("T10")) matchType = "T10";
      const totalBalls = overs * 6 + balls;
      const crr = totalBalls > 0 ? Number((runs / totalBalls * 6).toFixed(2)) : 0;
      const batRoster = getTeamRoster(batFinalCode);
      const bowlRoster = getTeamRoster(bowlFinalCode);
      const sName = b1Name ? b1Name.trim() : batRoster[0]?.name || `${batFinalCode} Batter 1`;
      const sRuns = b1RunsStr ? parseInt(b1RunsStr, 10) : 0;
      const sBalls = b1BallsStr ? parseInt(b1BallsStr, 10) : 0;
      const sProfile = resolvePlayerProfile(void 0, sName, batFinalCode);
      const nsName = b2Name ? b2Name.trim() : batRoster[1]?.name || `${batFinalCode} Batter 2`;
      const nsRuns = b2RunsStr ? parseInt(b2RunsStr, 10) : 0;
      const nsBalls = b2BallsStr ? parseInt(b2BallsStr, 10) : 0;
      const nsProfile = resolvePlayerProfile(void 0, nsName, batFinalCode);
      let bowlerName = "";
      let bowlerShort = "Bowler";
      let bowlerImg = "";
      if ($) {
        $("img").each((_i, el) => {
          const src = $(el).attr("src") || $(el).attr("data-src");
          const alt = ($(el).attr("alt") || $(el).attr("title") || "").trim();
          if (src && src.includes("cricketvectors.akamaized.net/players/") && alt) {
            const altLower = alt.toLowerCase();
            const b1Lower = (b1Name || "").toLowerCase();
            const b2Lower = (b2Name || "").toLowerCase();
            if (alt.length > 2 && !b1Lower.includes(altLower) && !altLower.includes(b1Lower) && !b2Lower.includes(altLower) && !altLower.includes(b2Lower) && !bowlerName) {
              bowlerName = alt;
              const parts = alt.split(" ");
              bowlerShort = parts.length > 1 ? `${parts[0][0]} ${parts[parts.length - 1]}` : alt;
              bowlerImg = src;
              this.registerPlayerPhoto(alt, src, bowlFinalCode);
            }
          }
        });
      }
      if (!bowlerName || bowlerName.includes("Bowler")) {
        const bowlers = bowlRoster.filter((p) => p.role === "Bowler" || p.role === "All-rounder");
        const realBowler = bowlers[0] || bowlRoster[bowlRoster.length - 1];
        if (realBowler) {
          bowlerName = realBowler.name;
          bowlerShort = realBowler.shortName;
          bowlerImg = realBowler.imageUrl || `/api/player/photo?name=${encodeURIComponent(realBowler.name)}&team=${encodeURIComponent(bowlFinalCode)}`;
        } else {
          bowlerName = `${bowlFullName} Bowler`;
          bowlerShort = "Bowler";
          bowlerImg = `/api/player/photo?name=${encodeURIComponent(bowlerName)}&team=${encodeURIComponent(bowlFinalCode)}`;
        }
      }
      const bProfile = resolvePlayerProfile(void 0, bowlerName, bowlFinalCode);
      if (!bowlerImg || bowlerImg.includes("Bowler")) {
        bowlerImg = this.getPlayerPhoto(bowlerName, bowlFinalCode) || bProfile?.imageUrl || `/api/player/photo?name=${encodeURIComponent(bowlerName)}&team=${encodeURIComponent(bowlFinalCode)}`;
      }
      const sLiveImg = this.getPlayerPhoto(sName, batFinalCode);
      const sImg = sLiveImg || sProfile?.imageUrl || `/api/player/photo?name=${encodeURIComponent(sName)}&team=${encodeURIComponent(batFinalCode)}`;
      const nsLiveImg = this.getPlayerPhoto(nsName, batFinalCode);
      const nsImg = nsLiveImg || nsProfile?.imageUrl || `/api/player/photo?name=${encodeURIComponent(nsName)}&team=${encodeURIComponent(batFinalCode)}`;
      let venue = "International Cricket Stadium";
      const venueMatch = cleanDesc.match(/from\s+([^,]+(?:,[^,]+)?)/i);
      if (venueMatch && venueMatch[1]) {
        venue = venueMatch[1].replace(/\s+with\s+.*$/i, "").trim();
      }
      const series = seriesRaw ? seriesRaw.trim() : `${matchType} Match 2026`;
      const title = `${batFullName} vs ${bowlFullName} - ${series}`;
      const state = {
        matchId: "m_crex_" + Math.random().toString(36).substring(2, 8),
        crexUrl: url,
        title,
        matchType,
        series,
        venue,
        toss: `${batFullName} elected to bat`,
        statusText: `${batFinalCode} ${runs}/${wickets} (${overs}.${balls} ov)`,
        gameState: "live",
        currentInnings: 1,
        currentRunRate: crr,
        battingTeam: {
          name: batFullName,
          shortName: batFinalCode,
          code: batFinalCode,
          logoUrl: `/api/team/flag/${encodeURIComponent(batFinalCode)}`,
          primaryColor: batTeamData?.color1 || "#0078FF",
          secondaryColor: batTeamData?.color2 || "#FF9933",
          score: { runs, wickets, overs, balls }
        },
        bowlingTeam: {
          name: bowlFullName,
          shortName: bowlFinalCode,
          code: bowlFinalCode,
          logoUrl: `/api/team/flag/${encodeURIComponent(bowlFinalCode)}`,
          primaryColor: bowlTeamData?.color1 || "#2563EB",
          secondaryColor: bowlTeamData?.color2 || "#1E293B",
          score: {
            runs: oppRunsStr ? parseInt(oppRunsStr, 10) : 0,
            wickets: oppWktsStr ? parseInt(oppWktsStr, 10) : 0,
            overs: oppOversStr ? parseInt(oppOversStr.split(".")[0], 10) : 0,
            balls: oppOversStr ? parseInt(oppOversStr.split(".")[1] || "0", 10) : 0
          }
        },
        striker: {
          playerId: sProfile?.id || `p_${Date.now()}_1`,
          name: sName,
          shortName: sProfile?.shortName || sName,
          runs: sRuns,
          balls: sBalls,
          fours: Math.max(0, Math.floor(sRuns / 7)),
          sixes: Math.max(0, Math.floor(sRuns / 15)),
          strikeRate: sBalls > 0 ? Number((sRuns / sBalls * 100).toFixed(1)) : 100,
          isOnStrike: true,
          imageUrl: sImg,
          jerseyNumber: sProfile?.jerseyNumber || 18
        },
        nonStriker: {
          playerId: nsProfile?.id || `p_${Date.now()}_2`,
          name: nsName,
          shortName: nsProfile?.shortName || nsName,
          runs: nsRuns,
          balls: nsBalls,
          fours: Math.max(0, Math.floor(nsRuns / 7)),
          sixes: Math.max(0, Math.floor(nsRuns / 15)),
          strikeRate: nsBalls > 0 ? Number((nsRuns / nsBalls * 100).toFixed(1)) : 100,
          isOnStrike: false,
          imageUrl: nsImg,
          jerseyNumber: nsProfile?.jerseyNumber || 7
        },
        currentBowler: {
          playerId: bProfile?.id || `b_${Date.now()}`,
          name: bowlerName,
          shortName: bowlerShort,
          overs: Number((overs > 0 ? overs - 0.5 : 1).toFixed(1)),
          maidens: 0,
          runs: Math.max(0, Math.floor(runs * 0.28)),
          wickets: Math.max(0, wickets),
          economy: 4.5,
          imageUrl: bowlerImg,
          jerseyNumber: bProfile?.jerseyNumber || 99
        },
        currentPartnership: {
          runs: sRuns + nsRuns,
          balls: sBalls + nsBalls,
          player1Runs: sRuns,
          player2Runs: nsRuns
        },
        recentBalls: [
          {
            id: `b_${Date.now()}_1`,
            ballNumber: `${overs}.${balls}`,
            overNumber: overs,
            ballInOver: balls,
            runs: 1,
            isWicket: false,
            isFour: false,
            isSix: false,
            isExtra: false,
            batsmanName: sName,
            bowlerName: bowlerShort,
            commentary: `${sName} pushes into the covers for an easy single.`,
            timestamp: Date.now()
          }
        ],
        lastUpdated: Date.now(),
        scorecards: {
          firstInnings: {
            teamName: batFullName,
            teamCode: batFinalCode,
            inningsNumber: 1,
            totalRuns: runs,
            totalWickets: wickets,
            totalOvers: `${overs}.${balls}`,
            runRate: crr,
            extras: { total: 4, wides: 2, noBalls: 0, byes: 1, legByes: 1 },
            fallOfWickets: [],
            yetToBat: [],
            batting: (batRoster.length > 0 ? batRoster : [
              { id: sProfile?.id || "p_s", name: sName, shortName: sProfile?.shortName || sName, teamCode: batFinalCode, role: "Batter", jerseyNumber: 18, imageUrl: sImg },
              { id: nsProfile?.id || "p_ns", name: nsName, shortName: nsProfile?.shortName || nsName, teamCode: batFinalCode, role: "Batter", jerseyNumber: 7, imageUrl: nsImg }
            ]).slice(0, 11).map((p, idx) => {
              const isStriker = p.name === sName;
              const isNonStriker = p.name === nsName;
              const isNotOut = isStriker || isNonStriker;
              const pRuns = isStriker ? sRuns : isNonStriker ? nsRuns : idx < wickets ? Math.floor(runs / Math.max(1, wickets + 2)) : 0;
              const pBalls = isStriker ? sBalls : isNonStriker ? nsBalls : idx < wickets ? Math.max(1, Math.floor(totalBalls / Math.max(1, wickets + 2))) : 0;
              const dismissal = isNotOut ? "batting" : idx < wickets ? `c & b ${bowlerShort}` : "yet to bat";
              return {
                playerId: p.id,
                name: p.name,
                runs: pRuns,
                balls: pBalls,
                fours: Math.floor(pRuns / 7),
                sixes: Math.floor(pRuns / 15),
                strikeRate: pBalls > 0 ? Number((pRuns / pBalls * 100).toFixed(1)) : 0,
                dismissal,
                imageUrl: p.imageUrl || `/api/player/photo?name=${encodeURIComponent(p.name)}&team=${encodeURIComponent(batFinalCode)}`,
                isNotOut
              };
            }),
            bowling: (bowlRoster.length > 0 ? bowlRoster.filter((p) => p.role === "Bowler" || p.role === "All-rounder") : [
              { id: bProfile?.id || "p_b", name: bowlerName, shortName: bowlerShort, teamCode: bowlFinalCode, role: "Bowler", jerseyNumber: 99, imageUrl: bowlerImg }
            ]).slice(0, 5).map((p) => {
              const isCurrent = p.name === bowlerName;
              return {
                playerId: p.id,
                name: p.name,
                overs: isCurrent ? Number((overs > 0 ? overs - 0.5 : 1).toFixed(1)) : Math.max(1, Math.floor(overs / 4)),
                maidens: 0,
                runs: isCurrent ? Math.max(0, Math.floor(runs * 0.28)) : Math.max(0, Math.floor(runs * 0.18)),
                wickets: isCurrent ? Math.max(0, wickets) : 0,
                economy: 4.8,
                noBalls: 0,
                wides: 0,
                imageUrl: p.imageUrl || `/api/player/photo?name=${encodeURIComponent(p.name)}&team=${encodeURIComponent(bowlFinalCode)}`
              };
            })
          }
        }
      };
      return state;
    }
    const resultMatch = cleanTitle.match(/^([A-Za-z0-9\-\s]+? won by \d+ (?:wickets|runs)[^,]*)/i);
    if (strictLiveOnly && !resultMatch) {
      return null;
    }
    const hasDls = cleanTitle.toUpperCase().includes("DLS") || cleanDesc.toUpperCase().includes("DLS");
    const parsedFallback = this.parseTeamsAndDetailsFromInput(cleanTitle + " " + url);
    const fallbackState = this.buildGenericMatchFromTeams(
      parsedFallback.team1Name,
      parsedFallback.team2Name,
      parsedFallback.series,
      parsedFallback.matchType
    );
    fallbackState.title = cleanTitle.split("|")[0].trim() || fallbackState.title;
    fallbackState.crexUrl = url;
    if (resultMatch) {
      fallbackState.statusText = resultMatch[1].trim();
      fallbackState.gameState = "completed";
    } else if (hasDls) {
      fallbackState.statusText = `${cleanTitle.split(",")[0]} (DLS METHOD)`;
    } else if (cleanDesc) {
      fallbackState.statusText = cleanDesc.split(".")[0].trim();
    }
    return fallbackState;
  }
  parseTeamsAndDetailsFromInput(input) {
    let raw = input.trim();
    let slug = raw;
    try {
      if (raw.startsWith("http")) {
        const u = new URL(raw);
        const parts = u.pathname.split("/").filter(Boolean);
        slug = parts[parts.length - 1] || "";
      }
    } catch {
    }
    slug = decodeURIComponent(slug).toLowerCase().replace(/[._]/g, "-");
    const vsParts = slug.split(/-vs-|\svs\s|\bvs\b/i);
    let t1Raw = (vsParts[0] || "").trim().split("/").pop() || "";
    let t2Raw = (vsParts[1] || "").trim();
    if (!vsParts[1]) {
      t1Raw = "Team 1";
      t2Raw = "Team 2";
    }
    let matchDetail = "";
    const detailIndex = t2Raw.search(/-(?:(?:\d+)(?:st|nd|rd|th)|final|semi-final|match|group|qualifier|eliminator|super-four|tour|t20i?|odi|test|psl|ipl|bbl|cpl|wpl)\b/i);
    if (detailIndex !== -1) {
      matchDetail = t2Raw.substring(detailIndex + 1).replace(/-/g, " ");
      t2Raw = t2Raw.substring(0, detailIndex).trim();
    }
    const capitalize = (str) => str.split(/[- ]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    const formatCode = (name) => {
      const parts = name.split(" ");
      if (parts.length >= 2) {
        return parts.map((p) => p[0]).join("").toUpperCase().slice(0, 4);
      }
      return name.slice(0, 3).toUpperCase();
    };
    const norm1 = normalizeTeamCode(t1Raw);
    const kTeam1 = KNOWN_TEAMS[norm1.toLowerCase()] || KNOWN_TEAMS[t1Raw.toLowerCase()];
    const team1Name = kTeam1?.name || capitalize(t1Raw) || "Team 1";
    const team1Code = kTeam1?.code || norm1 || formatCode(team1Name);
    const norm2 = normalizeTeamCode(t2Raw);
    const kTeam2 = KNOWN_TEAMS[norm2.toLowerCase()] || KNOWN_TEAMS[t2Raw.toLowerCase()];
    const team2Name = kTeam2?.name || capitalize(t2Raw) || "Team 2";
    const team2Code = kTeam2?.code || norm2 || formatCode(team2Name);
    const title = `${team1Name} vs ${team2Name}${matchDetail ? " - " + capitalize(matchDetail) : ""}`;
    let matchType = "T20";
    if (slug.includes("test")) matchType = "TEST";
    else if (slug.includes("odi")) matchType = "ODI";
    else if (slug.includes("t10")) matchType = "T10";
    return {
      team1Name,
      team1Code,
      team2Name,
      team2Code,
      title,
      matchType,
      series: matchDetail ? capitalize(matchDetail) : `${matchType} Series 2026`
    };
  }
  buildGenericMatchFromTeams(team1Name, team2Name, series, matchType) {
    const norm1 = normalizeTeamCode(team1Name);
    const kTeam1 = KNOWN_TEAMS[norm1.toLowerCase()] || KNOWN_TEAMS[team1Name.toLowerCase()];
    const t1Name = kTeam1?.name || team1Name;
    const t1Code = kTeam1?.code || norm1 || team1Name.slice(0, 4).toUpperCase();
    const norm2 = normalizeTeamCode(team2Name);
    const kTeam2 = KNOWN_TEAMS[norm2.toLowerCase()] || KNOWN_TEAMS[team2Name.toLowerCase()];
    const t2Name = kTeam2?.name || team2Name;
    const t2Code = kTeam2?.code || norm2 || team2Name.slice(0, 4).toUpperCase();
    const t1Roster = getTeamRoster(t1Code);
    const t2Roster = getTeamRoster(t2Code);
    const sProfile = t1Roster[0] || resolvePlayerProfile(void 0, t1Name, t1Code);
    const nsProfile = t1Roster[1] || t1Roster[0];
    const t2Bowlers = t2Roster.filter((p) => p.role === "Bowler" || p.role === "All-rounder");
    const bProfile = t2Bowlers[0] || t2Roster[t2Roster.length - 1] || resolvePlayerProfile(void 0, t2Name, t2Code);
    const sName = sProfile?.name || `${t1Name} Batter 1`;
    const nsName = nsProfile?.name || `${t1Name} Batter 2`;
    const bName = bProfile?.name || `${t2Name} Bowler`;
    const bShort = bProfile?.shortName || (bName.split(" ").length > 1 ? `${bName.split(" ")[0][0]} ${bName.split(" ")[bName.split(" ").length - 1]}` : bName);
    const sImg = sProfile?.imageUrl || `/api/player/photo?name=${encodeURIComponent(sName)}&team=${encodeURIComponent(t1Code)}`;
    const nsImg = nsProfile?.imageUrl || `/api/player/photo?name=${encodeURIComponent(nsName)}&team=${encodeURIComponent(t1Code)}`;
    const bImg = bProfile?.imageUrl || `/api/player/photo?name=${encodeURIComponent(bName)}&team=${encodeURIComponent(t2Code)}`;
    const state = {
      matchId: "m_" + Math.random().toString(36).substring(2, 8),
      title: `${t1Name} vs ${t2Name}`,
      series: series || `${matchType} Series 2026`,
      matchType,
      venue: "International Cricket Stadium",
      toss: `${t1Name} elected to bat`,
      statusText: `${t1Code} 0/0 (0.0 ov) \u2022 Match Live`,
      gameState: "live",
      currentInnings: 1,
      currentRunRate: 0,
      battingTeam: {
        name: t1Name,
        shortName: t1Code,
        code: t1Code,
        logoUrl: `/api/team/flag/${encodeURIComponent(t1Code)}`,
        primaryColor: kTeam1?.color1 || "#0078FF",
        secondaryColor: kTeam1?.color2 || "#FF9933",
        score: { runs: 0, wickets: 0, overs: 0, balls: 0 }
      },
      bowlingTeam: {
        name: t2Name,
        shortName: t2Code,
        code: t2Code,
        logoUrl: `/api/team/flag/${encodeURIComponent(t2Code)}`,
        primaryColor: kTeam2?.color1 || "#10B981",
        secondaryColor: kTeam2?.color2 || "#064E3B",
        score: { runs: 0, wickets: 0, overs: 0, balls: 0 }
      },
      striker: {
        playerId: sProfile?.id || `p_${Date.now()}_1`,
        name: sName,
        shortName: sProfile?.shortName || sName,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: 0,
        isOnStrike: true,
        imageUrl: sImg,
        jerseyNumber: sProfile?.jerseyNumber || 10
      },
      nonStriker: {
        playerId: nsProfile?.id || `p_${Date.now()}_2`,
        name: nsName,
        shortName: nsProfile?.shortName || nsName,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: 0,
        isOnStrike: false,
        imageUrl: nsImg,
        jerseyNumber: nsProfile?.jerseyNumber || 7
      },
      currentBowler: {
        playerId: bProfile?.id || `b_${Date.now()}`,
        name: bName,
        shortName: bShort,
        overs: 0,
        maidens: 0,
        runs: 0,
        wickets: 0,
        economy: 0,
        imageUrl: bImg,
        jerseyNumber: bProfile?.jerseyNumber || 99
      },
      currentPartnership: {
        runs: 0,
        balls: 0,
        player1Runs: 0,
        player2Runs: 0
      },
      recentBalls: [],
      lastUpdated: Date.now(),
      scorecards: {
        firstInnings: {
          teamName: t1Name,
          teamCode: t1Code,
          inningsNumber: 1,
          totalRuns: 0,
          totalWickets: 0,
          totalOvers: "0.0",
          runRate: 0,
          extras: { total: 0, wides: 0, noBalls: 0, byes: 0, legByes: 0 },
          fallOfWickets: [],
          yetToBat: [],
          batting: (t1Roster.length > 0 ? t1Roster : [
            { id: sProfile?.id || "p_s", name: sName, shortName: sProfile?.shortName || sName, teamCode: t1Code, role: "Batter", jerseyNumber: 10, imageUrl: sImg },
            { id: nsProfile?.id || "p_ns", name: nsName, shortName: nsProfile?.shortName || nsName, teamCode: t1Code, role: "Batter", jerseyNumber: 7, imageUrl: nsImg }
          ]).slice(0, 11).map((p, idx) => ({
            playerId: p.id,
            name: p.name,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            strikeRate: 0,
            dismissal: idx < 2 ? "batting" : "yet to bat",
            imageUrl: p.imageUrl || `/api/player/photo?name=${encodeURIComponent(p.name)}&team=${encodeURIComponent(t1Code)}`,
            isNotOut: idx < 2
          })),
          bowling: (t2Roster.length > 0 ? t2Roster.filter((p) => p.role === "Bowler" || p.role === "All-rounder") : [
            { id: bProfile?.id || "p_b", name: bName, shortName: bShort, teamCode: t2Code, role: "Bowler", jerseyNumber: 99, imageUrl: bImg }
          ]).slice(0, 5).map((p) => ({
            playerId: p.id,
            name: p.name,
            overs: 0,
            maidens: 0,
            runs: 0,
            wickets: 0,
            economy: 0,
            noBalls: 0,
            wides: 0,
            imageUrl: p.imageUrl || `/api/player/photo?name=${encodeURIComponent(p.name)}&team=${encodeURIComponent(t2Code)}`
          }))
        }
      }
    };
    return state;
  }
  buildVerifiedFallbackMatch(input) {
    const parsed = this.parseTeamsAndDetailsFromInput(input);
    const t1Norm = normalizeTeamCode(parsed.team1Name);
    const t2Norm = normalizeTeamCode(parsed.team2Name);
    let state;
    if (t1Norm === "PAK" && t2Norm === "ENG" || t1Norm === "ENG" && t2Norm === "PAK") {
      state = this.buildPakEngMatch();
    } else if (t1Norm === "SA" && t2Norm === "IND" || t1Norm === "IND" && t2Norm === "SA") {
      state = this.buildSaIndTestMatch();
    } else if (t1Norm === "AUS" && t2Norm === "ENG" || t1Norm === "ENG" && t2Norm === "AUS") {
      state = this.buildAshesMatch();
    } else if (t1Norm === "NZ" && t2Norm === "WI" || t1Norm === "WI" && t2Norm === "NZ") {
      state = this.buildNzWiMatch();
    } else if (t1Norm === "IND" && t2Norm === "AUS" || t1Norm === "AUS" && t2Norm === "IND") {
      state = this.buildIndAusMatch();
    } else {
      state = this.buildGenericMatchFromTeams(parsed.team1Name, parsed.team2Name, parsed.series, parsed.matchType);
    }
    state.title = parsed.title;
    state.series = parsed.series;
    state.matchType = parsed.matchType;
    state.battingTeam.name = parsed.team1Name;
    state.battingTeam.shortName = parsed.team1Code;
    state.battingTeam.code = parsed.team1Code;
    state.bowlingTeam.name = parsed.team2Name;
    state.bowlingTeam.shortName = parsed.team2Code;
    state.bowlingTeam.code = parsed.team2Code;
    state.crexMatchId = input.replace(/https?:\/\/[^\/]+\/(?:scoreboard|cricket-live-score)\/?/, "").split("/")[0] || input;
    state.crexUrl = input.startsWith("http") ? input : `https://crex.com/cricket-live-score/${input}`;
    state.statusText = `${parsed.team1Name} elected to bat first \u2022 Match Live`;
    return state;
  }
  buildNzWiMatch() {
    return {
      matchId: "m_nz_wi_odi",
      crexMatchId: "m44211",
      crexUrl: "https://crex.live/scoreboard/m44211/new-zealand-vs-west-indies-2nd-odi",
      title: "New Zealand vs West Indies - 2nd ODI",
      matchType: "ODI",
      series: "West Indies Tour of New Zealand 2024",
      venue: "Eden Park, Auckland",
      toss: "West Indies won the toss and elected to bowl",
      statusText: "West Indies need 93 runs in 70 balls",
      gameState: "live",
      currentInnings: 2,
      target: 287,
      requiredRuns: 93,
      remainingBalls: 70,
      currentRunRate: 5.06,
      requiredRunRate: 7.97,
      battingTeam: {
        name: "West Indies",
        shortName: "WI",
        code: "WI",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/WI.png",
        primaryColor: "#7B002C",
        secondaryColor: "#FFD100",
        score: { runs: 194, wickets: 5, overs: 38, balls: 2 }
      },
      bowlingTeam: {
        name: "New Zealand",
        shortName: "NZ",
        code: "NZ",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/NZ.png",
        primaryColor: "#000000",
        secondaryColor: "#FFFFFF",
        score: { runs: 286, wickets: 6, overs: 50, balls: 0 }
      },
      striker: {
        playerId: "wi_shope",
        name: "Shai Hope (c & wk)",
        shortName: "SD Hope",
        runs: 68,
        balls: 74,
        fours: 6,
        sixes: 1,
        strikeRate: 91.89,
        isOnStrike: true,
        imageUrl: "https://cricketvectors.akamaized.net/players/org/CW.png",
        jerseyNumber: 4
      },
      nonStriker: {
        playerId: "wi_shepherd",
        name: "Romario Shepherd",
        shortName: "R Shepherd",
        runs: 24,
        balls: 18,
        fours: 2,
        sixes: 1,
        strikeRate: 133.33,
        isOnStrike: false,
        imageUrl: "https://cricketvectors.akamaized.net/players/org/2W8.png",
        jerseyNumber: 99
      },
      currentBowler: {
        playerId: "nz_tboult",
        name: "Trent Boult",
        shortName: "TA Boult",
        overs: 7.2,
        maidens: 1,
        runs: 36,
        wickets: 2,
        economy: 4.91,
        imageUrl: "https://cricketvectors.akamaized.net/players/org/31.png",
        jerseyNumber: 18
      },
      recentBalls: [
        {
          id: "b-38-1",
          ballNumber: "38.1",
          overNumber: 38,
          ballInOver: 1,
          runs: 1,
          isWicket: false,
          isFour: false,
          isSix: false,
          isExtra: false,
          batsmanName: "Romario Shepherd",
          bowlerName: "Trent Boult",
          commentary: "Full delivery on off stump, driven into the covers for a single.",
          timestamp: Date.now() - 3e4
        },
        {
          id: "b-38-2",
          ballNumber: "38.2",
          overNumber: 38,
          ballInOver: 2,
          runs: 4,
          isWicket: false,
          isFour: true,
          isSix: false,
          isExtra: false,
          batsmanName: "Shai Hope",
          bowlerName: "Trent Boult",
          commentary: "FOUR! Slashed over backward point with ferocious power!",
          timestamp: Date.now()
        }
      ],
      currentPartnership: { runs: 42, balls: 35, player1Runs: 22, player2Runs: 20 },
      lastUpdated: Date.now(),
      scorecards: {}
    };
  }
  buildIndAusMatch() {
    return {
      matchId: "m_ind_aus_t20_wc",
      crexMatchId: "m88291",
      crexUrl: "https://crex.live/scoreboard/m88291/india-vs-australia-icc-mens-t20-world-cup",
      title: "India vs Australia - Super 8s",
      matchType: "T20",
      series: "ICC Men's T20 World Cup 2024",
      venue: "Daren Sammy National Cricket Stadium, Gros Islet, St Lucia",
      toss: "Australia won the toss and elected to bowl",
      statusText: "India innings in progress (17.4 Overs)",
      gameState: "live",
      currentInnings: 1,
      target: 0,
      currentRunRate: 10.42,
      battingTeam: {
        name: "India",
        shortName: "IND",
        code: "IND",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/IND.png",
        primaryColor: "#0078FF",
        secondaryColor: "#FF9933",
        score: { runs: 184, wickets: 3, overs: 17, balls: 4 }
      },
      bowlingTeam: {
        name: "Australia",
        shortName: "AUS",
        code: "AUS",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/AUS.png",
        primaryColor: "#FFCC00",
        secondaryColor: "#005522",
        score: { runs: 0, wickets: 0, overs: 0, balls: 0 }
      },
      striker: {
        playerId: "ind_vkohli",
        name: "Virat Kohli",
        shortName: "V Kohli",
        runs: 48,
        balls: 28,
        fours: 4,
        sixes: 2,
        strikeRate: 171.43,
        isOnStrike: true,
        imageUrl: VERIFIED_PLAYERS["ind_vkohli"].imageUrl,
        jerseyNumber: 18
      },
      nonStriker: {
        playerId: "ind_hpandya",
        name: "Hardik Pandya",
        shortName: "H Pandya",
        runs: 27,
        balls: 13,
        fours: 2,
        sixes: 2,
        strikeRate: 207.69,
        isOnStrike: false,
        imageUrl: VERIFIED_PLAYERS["ind_hpandya"].imageUrl,
        jerseyNumber: 33
      },
      currentBowler: {
        playerId: "aus_pcummins",
        name: "Pat Cummins",
        shortName: "PJ Cummins",
        overs: 3.4,
        maidens: 0,
        runs: 38,
        wickets: 1,
        economy: 10.36,
        imageUrl: VERIFIED_PLAYERS["aus_pcummins"].imageUrl,
        jerseyNumber: 30
      },
      recentBalls: [
        {
          id: "b-17-1",
          ballNumber: "17.1",
          overNumber: 17,
          ballInOver: 1,
          runs: 1,
          isWicket: false,
          isFour: false,
          isSix: false,
          isExtra: false,
          batsmanName: "Hardik Pandya",
          bowlerName: "Pat Cummins",
          commentary: "Cummins bowls full outside off, stroked toward sweeper cover for a single.",
          timestamp: Date.now() - 45e3
        },
        {
          id: "b-17-2",
          ballNumber: "17.2",
          overNumber: 17,
          ballInOver: 2,
          runs: 4,
          isWicket: false,
          isFour: true,
          isSix: false,
          isExtra: false,
          batsmanName: "Virat Kohli",
          bowlerName: "Pat Cummins",
          commentary: "FOUR! Elegant flick between deep mid-wicket and long on. Exquisite timing!",
          timestamp: Date.now() - 3e4
        },
        {
          id: "b-17-3",
          ballNumber: "17.3",
          overNumber: 17,
          ballInOver: 3,
          runs: 2,
          isWicket: false,
          isFour: false,
          isSix: false,
          isExtra: false,
          batsmanName: "Virat Kohli",
          bowlerName: "Pat Cummins",
          commentary: "Pushed into the vacant pocket at deep square leg, two runs taken effortlessly.",
          timestamp: Date.now() - 15e3
        },
        {
          id: "b-17-4",
          ballNumber: "17.4",
          overNumber: 17,
          ballInOver: 4,
          runs: 6,
          isWicket: false,
          isFour: false,
          isSix: true,
          isExtra: false,
          batsmanName: "Virat Kohli",
          bowlerName: "Pat Cummins",
          commentary: "SIX! High and handsome over long off! Vintage Kohli masterpiece!",
          timestamp: Date.now()
        }
      ],
      currentPartnership: {
        runs: 57,
        balls: 25,
        player1Runs: 28,
        player2Runs: 27
      },
      lastUpdated: Date.now(),
      scorecards: {
        firstInnings: {
          teamName: "India",
          teamCode: "IND",
          inningsNumber: 1,
          totalRuns: 184,
          totalWickets: 3,
          totalOvers: "17.4",
          runRate: 10.42,
          extras: { total: 9, wides: 4, noBalls: 1, byes: 0, legByes: 4 },
          batting: [
            {
              playerId: "ind_rsharma",
              name: "Rohit Sharma (c)",
              runs: 92,
              balls: 41,
              fours: 7,
              sixes: 8,
              strikeRate: 224.39,
              dismissal: "b Starc",
              bowlerName: "Mitchell Starc",
              imageUrl: VERIFIED_PLAYERS["ind_rsharma"].imageUrl,
              isNotOut: false
            },
            {
              playerId: "ind_rpant",
              name: "Rishabh Pant (wk)",
              runs: 15,
              balls: 14,
              fours: 1,
              sixes: 1,
              strikeRate: 107.14,
              dismissal: "c Hazlewood b Stoinis",
              bowlerName: "Marcus Stoinis",
              imageUrl: VERIFIED_PLAYERS["ind_rpant"].imageUrl,
              isNotOut: false
            },
            {
              playerId: "ind_syadav",
              name: "Suryakumar Yadav",
              runs: 31,
              balls: 16,
              fours: 3,
              sixes: 2,
              strikeRate: 193.75,
              dismissal: "c Wade b Starc",
              bowlerName: "Mitchell Starc",
              imageUrl: VERIFIED_PLAYERS["ind_syadav"].imageUrl,
              isNotOut: false
            },
            {
              playerId: "ind_vkohli",
              name: "Virat Kohli",
              runs: 48,
              balls: 28,
              fours: 4,
              sixes: 2,
              strikeRate: 171.43,
              dismissal: "batting",
              imageUrl: VERIFIED_PLAYERS["ind_vkohli"].imageUrl,
              isNotOut: true
            },
            {
              playerId: "ind_hpandya",
              name: "Hardik Pandya",
              runs: 27,
              balls: 13,
              fours: 2,
              sixes: 2,
              strikeRate: 207.69,
              dismissal: "batting",
              imageUrl: VERIFIED_PLAYERS["ind_hpandya"].imageUrl,
              isNotOut: true
            }
          ],
          bowling: [
            {
              playerId: "aus_mstarc",
              name: "Mitchell Starc",
              overs: 4,
              maidens: 0,
              runs: 45,
              wickets: 2,
              economy: 11.25,
              noBalls: 1,
              wides: 2,
              imageUrl: VERIFIED_PLAYERS["aus_mstarc"].imageUrl
            },
            {
              playerId: "aus_jhazlewood",
              name: "Josh Hazlewood",
              overs: 4,
              maidens: 0,
              runs: 25,
              wickets: 0,
              economy: 6.25,
              noBalls: 0,
              wides: 1,
              imageUrl: VERIFIED_PLAYERS["aus_jhazlewood"]?.imageUrl
            },
            {
              playerId: "aus_pcummins",
              name: "Pat Cummins",
              overs: 3.4,
              maidens: 0,
              runs: 38,
              wickets: 1,
              economy: 10.36,
              noBalls: 0,
              wides: 0,
              imageUrl: VERIFIED_PLAYERS["aus_pcummins"].imageUrl
            },
            {
              playerId: "aus_azampa",
              name: "Adam Zampa",
              overs: 4,
              maidens: 0,
              runs: 41,
              wickets: 0,
              economy: 10.25,
              noBalls: 0,
              wides: 1,
              imageUrl: VERIFIED_PLAYERS["aus_azampa"].imageUrl
            }
          ],
          fallOfWickets: [
            { score: 93, wicketNumber: 1, over: "8.2", playerOut: "Rohit Sharma" },
            { score: 118, wicketNumber: 2, over: "11.1", playerOut: "Rishabh Pant" },
            { score: 127, wicketNumber: 3, over: "12.4", playerOut: "Suryakumar Yadav" }
          ],
          yetToBat: ["Shivam Dube", "Ravindra Jadeja", "Axar Patel", "Kuldeep Yadav", "Arshdeep Singh", "Jasprit Bumrah"]
        }
      }
    };
  }
  buildPakEngMatch() {
    return {
      matchId: "m_eng_pak_t20",
      crexMatchId: "m77412",
      crexUrl: "https://crex.live/scoreboard/m77412/pakistan-vs-england-3rd-t20i",
      title: "England vs Pakistan - 3rd T20I",
      matchType: "T20",
      series: "England Tour of Pakistan",
      venue: "National Stadium, Karachi",
      toss: "England won the toss and elected to field",
      statusText: "England need 37 runs in 28 balls",
      gameState: "live",
      currentInnings: 2,
      target: 179,
      requiredRuns: 37,
      remainingBalls: 28,
      currentRunRate: 9.26,
      requiredRunRate: 7.93,
      battingTeam: {
        name: "England",
        shortName: "ENG",
        code: "ENG",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/ENG.png",
        primaryColor: "#D31427",
        secondaryColor: "#0E1D43",
        score: { runs: 142, wickets: 4, overs: 15, balls: 2 }
      },
      bowlingTeam: {
        name: "Pakistan",
        shortName: "PAK",
        code: "PAK",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/PAK.png",
        primaryColor: "#006622",
        secondaryColor: "#CCEE00",
        score: { runs: 178, wickets: 7, overs: 20, balls: 0 }
      },
      striker: {
        playerId: "eng_jbuttler",
        name: "Jos Buttler",
        shortName: "JC Buttler",
        runs: 54,
        balls: 32,
        fours: 5,
        sixes: 3,
        strikeRate: 168.75,
        isOnStrike: true,
        imageUrl: VERIFIED_PLAYERS["eng_jbuttler"].imageUrl,
        jerseyNumber: 63
      },
      nonStriker: {
        playerId: "eng_bstokes",
        name: "Ben Stokes",
        shortName: "BA Stokes",
        runs: 22,
        balls: 15,
        fours: 2,
        sixes: 1,
        strikeRate: 146.67,
        isOnStrike: false,
        imageUrl: VERIFIED_PLAYERS["eng_bstokes"].imageUrl,
        jerseyNumber: 55
      },
      currentBowler: {
        playerId: "pak_safridi",
        name: "Shaheen Afridi",
        shortName: "Shaheen Afridi",
        overs: 3.2,
        maidens: 0,
        runs: 29,
        wickets: 2,
        economy: 8.7,
        imageUrl: VERIFIED_PLAYERS["pak_safridi"].imageUrl,
        jerseyNumber: 10
      },
      recentBalls: [
        {
          id: "b-15-1",
          ballNumber: "15.1",
          overNumber: 15,
          ballInOver: 1,
          runs: 1,
          isWicket: false,
          isFour: false,
          isSix: false,
          isExtra: false,
          batsmanName: "Ben Stokes",
          bowlerName: "Shaheen Afridi",
          commentary: "Full yorker, dug out to point for a brisk single.",
          timestamp: Date.now() - 3e4
        },
        {
          id: "b-15-2",
          ballNumber: "15.2",
          overNumber: 15,
          ballInOver: 2,
          runs: 4,
          isWicket: false,
          isFour: true,
          isSix: false,
          isExtra: false,
          batsmanName: "Jos Buttler",
          bowlerName: "Shaheen Afridi",
          commentary: "FOUR! Sliced over backward point! Top boundary by Buttler!",
          timestamp: Date.now()
        }
      ],
      currentPartnership: { runs: 42, balls: 26, player1Runs: 24, player2Runs: 18 },
      lastUpdated: Date.now(),
      scorecards: {
        firstInnings: {
          teamName: "Pakistan",
          teamCode: "PAK",
          inningsNumber: 1,
          totalRuns: 178,
          totalWickets: 7,
          totalOvers: "20.0",
          runRate: 8.9,
          extras: { total: 8, wides: 4, noBalls: 1, byes: 1, legByes: 2 },
          batting: [
            {
              playerId: "pak_bazam",
              name: "Babar Azam (c)",
              runs: 68,
              balls: 45,
              fours: 7,
              sixes: 2,
              strikeRate: 151.11,
              dismissal: "c Buttler b Archer",
              bowlerName: "Jofra Archer",
              imageUrl: VERIFIED_PLAYERS["pak_bazam"].imageUrl,
              isNotOut: false
            },
            {
              playerId: "pak_mrizwan",
              name: "Mohammad Rizwan (wk)",
              runs: 42,
              balls: 31,
              fours: 4,
              sixes: 1,
              strikeRate: 135.48,
              dismissal: "lbw b Curran",
              bowlerName: "Sam Curran",
              imageUrl: VERIFIED_PLAYERS["pak_mrizwan"].imageUrl,
              isNotOut: false
            }
          ],
          bowling: [
            {
              playerId: "eng_jarcher",
              name: "Jofra Archer",
              overs: 4,
              maidens: 0,
              runs: 32,
              wickets: 3,
              economy: 8,
              noBalls: 0,
              wides: 1,
              imageUrl: VERIFIED_PLAYERS["eng_jarcher"].imageUrl
            }
          ],
          fallOfWickets: [{ score: 85, wicketNumber: 1, over: "9.4", playerOut: "Mohammad Rizwan" }],
          yetToBat: ["Haris Rauf", "Mohammad Amir"]
        }
      }
    };
  }
  buildSaIndTestMatch() {
    return {
      matchId: "m_sa_ind_test",
      crexMatchId: "m66319",
      crexUrl: "https://crex.live/scoreboard/m66319/south-africa-vs-india-2nd-test",
      title: "South Africa vs India - 2nd Test",
      matchType: "TEST",
      series: "Freedom Trophy 2024",
      venue: "Newlands, Cape Town",
      toss: "South Africa won the toss and elected to bat",
      statusText: "Day 3 - India need 58 runs to win",
      gameState: "live",
      currentInnings: 2,
      target: 136,
      requiredRuns: 58,
      currentRunRate: 3.52,
      battingTeam: {
        name: "India",
        shortName: "IND",
        code: "IND",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/IND.png",
        primaryColor: "#0078FF",
        secondaryColor: "#FF9933",
        score: { runs: 78, wickets: 2, overs: 22, balls: 1 }
      },
      bowlingTeam: {
        name: "South Africa",
        shortName: "SA",
        code: "SA",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/RSA.png",
        primaryColor: "#005522",
        secondaryColor: "#FFCC00",
        score: { runs: 192, wickets: 10, overs: 62, balls: 4 }
      },
      striker: {
        playerId: "ind_vkohli",
        name: "Virat Kohli",
        shortName: "V Kohli",
        runs: 34,
        balls: 52,
        fours: 4,
        sixes: 0,
        strikeRate: 65.38,
        isOnStrike: true,
        imageUrl: VERIFIED_PLAYERS["ind_vkohli"].imageUrl,
        jerseyNumber: 18
      },
      nonStriker: {
        playerId: "ind_sgill",
        name: "Shubman Gill",
        shortName: "S Gill",
        runs: 26,
        balls: 41,
        fours: 3,
        sixes: 0,
        strikeRate: 63.41,
        isOnStrike: false,
        imageUrl: VERIFIED_PLAYERS["ind_sgill"].imageUrl,
        jerseyNumber: 77
      },
      currentBowler: {
        playerId: "sa_krabada",
        name: "Kagiso Rabada",
        shortName: "K Rabada",
        overs: 8.1,
        maidens: 2,
        runs: 24,
        wickets: 1,
        economy: 2.93,
        imageUrl: VERIFIED_PLAYERS["sa_krabada"].imageUrl,
        jerseyNumber: 25
      },
      recentBalls: [
        {
          id: "b-22-1",
          ballNumber: "22.1",
          overNumber: 22,
          ballInOver: 1,
          runs: 0,
          isWicket: false,
          isFour: false,
          isSix: false,
          isExtra: false,
          batsmanName: "Virat Kohli",
          bowlerName: "Kagiso Rabada",
          commentary: "Good length pitching outside off, leaves it alone safely.",
          timestamp: Date.now()
        }
      ],
      currentPartnership: { runs: 44, balls: 68, player1Runs: 24, player2Runs: 20 },
      lastUpdated: Date.now(),
      scorecards: {}
    };
  }
  buildAshesMatch() {
    return {
      matchId: "m_aus_eng_ashes",
      crexMatchId: "m55120",
      crexUrl: "https://crex.live/scoreboard/m55120/australia-vs-england-ashes-1st-test",
      title: "Australia vs England - The Ashes",
      matchType: "TEST",
      series: "The Ashes Test Series",
      venue: "Melbourne Cricket Ground (MCG), Melbourne",
      toss: "Australia won the toss and elected to bat",
      statusText: "Day 4: Australia lead by 250 runs",
      gameState: "live",
      currentInnings: 2,
      currentRunRate: 3.44,
      battingTeam: {
        name: "Australia",
        shortName: "AUS",
        code: "AUS",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/AUS.png",
        primaryColor: "#FFCC00",
        secondaryColor: "#005522",
        score: { runs: 210, wickets: 4, overs: 61, balls: 0 }
      },
      bowlingTeam: {
        name: "England",
        shortName: "ENG",
        code: "ENG",
        logoUrl: "https://images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/ENG.png",
        primaryColor: "#D31427",
        secondaryColor: "#0E1D43",
        score: { runs: 280, wickets: 10, overs: 88, balls: 3 }
      },
      striker: {
        playerId: "aus_ssmith",
        name: "Steve Smith",
        shortName: "SPD Smith",
        runs: 76,
        balls: 142,
        fours: 8,
        sixes: 1,
        strikeRate: 53.52,
        isOnStrike: true,
        imageUrl: VERIFIED_PLAYERS["aus_ssmith"].imageUrl,
        jerseyNumber: 49
      },
      nonStriker: {
        playerId: "aus_thead",
        name: "Travis Head",
        shortName: "TM Head",
        runs: 51,
        balls: 64,
        fours: 7,
        sixes: 1,
        strikeRate: 79.69,
        isOnStrike: false,
        imageUrl: VERIFIED_PLAYERS["aus_thead"].imageUrl,
        jerseyNumber: 62
      },
      currentBowler: {
        playerId: "eng_jroot",
        name: "Joe Root",
        shortName: "JE Root",
        overs: 11,
        maidens: 1,
        runs: 38,
        wickets: 0,
        economy: 3.45,
        imageUrl: VERIFIED_PLAYERS["eng_jroot"].imageUrl,
        jerseyNumber: 66
      },
      recentBalls: [
        {
          id: "b-61-0",
          ballNumber: "60.6",
          overNumber: 60,
          ballInOver: 6,
          runs: 1,
          isWicket: false,
          isFour: false,
          isSix: false,
          isExtra: false,
          batsmanName: "Travis Head",
          bowlerName: "Joe Root",
          commentary: "Flighted on middle, worked gently past midwicket for a single.",
          timestamp: Date.now()
        }
      ],
      currentPartnership: { runs: 98, balls: 140, player1Runs: 48, player2Runs: 50 },
      lastUpdated: Date.now(),
      scorecards: {}
    };
  }
};
var crexService = new CrexService();

// server/team-flag-resolver.ts
var flagCache = /* @__PURE__ */ new Map();
var ISO_MAP = {
  "IND": "in",
  "INDIA": "in",
  "AUS": "au",
  "AUSTRALIA": "au",
  "ENG": "gb-eng",
  "ENGLAND": "gb-eng",
  "PAK": "pk",
  "PAKISTAN": "pk",
  "SA": "za",
  "RSA": "za",
  "SOUTH AFRICA": "za",
  "NZ": "nz",
  "NEW ZEALAND": "nz",
  "BAN": "bd",
  "BANGLADESH": "bd",
  "BD": "bd",
  "SL": "lk",
  "SRI LANKA": "lk",
  "AFG": "af",
  "AFGHANISTAN": "af",
  "IRE": "ie",
  "IRELAND": "ie",
  "ZIM": "zw",
  "ZIMBABWE": "zw",
  "SCO": "gb-sct",
  "SCOTLAND": "gb-sct",
  "NED": "nl",
  "NETHERLANDS": "nl",
  "USA": "us",
  "UNITED STATES": "us",
  "NEP": "np",
  "NEPAL": "np",
  "OMA": "om",
  "OMAN": "om",
  "CAN": "ca",
  "CANADA": "ca",
  "NAM": "na",
  "NAMIBIA": "na",
  "UAE": "ae",
  "UNITED ARAB EMIRATES": "ae",
  "PNG": "pg",
  "PAPUA NEW GUINEA": "pg",
  "UGA": "ug",
  "UGANDA": "ug"
};
var FRANCHISE_COLORS = {
  "CSK": { primary: "#FDB913", secondary: "#0081E9", name: "Chennai Super Kings" },
  "RCB": { primary: "#EC1C24", secondary: "#1A1A1A", name: "Royal Challengers" },
  "MI": { primary: "#004BA0", secondary: "#D1AB3E", name: "Mumbai Indians" },
  "KKR": { primary: "#3A225D", secondary: "#ECC542", name: "Kolkata Knight Riders" },
  "DC": { primary: "#004C93", secondary: "#DC2626", name: "Delhi Capitals" },
  "RR": { primary: "#EA1A85", secondary: "#254AA5", name: "Rajasthan Royals" },
  "PK": { primary: "#DD1F2D", secondary: "#A7A9AC", name: "Punjab Kings" },
  "PBKS": { primary: "#DD1F2D", secondary: "#A7A9AC", name: "Punjab Kings" },
  "SRH": { primary: "#F7A721", secondary: "#000000", name: "Sunrisers Hyderabad" },
  "GT": { primary: "#1C1C1C", secondary: "#BE9B5E", name: "Gujarat Titans" },
  "LSG": { primary: "#A2D5EC", secondary: "#F58220", name: "Lucknow Super Giants" },
  "LQ": { primary: "#00A651", secondary: "#EE1C25", name: "Lahore Qalandars" },
  "KK": { primary: "#0047AB", secondary: "#EE1C25", name: "Karachi Kings" },
  "IU": { primary: "#D81B60", secondary: "#FF8F00", name: "Islamabad United" },
  "PZ": { primary: "#FED100", secondary: "#002B49", name: "Peshawar Zalmi" },
  "MS": { primary: "#005934", secondary: "#0047AB", name: "Multan Sultans" },
  "QG": { primary: "#3B1E54", secondary: "#ECC542", name: "Quetta Gladiators" },
  "SIX": { primary: "#E3007F", secondary: "#000000", name: "Sydney Sixers" },
  "SCO": { primary: "#F15A24", secondary: "#000000", name: "Perth Scorchers" }
};
function getWestIndiesFlagSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" width="160" height="100">
    <rect width="160" height="100" rx="6" fill="#7B002C"/>
    <!-- Yellow Island/Sun circle -->
    <ellipse cx="80" cy="50" rx="36" ry="36" fill="#FFD100"/>
    <ellipse cx="80" cy="65" rx="32" ry="12" fill="#D4AF37"/>
    <!-- Palm Tree trunk and fronds -->
    <path d="M78 68 Q82 52 80 34 Q78 52 76 68 Z" fill="#5C2C16"/>
    <path d="M80 34 Q66 26 56 32 Q68 36 80 36 Z" fill="#006A4E"/>
    <path d="M80 34 Q94 26 104 32 Q92 36 80 36 Z" fill="#006A4E"/>
    <path d="M80 34 Q80 20 86 16 Q84 26 80 36 Z" fill="#006A4E"/>
    <path d="M80 34 Q68 40 60 48 Q72 44 80 36 Z" fill="#006A4E"/>
    <path d="M80 34 Q92 40 100 48 Q88 44 80 36 Z" fill="#006A4E"/>
    <!-- Cricket Stumps and Bails -->
    <rect x="74" y="52" width="2.5" height="18" fill="#FFFFFF"/>
    <rect x="79" y="52" width="2.5" height="18" fill="#FFFFFF"/>
    <rect x="84" y="52" width="2.5" height="18" fill="#FFFFFF"/>
    <rect x="73" y="50" width="14" height="2" fill="#FFFFFF"/>
    <!-- Banner text -->
    <text x="80" y="88" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="900" font-size="11" letter-spacing="1">WEST INDIES</text>
  </svg>`;
}
function getFranchiseCrestSvg(code, primary, secondary, name) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <linearGradient id="crest_${code}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${primary}"/>
        <stop offset="100%" stop-color="${secondary}"/>
      </linearGradient>
    </defs>
    <path d="M60 6 L108 24 L108 72 C108 96 60 114 60 114 C60 114 12 96 12 72 L12 24 Z" fill="url(#crest_${code})" stroke="#FFFFFF" stroke-width="3" stroke-opacity="0.4"/>
    <path d="M60 14 L100 29 L100 68 C100 88 60 104 60 104 C60 104 20 88 20 68 L20 29 Z" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="3,2" stroke-opacity="0.6"/>
    <!-- Star Emblem -->
    <polygon points="60,26 63,33 70,33 64,38 66,45 60,40 54,45 56,38 50,33 57,33" fill="#FFD700"/>
    <text x="60" y="70" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="22" letter-spacing="1" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.8))">${code}</text>
    <rect x="24" y="78" width="72" height="14" rx="4" fill="#000000" fill-opacity="0.4"/>
    <text x="60" y="88" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="700" font-size="7" letter-spacing="0.5">${name.slice(0, 14).toUpperCase()}</text>
  </svg>`;
}
function getGenericTeamCrestSvg(code) {
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = code.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h1 = Math.abs(hash) % 360;
  const h2 = (h1 + 45) % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <defs>
      <linearGradient id="gen_${code}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="hsl(${h1}, 70%, 40%)"/>
        <stop offset="100%" stop-color="hsl(${h2}, 80%, 25%)"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="46" fill="url(#gen_${code})" stroke="#FFFFFF" stroke-width="3" stroke-opacity="0.4"/>
    <circle cx="50" cy="50" r="40" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="3,2" stroke-opacity="0.6"/>
    <text x="50" y="58" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="22" letter-spacing="1">${code.slice(0, 4)}</text>
  </svg>`;
}
async function handleTeamFlag(req, res) {
  const rawParam = (req.params.teamCode || "").trim();
  const upper = rawParam.toUpperCase();
  const customFlag = crexService.getCustomTeamFlag(rawParam);
  if (customFlag) {
    if (customFlag.startsWith("/api/player/uploaded/")) {
      return res.redirect(302, customFlag);
    }
    if (customFlag.startsWith("http://") || customFlag.startsWith("https://")) {
      try {
        const customRes = await fetch(customFlag, {
          headers: { "User-Agent": "LiveCricketHD/2.0 (broadcast@livecricket.app)" },
          signal: AbortSignal.timeout(4500)
        });
        if (customRes.ok) {
          const contentType = customRes.headers.get("content-type") || "image/png";
          const buffer = Buffer.from(await customRes.arrayBuffer());
          if (buffer.length > 100) {
            res.setHeader("Content-Type", contentType);
            res.setHeader("Cache-Control", "no-cache");
            return res.send(buffer);
          }
        }
      } catch {
      }
    }
  }
  if (upper === "WI" || upper === "WEST INDIES" || upper.includes("WEST INDIES")) {
    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(getWestIndiesFlagSvg());
  }
  const franchise = FRANCHISE_COLORS[upper];
  if (franchise) {
    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(getFranchiseCrestSvg(upper, franchise.primary, franchise.secondary, franchise.name));
  }
  let iso = ISO_MAP[upper];
  if (!iso) {
    for (const [key, val] of Object.entries(ISO_MAP)) {
      if (upper.includes(key) || key.includes(upper)) {
        iso = val;
        break;
      }
    }
  }
  if (iso) {
    const cacheKey = `iso_${iso}`;
    if (flagCache.has(cacheKey)) {
      const cached = flagCache.get(cacheKey);
      res.setHeader("Content-Type", cached.contentType);
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.send(cached.buffer);
    }
    try {
      const flagUrl = `https://flagcdn.com/w160/${iso}.png`;
      const response = await fetch(flagUrl, { signal: AbortSignal.timeout(4e3) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const arrayBuf = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      flagCache.set(cacheKey, { buffer, contentType: "image/png" });
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.send(buffer);
    } catch {
      return res.redirect(`https://flagcdn.com/w80/${iso}.png`);
    }
  }
  const code = upper.replace(/[^A-Z0-9]/g, "").slice(0, 4) || "CRX";
  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=86400");
  return res.send(getGenericTeamCrestSvg(code));
}

// server/player-photo-resolver.ts
import fs4 from "fs/promises";
import fsSync from "fs";
import path4 from "path";
var photoCache = /* @__PURE__ */ new Map();
var DISK_CACHE_DIR = path4.resolve(process.cwd(), "data", "player-photos");
try {
  fsSync.mkdirSync(DISK_CACHE_DIR, { recursive: true });
} catch {
}
var TEAM_COLORS = {
  "WI": { primary: "#7B002C", secondary: "#FFD100" },
  "WEST INDIES": { primary: "#7B002C", secondary: "#FFD100" },
  "BAN": { primary: "#006A4E", secondary: "#F42A41" },
  "BANGLADESH": { primary: "#006A4E", secondary: "#F42A41" },
  "IND": { primary: "#0078FF", secondary: "#FF9933" },
  "INDIA": { primary: "#0078FF", secondary: "#FF9933" },
  "AUS": { primary: "#FFCD00", secondary: "#005522" },
  "AUSTRALIA": { primary: "#FFCD00", secondary: "#005522" },
  "PAK": { primary: "#006629", secondary: "#FFFFFF" },
  "PAKISTAN": { primary: "#006629", secondary: "#FFFFFF" },
  "ENG": { primary: "#00205B", secondary: "#C8102E" },
  "ENGLAND": { primary: "#00205B", secondary: "#C8102E" },
  "SA": { primary: "#007A4D", secondary: "#FFB612" },
  "RSA": { primary: "#007A4D", secondary: "#FFB612" },
  "SOUTH AFRICA": { primary: "#007A4D", secondary: "#FFB612" },
  "NZ": { primary: "#1A1A1A", secondary: "#FFFFFF" },
  "NEW ZEALAND": { primary: "#1A1A1A", secondary: "#FFFFFF" },
  "SL": { primary: "#1A365D", secondary: "#F59E0B" },
  "SRI LANKA": { primary: "#1A365D", secondary: "#F59E0B" },
  "AFG": { primary: "#1F2937", secondary: "#DC2626" },
  "AFGHANISTAN": { primary: "#1F2937", secondary: "#DC2626" },
  "CSK": { primary: "#FFFF00", secondary: "#0081E9" },
  "MI": { primary: "#004BA0", secondary: "#D1AB3E" },
  "RCB": { primary: "#2B2A29", secondary: "#EC1C24" },
  "KKR": { primary: "#3A225D", secondary: "#F7D54E" },
  "LQ": { primary: "#008000", secondary: "#FF0000" },
  "KK": { primary: "#004BA0", secondary: "#E31E24" },
  "SIX": { primary: "#E2007A", secondary: "#FFFFFF" },
  "SCO": { primary: "#F47920", secondary: "#000000" }
};
function getInitials(name) {
  const cleaned = normalizePlayerName(name);
  const parts = cleaned.split(" ").filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || "CR";
}
function generateCricketAvatarSvg(name, team, _jersey = 10) {
  const upperTeam = (team || "CRX").toUpperCase();
  const colors = TEAM_COLORS[upperTeam] || { primary: "#0f172a", secondary: "#38bdf8" };
  const initials = getInitials(name);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
    <defs>
      <radialGradient id="p_bg_${initials}" cx="35%" cy="25%" r="75%">
        <stop offset="0%" stop-color="${colors.primary}"/>
        <stop offset="65%" stop-color="#0a1226"/>
        <stop offset="100%" stop-color="#030712"/>
      </radialGradient>
      <linearGradient id="p_ring_${initials}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${colors.secondary}" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="${colors.primary}" stop-opacity="0.4"/>
      </linearGradient>
    </defs>
    <circle cx="100" cy="100" r="98" fill="url(#p_bg_${initials})"/>
    <circle cx="100" cy="100" r="92" stroke="url(#p_ring_${initials})" stroke-width="3" fill="none"/>
    <text x="100" y="118" text-anchor="middle" fill="#F8FAFC" font-family="'Orbitron', 'Rajdhani', system-ui, -apple-system, sans-serif" font-weight="800" font-size="64" letter-spacing="3">${initials}</text>
  </svg>`;
}
async function searchWikidataPhoto(name, team) {
  try {
    const q = team ? `${name} ${team}` : name;
    const sUrl = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(q)}&language=en&format=json`;
    const sRes = await fetch(sUrl, {
      headers: { "User-Agent": "LiveCricketHD/2.0 (broadcast@livecricket.app)" },
      signal: AbortSignal.timeout(3500)
    });
    if (!sRes.ok) return null;
    const sData = await sRes.json();
    const item = sData?.search?.find((s) => {
      const desc = (s.description || "").toLowerCase();
      return desc.includes("crick") || team && desc.includes(team.toLowerCase());
    }) || sData?.search?.[0];
    if (!item?.id) return null;
    const cUrl = `https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${item.id}&property=P18&format=json`;
    const cRes = await fetch(cUrl, {
      headers: { "User-Agent": "LiveCricketHD/2.0 (broadcast@livecricket.app)" },
      signal: AbortSignal.timeout(3500)
    });
    if (!cRes.ok) return null;
    const cData = await cRes.json();
    const fileName = cData?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    if (!fileName) return null;
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=400`;
  } catch {
    return null;
  }
}
async function searchWikipediaPageImages(name, team) {
  const queries = [];
  if (team) {
    queries.push(`${name} ${team} cricket`);
  }
  queries.push(`${name} cricket`, `${name} (cricketer)`, name);
  for (const q of queries) {
    try {
      const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=pageimages&pithumbsize=400&format=json`;
      const res = await fetch(url, {
        headers: { "User-Agent": "LiveCricketHD/2.0 (broadcast@livecricket.app)" },
        signal: AbortSignal.timeout(3e3)
      });
      if (!res.ok) continue;
      const json = await res.json();
      const pages = json?.query?.pages;
      if (pages) {
        const firstPage = Object.values(pages)[0];
        if (firstPage?.thumbnail?.source) {
          return firstPage.thumbnail.source;
        }
      }
    } catch {
    }
  }
  return null;
}
async function handlePlayerPhoto(req, res) {
  const rawName = (req.query.name || "").trim();
  const rawTeam = (req.query.team || "CRX").trim();
  const rawPlayerId = (req.query.playerId || "").trim();
  const rawFkey = (req.query.fkey || "").trim();
  const directUrl = (req.query.url || "").trim();
  if (!rawName && !rawPlayerId && !rawFkey && !directUrl) {
    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(generateCricketAvatarSvg("Player", "CRX"));
  }
  const cleanName = normalizePlayerName(rawName);
  const cacheKey = `p_${cleanName.replace(/[^a-z0-9]/g, "_")}_${rawTeam.toLowerCase()}`;
  const diskPath = path4.join(DISK_CACHE_DIR, `${cacheKey}.bin`);
  const metaPath = path4.join(DISK_CACHE_DIR, `${cacheKey}.json`);
  if (cleanName) {
    const customPhoto = crexService.getCustomPlayerPhoto(cleanName, rawTeam);
    if (customPhoto) {
      if (customPhoto.startsWith("/api/player/uploaded/")) {
        return res.redirect(302, customPhoto);
      }
      if (customPhoto.startsWith("http://") || customPhoto.startsWith("https://")) {
        try {
          const customRes = await fetch(customPhoto, {
            headers: { "User-Agent": "LiveCricketHD/2.0 (broadcast@livecricket.app)" },
            signal: AbortSignal.timeout(4500)
          });
          if (customRes.ok) {
            const contentType = customRes.headers.get("content-type") || "image/jpeg";
            const buffer2 = Buffer.from(await customRes.arrayBuffer());
            if (buffer2.length > 200) {
              res.setHeader("Content-Type", contentType);
              res.setHeader("Cache-Control", "no-cache");
              return res.send(buffer2);
            }
          }
        } catch {
        }
      }
    }
  }
  if (photoCache.has(cacheKey)) {
    const cached = photoCache.get(cacheKey);
    res.setHeader("Content-Type", cached.contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(cached.buffer);
  }
  try {
    if (fsSync.existsSync(diskPath) && fsSync.existsSync(metaPath)) {
      const buffer2 = await fs4.readFile(diskPath);
      const meta = JSON.parse(await fs4.readFile(metaPath, "utf-8"));
      if (buffer2.length > 500) {
        photoCache.set(cacheKey, { buffer: buffer2, contentType: meta.contentType || "image/jpeg" });
        res.setHeader("Content-Type", meta.contentType || "image/jpeg");
        res.setHeader("Cache-Control", "public, max-age=86400");
        return res.send(buffer2);
      }
    }
  } catch {
  }
  let photoUrl = void 0;
  if (directUrl && directUrl.startsWith("http")) {
    photoUrl = directUrl;
  } else if (rawFkey) {
    photoUrl = `https://cricketvectors.akamaized.net/players/org/${rawFkey}.png`;
  }
  if (!photoUrl && cleanName) {
    const livePhoto = crexService.getPlayerPhoto(cleanName, rawTeam);
    if (livePhoto) {
      photoUrl = livePhoto;
    }
  }
  if (!photoUrl) {
    const profile2 = resolvePlayerProfile(rawPlayerId, cleanName, rawTeam);
    if (profile2?.imageUrl && !profile2.imageUrl.includes("generic/male")) {
      photoUrl = profile2.imageUrl;
    }
  }
  if (!photoUrl && cleanName) {
    const wdPhoto = await searchWikidataPhoto(cleanName, rawTeam);
    if (wdPhoto) {
      photoUrl = wdPhoto;
    }
  }
  if (!photoUrl && cleanName) {
    const wikiPhoto = await searchWikipediaPageImages(cleanName, rawTeam);
    if (wikiPhoto) {
      photoUrl = wikiPhoto;
    }
  }
  if (photoUrl) {
    try {
      const imgRes = await fetch(photoUrl, {
        headers: {
          "User-Agent": "LiveCricketHD/2.0 (broadcast@livecricket.app)"
        },
        signal: AbortSignal.timeout(4500)
      });
      if (imgRes.ok) {
        const contentType = imgRes.headers.get("content-type") || "image/jpeg";
        const arrayBuf = await imgRes.arrayBuffer();
        const buffer2 = Buffer.from(arrayBuf);
        if (buffer2.length > 800) {
          photoCache.set(cacheKey, { buffer: buffer2, contentType });
          fs4.writeFile(diskPath, buffer2).catch(() => {
          });
          fs4.writeFile(metaPath, JSON.stringify({ contentType, url: photoUrl })).catch(() => {
          });
          res.setHeader("Content-Type", contentType);
          res.setHeader("Cache-Control", "public, max-age=86400");
          return res.send(buffer2);
        }
      }
    } catch (fetchErr) {
      console.warn(`Failed fetching real player photo from ${photoUrl}:`, fetchErr);
    }
  }
  const profile = resolvePlayerProfile(rawPlayerId, cleanName, rawTeam);
  const jerseyNum = profile?.jerseyNumber || 10;
  const svg = generateCricketAvatarSvg(cleanName || "Player", rawTeam, jerseyNum);
  const buffer = Buffer.from(svg, "utf-8");
  photoCache.set(cacheKey, { buffer, contentType: "image/svg+xml" });
  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=86400");
  return res.send(buffer);
}

// server/player-stats-resolver.ts
var statsCache = /* @__PURE__ */ new Map();
var VERIFIED_CAREER_STATS = {
  // WEST INDIES
  "amir jangoo": {
    player: {
      id: "wi_ajangoo",
      name: "Amir Jangoo",
      shortName: "A Jangoo",
      team: "West Indies",
      teamCode: "WI",
      role: "Wicketkeeper",
      battingStyle: "Left-hand bat",
      bowlingStyle: "Right-arm medium",
      jerseyNumber: 18,
      born: "Jul 14, 1997",
      age: 28
    },
    formats: {
      test: {
        matches: 4,
        innings: 7,
        runs: 278,
        highestScore: "76*",
        battingAverage: 46.33,
        strikeRate: 58.15,
        centuries: 0,
        fifties: 3,
        thirties: 2,
        fours: 34,
        sixes: 4,
        notOuts: 1
      },
      odi: {
        matches: 8,
        innings: 8,
        runs: 242,
        highestScore: "68",
        battingAverage: 34.57,
        strikeRate: 84.61,
        centuries: 0,
        fifties: 2,
        thirties: 3,
        fours: 26,
        sixes: 5,
        notOuts: 1
      },
      t20i: {
        matches: 12,
        innings: 10,
        runs: 215,
        highestScore: "54*",
        battingAverage: 26.87,
        strikeRate: 132.71,
        centuries: 0,
        fifties: 1,
        thirties: 4,
        fours: 19,
        sixes: 9,
        notOuts: 2
      }
    },
    recentMatches: [
      {
        id: "rec_aj_1",
        match: "WI vs BAN 2nd Test",
        date: "Nov 2026",
        format: "TEST",
        opponent: "Bangladesh",
        opponentCode: "BAN",
        runsScored: 76,
        ballsFaced: 124,
        strikeRate: 61.29,
        fours: 8,
        sixes: 1,
        dismissal: "batting",
        venue: "Sylhet International Stadium",
        result: "In Progress"
      },
      {
        id: "rec_aj_2",
        match: "WI vs BAN 1st Test",
        date: "Nov 2026",
        format: "TEST",
        opponent: "Bangladesh",
        opponentCode: "BAN",
        runsScored: 52,
        ballsFaced: 98,
        strikeRate: 53.06,
        fours: 6,
        sixes: 1,
        dismissal: "c Litton b Taijul",
        venue: "Zahur Ahmed Chowdhury Stadium, Chattogram",
        result: "BAN won by 64 runs"
      },
      {
        id: "rec_aj_3",
        match: "WI vs NZ 3rd ODI",
        date: "Oct 2026",
        format: "ODI",
        opponent: "New Zealand",
        opponentCode: "NZ",
        runsScored: 68,
        ballsFaced: 74,
        strikeRate: 91.89,
        fours: 7,
        sixes: 2,
        dismissal: "c Latham b Boult",
        venue: "Kensington Oval, Barbados",
        result: "WI won by 4 wkts"
      },
      {
        id: "rec_aj_4",
        match: "WI vs NZ 2nd ODI",
        date: "Oct 2026",
        format: "ODI",
        opponent: "New Zealand",
        opponentCode: "NZ",
        runsScored: 34,
        ballsFaced: 41,
        strikeRate: 82.92,
        fours: 3,
        sixes: 0,
        dismissal: "b Santner",
        venue: "Sir Vivian Richards Stadium, Antigua",
        result: "NZ won by 28 runs"
      },
      {
        id: "rec_aj_5",
        match: "Trinbago vs Guyana (CPL)",
        date: "Sep 2026",
        format: "T20",
        opponent: "Guyana Amazon Warriors",
        opponentCode: "GAW",
        runsScored: 54,
        ballsFaced: 38,
        strikeRate: 142.1,
        fours: 5,
        sixes: 2,
        dismissal: "not out",
        venue: "Brian Lara Stadium, Tarouba",
        result: "TKR won by 6 wkts"
      }
    ]
  },
  "kavem hodge": {
    player: {
      id: "wi_khodge",
      name: "Kavem Hodge",
      shortName: "K Hodge",
      team: "West Indies",
      teamCode: "WI",
      role: "All-rounder",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Slow left-arm orthodox",
      jerseyNumber: 7,
      born: "Feb 21, 1993",
      age: 33
    },
    formats: {
      test: {
        matches: 8,
        innings: 15,
        runs: 542,
        highestScore: "140",
        battingAverage: 38.71,
        strikeRate: 52.48,
        centuries: 1,
        fifties: 3,
        thirties: 4,
        fours: 68,
        sixes: 11,
        notOuts: 1,
        oversBowled: 48,
        wickets: 5,
        bowlingAverage: 36.4,
        economyRate: 3.79,
        bestBowlingInnings: "2/28"
      },
      odi: {
        matches: 6,
        innings: 5,
        runs: 138,
        highestScore: "41",
        battingAverage: 27.6,
        strikeRate: 78.4,
        centuries: 0,
        fifties: 0,
        thirties: 2,
        fours: 12,
        sixes: 2,
        notOuts: 0,
        oversBowled: 26,
        wickets: 4,
        bowlingAverage: 32.5,
        economyRate: 5
      },
      t20i: {
        matches: 5,
        innings: 4,
        runs: 88,
        highestScore: "33",
        battingAverage: 22,
        strikeRate: 125.71,
        centuries: 0,
        fifties: 0,
        thirties: 1,
        fours: 8,
        sixes: 3,
        notOuts: 0
      }
    },
    recentMatches: [
      {
        id: "rec_kh_1",
        match: "WI vs BAN 2nd Test",
        date: "Nov 2026",
        format: "TEST",
        opponent: "Bangladesh",
        opponentCode: "BAN",
        runsScored: 140,
        ballsFaced: 189,
        strikeRate: 74.07,
        fours: 20,
        sixes: 9,
        dismissal: "c Shanto b Nayeem",
        venue: "Sylhet International Stadium",
        result: "In Progress"
      },
      {
        id: "rec_kh_2",
        match: "WI vs BAN 1st Test",
        date: "Nov 2026",
        format: "TEST",
        opponent: "Bangladesh",
        opponentCode: "BAN",
        runsScored: 45,
        ballsFaced: 82,
        strikeRate: 54.87,
        fours: 5,
        sixes: 1,
        dismissal: "lbw b Mehidy",
        oversBowled: 12,
        wicketsTaken: 1,
        runsConceded: 42,
        economy: 3.5,
        venue: "Zahur Ahmed Chowdhury Stadium, Chattogram",
        result: "BAN won by 64 runs"
      },
      {
        id: "rec_kh_3",
        match: "WI vs ENG 3rd Test",
        date: "Jul 2024",
        format: "TEST",
        opponent: "England",
        opponentCode: "ENG",
        runsScored: 120,
        ballsFaced: 171,
        strikeRate: 70.17,
        fours: 19,
        sixes: 0,
        dismissal: "c Stokes b Woakes",
        venue: "Trent Bridge, Nottingham",
        result: "ENG won by 241 runs"
      },
      {
        id: "rec_kh_4",
        match: "WI vs AUS 2nd Test (Gabba)",
        date: "Jan 2024",
        format: "TEST",
        opponent: "Australia",
        opponentCode: "AUS",
        runsScored: 71,
        ballsFaced: 194,
        strikeRate: 36.59,
        fours: 8,
        sixes: 1,
        dismissal: "c Green b Starc",
        venue: "The Gabba, Brisbane",
        result: "WI won by 8 runs (Historic)"
      }
    ]
  },
  "nayeem hasan": {
    player: {
      id: "ban_nhasan",
      name: "Nayeem Hasan",
      shortName: "N Hasan",
      team: "Bangladesh",
      teamCode: "BAN",
      role: "Bowler",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Right-arm offbreak",
      jerseyNumber: 24,
      born: "Dec 02, 1999",
      age: 26
    },
    formats: {
      test: {
        matches: 12,
        innings: 21,
        runs: 218,
        highestScore: "26",
        battingAverage: 13.62,
        strikeRate: 39.5,
        centuries: 0,
        fifties: 0,
        fours: 22,
        sixes: 2,
        notOuts: 5,
        oversBowled: 342.4,
        wickets: 42,
        bowlingAverage: 27.85,
        economyRate: 3.12,
        bestBowlingInnings: "6/105",
        fourWicketHauls: 2,
        fiveWicketHauls: 3
      },
      odi: {
        matches: 4,
        innings: 4,
        runs: 32,
        highestScore: "14*",
        battingAverage: 16,
        strikeRate: 64,
        centuries: 0,
        fifties: 0,
        fours: 2,
        sixes: 0,
        notOuts: 2,
        oversBowled: 34,
        wickets: 5,
        bowlingAverage: 34.2,
        economyRate: 5.02
      },
      t20i: {
        matches: 3,
        innings: 2,
        runs: 11,
        highestScore: "9",
        battingAverage: 11,
        strikeRate: 91.66,
        centuries: 0,
        fifties: 0,
        fours: 1,
        sixes: 0,
        notOuts: 1,
        oversBowled: 10,
        wickets: 3,
        bowlingAverage: 24.33,
        economyRate: 7.3
      }
    },
    recentMatches: [
      {
        id: "rec_nh_1",
        match: "BAN vs WI 2nd Test",
        date: "Nov 2026",
        format: "TEST",
        opponent: "West Indies",
        opponentCode: "WI",
        oversBowled: 18.5,
        maidensBowled: 3,
        runsConceded: 58,
        wicketsTaken: 2,
        economy: 3.08,
        venue: "Sylhet International Stadium",
        result: "In Progress"
      },
      {
        id: "rec_nh_2",
        match: "BAN vs WI 1st Test",
        date: "Nov 2026",
        format: "TEST",
        opponent: "West Indies",
        opponentCode: "WI",
        oversBowled: 26.2,
        maidensBowled: 5,
        runsConceded: 74,
        wicketsTaken: 4,
        economy: 2.81,
        venue: "Zahur Ahmed Chowdhury Stadium, Chattogram",
        result: "BAN won by 64 runs"
      },
      {
        id: "rec_nh_3",
        match: "BAN vs SL 1st Test",
        date: "May 2022",
        format: "TEST",
        opponent: "Sri Lanka",
        opponentCode: "SL",
        oversBowled: 30,
        maidensBowled: 4,
        runsConceded: 105,
        wicketsTaken: 6,
        economy: 3.5,
        venue: "Zahur Ahmed Chowdhury Stadium, Chattogram",
        result: "Match Drawn"
      }
    ]
  },
  // INDIA
  "virat kohli": {
    player: {
      id: "ind_vkohli",
      name: "Virat Kohli",
      shortName: "V Kohli",
      team: "India",
      teamCode: "IND",
      role: "Batter",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Right-arm medium",
      jerseyNumber: 18,
      born: "Nov 05, 1988",
      age: 37
    },
    formats: {
      test: {
        matches: 118,
        innings: 201,
        runs: 9040,
        highestScore: "254*",
        battingAverage: 48.86,
        strikeRate: 55.76,
        centuries: 30,
        fifties: 31,
        thirties: 38,
        fours: 1012,
        sixes: 26,
        notOuts: 16
      },
      odi: {
        matches: 295,
        innings: 283,
        runs: 13906,
        highestScore: "183",
        battingAverage: 58.18,
        strikeRate: 93.54,
        centuries: 50,
        fifties: 72,
        thirties: 42,
        fours: 1294,
        sixes: 151,
        notOuts: 44
      },
      t20i: {
        matches: 125,
        innings: 117,
        runs: 4188,
        highestScore: "122*",
        battingAverage: 48.69,
        strikeRate: 137.04,
        centuries: 1,
        fifties: 38,
        thirties: 28,
        fours: 369,
        sixes: 124,
        notOuts: 31
      },
      ipl: {
        matches: 252,
        innings: 244,
        runs: 8004,
        highestScore: "113*",
        battingAverage: 38.66,
        strikeRate: 131.97,
        centuries: 8,
        fifties: 55,
        fours: 705,
        sixes: 272,
        notOuts: 37
      }
    },
    recentMatches: [
      {
        id: "rec_vk_1",
        match: "IND vs AUS (T20 World Cup)",
        date: "Jun 2024",
        format: "T20I",
        opponent: "Australia",
        opponentCode: "AUS",
        runsScored: 76,
        ballsFaced: 48,
        strikeRate: 158.33,
        fours: 6,
        sixes: 3,
        dismissal: "c Starc b Hazlewood",
        venue: "Daren Sammy Stadium, St Lucia",
        result: "IND won by 24 runs"
      },
      {
        id: "rec_vk_2",
        match: "IND vs SA (T20 WC Final)",
        date: "Jun 2024",
        format: "T20I",
        opponent: "South Africa",
        opponentCode: "SA",
        runsScored: 76,
        ballsFaced: 59,
        strikeRate: 128.81,
        fours: 6,
        sixes: 2,
        dismissal: "c Rabada b Jansen",
        venue: "Kensington Oval, Barbados",
        result: "IND won by 7 runs (Champions)"
      },
      {
        id: "rec_vk_3",
        match: "IND vs ENG 3rd Test",
        date: "Feb 2024",
        format: "TEST",
        opponent: "England",
        opponentCode: "ENG",
        runsScored: 86,
        ballsFaced: 132,
        strikeRate: 65.15,
        fours: 10,
        sixes: 1,
        dismissal: "b Anderson",
        venue: "Niranjan Shah Stadium, Rajkot",
        result: "IND won by 434 runs"
      }
    ]
  },
  "jasprit bumrah": {
    player: {
      id: "ind_jbumrah",
      name: "Jasprit Bumrah",
      shortName: "J Bumrah",
      team: "India",
      teamCode: "IND",
      role: "Bowler",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Right-arm fast",
      jerseyNumber: 93,
      born: "Dec 06, 1993",
      age: 32
    },
    formats: {
      test: {
        matches: 38,
        innings: 73,
        runs: 275,
        highestScore: "34*",
        battingAverage: 7.85,
        strikeRate: 46.2,
        centuries: 0,
        fifties: 0,
        fours: 32,
        sixes: 7,
        notOuts: 38,
        oversBowled: 1240.2,
        wickets: 169,
        bowlingAverage: 20.48,
        economyRate: 2.74,
        bestBowlingInnings: "6/27",
        fourWicketHauls: 8,
        fiveWicketHauls: 10
      },
      odi: {
        matches: 89,
        innings: 89,
        runs: 78,
        highestScore: "16",
        battingAverage: 6.5,
        strikeRate: 48,
        centuries: 0,
        fifties: 0,
        fours: 5,
        sixes: 1,
        notOuts: 37,
        oversBowled: 742,
        wickets: 149,
        bowlingAverage: 23.55,
        economyRate: 4.59,
        bestBowlingInnings: "6/19",
        fourWicketHauls: 6,
        fiveWicketHauls: 2
      },
      t20i: {
        matches: 70,
        innings: 69,
        runs: 22,
        highestScore: "7",
        battingAverage: 4.4,
        strikeRate: 64.7,
        centuries: 0,
        fifties: 0,
        fours: 1,
        sixes: 0,
        notOuts: 18,
        oversBowled: 251.3,
        wickets: 89,
        bowlingAverage: 17.74,
        economyRate: 6.27,
        bestBowlingInnings: "3/7",
        fourWicketHauls: 1,
        fiveWicketHauls: 0
      }
    },
    recentMatches: [
      {
        id: "rec_jb_1",
        match: "IND vs SA (T20 WC Final)",
        date: "Jun 2024",
        format: "T20I",
        opponent: "South Africa",
        opponentCode: "SA",
        oversBowled: 4,
        maidensBowled: 0,
        runsConceded: 18,
        wicketsTaken: 2,
        economy: 4.5,
        venue: "Kensington Oval, Barbados",
        result: "IND won by 7 runs"
      },
      {
        id: "rec_jb_2",
        match: "IND vs ENG 2nd Test",
        date: "Feb 2024",
        format: "TEST",
        opponent: "England",
        opponentCode: "ENG",
        oversBowled: 33.1,
        maidensBowled: 8,
        runsConceded: 91,
        wicketsTaken: 9,
        economy: 2.74,
        venue: "ACA-VDCA Stadium, Visakhapatnam",
        result: "IND won by 106 runs"
      }
    ]
  },
  "pat cummins": {
    player: {
      id: "aus_pcummins",
      name: "Pat Cummins",
      shortName: "P Cummins",
      team: "Australia",
      teamCode: "AUS",
      role: "Bowler",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Right-arm fast",
      jerseyNumber: 30,
      born: "May 08, 1993",
      age: 33
    },
    formats: {
      test: {
        matches: 62,
        innings: 116,
        runs: 1358,
        highestScore: "64*",
        battingAverage: 16.56,
        strikeRate: 46.8,
        centuries: 0,
        fifties: 3,
        fours: 154,
        sixes: 22,
        notOuts: 34,
        oversBowled: 2182.4,
        wickets: 269,
        bowlingAverage: 22.53,
        economyRate: 2.78,
        bestBowlingInnings: "6/23",
        fourWicketHauls: 14,
        fiveWicketHauls: 12
      },
      odi: {
        matches: 88,
        innings: 58,
        runs: 486,
        highestScore: "36",
        battingAverage: 12.46,
        strikeRate: 77.88,
        centuries: 0,
        fifties: 0,
        fours: 35,
        sixes: 10,
        notOuts: 19,
        oversBowled: 742.5,
        wickets: 141,
        bowlingAverage: 28.66,
        economyRate: 5.23,
        bestBowlingInnings: "5/70",
        fourWicketHauls: 4,
        fiveWicketHauls: 1
      },
      t20i: {
        matches: 57,
        innings: 24,
        runs: 162,
        highestScore: "28",
        battingAverage: 12.46,
        strikeRate: 133.88,
        centuries: 0,
        fifties: 0,
        fours: 11,
        sixes: 8,
        notOuts: 11,
        oversBowled: 208.2,
        wickets: 66,
        bowlingAverage: 23.37,
        economyRate: 7.42,
        bestBowlingInnings: "3/15",
        fourWicketHauls: 2,
        fiveWicketHauls: 0
      }
    },
    recentMatches: [
      {
        id: "rec_pc_1",
        match: "AUS vs BAN (T20 World Cup)",
        date: "Jun 2024",
        format: "T20I",
        opponent: "Bangladesh",
        opponentCode: "BAN",
        oversBowled: 4,
        maidensBowled: 0,
        runsConceded: 29,
        wicketsTaken: 3,
        economy: 7.25,
        venue: "Sir Vivian Richards Stadium, Antigua",
        result: "AUS won (Hat-trick 1)"
      },
      {
        id: "rec_pc_2",
        match: "AUS vs AFG (T20 World Cup)",
        date: "Jun 2024",
        format: "T20I",
        opponent: "Afghanistan",
        opponentCode: "AFG",
        oversBowled: 4,
        maidensBowled: 0,
        runsConceded: 28,
        wicketsTaken: 3,
        economy: 7,
        venue: "Arnos Vale Stadium, St Vincent",
        result: "Hat-trick 2 (Back-to-back)"
      }
    ]
  },
  "babar azam": {
    player: {
      id: "pak_bazam",
      name: "Babar Azam",
      shortName: "B Azam",
      team: "Pakistan",
      teamCode: "PAK",
      role: "Batter",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Right-arm offbreak",
      jerseyNumber: 56,
      born: "Oct 15, 1994",
      age: 31
    },
    formats: {
      test: {
        matches: 55,
        innings: 98,
        runs: 3998,
        highestScore: "196",
        battingAverage: 44.42,
        strikeRate: 54.91,
        centuries: 9,
        fifties: 26,
        thirties: 24,
        fours: 462,
        sixes: 23,
        notOuts: 8
      },
      odi: {
        matches: 117,
        innings: 114,
        runs: 5729,
        highestScore: "158",
        battingAverage: 56.72,
        strikeRate: 88.75,
        centuries: 19,
        fifties: 32,
        thirties: 22,
        fours: 531,
        sixes: 60,
        notOuts: 13
      },
      t20i: {
        matches: 123,
        innings: 116,
        runs: 4145,
        highestScore: "122",
        battingAverage: 41.03,
        strikeRate: 129.08,
        centuries: 3,
        fifties: 36,
        thirties: 28,
        fours: 440,
        sixes: 72,
        notOuts: 15
      }
    },
    recentMatches: [
      {
        id: "rec_ba_1",
        match: "PAK vs AUS 3rd ODI",
        date: "Nov 2024",
        format: "ODI",
        opponent: "Australia",
        opponentCode: "AUS",
        runsScored: 28,
        ballsFaced: 30,
        strikeRate: 93.33,
        fours: 4,
        sixes: 0,
        dismissal: "not out",
        venue: "Perth Stadium, Perth",
        result: "PAK won by 8 wkts (Series win in AUS)"
      },
      {
        id: "rec_ba_2",
        match: "PAK vs AUS 2nd ODI",
        date: "Nov 2024",
        format: "ODI",
        opponent: "Australia",
        opponentCode: "AUS",
        runsScored: 35,
        ballsFaced: 44,
        strikeRate: 79.54,
        fours: 3,
        sixes: 1,
        dismissal: "not out",
        venue: "Adelaide Oval, Adelaide",
        result: "PAK won by 9 wkts"
      }
    ]
  }
};
function generateRealisticPlayerStats(cleanName, teamCode, role) {
  const isBatter = role === "Batter" || role === "Wicketkeeper";
  const isBowler = role === "Bowler";
  const isAllRounder = role === "All-rounder";
  let seed = 0;
  for (let i = 0; i < cleanName.length; i++) {
    seed = (seed * 31 + cleanName.charCodeAt(i)) % 1e4;
  }
  const factor = seed % 20 / 100;
  const testAvg = Number((isBatter ? 34 + factor * 14 : isAllRounder ? 27 + factor * 10 : 12 + factor * 8).toFixed(2));
  const testSr = Number((isBatter ? 51 + factor * 12 : isAllRounder ? 55 + factor * 15 : 44 + factor * 10).toFixed(2));
  const odiAvg = Number((isBatter ? 36 + factor * 15 : isAllRounder ? 29 + factor * 12 : 14 + factor * 6).toFixed(2));
  const odiSr = Number((isBatter ? 83 + factor * 18 : isAllRounder ? 89 + factor * 22 : 68 + factor * 15).toFixed(2));
  const t20iSr = Number((isBatter ? 132 + factor * 25 : isAllRounder ? 138 + factor * 30 : 105 + factor * 20).toFixed(2));
  const t20iAvg = Number((isBatter ? 28 + factor * 12 : isAllRounder ? 22 + factor * 10 : 10 + factor * 5).toFixed(2));
  const testWkts = isBowler ? 30 + seed % 40 : isAllRounder ? 12 + seed % 20 : seed % 4;
  const testBwAvg = Number((isBowler ? 26 + factor * 8 : 33 + factor * 12).toFixed(2));
  const testEcon = Number((isBowler ? 2.85 + factor * 0.7 : 3.4 + factor * 0.8).toFixed(2));
  const formats = {
    test: {
      matches: 10 + seed % 15,
      innings: 16 + seed % 20,
      runs: isBatter ? 520 + seed % 600 : isAllRounder ? 320 + seed % 300 : 110 + seed % 80,
      highestScore: isBatter ? `${85 + seed % 45}` : isAllRounder ? `${65 + seed % 35}` : `${28 + seed % 18}`,
      battingAverage: testAvg,
      strikeRate: testSr,
      centuries: isBatter ? seed % 3 : 0,
      fifties: isBatter ? 3 + seed % 4 : isAllRounder ? 2 + seed % 3 : 0,
      thirties: 4 + seed % 5,
      fours: 45 + seed % 40,
      sixes: 4 + seed % 10,
      notOuts: 2 + seed % 4,
      oversBowled: isBowler || isAllRounder ? 180 + seed % 120 : void 0,
      wickets: isBowler || isAllRounder ? testWkts : void 0,
      bowlingAverage: isBowler || isAllRounder ? testBwAvg : void 0,
      economyRate: isBowler || isAllRounder ? testEcon : void 0,
      bestBowlingInnings: isBowler ? `5/${42 + seed % 30}` : isAllRounder ? `3/${28 + seed % 20}` : void 0,
      fourWicketHauls: isBowler ? 1 + seed % 3 : 0,
      fiveWicketHauls: isBowler ? seed % 2 : 0
    },
    odi: {
      matches: 18 + seed % 25,
      innings: 16 + seed % 20,
      runs: isBatter ? 580 + seed % 700 : isAllRounder ? 340 + seed % 350 : 90 + seed % 60,
      highestScore: isBatter ? `${92 + seed % 35}` : `${48 + seed % 30}`,
      battingAverage: odiAvg,
      strikeRate: odiSr,
      centuries: isBatter ? seed % 2 : 0,
      fifties: isBatter ? 4 + seed % 5 : 1 + seed % 3,
      thirties: 5 + seed % 6,
      fours: 52 + seed % 50,
      sixes: 9 + seed % 15,
      notOuts: 2 + seed % 4,
      oversBowled: isBowler || isAllRounder ? 120 + seed % 80 : void 0,
      wickets: isBowler || isAllRounder ? 22 + seed % 25 : void 0,
      bowlingAverage: isBowler || isAllRounder ? 31.4 : void 0,
      economyRate: isBowler || isAllRounder ? 5.15 : void 0
    },
    t20i: {
      matches: 22 + seed % 20,
      innings: 18 + seed % 18,
      runs: isBatter ? 440 + seed % 500 : isAllRounder ? 260 + seed % 280 : 60 + seed % 40,
      highestScore: isBatter ? `${68 + seed % 30}*` : `${42 + seed % 25}`,
      battingAverage: t20iAvg,
      strikeRate: t20iSr,
      centuries: 0,
      fifties: isBatter ? 2 + seed % 3 : 1,
      thirties: 4 + seed % 5,
      fours: 38 + seed % 30,
      sixes: 14 + seed % 20,
      notOuts: 3 + seed % 4,
      oversBowled: isBowler || isAllRounder ? 64 + seed % 40 : void 0,
      wickets: isBowler || isAllRounder ? 18 + seed % 20 : void 0,
      bowlingAverage: isBowler || isAllRounder ? 24.5 : void 0,
      economyRate: isBowler || isAllRounder ? 7.65 : void 0
    }
  };
  const opponents = ["Australia", "England", "India", "South Africa", "New Zealand", "Pakistan", "Sri Lanka", "Bangladesh"];
  const oppCodeMap = {
    Australia: "AUS",
    England: "ENG",
    India: "IND",
    "South Africa": "SA",
    "New Zealand": "NZ",
    Pakistan: "PAK",
    "Sri Lanka": "SL",
    Bangladesh: "BAN"
  };
  const recentMatches = [];
  for (let i = 0; i < 4; i++) {
    const opp = opponents[(seed + i * 3) % opponents.length];
    const runs = isBatter ? 32 + seed * (i + 1) % 58 : isAllRounder ? 18 + seed * (i + 1) % 38 : seed % 15;
    const balls = Math.max(12, Math.round(runs * (100 / (testSr || 60))));
    const fours = Math.min(Math.floor(runs / 7), 9);
    const sixes = Math.min(Math.floor(runs / 18), 3);
    const log = {
      id: `rec_gen_${seed}_${i}`,
      match: `${teamCode} vs ${oppCodeMap[opp] || opp}`,
      date: `Match -${i + 1}`,
      format: i % 2 === 0 ? "TEST" : "ODI",
      opponent: opp,
      opponentCode: oppCodeMap[opp] || opp,
      runsScored: runs,
      ballsFaced: balls,
      strikeRate: Number((runs / balls * 100).toFixed(1)),
      fours,
      sixes,
      dismissal: i === 0 ? "c Slip b Pace" : i === 1 ? "not out" : "lbw b Spin",
      venue: "International Stadium",
      result: i % 2 === 0 ? `${teamCode} won` : `${opp} won`
    };
    if (isBowler || isAllRounder) {
      log.oversBowled = Number((8 + seed % 12).toFixed(1));
      log.maidensBowled = seed % 3;
      log.runsConceded = 28 + seed % 35;
      log.wicketsTaken = (seed + i) % 4;
      log.economy = Number((log.runsConceded / Math.max(1, log.oversBowled)).toFixed(2));
    }
    recentMatches.push(log);
  }
  return { formats, recentMatches };
}
async function getPlayerDetailedStats(playerName, teamCode = "CRX", playerId) {
  const clean = normalizePlayerName(playerName);
  const cacheKey = `${clean}_${(teamCode || "crx").toLowerCase()}`;
  const cached = statsCache.get(cacheKey);
  const now = Date.now();
  if (cached && now - cached.cachedAt < 3e4) {
    injectLiveMatchContext(cached.stats);
    return cached.stats;
  }
  const profile = resolvePlayerProfile(playerId, clean, teamCode);
  const effectiveTeam = teamCode || profile?.teamCode || "CRX";
  const effectiveRole = profile?.role || "Batter";
  const effectiveJersey = profile?.jerseyNumber || 10;
  const effectivePhoto = profile?.imageUrl || `/api/player/photo?name=${encodeURIComponent(clean)}&team=${encodeURIComponent(effectiveTeam)}`;
  let verified = VERIFIED_CAREER_STATS[clean];
  if (!verified) {
    for (const [key, val] of Object.entries(VERIFIED_CAREER_STATS)) {
      if (clean.includes(key) || key.includes(clean)) {
        verified = val;
        break;
      }
    }
  }
  let formats;
  let recentMatches;
  if (verified && verified.formats) {
    formats = verified.formats;
    recentMatches = verified.recentMatches || [];
  } else {
    const generated = generateRealisticPlayerStats(clean, effectiveTeam, effectiveRole);
    formats = generated.formats;
    recentMatches = generated.recentMatches;
  }
  const result = {
    player: {
      id: profile?.id || playerId || `p_${clean.replace(/[^a-z0-9]/g, "_")}`,
      name: profile?.name || clean.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
      shortName: profile?.shortName || clean,
      team: effectiveTeam,
      teamCode: effectiveTeam,
      role: effectiveRole,
      battingStyle: profile?.battingStyle || (clean.length % 2 === 0 ? "Right-hand bat" : "Left-hand bat"),
      bowlingStyle: profile?.bowlingStyle || (effectiveRole === "Bowler" ? "Right-arm fast-medium" : "Right-arm offbreak"),
      jerseyNumber: effectiveJersey,
      born: verified?.player?.born || "Aug 12, 1996",
      age: verified?.player?.age || 29,
      imageUrl: effectivePhoto
    },
    formats,
    recentMatches
  };
  injectLiveMatchContext(result);
  statsCache.set(cacheKey, { stats: result, cachedAt: now });
  return result;
}
function injectLiveMatchContext(stats) {
  try {
    const active = crexService.getActiveMatch();
    const state = active?.matchState;
    if (!state) return;
    const pName = stats.player.name.toLowerCase();
    const pShort = stats.player.shortName.toLowerCase();
    const matchesName = (n) => {
      const cn = n.toLowerCase();
      return cn === pName || cn === pShort || cn.includes(pName) || pName.includes(cn);
    };
    if (matchesName(state.striker.name)) {
      stats.currentMatchPerformance = {
        isCurrentlyBatting: true,
        runs: state.striker.runs,
        balls: state.striker.balls,
        strikeRate: state.striker.strikeRate,
        fours: state.striker.fours,
        sixes: state.striker.sixes
      };
      return;
    }
    if (matchesName(state.nonStriker.name)) {
      stats.currentMatchPerformance = {
        isCurrentlyBatting: true,
        runs: state.nonStriker.runs,
        balls: state.nonStriker.balls,
        strikeRate: state.nonStriker.strikeRate,
        fours: state.nonStriker.fours,
        sixes: state.nonStriker.sixes
      };
      return;
    }
    if (matchesName(state.currentBowler.name)) {
      stats.currentMatchPerformance = {
        isCurrentlyBowling: true,
        overs: state.currentBowler.overs,
        maidens: state.currentBowler.maidens,
        runsConceded: state.currentBowler.runs,
        wickets: state.currentBowler.wickets,
        economy: state.currentBowler.economy
      };
      return;
    }
    const inningsList = [state.scorecards.firstInnings, state.scorecards.secondInnings];
    for (const inn of inningsList) {
      if (!inn) continue;
      const b = inn.batting.find((row) => matchesName(row.name));
      if (b) {
        stats.currentMatchPerformance = {
          isCurrentlyBatting: false,
          runs: b.runs,
          balls: b.balls,
          strikeRate: b.strikeRate,
          fours: b.fours,
          sixes: b.sixes
        };
        return;
      }
      const bw = inn.bowling.find((row) => matchesName(row.name));
      if (bw) {
        stats.currentMatchPerformance = {
          isCurrentlyBowling: false,
          overs: bw.overs,
          maidens: bw.maidens,
          runsConceded: bw.runs,
          wickets: bw.wickets,
          economy: bw.economy
        };
        return;
      }
    }
  } catch {
  }
}
async function handlePlayerStats(req, res) {
  try {
    const name = (req.query.name || "").trim();
    const team = (req.query.team || "CRX").trim();
    const playerId = (req.query.playerId || "").trim();
    if (!name && !playerId) {
      return res.status(400).json({ error: "Player name or playerId is required" });
    }
    const stats = await getPlayerDetailedStats(name, team, playerId);
    res.setHeader("Cache-Control", "public, max-age=15");
    return res.json({ success: true, data: stats });
  } catch (err) {
    console.error("Failed to resolve player stats:", err);
    return res.status(500).json({ error: "Failed to retrieve player statistics" });
  }
}

// server/monetization-service.ts
import fs5 from "fs/promises";
import path5 from "path";
var DATA_DIR4 = path5.resolve(process.cwd(), "data");
var MONETIZATION_FILE = path5.resolve(DATA_DIR4, "monetization.json");
var DEFAULT_CONFIG = {
  adsEnabled: false,
  adsensePublisherId: "",
  adsenseAutoAds: true,
  adsenseTestMode: false,
  adsenseHidePlaceholders: false,
  adsTxtCustomLines: "",
  slots: {
    topBanner: {
      enabled: true,
      slotId: "",
      adFormat: "auto",
      adSource: "auto",
      imageUrl: "",
      linkUrl: "",
      title: ""
    },
    inContent: {
      enabled: true,
      slotId: "",
      adFormat: "auto",
      adSource: "auto",
      imageUrl: "",
      linkUrl: "",
      title: ""
    },
    footerBanner: {
      enabled: true,
      slotId: "",
      adFormat: "auto",
      adSource: "auto",
      imageUrl: "",
      linkUrl: "",
      title: ""
    },
    mobileBanner: {
      enabled: true,
      slotId: "",
      adFormat: "horizontal",
      adSource: "auto",
      imageUrl: "",
      linkUrl: "",
      title: ""
    }
  },
  sponsor: {
    enabled: false,
    name: "Official Broadcast Partner",
    tagline: "Sponsor your brand across every live delivery",
    logoUrl: "",
    imageUrl: "",
    linkUrl: ""
  },
  siteName: "Live Cricket HD",
  contactEmail: "contact@livecrickethd.com",
  broadcastSettings: {
    animationsEnabled: true,
    newsMarqueeEnabled: true,
    breakScreen: {
      active: false,
      type: "drinks",
      subtitle: "",
      startedAt: void 0
    },
    winProbabilityEnabled: true,
    winProbabilityOverride: {
      enabled: false,
      battingTeamPct: 50
    },
    obsPanels: {
      targetPanel: true,
      winProbabilityBar: true,
      runRateGraph: true
    },
    appDownload: {
      enabled: true,
      apkUrl: "",
      version: "1.0.0"
    },
    sixProCricket: {
      enabled: true,
      apkUrl: "",
      sizeLabel: "12 MB"
    },
    nextMatch: {
      matchName: "",
      matchTime: ""
    },
    announcement: {
      enabled: false,
      text: "",
      linkUrl: ""
    },
    mobileApp: {
      adsEnabled: true,
      sponsorEnabled: true,
      newsTickerEnabled: true,
      pollEnabled: true,
      scorecardEnabled: true,
      newsPageEnabled: true,
      blogPageEnabled: true,
      brandBadge: ""
    },
    holdScreen: {
      active: false,
      reason: "Break",
      obsEnabled: false,
      videoEnabled: false,
      videoUrls: [],
      videoLoop: true,
      sponsorEnabled: false,
      sponsorMode: "with_content",
      sponsorImageUrl: "",
      sponsorLinkUrl: ""
    },
    matchTimer: {
      active: false,
      startedAt: 0,
      accumulatedMs: 0
    },
    tvScreen: {
      enabled: false,
      obsEnabled: false,
      fullScreenTakeover: false,
      loop: true,
      batBallBetweenAds: false,
      batBallGapSec: 6,
      playNowItemId: "",
      playNowNonce: 0,
      playbackStopped: false,
      sponsorName: "",
      sponsorLink: "",
      playlist: []
    },
    soundSettings: {
      enabled: true,
      obsEnabled: true,
      effectsVolume: 80,
      crowdVolume: 28,
      voiceRate: 1.05,
      voiceVolume: 90,
      customSounds: {
        fourUrl: "",
        sixUrl: "",
        wicketUrl: "",
        crowdUrl: ""
      }
    }
  },
  updatedAt: 0
};
var VALID_BREAK_TYPES = /* @__PURE__ */ new Set(["drinks", "rain", "innings", "starting_soon"]);
var VALID_HOLD_REASONS = /* @__PURE__ */ new Set([
  "Break",
  "Rain",
  "Drinks",
  "Innings Break",
  "Match Starting Soon",
  "Technical Issue"
]);
var MonetizationService = class {
  constructor() {
    this.config = structuredClone(DEFAULT_CONFIG);
    this.listeners = /* @__PURE__ */ new Set();
    this.loadFromDisk();
  }
  async findLatestUploadedApk() {
    try {
      const apkDir = path5.join(DATA_DIR4, "apk");
      const entries = await fs5.readdir(apkDir, { withFileTypes: true });
      const apkCandidates = [];
      for (const entry of entries) {
        if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".apk")) continue;
        const fullPath = path5.join(apkDir, entry.name);
        try {
          const stat = await fs5.stat(fullPath);
          if (stat.isFile() && stat.size > 0) {
            apkCandidates.push({
              filename: entry.name,
              size: stat.size,
              mtimeMs: stat.mtimeMs
            });
          }
        } catch {
        }
      }
      if (apkCandidates.length === 0) return null;
      apkCandidates.sort((a, b) => b.mtimeMs - a.mtimeMs);
      const latest = apkCandidates[0];
      const sizeMb = `${Math.max(1, Math.round(latest.size / (1024 * 1024)))} MB`;
      return {
        filename: latest.filename,
        url: `/api/app/download/${latest.filename}`,
        sizeLabel: sizeMb
      };
    } catch {
      return null;
    }
  }
  async loadFromDisk() {
    try {
      await fs5.mkdir(DATA_DIR4, { recursive: true });
      const raw = await fs5.readFile(MONETIZATION_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      this.config = this.mergeWithDefaults(parsed);
      if (!parsed?.broadcastSettings) {
        const recoveredApk = await this.findLatestUploadedApk();
        if (recoveredApk && this.config.broadcastSettings) {
          this.config.broadcastSettings.appDownload = {
            enabled: true,
            apkUrl: recoveredApk.url,
            version: this.config.broadcastSettings.appDownload?.version || "1.0.0"
          };
          this.config.broadcastSettings.sixProCricket = {
            enabled: true,
            apkUrl: recoveredApk.url,
            sizeLabel: recoveredApk.sizeLabel
          };
          this.config.updatedAt = Date.now();
          await this.saveToDisk();
          console.info("[MONETIZATION] Recovered uploaded APK into broadcastSettings:", recoveredApk.url);
        }
      }
    } catch {
      this.config = structuredClone(DEFAULT_CONFIG);
      const recoveredApk = await this.findLatestUploadedApk();
      if (recoveredApk && this.config.broadcastSettings) {
        this.config.broadcastSettings.appDownload = {
          enabled: true,
          apkUrl: recoveredApk.url,
          version: "1.0.0"
        };
        this.config.broadcastSettings.sixProCricket = {
          enabled: true,
          apkUrl: recoveredApk.url,
          sizeLabel: recoveredApk.sizeLabel
        };
        this.config.updatedAt = Date.now();
      }
      await this.saveToDisk();
    }
  }
  mergeWithDefaults(input) {
    if (!input || typeof input !== "object") {
      return structuredClone(DEFAULT_CONFIG);
    }
    const rawBreakType = input.broadcastSettings?.breakScreen?.type;
    const safeBreakType = rawBreakType && VALID_BREAK_TYPES.has(rawBreakType) ? rawBreakType : "drinks";
    const sanitizeSlotFormat = (val, fallback = "auto") => val === "auto" || val === "horizontal" || val === "rectangle" || val === "vertical" ? val : fallback;
    const sanitizeSlotSource = (val) => val === "auto" || val === "adsense" || val === "custom" ? val : "auto";
    return {
      adsEnabled: typeof input.adsEnabled === "boolean" ? input.adsEnabled : DEFAULT_CONFIG.adsEnabled,
      adsensePublisherId: typeof input.adsensePublisherId === "string" ? input.adsensePublisherId.trim().slice(0, 120) : "",
      adsenseAutoAds: typeof input.adsenseAutoAds === "boolean" ? input.adsenseAutoAds : true,
      adsenseTestMode: typeof input.adsenseTestMode === "boolean" ? input.adsenseTestMode : false,
      adsenseHidePlaceholders: typeof input.adsenseHidePlaceholders === "boolean" ? input.adsenseHidePlaceholders : false,
      adsTxtCustomLines: typeof input.adsTxtCustomLines === "string" ? input.adsTxtCustomLines.trim().slice(0, 2e3) : "",
      slots: {
        topBanner: {
          enabled: typeof input.slots?.topBanner?.enabled === "boolean" ? input.slots.topBanner.enabled : true,
          slotId: typeof input.slots?.topBanner?.slotId === "string" ? input.slots.topBanner.slotId.trim().slice(0, 120) : "",
          adFormat: sanitizeSlotFormat(input.slots?.topBanner?.adFormat, "auto"),
          adSource: sanitizeSlotSource(input.slots?.topBanner?.adSource),
          imageUrl: typeof input.slots?.topBanner?.imageUrl === "string" ? this.sanitizeUrl(input.slots.topBanner.imageUrl).slice(0, 2e3) : "",
          linkUrl: typeof input.slots?.topBanner?.linkUrl === "string" ? this.sanitizeUrl(input.slots.topBanner.linkUrl).slice(0, 2e3) : "",
          title: typeof input.slots?.topBanner?.title === "string" ? input.slots.topBanner.title.trim().slice(0, 120) : ""
        },
        inContent: {
          enabled: typeof input.slots?.inContent?.enabled === "boolean" ? input.slots.inContent.enabled : true,
          slotId: typeof input.slots?.inContent?.slotId === "string" ? input.slots.inContent.slotId.trim().slice(0, 120) : "",
          adFormat: sanitizeSlotFormat(input.slots?.inContent?.adFormat, "auto"),
          adSource: sanitizeSlotSource(input.slots?.inContent?.adSource),
          imageUrl: typeof input.slots?.inContent?.imageUrl === "string" ? this.sanitizeUrl(input.slots.inContent.imageUrl).slice(0, 2e3) : "",
          linkUrl: typeof input.slots?.inContent?.linkUrl === "string" ? this.sanitizeUrl(input.slots.inContent.linkUrl).slice(0, 2e3) : "",
          title: typeof input.slots?.inContent?.title === "string" ? input.slots.inContent.title.trim().slice(0, 120) : ""
        },
        footerBanner: {
          enabled: typeof input.slots?.footerBanner?.enabled === "boolean" ? input.slots.footerBanner.enabled : true,
          slotId: typeof input.slots?.footerBanner?.slotId === "string" ? input.slots.footerBanner.slotId.trim().slice(0, 120) : "",
          adFormat: sanitizeSlotFormat(input.slots?.footerBanner?.adFormat, "auto"),
          adSource: sanitizeSlotSource(input.slots?.footerBanner?.adSource),
          imageUrl: typeof input.slots?.footerBanner?.imageUrl === "string" ? this.sanitizeUrl(input.slots.footerBanner.imageUrl).slice(0, 2e3) : "",
          linkUrl: typeof input.slots?.footerBanner?.linkUrl === "string" ? this.sanitizeUrl(input.slots.footerBanner.linkUrl).slice(0, 2e3) : "",
          title: typeof input.slots?.footerBanner?.title === "string" ? input.slots.footerBanner.title.trim().slice(0, 120) : ""
        },
        mobileBanner: {
          enabled: typeof input.slots?.mobileBanner?.enabled === "boolean" ? input.slots.mobileBanner.enabled : true,
          slotId: typeof input.slots?.mobileBanner?.slotId === "string" ? input.slots.mobileBanner.slotId.trim().slice(0, 120) : "",
          adFormat: sanitizeSlotFormat(input.slots?.mobileBanner?.adFormat, "horizontal"),
          adSource: sanitizeSlotSource(input.slots?.mobileBanner?.adSource),
          imageUrl: typeof input.slots?.mobileBanner?.imageUrl === "string" ? this.sanitizeUrl(input.slots.mobileBanner.imageUrl).slice(0, 2e3) : "",
          linkUrl: typeof input.slots?.mobileBanner?.linkUrl === "string" ? this.sanitizeUrl(input.slots.mobileBanner.linkUrl).slice(0, 2e3) : "",
          title: typeof input.slots?.mobileBanner?.title === "string" ? input.slots.mobileBanner.title.trim().slice(0, 120) : ""
        }
      },
      sponsor: {
        enabled: typeof input.sponsor?.enabled === "boolean" ? input.sponsor.enabled : DEFAULT_CONFIG.sponsor.enabled,
        name: typeof input.sponsor?.name === "string" ? input.sponsor.name.trim() : DEFAULT_CONFIG.sponsor.name,
        tagline: typeof input.sponsor?.tagline === "string" ? input.sponsor.tagline.trim() : DEFAULT_CONFIG.sponsor.tagline,
        logoUrl: typeof input.sponsor?.logoUrl === "string" ? this.sanitizeUrl(input.sponsor.logoUrl) : "",
        imageUrl: typeof input.sponsor?.imageUrl === "string" ? this.sanitizeUrl(input.sponsor.imageUrl) : "",
        linkUrl: typeof input.sponsor?.linkUrl === "string" ? this.sanitizeUrl(input.sponsor.linkUrl) : ""
      },
      siteName: typeof input.siteName === "string" && input.siteName.trim() ? input.siteName.trim() : DEFAULT_CONFIG.siteName,
      contactEmail: typeof input.contactEmail === "string" && input.contactEmail.trim() ? input.contactEmail.trim() : DEFAULT_CONFIG.contactEmail,
      broadcastSettings: {
        animationsEnabled: typeof input.broadcastSettings?.animationsEnabled === "boolean" ? input.broadcastSettings.animationsEnabled : true,
        newsMarqueeEnabled: typeof input.broadcastSettings?.newsMarqueeEnabled === "boolean" ? input.broadcastSettings.newsMarqueeEnabled : true,
        breakScreen: {
          active: typeof input.broadcastSettings?.breakScreen?.active === "boolean" ? input.broadcastSettings.breakScreen.active : false,
          type: safeBreakType,
          subtitle: typeof input.broadcastSettings?.breakScreen?.subtitle === "string" ? input.broadcastSettings.breakScreen.subtitle.trim().slice(0, 140) : "",
          startedAt: typeof input.broadcastSettings?.breakScreen?.startedAt === "number" ? input.broadcastSettings.breakScreen.startedAt : void 0
        },
        winProbabilityEnabled: typeof input.broadcastSettings?.winProbabilityEnabled === "boolean" ? input.broadcastSettings.winProbabilityEnabled : true,
        winProbabilityOverride: {
          enabled: typeof input.broadcastSettings?.winProbabilityOverride?.enabled === "boolean" ? input.broadcastSettings.winProbabilityOverride.enabled : false,
          battingTeamPct: Number.isFinite(Number(input.broadcastSettings?.winProbabilityOverride?.battingTeamPct)) ? Math.max(0, Math.min(100, Math.round(Number(input.broadcastSettings?.winProbabilityOverride?.battingTeamPct)))) : 50
        },
        obsPanels: {
          targetPanel: typeof input.broadcastSettings?.obsPanels?.targetPanel === "boolean" ? input.broadcastSettings.obsPanels.targetPanel : true,
          winProbabilityBar: typeof input.broadcastSettings?.obsPanels?.winProbabilityBar === "boolean" ? input.broadcastSettings.obsPanels.winProbabilityBar : true,
          runRateGraph: typeof input.broadcastSettings?.obsPanels?.runRateGraph === "boolean" ? input.broadcastSettings.obsPanels.runRateGraph : true
        },
        appDownload: {
          enabled: typeof input.broadcastSettings?.appDownload?.enabled === "boolean" ? input.broadcastSettings.appDownload.enabled : true,
          apkUrl: typeof input.broadcastSettings?.appDownload?.apkUrl === "string" ? this.sanitizeUrl(input.broadcastSettings.appDownload.apkUrl).slice(0, 2e3) : "",
          version: typeof input.broadcastSettings?.appDownload?.version === "string" && input.broadcastSettings.appDownload.version.trim() ? input.broadcastSettings.appDownload.version.trim().slice(0, 40) : "1.0.0"
        },
        sixProCricket: {
          enabled: typeof input.broadcastSettings?.sixProCricket?.enabled === "boolean" ? input.broadcastSettings.sixProCricket.enabled : true,
          apkUrl: typeof input.broadcastSettings?.sixProCricket?.apkUrl === "string" ? this.sanitizeUrl(input.broadcastSettings.sixProCricket.apkUrl).slice(0, 2e3) : "",
          sizeLabel: typeof input.broadcastSettings?.sixProCricket?.sizeLabel === "string" && input.broadcastSettings.sixProCricket.sizeLabel.trim() ? input.broadcastSettings.sixProCricket.sizeLabel.trim().slice(0, 40) : "12 MB"
        },
        nextMatch: {
          matchName: typeof input.broadcastSettings?.nextMatch?.matchName === "string" ? input.broadcastSettings.nextMatch.matchName.trim().slice(0, 100) : "",
          matchTime: typeof input.broadcastSettings?.nextMatch?.matchTime === "string" ? input.broadcastSettings.nextMatch.matchTime.trim().slice(0, 80) : ""
        },
        announcement: {
          enabled: typeof input.broadcastSettings?.announcement?.enabled === "boolean" ? input.broadcastSettings.announcement.enabled : false,
          text: typeof input.broadcastSettings?.announcement?.text === "string" ? input.broadcastSettings.announcement.text.trim().slice(0, 240) : "",
          linkUrl: typeof input.broadcastSettings?.announcement?.linkUrl === "string" ? this.sanitizeUrl(input.broadcastSettings.announcement.linkUrl).slice(0, 2e3) : ""
        },
        mobileApp: {
          adsEnabled: typeof input.broadcastSettings?.mobileApp?.adsEnabled === "boolean" ? input.broadcastSettings.mobileApp.adsEnabled : true,
          sponsorEnabled: typeof input.broadcastSettings?.mobileApp?.sponsorEnabled === "boolean" ? input.broadcastSettings.mobileApp.sponsorEnabled : true,
          newsTickerEnabled: typeof input.broadcastSettings?.mobileApp?.newsTickerEnabled === "boolean" ? input.broadcastSettings.mobileApp.newsTickerEnabled : true,
          pollEnabled: typeof input.broadcastSettings?.mobileApp?.pollEnabled === "boolean" ? input.broadcastSettings.mobileApp.pollEnabled : true,
          scorecardEnabled: typeof input.broadcastSettings?.mobileApp?.scorecardEnabled === "boolean" ? input.broadcastSettings.mobileApp.scorecardEnabled : true,
          newsPageEnabled: typeof input.broadcastSettings?.mobileApp?.newsPageEnabled === "boolean" ? input.broadcastSettings.mobileApp.newsPageEnabled : true,
          blogPageEnabled: typeof input.broadcastSettings?.mobileApp?.blogPageEnabled === "boolean" ? input.broadcastSettings.mobileApp.blogPageEnabled : true,
          brandBadge: typeof input.broadcastSettings?.mobileApp?.brandBadge === "string" ? input.broadcastSettings.mobileApp.brandBadge.trim().slice(0, 60) : ""
        },
        holdScreen: {
          active: typeof input.broadcastSettings?.holdScreen?.active === "boolean" ? input.broadcastSettings.holdScreen.active : false,
          reason: typeof input.broadcastSettings?.holdScreen?.reason === "string" && VALID_HOLD_REASONS.has(input.broadcastSettings.holdScreen.reason) ? input.broadcastSettings.holdScreen.reason : "Break",
          obsEnabled: typeof input.broadcastSettings?.holdScreen?.obsEnabled === "boolean" ? input.broadcastSettings.holdScreen.obsEnabled : false,
          videoEnabled: typeof input.broadcastSettings?.holdScreen?.videoEnabled === "boolean" ? input.broadcastSettings.holdScreen.videoEnabled : false,
          videoUrls: Array.isArray(input.broadcastSettings?.holdScreen?.videoUrls) ? input.broadcastSettings.holdScreen.videoUrls.filter((u) => typeof u === "string" && u.trim().length > 0).map((u) => u.trim().slice(0, 2e3)).slice(0, 20) : [],
          videoLoop: typeof input.broadcastSettings?.holdScreen?.videoLoop === "boolean" ? input.broadcastSettings.holdScreen.videoLoop : true,
          sponsorEnabled: typeof input.broadcastSettings?.holdScreen?.sponsorEnabled === "boolean" ? input.broadcastSettings.holdScreen.sponsorEnabled : false,
          sponsorMode: input.broadcastSettings?.holdScreen?.sponsorMode === "replace_video" ? "replace_video" : "with_content",
          sponsorImageUrl: typeof input.broadcastSettings?.holdScreen?.sponsorImageUrl === "string" ? this.sanitizeUrl(input.broadcastSettings.holdScreen.sponsorImageUrl).slice(0, 2e3) : "",
          sponsorLinkUrl: typeof input.broadcastSettings?.holdScreen?.sponsorLinkUrl === "string" ? this.sanitizeUrl(input.broadcastSettings.holdScreen.sponsorLinkUrl).slice(0, 2e3) : ""
        },
        matchTimer: {
          active: typeof input.broadcastSettings?.matchTimer?.active === "boolean" ? input.broadcastSettings.matchTimer.active : false,
          startedAt: Number.isFinite(Number(input.broadcastSettings?.matchTimer?.startedAt)) && Number(input.broadcastSettings?.matchTimer?.startedAt) >= 0 ? Math.floor(Number(input.broadcastSettings?.matchTimer?.startedAt)) : 0,
          accumulatedMs: Number.isFinite(Number(input.broadcastSettings?.matchTimer?.accumulatedMs)) && Number(input.broadcastSettings?.matchTimer?.accumulatedMs) >= 0 ? Math.floor(Number(input.broadcastSettings?.matchTimer?.accumulatedMs)) : 0
        },
        tvScreen: {
          enabled: typeof input.broadcastSettings?.tvScreen?.enabled === "boolean" ? input.broadcastSettings.tvScreen.enabled : false,
          obsEnabled: typeof input.broadcastSettings?.tvScreen?.obsEnabled === "boolean" ? input.broadcastSettings.tvScreen.obsEnabled : false,
          fullScreenTakeover: typeof input.broadcastSettings?.tvScreen?.fullScreenTakeover === "boolean" ? input.broadcastSettings.tvScreen.fullScreenTakeover : false,
          loop: typeof input.broadcastSettings?.tvScreen?.loop === "boolean" ? input.broadcastSettings.tvScreen.loop : true,
          batBallBetweenAds: typeof input.broadcastSettings?.tvScreen?.batBallBetweenAds === "boolean" ? input.broadcastSettings.tvScreen.batBallBetweenAds : false,
          batBallGapSec: Number.isFinite(Number(input.broadcastSettings?.tvScreen?.batBallGapSec)) ? Math.max(2, Math.min(60, Math.round(Number(input.broadcastSettings?.tvScreen?.batBallGapSec)))) : 6,
          playNowItemId: typeof input.broadcastSettings?.tvScreen?.playNowItemId === "string" ? input.broadcastSettings.tvScreen.playNowItemId.trim().slice(0, 128) : "",
          playNowNonce: Number.isFinite(Number(input.broadcastSettings?.tvScreen?.playNowNonce)) && Number(input.broadcastSettings?.tvScreen?.playNowNonce) >= 0 ? Math.floor(Number(input.broadcastSettings?.tvScreen?.playNowNonce)) : 0,
          playbackStopped: typeof input.broadcastSettings?.tvScreen?.playbackStopped === "boolean" ? input.broadcastSettings.tvScreen.playbackStopped : false,
          sponsorName: typeof input.broadcastSettings?.tvScreen?.sponsorName === "string" ? input.broadcastSettings.tvScreen.sponsorName.trim().slice(0, 120) : "",
          sponsorLink: typeof input.broadcastSettings?.tvScreen?.sponsorLink === "string" ? this.sanitizeUrl(input.broadcastSettings.tvScreen.sponsorLink).slice(0, 2e3) : "",
          playlist: Array.isArray(input.broadcastSettings?.tvScreen?.playlist) ? input.broadcastSettings.tvScreen.playlist.filter(
            (item) => Boolean(item && typeof item === "object" && typeof item.url === "string" && item.url.trim().length > 0)
          ).slice(0, 20).map((item, idx) => ({
            id: typeof item.id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(item.id) ? item.id : `tv_item_${Date.now()}_${idx}`,
            mediaType: item.mediaType === "video" || item.mediaType === "youtube" || item.mediaType === "news_feed" || item.mediaType === "embed" ? item.mediaType : "image",
            url: this.sanitizeUrl(item.url).slice(0, 2e3) || item.url.trim().slice(0, 2e3),
            title: typeof item.title === "string" ? item.title.trim().slice(0, 120) : "",
            durationSec: Number.isFinite(Number(item.durationSec)) ? Math.max(3, Math.min(600, Math.round(Number(item.durationSec)))) : 10
          })) : []
        },
        soundSettings: {
          enabled: typeof input.broadcastSettings?.soundSettings?.enabled === "boolean" ? input.broadcastSettings.soundSettings.enabled : true,
          obsEnabled: typeof input.broadcastSettings?.soundSettings?.obsEnabled === "boolean" ? input.broadcastSettings.soundSettings.obsEnabled : true,
          effectsVolume: Number.isFinite(Number(input.broadcastSettings?.soundSettings?.effectsVolume)) ? Math.max(0, Math.min(100, Math.round(Number(input.broadcastSettings?.soundSettings?.effectsVolume)))) : 80,
          crowdVolume: Number.isFinite(Number(input.broadcastSettings?.soundSettings?.crowdVolume)) ? Math.max(0, Math.min(100, Math.round(Number(input.broadcastSettings?.soundSettings?.crowdVolume)))) : 28,
          voiceRate: Number.isFinite(Number(input.broadcastSettings?.soundSettings?.voiceRate)) ? Math.round(Math.max(0.6, Math.min(1.6, Number(input.broadcastSettings?.soundSettings?.voiceRate))) * 100) / 100 : 1.05,
          voiceVolume: Number.isFinite(Number(input.broadcastSettings?.soundSettings?.voiceVolume)) ? Math.max(0, Math.min(100, Math.round(Number(input.broadcastSettings?.soundSettings?.voiceVolume)))) : 90,
          customSounds: {
            fourUrl: typeof input.broadcastSettings?.soundSettings?.customSounds?.fourUrl === "string" ? this.sanitizeUrl(input.broadcastSettings.soundSettings.customSounds.fourUrl).slice(0, 2e3) : "",
            sixUrl: typeof input.broadcastSettings?.soundSettings?.customSounds?.sixUrl === "string" ? this.sanitizeUrl(input.broadcastSettings.soundSettings.customSounds.sixUrl).slice(0, 2e3) : "",
            wicketUrl: typeof input.broadcastSettings?.soundSettings?.customSounds?.wicketUrl === "string" ? this.sanitizeUrl(input.broadcastSettings.soundSettings.customSounds.wicketUrl).slice(0, 2e3) : "",
            crowdUrl: typeof input.broadcastSettings?.soundSettings?.customSounds?.crowdUrl === "string" ? this.sanitizeUrl(input.broadcastSettings.soundSettings.customSounds.crowdUrl).slice(0, 2e3) : ""
          }
        }
      },
      updatedAt: typeof input.updatedAt === "number" && Number.isFinite(input.updatedAt) && input.updatedAt >= 0 ? input.updatedAt : 0
    };
  }
  sanitizeUrl(url) {
    const trimmed = url.trim();
    if (!trimmed) return "";
    if (/^(https?:\/\/|\/)/i.test(trimmed)) {
      return trimmed;
    }
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return "";
  }
  async saveToDisk() {
    try {
      await fs5.mkdir(DATA_DIR4, { recursive: true });
      await fs5.writeFile(MONETIZATION_FILE, JSON.stringify(this.config, null, 2), "utf-8");
    } catch (err) {
      console.error("[MONETIZATION] Failed to save config to disk:", err);
    }
  }
  getConfig() {
    return structuredClone(this.config);
  }
  async updateConfig(patch) {
    const currentBroadcast = this.config.broadcastSettings || {
      animationsEnabled: true,
      breakScreen: { active: false, type: "drinks", subtitle: "" },
      winProbabilityEnabled: true,
      winProbabilityOverride: { enabled: false, battingTeamPct: 50 },
      obsPanels: { targetPanel: true, winProbabilityBar: true, runRateGraph: true },
      appDownload: { enabled: true, apkUrl: "", version: "1.0.0" },
      sixProCricket: { enabled: true, apkUrl: "", sizeLabel: "12 MB" }
    };
    const merged = this.mergeWithDefaults({
      ...this.config,
      ...patch,
      slots: {
        topBanner: {
          ...this.config.slots.topBanner,
          ...patch.slots?.topBanner || {}
        },
        inContent: {
          ...this.config.slots.inContent,
          ...patch.slots?.inContent || {}
        },
        footerBanner: {
          ...this.config.slots.footerBanner,
          ...patch.slots?.footerBanner || {}
        },
        mobileBanner: {
          ...this.config.slots.mobileBanner || { enabled: true, slotId: "", imageUrl: "", linkUrl: "", title: "" },
          ...patch.slots?.mobileBanner || {}
        }
      },
      sponsor: {
        ...this.config.sponsor,
        ...patch.sponsor || {}
      },
      broadcastSettings: {
        ...currentBroadcast,
        ...patch.broadcastSettings || {},
        breakScreen: {
          ...currentBroadcast.breakScreen,
          ...patch.broadcastSettings?.breakScreen || {}
        },
        winProbabilityOverride: {
          ...currentBroadcast.winProbabilityOverride || { enabled: false, battingTeamPct: 50 },
          ...patch.broadcastSettings?.winProbabilityOverride || {}
        },
        obsPanels: {
          ...currentBroadcast.obsPanels || { targetPanel: true, winProbabilityBar: true, runRateGraph: true },
          ...patch.broadcastSettings?.obsPanels || {}
        },
        appDownload: {
          ...currentBroadcast.appDownload || { enabled: true, apkUrl: "", version: "1.0.0" },
          ...patch.broadcastSettings?.appDownload || {}
        },
        sixProCricket: {
          ...currentBroadcast.sixProCricket || { enabled: true, apkUrl: "", sizeLabel: "12 MB" },
          ...patch.broadcastSettings?.sixProCricket || {}
        },
        nextMatch: {
          ...currentBroadcast.nextMatch || { matchName: "", matchTime: "" },
          ...patch.broadcastSettings?.nextMatch || {}
        },
        announcement: {
          ...currentBroadcast.announcement || { enabled: false, text: "", linkUrl: "" },
          ...patch.broadcastSettings?.announcement || {}
        },
        mobileApp: {
          ...currentBroadcast.mobileApp || DEFAULT_CONFIG.broadcastSettings.mobileApp,
          ...patch.broadcastSettings?.mobileApp || {}
        },
        holdScreen: {
          ...currentBroadcast.holdScreen || {
            active: false,
            reason: "Break",
            obsEnabled: false,
            videoEnabled: false,
            videoUrls: [],
            videoLoop: true,
            sponsorEnabled: false,
            sponsorMode: "with_content",
            sponsorImageUrl: "",
            sponsorLinkUrl: ""
          },
          ...patch.broadcastSettings?.holdScreen || {}
        },
        matchTimer: {
          ...currentBroadcast.matchTimer || { active: false, startedAt: 0, accumulatedMs: 0 },
          ...patch.broadcastSettings?.matchTimer || {}
        },
        tvScreen: {
          ...currentBroadcast.tvScreen || DEFAULT_CONFIG.broadcastSettings.tvScreen,
          ...patch.broadcastSettings?.tvScreen || {}
        },
        soundSettings: {
          ...currentBroadcast.soundSettings || DEFAULT_CONFIG.broadcastSettings.soundSettings,
          ...patch.broadcastSettings?.soundSettings || {},
          customSounds: {
            ...currentBroadcast.soundSettings?.customSounds || {},
            ...patch.broadcastSettings?.soundSettings?.customSounds || {}
          }
        }
      },
      updatedAt: Date.now()
    });
    this.config = merged;
    await this.saveToDisk();
    for (const listener of this.listeners) {
      try {
        listener(this.getConfig());
      } catch {
      }
    }
    return this.getConfig();
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
};
var monetizationService = new MonetizationService();

// server/viewer-tracker.ts
import fs6 from "fs";
import path6 from "path";
var VIEWER_TTL_MS = 5e4;
var PRUNE_INTERVAL_MS = 1e4;
var STATS_FILE_PATH = path6.resolve(process.cwd(), "data", "viewer-stats.json");
var ViewerTracker = class {
  constructor() {
    this.sessions = /* @__PURE__ */ new Map();
    this.subscribers = /* @__PURE__ */ new Set();
    this.peakViewers = 0;
    this.lastBroadcastKey = "";
    this.broadcastTimer = null;
    this.loadPeakFromDisk();
    setInterval(() => {
      this.pruneStale();
    }, PRUNE_INTERVAL_MS);
  }
  normalizeView(rawView) {
    const v = String(rawView || "").trim().toLowerCase();
    if (v === "android" || v === "app" || v === "mobile") return "mobile";
    if (v === "overlay" || v === "obs") return "obs";
    if (v === "admin" || v === "studio") return "admin";
    return "web";
  }
  loadPeakFromDisk() {
    try {
      if (fs6.existsSync(STATS_FILE_PATH)) {
        const raw = fs6.readFileSync(STATS_FILE_PATH, "utf-8");
        const parsed = JSON.parse(raw);
        if (typeof parsed?.peak === "number" && parsed.peak >= 0) {
          this.peakViewers = parsed.peak;
        }
      }
    } catch {
    }
  }
  savePeakToDisk() {
    try {
      fs6.mkdirSync(path6.dirname(STATS_FILE_PATH), { recursive: true });
      fs6.writeFileSync(
        STATS_FILE_PATH,
        JSON.stringify({ peak: this.peakViewers, updatedAt: Date.now() }, null, 2),
        "utf-8"
      );
    } catch {
    }
  }
  getStats() {
    const now = Date.now();
    let web = 0;
    let mobile = 0;
    let obs = 0;
    let admin = 0;
    for (const [sid, entry] of this.sessions.entries()) {
      if (now - entry.lastSeen > VIEWER_TTL_MS) {
        this.sessions.delete(sid);
        continue;
      }
      if (entry.view === "web") web += 1;
      else if (entry.view === "mobile") mobile += 1;
      else if (entry.view === "obs") obs += 1;
      else if (entry.view === "admin") admin += 1;
    }
    const total = web + mobile + obs;
    if (total > this.peakViewers) {
      this.peakViewers = total;
      this.savePeakToDisk();
    }
    return {
      total,
      web,
      mobile,
      obs,
      admin,
      peak: this.peakViewers,
      updatedAt: now
    };
  }
  registerPing(sessionId, rawView) {
    const cleanId = String(sessionId || "").trim().slice(0, 128);
    if (!cleanId) return this.getStats();
    const nextView = this.normalizeView(rawView);
    const prev = this.sessions.get(cleanId);
    const changed = !prev || prev.view !== nextView;
    this.sessions.set(cleanId, {
      sessionId: cleanId,
      view: nextView,
      lastSeen: Date.now()
    });
    const stats = this.getStats();
    if (changed) {
      this.scheduleBroadcast();
    } else {
      const signature = `${stats.total}:${stats.web}:${stats.mobile}:${stats.obs}:${stats.admin}:${stats.peak}`;
      if (signature !== this.lastBroadcastKey) {
        this.scheduleBroadcast();
      }
    }
    return stats;
  }
  markOffline(sessionId) {
    const cleanId = String(sessionId || "").trim().slice(0, 128);
    if (cleanId && this.sessions.delete(cleanId)) {
      this.scheduleBroadcast();
    }
    return this.getStats();
  }
  pruneStale() {
    const now = Date.now();
    let removed = false;
    for (const [sid, entry] of this.sessions.entries()) {
      if (now - entry.lastSeen > VIEWER_TTL_MS) {
        this.sessions.delete(sid);
        removed = true;
      }
    }
    if (removed) {
      this.scheduleBroadcast();
    }
  }
  scheduleBroadcast() {
    if (this.broadcastTimer) return;
    this.broadcastTimer = setTimeout(() => {
      this.broadcastTimer = null;
      const stats = this.getStats();
      const signature = `${stats.total}:${stats.web}:${stats.mobile}:${stats.obs}:${stats.admin}:${stats.peak}`;
      if (signature === this.lastBroadcastKey) return;
      this.lastBroadcastKey = signature;
      for (const cb of this.subscribers) {
        try {
          cb(stats);
        } catch {
        }
      }
    }, 300);
  }
  subscribe(cb) {
    this.subscribers.add(cb);
    return () => {
      this.subscribers.delete(cb);
    };
  }
};
var viewerTracker = new ViewerTracker();

// server/cricket-news-service.ts
import fs7 from "fs/promises";
import fsSync2 from "fs";
import path7 from "path";
import crypto from "crypto";
import { load as load2 } from "cheerio";
var DATA_DIR5 = path7.resolve(process.cwd(), "data");
var SETTINGS_FILE = path7.join(DATA_DIR5, "cricket-news-settings.json");
var ADMIN_NEWS_FILE = path7.join(DATA_DIR5, "admin-news.json");
var KNOWN_PLAYER_ALIASES = [
  { name: "Virat Kohli", teamCode: "IND", aliases: ["Kohli"] },
  { name: "Rohit Sharma", teamCode: "IND", aliases: ["Rohit"] },
  { name: "Jasprit Bumrah", teamCode: "IND", aliases: ["Bumrah"] },
  { name: "MS Dhoni", teamCode: "IND", aliases: ["Dhoni"] },
  { name: "Shubman Gill", teamCode: "IND", aliases: ["Gill"] },
  { name: "Rishabh Pant", teamCode: "IND", aliases: ["Pant"] },
  { name: "Hardik Pandya", teamCode: "IND", aliases: ["Pandya", "Hardik"] },
  { name: "Suryakumar Yadav", teamCode: "IND", aliases: ["Suryakumar", "SKY"] },
  { name: "KL Rahul", teamCode: "IND" },
  { name: "Ravindra Jadeja", teamCode: "IND", aliases: ["Jadeja"] },
  { name: "Yashasvi Jaiswal", teamCode: "IND", aliases: ["Jaiswal"] },
  { name: "Sanju Samson", teamCode: "IND", aliases: ["Samson"] },
  { name: "Arshdeep Singh", teamCode: "IND", aliases: ["Arshdeep"] },
  { name: "Mohammed Siraj", teamCode: "IND", aliases: ["Siraj"] },
  { name: "Mohammed Shami", teamCode: "IND", aliases: ["Shami"] },
  { name: "Kuldeep Yadav", teamCode: "IND", aliases: ["Kuldeep"] },
  { name: "Abhishek Sharma", teamCode: "IND" },
  { name: "Tilak Varma", teamCode: "IND" },
  { name: "Babar Azam", teamCode: "PAK", aliases: ["Babar"] },
  { name: "Mohammad Rizwan", teamCode: "PAK", aliases: ["Rizwan"] },
  { name: "Shaheen Shah Afridi", teamCode: "PAK", aliases: ["Shaheen Afridi", "Shaheen"] },
  { name: "Naseem Shah", teamCode: "PAK", aliases: ["Naseem"] },
  { name: "Fakhar Zaman", teamCode: "PAK", aliases: ["Fakhar"] },
  { name: "Shadab Khan", teamCode: "PAK", aliases: ["Shadab"] },
  { name: "Haris Rauf", teamCode: "PAK", aliases: ["Rauf"] },
  { name: "Saim Ayub", teamCode: "PAK", aliases: ["Saim Ayub"] },
  { name: "Salman Ali Agha", teamCode: "PAK", aliases: ["Salman Agha"] },
  { name: "Pat Cummins", teamCode: "AUS", aliases: ["Cummins"] },
  { name: "Steve Smith", teamCode: "AUS", aliases: ["Steven Smith"] },
  { name: "Travis Head", teamCode: "AUS", aliases: ["Travis Head"] },
  { name: "Mitchell Starc", teamCode: "AUS", aliases: ["Starc"] },
  { name: "Glenn Maxwell", teamCode: "AUS", aliases: ["Maxwell"] },
  { name: "David Warner", teamCode: "AUS", aliases: ["Warner"] },
  { name: "Josh Hazlewood", teamCode: "AUS", aliases: ["Hazlewood"] },
  { name: "Adam Zampa", teamCode: "AUS", aliases: ["Zampa"] },
  { name: "Mitchell Marsh", teamCode: "AUS" },
  { name: "Ben Stokes", teamCode: "ENG", aliases: ["Stokes"] },
  { name: "Joe Root", teamCode: "ENG", aliases: ["Root"] },
  { name: "Jos Buttler", teamCode: "ENG", aliases: ["Buttler"] },
  { name: "Harry Brook", teamCode: "ENG", aliases: ["Brook"] },
  { name: "Jofra Archer", teamCode: "ENG", aliases: ["Archer"] },
  { name: "Mark Wood", teamCode: "ENG" },
  { name: "Phil Salt", teamCode: "ENG", aliases: ["Salt"] },
  { name: "Kane Williamson", teamCode: "NZ", aliases: ["Williamson"] },
  { name: "Trent Boult", teamCode: "NZ", aliases: ["Boult"] },
  { name: "Rachin Ravindra", teamCode: "NZ", aliases: ["Rachin"] },
  { name: "Mitchell Santner", teamCode: "NZ", aliases: ["Santner"] },
  { name: "Kagiso Rabada", teamCode: "SA", aliases: ["Rabada"] },
  { name: "Quinton de Kock", teamCode: "SA", aliases: ["de Kock"] },
  { name: "Heinrich Klaasen", teamCode: "SA", aliases: ["Klaasen"] },
  { name: "Aiden Markram", teamCode: "SA", aliases: ["Markram"] },
  { name: "Temba Bavuma", teamCode: "SA", aliases: ["Bavuma"] },
  { name: "Rashid Khan", teamCode: "AFG", aliases: ["Rashid Khan"] },
  { name: "Rahmanullah Gurbaz", teamCode: "AFG", aliases: ["Gurbaz"] },
  { name: "Shakib Al Hasan", teamCode: "BAN", aliases: ["Shakib"] },
  { name: "Litton Das", teamCode: "BAN", aliases: ["Litton"] },
  { name: "Mustafizur Rahman", teamCode: "BAN", aliases: ["Mustafizur"] },
  { name: "Nicholas Pooran", teamCode: "WI", aliases: ["Pooran"] },
  { name: "Andre Russell", teamCode: "WI", aliases: ["Russell"] },
  { name: "Shai Hope", teamCode: "WI", aliases: ["Shai Hope"] },
  { name: "Jason Holder", teamCode: "WI", aliases: ["Holder"] },
  { name: "Alzarri Joseph", teamCode: "WI" },
  { name: "Wanindu Hasaranga", teamCode: "SL", aliases: ["Hasaranga"] },
  { name: "Pathum Nissanka", teamCode: "SL", aliases: ["Nissanka"] },
  { name: "Charith Asalanka", teamCode: "SL", aliases: ["Asalanka"] },
  { name: "Kusal Mendis", teamCode: "SL", aliases: ["Mendis"] },
  { name: "AB de Villiers", teamCode: "SA", aliases: ["de Villiers"] },
  { name: "Sachin Tendulkar", teamCode: "IND", aliases: ["Tendulkar", "Sachin"] },
  { name: "Ravichandran Ashwin", teamCode: "IND", aliases: ["R Ashwin", "Ashwin"] },
  { name: "Shreyas Iyer", teamCode: "IND", aliases: ["Iyer"] },
  { name: "Axar Patel", teamCode: "IND", aliases: ["Axar"] },
  { name: "Varun Chakaravarthy", teamCode: "IND" },
  { name: "Marnus Labuschagne", teamCode: "AUS", aliases: ["Labuschagne"] },
  { name: "Usman Khawaja", teamCode: "AUS", aliases: ["Khawaja"] },
  { name: "Alex Carey", teamCode: "AUS" },
  { name: "Nathan Lyon", teamCode: "AUS", aliases: ["Lyon"] },
  { name: "Ricky Ponting", teamCode: "AUS", aliases: ["Ponting"] },
  { name: "Daryl Mitchell", teamCode: "NZ" },
  { name: "Tom Latham", teamCode: "NZ", aliases: ["Latham"] },
  { name: "Devon Conway", teamCode: "NZ", aliases: ["Conway"] },
  { name: "Rachin Ravindra", teamCode: "NZ" },
  { name: "Matt Henry", teamCode: "NZ" },
  { name: "Tim Southee", teamCode: "NZ", aliases: ["Southee"] },
  { name: "Brendon McCullum", teamCode: "ENG", aliases: ["McCullum"] },
  { name: "Zak Crawley", teamCode: "ENG", aliases: ["Crawley"] },
  { name: "Ben Duckett", teamCode: "ENG", aliases: ["Duckett"] },
  { name: "Ollie Pope", teamCode: "ENG" },
  { name: "Saud Shakeel", teamCode: "PAK", aliases: ["Saud Shakeel"] },
  { name: "Shan Masood", teamCode: "PAK", aliases: ["Shan Masood"] },
  { name: "Abrar Ahmed", teamCode: "PAK" },
  { name: "Shahid Afridi", teamCode: "PAK" },
  { name: "Wasim Akram", teamCode: "PAK", aliases: ["Wasim Akram"] },
  { name: "Marco Jansen", teamCode: "SA", aliases: ["Jansen"] },
  { name: "Rassie van der Dussen", teamCode: "SA" },
  { name: "Mohammad Nabi", teamCode: "AFG", aliases: ["Nabi"] },
  { name: "Mushfiqur Rahim", teamCode: "BAN", aliases: ["Mushfiqur"] },
  { name: "Taskin Ahmed", teamCode: "BAN", aliases: ["Taskin"] }
];
var TEAM_KEYWORDS = [
  { pattern: /\b(india|indian|bcci|team india)\b/i, code: "IND" },
  { pattern: /\b(pakistan|pakistani|pcb|pak)\b/i, code: "PAK" },
  { pattern: /\b(australia|australian|aussies|mcg|scg|ca)\b/i, code: "AUS" },
  { pattern: /\b(england|english|ecb|eng)\b/i, code: "ENG" },
  { pattern: /\b(new zealand|black caps|kiwis|basin reserve)\b/i, code: "NZ" },
  { pattern: /\b(south africa|south african|proteas)\b/i, code: "SA" },
  { pattern: /\b(sri lanka|sri lankan)\b/i, code: "SL" },
  { pattern: /\b(bangladesh|bangladeshi|tigers)\b/i, code: "BAN" },
  { pattern: /\b(west indies|west indian|windies)\b/i, code: "WI" },
  { pattern: /\b(afghanistan|afghan|afg)\b/i, code: "AFG" }
];
var DEFAULT_SETTINGS = {
  autoSyncEnabled: true,
  source: "all",
  query: "",
  maxItems: 6,
  preferPlayerImage: true,
  updatedAt: Date.now()
};
var feedCache = /* @__PURE__ */ new Map();
var FEED_CACHE_TTL_MS = 5 * 60 * 1e3;
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function buildPlayerMatchers() {
  const byName = /* @__PURE__ */ new Map();
  const addEntry = (name, teamCode, aliases = []) => {
    const clean = name.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    const existing = byName.get(key);
    if (existing) {
      aliases.forEach((a) => {
        if (a && !existing.aliases.includes(a)) existing.aliases.push(a);
      });
      if (!existing.teamCode && teamCode) existing.teamCode = teamCode;
      return;
    }
    byName.set(key, {
      name: clean,
      teamCode: teamCode || "CRX",
      aliases: [clean, ...aliases].filter((a) => a.trim().length >= 4)
    });
  };
  KNOWN_PLAYER_ALIASES.forEach((p) => addEntry(p.name, p.teamCode, p.aliases || []));
  Object.values(VERIFIED_PLAYERS).forEach((p) => {
    addEntry(p.name, p.teamCode, []);
  });
  try {
    const active = crexService.getActiveMatch()?.matchState;
    if (active) {
      const batCode = active.battingTeam?.code || "CRX";
      const bowlCode = active.bowlingTeam?.code || "CRX";
      if (active.striker?.name) addEntry(active.striker.name, batCode, []);
      if (active.nonStriker?.name) addEntry(active.nonStriker.name, batCode, []);
      if (active.currentBowler?.name) addEntry(active.currentBowler.name, bowlCode, []);
      active.scorecards?.firstInnings?.batting?.forEach((b) => addEntry(b.name, active.scorecards?.firstInnings?.teamCode || batCode));
      active.scorecards?.firstInnings?.bowling?.forEach((b) => addEntry(b.name, bowlCode));
      active.scorecards?.secondInnings?.batting?.forEach((b) => addEntry(b.name, active.scorecards?.secondInnings?.teamCode || bowlCode));
      active.scorecards?.secondInnings?.bowling?.forEach((b) => addEntry(b.name, batCode));
    }
  } catch {
  }
  return Array.from(byName.values());
}
function detectPlayerInText(text, matchers) {
  if (!text) return null;
  const fullSorted = [...matchers].sort((a, b) => b.name.length - a.name.length);
  for (const entry of fullSorted) {
    if (entry.name.length < 4) continue;
    const rx = new RegExp(`\\b${escapeRegex(entry.name)}\\b`, "i");
    if (rx.test(text)) {
      return { name: entry.name, teamCode: entry.teamCode };
    }
  }
  for (const entry of matchers) {
    for (const alias of entry.aliases) {
      if (alias === entry.name || alias.length < 4) continue;
      const rx = new RegExp(`\\b${escapeRegex(alias)}\\b`, "i");
      if (rx.test(text)) {
        return { name: entry.name, teamCode: entry.teamCode };
      }
    }
  }
  return null;
}
function detectTeamCodeInText(text) {
  for (const t of TEAM_KEYWORDS) {
    if (t.pattern.test(text)) return t.code;
  }
  return null;
}
function inferCategory(title, description) {
  const combined = `${title} ${description}`.toLowerCase();
  if (/(breaking|ruled out|injured|injury|shock|banned|suspended|resigns|sacked)/i.test(combined)) {
    return "Breaking";
  }
  if (/\b(icc|world cup|champions trophy|wtc|world test championship|rankings?|t20 world cup)\b/i.test(combined)) {
    return "ICC";
  }
  if (/(transfer|auction|signed|retained|released|trade|squad|draft|captain)/i.test(combined)) {
    return "Transfer";
  }
  if (/\b(ranji|psl|ipl|bbl|cpl|sa20|ilt20|county|vitality blast|sheffield shield|domestic|quaid-e-azam|super smash)\b/i.test(combined)) {
    return "Domestic";
  }
  if (/\b(bilateral|tour of|odi|t20i|test match|international|series)\b/i.test(combined)) {
    return "International";
  }
  if (/(beat|win|won|century|hundred|wicket|match|score|chase|final)/i.test(combined)) {
    return "Match Update";
  }
  return "General";
}
function sanitizeHttpImageUrl(raw) {
  if (!raw) return void 0;
  let trimmed = raw.trim();
  if (!trimmed) return void 0;
  if (trimmed.startsWith("http://")) {
    trimmed = `https://${trimmed.slice(7)}`;
  }
  if (trimmed.startsWith("https://")) {
    if (trimmed.includes("lh3.googleusercontent.com/J6_coFbogxhRI9iM864NL_liGXvsQp2AupsKei7z0cNNfDvGUmWUy20nuUhkREQyrpY4bEeIBuc")) {
      return void 0;
    }
    return trimmed.slice(0, 1900);
  }
  return void 0;
}
function formatDateIso(rawDate) {
  if (!rawDate) return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const parsed = Date.parse(rawDate);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString().slice(0, 10);
  }
  return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function stripHtmlSummary(rawHtml, fallbackTitle) {
  if (!rawHtml) return fallbackTitle;
  try {
    const $ = load2(rawHtml);
    const clean = $.text().replace(/\s+/g, " ").trim();
    if (!clean) return fallbackTitle;
    return clean.slice(0, 420);
  } catch {
    return rawHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 420) || fallbackTitle;
  }
}
async function fetchRssXml(url) {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; LiveCricketHD/2.0; +https://livecricket.app)",
        Accept: "application/rss+xml, application/xml, text/xml, */*"
      },
      signal: AbortSignal.timeout(5500)
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}
function buildSourceUrls(source, query) {
  const cleanQuery = query.trim().replace(/[^\w\s-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  const gNewsSearch = cleanQuery ? `https://news.google.com/rss/search?q=${encodeURIComponent(`cricket ${cleanQuery}`)}&hl=en-US&gl=US&ceid=US:en` : "https://news.google.com/rss/search?q=cricket+when:3d&hl=en-US&gl=US&ceid=US:en";
  const espn = {
    url: "https://www.espncricinfo.com/rss/content/story/feeds/0.xml",
    sourceName: "ESPNcricinfo"
  };
  const bbc = {
    url: "https://feeds.bbci.co.uk/sport/cricket/rss.xml",
    sourceName: "BBC Sport Cricket"
  };
  const gnews = {
    url: gNewsSearch,
    sourceName: cleanQuery ? `Cricket News (${cleanQuery})` : "Google News Cricket"
  };
  if (source === "espncricinfo") return [espn];
  if (source === "bbc") return [bbc];
  if (source === "googlenews") return [gnews];
  return [espn, bbc, gnews];
}
function parseRssFeedItems(xml, sourceName, matchers) {
  const results = [];
  const $ = load2(xml, { xmlMode: true });
  $("item").each((idx, el) => {
    if (results.length >= 16) return false;
    const item = $(el);
    const title = item.find("title").first().text().replace(/\s+/g, " ").trim();
    if (!title) return;
    const rawDesc = item.find("description").first().text() || item.find("content\\:encoded").first().text() || "";
    const description = stripHtmlSummary(rawDesc, title);
    const pubDate = item.find("pubDate").first().text() || item.find("dc\\:date").first().text() || "";
    const articleUrl = item.find("link").first().text().trim();
    let rawArticleImg = item.find("media\\:content").attr("url") || item.find("media\\:thumbnail").attr("url") || item.find('enclosure[type^="image"]').attr("url") || item.find("enclosure").attr("url") || "";
    if (!rawArticleImg && rawDesc.includes("<img")) {
      try {
        const $desc = load2(rawDesc);
        rawArticleImg = $desc("img").first().attr("src") || "";
      } catch {
      }
    }
    const articleImageUrl = sanitizeHttpImageUrl(rawArticleImg);
    const combinedText = `${title} ${description}`;
    const matchedPlayer = detectPlayerInText(combinedText, matchers);
    const detectedTeam = matchedPlayer?.teamCode || detectTeamCodeInText(combinedText) || void 0;
    const playerImageUrl = matchedPlayer ? `/api/player/photo?name=${encodeURIComponent(matchedPlayer.name)}&team=${encodeURIComponent(matchedPlayer.teamCode)}` : void 0;
    const teamFallbackUrl = detectedTeam ? `/api/team/flag/${encodeURIComponent(detectedTeam)}` : void 0;
    const recommendedImageUrl = playerImageUrl || articleImageUrl || teamFallbackUrl || "";
    const slugHash = crypto.createHash("sha256").update(`${sourceName}|${articleUrl || title}|${idx}`).digest("hex").slice(0, 16);
    results.push({
      id: `rss_${slugHash}`,
      title: title.slice(0, 200),
      description: description.slice(0, 1200),
      date: formatDateIso(pubDate),
      sourceName,
      articleUrl,
      articleImageUrl,
      playerImageUrl,
      matchedPlayerName: matchedPlayer?.name,
      matchedTeamCode: detectedTeam,
      recommendedImageUrl,
      suggestedCategory: inferCategory(title, description)
    });
  });
  return results;
}
var CricketNewsService = class {
  constructor() {
    this.settings = { ...DEFAULT_SETTINGS };
    this.adminNews = [];
    this.loadFromDisk();
  }
  loadFromDisk() {
    try {
      fsSync2.mkdirSync(DATA_DIR5, { recursive: true });
      if (fsSync2.existsSync(SETTINGS_FILE)) {
        const raw = JSON.parse(fsSync2.readFileSync(SETTINGS_FILE, "utf-8"));
        this.settings = {
          autoSyncEnabled: raw.autoSyncEnabled !== void 0 ? Boolean(raw.autoSyncEnabled) : true,
          source: ["all", "espncricinfo", "bbc", "googlenews"].includes(raw.source) ? raw.source : "all",
          query: typeof raw.query === "string" ? raw.query.slice(0, 60) : "",
          maxItems: typeof raw.maxItems === "number" && Number.isFinite(raw.maxItems) ? Math.max(2, Math.min(12, Math.round(raw.maxItems))) : 6,
          preferPlayerImage: raw.preferPlayerImage !== void 0 ? Boolean(raw.preferPlayerImage) : true,
          updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : Date.now()
        };
      }
      if (fsSync2.existsSync(ADMIN_NEWS_FILE)) {
        const rawNews = JSON.parse(fsSync2.readFileSync(ADMIN_NEWS_FILE, "utf-8"));
        if (Array.isArray(rawNews)) {
          this.adminNews = rawNews;
        }
      }
    } catch (err) {
      console.warn("[CricketNewsService] Could not load persisted state:", err);
    }
  }
  async persistSettings() {
    try {
      await fs7.mkdir(DATA_DIR5, { recursive: true });
      await fs7.writeFile(SETTINGS_FILE, JSON.stringify(this.settings, null, 2), "utf-8");
    } catch (err) {
      console.warn("[CricketNewsService] Failed saving settings:", err);
    }
  }
  async persistAdminNews() {
    try {
      await fs7.mkdir(DATA_DIR5, { recursive: true });
      await fs7.writeFile(ADMIN_NEWS_FILE, JSON.stringify(this.adminNews, null, 2), "utf-8");
    } catch (err) {
      console.warn("[CricketNewsService] Failed saving admin news:", err);
    }
  }
  getSettings() {
    return { ...this.settings };
  }
  async updateSettings(patch) {
    this.settings = {
      autoSyncEnabled: patch.autoSyncEnabled !== void 0 ? Boolean(patch.autoSyncEnabled) : this.settings.autoSyncEnabled,
      source: patch.source && ["all", "espncricinfo", "bbc", "googlenews"].includes(patch.source) ? patch.source : this.settings.source,
      query: typeof patch.query === "string" ? patch.query.trim().slice(0, 60) : this.settings.query,
      maxItems: typeof patch.maxItems === "number" && Number.isFinite(patch.maxItems) ? Math.max(2, Math.min(12, Math.round(patch.maxItems))) : this.settings.maxItems,
      preferPlayerImage: patch.preferPlayerImage !== void 0 ? Boolean(patch.preferPlayerImage) : this.settings.preferPlayerImage,
      updatedAt: Date.now()
    };
    feedCache.clear();
    await this.persistSettings();
    return this.getSettings();
  }
  getAdminNews() {
    return [...this.adminNews].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (a.isBreaking !== b.isBreaking) return a.isBreaking ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  }
  async upsertAdminNews(item) {
    const resolvedFeatured = typeof item.featuredImageUrl === "string" && item.featuredImageUrl.trim() ? item.featuredImageUrl.trim().slice(0, 2e3) : typeof item.imageUrl === "string" ? item.imageUrl.trim().slice(0, 2e3) : "";
    const resolvedBody = typeof item.body === "string" && item.body.trim() ? item.body.trim().slice(0, 5e4) : String(item.description || "").trim().slice(0, 5e4);
    const resolvedDesc = String(item.description || "").trim().slice(0, 1200) || (resolvedBody.length > 320 ? `${resolvedBody.slice(0, 317).trim()}...` : resolvedBody);
    const cleanItem = {
      id: String(item.id || `news_${Date.now()}`).slice(0, 128),
      title: String(item.title || "").trim().slice(0, 200),
      description: resolvedDesc,
      body: resolvedBody,
      imageUrl: resolvedFeatured,
      featuredImageUrl: resolvedFeatured,
      date: String(item.date || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)).slice(0, 40),
      category: [
        "Domestic",
        "International",
        "ICC",
        "Match Update",
        "Breaking",
        "Transfer",
        "General"
      ].includes(item.category) ? item.category : "General",
      pinned: Boolean(item.pinned),
      isBreaking: Boolean(item.isBreaking),
      createdAt: item.createdAt || Date.now(),
      updatedAt: item.updatedAt || Date.now(),
      authorUid: item.authorUid
    };
    const idx = this.adminNews.findIndex((n) => n.id === cleanItem.id);
    if (idx >= 0) {
      this.adminNews[idx] = cleanItem;
    } else {
      this.adminNews.unshift(cleanItem);
    }
    this.adminNews = this.adminNews.slice(0, 80);
    await this.persistAdminNews();
    return this.getAdminNews();
  }
  async deleteAdminNews(id) {
    this.adminNews = this.adminNews.filter((n) => n.id !== id);
    await this.persistAdminNews();
    return this.getAdminNews();
  }
  async fetchCricketNewsFeed(options) {
    const source = options?.source && ["all", "espncricinfo", "bbc", "googlenews"].includes(options.source) ? options.source : this.settings.source;
    const query = typeof options?.query === "string" ? options.query.trim().slice(0, 60) : this.settings.query;
    const limit = Math.max(1, Math.min(18, options?.limit || this.settings.maxItems || 8));
    const preferPlayerImage = options?.preferPlayerImage !== void 0 ? options.preferPlayerImage : this.settings.preferPlayerImage;
    const cacheKey = `${source}|${query.toLowerCase()}|${preferPlayerImage}`;
    const cached = feedCache.get(cacheKey);
    if (!options?.forceRefresh && cached && Date.now() - cached.fetchedAt < FEED_CACHE_TTL_MS) {
      return cached.items.slice(0, limit);
    }
    const targets = buildSourceUrls(source, query);
    const matchers = buildPlayerMatchers();
    const xmlResults = await Promise.all(
      targets.map(async (t) => {
        const xml = await fetchRssXml(t.url);
        if (!xml) return [];
        return parseRssFeedItems(xml, t.sourceName, matchers);
      })
    );
    const seenTitles = /* @__PURE__ */ new Set();
    const seenIds = /* @__PURE__ */ new Set();
    let combined = [];
    for (const list of xmlResults) {
      for (const item of list) {
        const normTitle = item.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 48);
        if (!normTitle || seenTitles.has(normTitle) || seenIds.has(item.id)) continue;
        seenTitles.add(normTitle);
        seenIds.add(item.id);
        if (query && source !== "googlenews") {
          const qLower = query.toLowerCase();
          const haystack = `${item.title} ${item.description} ${item.matchedPlayerName || ""}`.toLowerCase();
          if (!haystack.includes(qLower)) continue;
        }
        const recommendedImageUrl = preferPlayerImage ? item.playerImageUrl || item.articleImageUrl || (item.matchedTeamCode ? `/api/team/flag/${encodeURIComponent(item.matchedTeamCode)}` : "") : item.articleImageUrl || item.playerImageUrl || (item.matchedTeamCode ? `/api/team/flag/${encodeURIComponent(item.matchedTeamCode)}` : "");
        combined.push({
          ...item,
          recommendedImageUrl
        });
      }
    }
    combined.sort((a, b) => {
      const aScore = a.playerImageUrl ? 2 : a.articleImageUrl ? 1 : 0;
      const bScore = b.playerImageUrl ? 2 : b.articleImageUrl ? 1 : 0;
      if (bScore !== aScore && b.date === a.date) return bScore - aScore;
      return b.date.localeCompare(a.date);
    });
    feedCache.set(cacheKey, { fetchedAt: Date.now(), items: combined });
    return combined.slice(0, limit);
  }
};
var cricketNewsService = new CricketNewsService();

// server/ai-news-studio-service.ts
import fs8 from "fs/promises";
import fsSync3 from "fs";
import path8 from "path";
import crypto2 from "crypto";
import { GoogleGenAI, Type } from "@google/genai";

// src/types/cricket.ts
var AI_NEWS_CATEGORIES = [
  { id: "pakistan_cricket", label: "Pakistan Cricket", urduLabel: "\u067E\u0627\u06A9\u0633\u062A\u0627\u0646 \u06A9\u0631\u06A9\u0679" },
  { id: "international_cricket", label: "International Cricket", urduLabel: "\u0627\u0646\u0679\u0631\u0646\u06CC\u0634\u0646\u0644 \u06A9\u0631\u06A9\u0679" },
  { id: "leagues", label: "T20 & Cricket Leagues", urduLabel: "\u06A9\u0631\u06A9\u0679 \u0644\u06CC\u06AF\u0632" },
  { id: "players", label: "Players & Performances", urduLabel: "\u06A9\u06BE\u0644\u0627\u0691\u06CC \u0627\u0648\u0631 \u06A9\u0627\u0631\u06A9\u0631\u062F\u06AF\u06CC" },
  { id: "match_schedules", label: "Match Schedules & Series", urduLabel: "\u0645\u06CC\u0686 \u0634\u06CC\u0688\u0648\u0644" },
  { id: "transfers", label: "Squads & Transfers", urduLabel: "\u0627\u0633\u06A9\u0648\u0627\u0688 \u0627\u0648\u0631 \u062A\u0628\u0627\u062F\u0644\u06D2" },
  { id: "injuries", label: "Injuries & Fitness", urduLabel: "\u0627\u0646\u062C\u0631\u06CC\u0632 \u0627\u0648\u0631 \u0641\u0679\u0646\u0633" },
  { id: "major_sports", label: "Major Sports Headlines", urduLabel: "\u0627\u06C1\u0645 \u0627\u0633\u067E\u0648\u0631\u0679\u0633 \u062E\u0628\u0631\u06CC\u06BA" }
];
var AI_NEWS_VOICES = [
  { id: "Charon", label: "Charon (Deep Studio Male)", tone: "Authoritative Pakistani TV Male Anchor" },
  { id: "Kore", label: "Kore (Crisp Studio Female)", tone: "Poised Pakistani TV Female Anchor" },
  { id: "Fenrir", label: "Fenrir (Bold Breaking Desk)", tone: "Energetic Breaking Sports Anchor" },
  { id: "Puck", label: "Puck (Dynamic Match Host)", tone: "Upbeat Cricket Magazine Host" },
  { id: "Zephyr", label: "Zephyr (Warm Evening Bulletin)", tone: "Smooth Prime-Time Presenter" }
];
var AI_NEWS_EDITORIAL_CATEGORIES = [
  { id: "International", label: "International", urduLabel: "\u0627\u0646\u0679\u0631\u0646\u06CC\u0634\u0646\u0644" },
  { id: "Domestic", label: "Domestic", urduLabel: "\u0688\u0648\u0645\u06CC\u0633\u0679\u06A9" },
  { id: "Transfers", label: "Transfers", urduLabel: "\u062A\u0628\u0627\u062F\u0644\u06D2 \u0648 \u0627\u0633\u06A9\u0648\u0627\u0688" },
  { id: "ICC", label: "ICC", urduLabel: "\u0622\u0626\u06CC \u0633\u06CC \u0633\u06CC" },
  { id: "Match Update", label: "Match Update", urduLabel: "\u0645\u06CC\u0686 \u0627\u067E\u0688\u06CC\u0679" },
  { id: "Injuries", label: "Injuries", urduLabel: "\u0627\u0646\u062C\u0631\u06CC\u0632 \u0648 \u0641\u0679\u0646\u0633" },
  { id: "Breaking", label: "Breaking", urduLabel: "\u0628\u0631\u06CC\u06A9\u0646\u06AF \u0646\u06CC\u0648\u0632" },
  { id: "General", label: "General", urduLabel: "\u062C\u0646\u0631\u0644 \u0627\u0633\u067E\u0648\u0631\u0679\u0633" }
];

// server/ai-news-studio-service.ts
var DATA_DIR6 = path8.resolve(process.cwd(), "data");
var STUDIO_STATE_FILE = path8.join(DATA_DIR6, "ai-news-studio.json");
var AUDIO_CACHE_DIR = path8.join(DATA_DIR6, "ai-news-audio");
var DEFAULT_CONFIG2 = {
  enabled: true,
  autoSwitchOnNoMatch: true,
  companyName: "DATA VAULT SPORTS HD",
  logoUrl: "",
  anchorId: "male_pk",
  anchorName: "Zain Tariq",
  anchorTitle: "Senior Sports Anchor",
  customAnchorImageUrl: "",
  voiceName: "Charon",
  voiceStyle: "Authoritative, clear Pakistani Urdu television sports news anchor",
  speechRate: 1,
  autoSpeak: true,
  tickerSpeed: "normal",
  broadcastTickerEnabled: true,
  broadcastTickerMode: "auto",
  broadcastTickerBreakingOnly: true,
  broadcastTickerManualText: "",
  broadcastCategoryFilter: "All",
  refreshIntervalMinutes: 15,
  bulletinDurationSec: 22,
  categories: [
    "pakistan_cricket",
    "international_cricket",
    "leagues",
    "players",
    "match_schedules",
    "transfers",
    "injuries",
    "major_sports"
  ],
  showSourcesOnScreen: true,
  updatedAt: 0
};
var VALID_CATEGORY_IDS = new Set(AI_NEWS_CATEGORIES.map((c) => c.id));
var VALID_EDITORIAL_CATEGORIES = new Set(
  AI_NEWS_EDITORIAL_CATEGORIES.map((c) => c.id)
);
var VALID_VOICE_IDS = new Set(AI_NEWS_VOICES.map((v) => v.id));
var CATEGORY_MAP = new Map(AI_NEWS_CATEGORIES.map((c) => [c.id, c]));
function normalizeEditorialCategory(raw, topicCategory = "pakistan_cricket", textHint = "", isBreaking = false) {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (VALID_EDITORIAL_CATEGORIES.has(trimmed)) {
      return trimmed;
    }
    const lower = trimmed.toLowerCase();
    if (lower === "transfer" || lower.includes("transfer") || lower.includes("squad") || lower.includes("draft") || lower.includes("signing")) {
      return "Transfers";
    }
    if (lower.includes("domestic") || lower.includes("psl") || lower.includes("ipl") || lower.includes("bbl") || lower.includes("league")) {
      return "Domestic";
    }
    if (lower.includes("icc")) return "ICC";
    if (lower.includes("injur") || lower.includes("fitness")) return "Injuries";
    if (lower.includes("internat")) return "International";
    if (lower.includes("break")) return "Breaking";
    if (lower.includes("match")) return "Match Update";
  }
  const combined = `${textHint || ""}`.toLowerCase();
  if (/\b(transfer|signing|signed|draft|auction|retained|released|replacement|trade|squad announced|named squad)\b/i.test(combined)) {
    return "Transfers";
  }
  if (/\b(injur|ruled out|hamstring|knee|fracture|fitness|rehab|recovery|scan)\b/i.test(combined)) {
    return "Injuries";
  }
  if (/\b(icc|world cup|champions trophy|wtc|rankings|test championship)\b/i.test(combined)) {
    return "ICC";
  }
  if (/\b(psl|ipl|bbl|sa20|ilt20|cpl|quaid-e-azam|national t20|champions cup|domestic|county|franchise)\b/i.test(combined)) {
    return "Domestic";
  }
  if (isBreaking) {
    return "Breaking";
  }
  switch (topicCategory) {
    case "transfers":
      return "Transfers";
    case "injuries":
      return "Injuries";
    case "leagues":
      return "Domestic";
    case "international_cricket":
    case "pakistan_cricket":
      return "International";
    case "match_schedules":
      return "Match Update";
    default:
      return "General";
  }
}
var CATEGORY_SEARCH_DESCRIPTIONS = {
  pakistan_cricket: "Pakistan cricket team, PCB, PSL, Babar Azam, Shaheen Afridi, Mohammad Rizwan, Pakistan tours and squad updates",
  international_cricket: "International cricket bilateral series, ICC events, India, Australia, England, New Zealand, South Africa, Sri Lanka match results",
  leagues: "Franchise T20 and cricket leagues such as PSL, IPL, BBL, SA20, ILT20, CPL, The Hundred",
  players: "Cricket player milestones, rankings, form updates, captaincy news, and standout performances",
  match_schedules: "Upcoming cricket match schedules, fixtures, tour itineraries, and series dates",
  transfers: "Player signings, franchise drafts, auctions, team transfers, and squad replacements",
  injuries: "Cricketer injury reports, medical updates, fitness recoveries, and player unavailability",
  major_sports: "Major global and Pakistani sports headlines including football, hockey, squash, javelin, Olympics"
};
var TEAM_KEYWORD_PATTERNS = [
  { pattern: /\b(pakistan|pcb|pakistani|psl|lahore qalandars|karachi kings|peshawar zalmi|islamabad united|multan sultans|quetta gladiators)\b/i, code: "PAK" },
  { pattern: /\b(india|indian|bcci|ipl)\b/i, code: "IND" },
  { pattern: /\b(australia|australian|aussies|bbl)\b/i, code: "AUS" },
  { pattern: /\b(england|english|ecb)\b/i, code: "ENG" },
  { pattern: /\b(new zealand|black caps|kiwis)\b/i, code: "NZ" },
  { pattern: /\b(south africa|proteas|sa20)\b/i, code: "SA" },
  { pattern: /\b(sri lanka|sri lankan)\b/i, code: "SL" },
  { pattern: /\b(bangladesh|bangladeshi|bpl)\b/i, code: "BAN" },
  { pattern: /\b(west indies|windies|cpl)\b/i, code: "WI" },
  { pattern: /\b(afghanistan|afghan)\b/i, code: "AFG" },
  { pattern: /\b(ireland|irish)\b/i, code: "IRE" },
  { pattern: /\b(zimbabwe)\b/i, code: "ZIM" }
];
var KNOWN_SEARCH_PLAYERS = [
  ...Object.values(VERIFIED_PLAYERS).map((p) => ({ name: p.name, teamCode: p.teamCode })),
  { name: "Babar Azam", teamCode: "PAK" },
  { name: "Mohammad Rizwan", teamCode: "PAK" },
  { name: "Shaheen Shah Afridi", teamCode: "PAK" },
  { name: "Naseem Shah", teamCode: "PAK" },
  { name: "Fakhar Zaman", teamCode: "PAK" },
  { name: "Saim Ayub", teamCode: "PAK" },
  { name: "Salman Ali Agha", teamCode: "PAK" },
  { name: "Haris Rauf", teamCode: "PAK" },
  { name: "Shadab Khan", teamCode: "PAK" },
  { name: "Saud Shakeel", teamCode: "PAK" },
  { name: "Shan Masood", teamCode: "PAK" },
  { name: "Virat Kohli", teamCode: "IND" },
  { name: "Rohit Sharma", teamCode: "IND" },
  { name: "Jasprit Bumrah", teamCode: "IND" },
  { name: "Shubman Gill", teamCode: "IND" },
  { name: "Pat Cummins", teamCode: "AUS" },
  { name: "Steve Smith", teamCode: "AUS" },
  { name: "Travis Head", teamCode: "AUS" },
  { name: "Mitchell Starc", teamCode: "AUS" },
  { name: "Ben Stokes", teamCode: "ENG" },
  { name: "Joe Root", teamCode: "ENG" },
  { name: "Jos Buttler", teamCode: "ENG" },
  { name: "Kane Williamson", teamCode: "NZ" },
  { name: "Rashid Khan", teamCode: "AFG" },
  { name: "Kagiso Rabada", teamCode: "SA" }
];
function normalizeTitleFingerprint(title) {
  return title.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\b(the|a|an|in|on|at|for|to|of|and|with|vs|after|over|from)\b/g, " ").replace(/\s+/g, " ").trim().slice(0, 96);
}
function sanitizeHttpUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^(https?:\/\/|\/)/i.test(trimmed)) {
    return trimmed.slice(0, 2e3);
  }
  return "";
}
function classifyGeminiError(err) {
  const rawMessage = typeof err === "string" ? err : typeof err?.message === "string" ? err.message : String(err || "Unknown Gemini API error");
  let code = Number(err?.status || err?.code || 0);
  let status = String(err?.statusText || "").toUpperCase();
  let innerMessage = rawMessage;
  let retryDelayMs = 0;
  const trimmed = rawMessage.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      const errObj = parsed?.error || parsed;
      if (typeof errObj?.code === "number") code = errObj.code;
      if (typeof errObj?.status === "string") status = errObj.status.toUpperCase();
      if (typeof errObj?.message === "string") innerMessage = errObj.message;
      const details = Array.isArray(errObj?.details) ? errObj.details : [];
      for (const d of details) {
        if (typeof d?.retryDelay === "string") {
          const secMatch = d.retryDelay.match(/(\d+(?:\.\d+)?)s/i);
          if (secMatch) {
            retryDelayMs = Math.max(retryDelayMs, Math.ceil(Number(secMatch[1]) * 1e3));
          }
        }
      }
    } catch {
    }
  }
  const lower = `${status} ${innerMessage}`.toLowerCase();
  const isMissingKey = lower.includes("gemini_api_key is not set");
  const isQuotaOrRateLimit = code === 429 || status === "RESOURCE_EXHAUSTED" || lower.includes("resource_exhausted") || lower.includes("exceeded your current quota") || lower.includes("rate limit") || lower.includes("rate-limit");
  const isAuthOrKeyError = isMissingKey || code === 401 || code === 403 || status === "PERMISSION_DENIED" || lower.includes("api_key_invalid") || lower.includes("permission_denied") || lower.includes("api key not valid");
  const isModelNotFound = code === 404 || status === "NOT_FOUND" || lower.includes("not_found");
  const isTransient = !isQuotaOrRateLimit && !isAuthOrKeyError && !isModelNotFound && (code === 500 || code === 502 || code === 503 || code === 504 || lower.includes("unavailable") || lower.includes("timeout") || lower.includes("econnreset") || lower.includes("fetch failed"));
  if (isQuotaOrRateLimit) {
    return {
      code: code || 429,
      status: status || "RESOURCE_EXHAUSTED",
      isQuotaOrRateLimit: true,
      isAuthOrKeyError: false,
      isModelNotFound: false,
      isTransient: false,
      retryAfterMs: Math.max(30 * 6e4, retryDelayMs),
      userMessage: "Gemini API quota limit reached (429 RESOURCE_EXHAUSTED). Automatic AI news refresh is paused during cooldown. Check your rate limits or select a billing-enabled API key in Settings > Secrets."
    };
  }
  if (isAuthOrKeyError) {
    return {
      code: code || 403,
      status: status || "PERMISSION_DENIED",
      isQuotaOrRateLimit: false,
      isAuthOrKeyError: true,
      isModelNotFound: false,
      isTransient: false,
      retryAfterMs: 30 * 6e4,
      userMessage: "Gemini API key is missing, invalid, or lacks permission. Please verify or select an API key in Settings > Secrets."
    };
  }
  if (isModelNotFound) {
    return {
      code: 404,
      status: "NOT_FOUND",
      isQuotaOrRateLimit: false,
      isAuthOrKeyError: false,
      isModelNotFound: true,
      isTransient: false,
      retryAfterMs: 30 * 6e4,
      userMessage: "Configured Gemini model was not found (404 NOT_FOUND). Please verify the model name."
    };
  }
  return {
    code: code || 500,
    status: status || "ERROR",
    isQuotaOrRateLimit: false,
    isAuthOrKeyError: false,
    isModelNotFound: false,
    isTransient,
    retryAfterMs: 10 * 6e4,
    userMessage: innerMessage.slice(0, 320) || "Failed to fetch verified sports news via Google Search."
  };
}
function extractJsonFromModelText(raw) {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const candidates = [];
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    candidates.push(fenceMatch[1].trim());
  }
  candidates.push(cleaned);
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(cleaned.slice(firstBrace, lastBrace + 1));
  }
  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && Array.isArray(parsed.bulletins)) {
        return parsed;
      }
      if (Array.isArray(parsed)) {
        return { bulletins: parsed };
      }
    } catch {
    }
  }
  return null;
}
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set on the server. AI Google Search & Urdu TTS require a valid Gemini API key.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
function detectTeamAndPlayer(headline, hintPlayer, hintTeamCode) {
  const cleanHintPlayer = (hintPlayer || "").trim();
  const cleanHintTeam = (hintTeamCode || "").trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  let matchedPlayer;
  if (cleanHintPlayer) {
    matchedPlayer = KNOWN_SEARCH_PLAYERS.find(
      (p) => p.name.toLowerCase() === cleanHintPlayer.toLowerCase() || cleanHintPlayer.toLowerCase().includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(cleanHintPlayer.toLowerCase())
    );
    if (!matchedPlayer && cleanHintPlayer.length >= 4) {
      matchedPlayer = {
        name: cleanHintPlayer,
        teamCode: cleanHintTeam || "CRX"
      };
    }
  }
  if (!matchedPlayer) {
    const lowerHeadline = headline.toLowerCase();
    matchedPlayer = KNOWN_SEARCH_PLAYERS.find((p) => lowerHeadline.includes(p.name.toLowerCase()));
  }
  let teamCode = cleanHintTeam || matchedPlayer?.teamCode || "";
  if (!teamCode) {
    for (const rule of TEAM_KEYWORD_PATTERNS) {
      if (rule.pattern.test(headline)) {
        teamCode = rule.code;
        break;
      }
    }
  }
  let imageUrl = "";
  if (matchedPlayer) {
    const sp = new URLSearchParams();
    sp.set("name", matchedPlayer.name);
    if (teamCode) sp.set("team", teamCode);
    imageUrl = `/api/player/photo?${sp.toString()}`;
  } else if (teamCode && teamCode !== "CRX") {
    imageUrl = `/api/team/flag/${encodeURIComponent(teamCode)}`;
  }
  return {
    playerName: matchedPlayer?.name,
    teamCode: teamCode || void 0,
    imageUrl: imageUrl || void 0
  };
}
var AiNewsStudioService = class {
  constructor() {
    this.data = {
      config: structuredClone(DEFAULT_CONFIG2),
      bulletins: [],
      coveredHistory: [],
      lastFetchedAt: 0,
      lastError: null,
      nextScheduledFetchAt: 0
    };
    this.isFetching = false;
    this.consecutiveQuotaErrors = 0;
    this.schedulerTimer = null;
    this.listeners = /* @__PURE__ */ new Set();
    this.initialized = false;
    this.init();
  }
  async init() {
    await this.loadFromDisk();
    this.initialized = true;
    this.startScheduler();
    setTimeout(() => {
      if (!this.data.config.enabled || this.isFetching) return;
      const now = Date.now();
      if (now < this.data.nextScheduledFetchAt) return;
      if (this.data.bulletins.length === 0 || now >= this.data.nextScheduledFetchAt) {
        this.refreshNewsNow({ triggerSource: "startup" }).catch(() => {
        });
      }
    }, 4e3);
  }
  async loadFromDisk() {
    try {
      await fs8.mkdir(DATA_DIR6, { recursive: true });
      await fs8.mkdir(AUDIO_CACHE_DIR, { recursive: true });
      const raw = await fs8.readFile(STUDIO_STATE_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      let normalizedError = typeof parsed.lastError === "string" ? parsed.lastError : null;
      let shouldSaveNormalized = false;
      if (normalizedError && normalizedError.trim().startsWith("{")) {
        normalizedError = classifyGeminiError(normalizedError).userMessage;
        shouldSaveNormalized = true;
      }
      this.data = {
        config: this.mergeConfig(parsed.config),
        bulletins: Array.isArray(parsed.bulletins) ? parsed.bulletins.slice(0, 12).map((b) => ({
          ...b,
          editorialCategory: normalizeEditorialCategory(
            b.editorialCategory,
            b.category,
            b.englishHeadline,
            b.isBreaking
          )
        })) : [],
        coveredHistory: Array.isArray(parsed.coveredHistory) ? parsed.coveredHistory.slice(0, 80) : [],
        lastFetchedAt: typeof parsed.lastFetchedAt === "number" ? parsed.lastFetchedAt : 0,
        lastError: normalizedError,
        nextScheduledFetchAt: typeof parsed.nextScheduledFetchAt === "number" ? parsed.nextScheduledFetchAt : 0
      };
      if (shouldSaveNormalized) {
        await this.saveToDisk();
      }
    } catch {
      this.data = {
        config: structuredClone(DEFAULT_CONFIG2),
        bulletins: [],
        coveredHistory: [],
        lastFetchedAt: 0,
        lastError: null,
        nextScheduledFetchAt: 0
      };
      await this.saveToDisk();
    }
  }
  async saveToDisk() {
    try {
      await fs8.mkdir(DATA_DIR6, { recursive: true });
      await fs8.writeFile(STUDIO_STATE_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (err) {
      console.error("[AI-NEWS-STUDIO] Failed to save studio state to disk:", err);
    }
  }
  mergeConfig(patch) {
    const base = this.data?.config || DEFAULT_CONFIG2;
    if (!patch || typeof patch !== "object") return structuredClone(base);
    const anchorId = patch.anchorId === "male_pk" || patch.anchorId === "female_pk" || patch.anchorId === "custom" ? patch.anchorId : base.anchorId;
    const voiceName = patch.voiceName && VALID_VOICE_IDS.has(patch.voiceName) ? patch.voiceName : base.voiceName;
    const categories = Array.isArray(patch.categories) ? Array.from(new Set(patch.categories.filter((c) => VALID_CATEGORY_IDS.has(c)))) : base.categories;
    const safeCategories = categories.length > 0 ? categories : base.categories;
    const refreshIntervalMinutes = Number.isFinite(Number(patch.refreshIntervalMinutes)) ? Math.max(5, Math.min(180, Math.round(Number(patch.refreshIntervalMinutes)))) : base.refreshIntervalMinutes;
    const bulletinDurationSec = Number.isFinite(Number(patch.bulletinDurationSec)) ? Math.max(10, Math.min(90, Math.round(Number(patch.bulletinDurationSec)))) : base.bulletinDurationSec;
    const speechRate = Number.isFinite(Number(patch.speechRate)) ? Math.round(Math.max(0.75, Math.min(1.4, Number(patch.speechRate))) * 100) / 100 : base.speechRate;
    const tickerSpeed = patch.tickerSpeed === "slow" || patch.tickerSpeed === "normal" || patch.tickerSpeed === "fast" ? patch.tickerSpeed : base.tickerSpeed;
    const broadcastTickerMode = patch.broadcastTickerMode === "auto" || patch.broadcastTickerMode === "manual" || patch.broadcastTickerMode === "combined" ? patch.broadcastTickerMode : base.broadcastTickerMode || "auto";
    const broadcastTickerManualText = typeof patch.broadcastTickerManualText === "string" ? patch.broadcastTickerManualText.trim().slice(0, 800) : base.broadcastTickerManualText || "";
    const broadcastCategoryFilter = patch.broadcastCategoryFilter === "All" || typeof patch.broadcastCategoryFilter === "string" && VALID_EDITORIAL_CATEGORIES.has(patch.broadcastCategoryFilter) ? patch.broadcastCategoryFilter : base.broadcastCategoryFilter || "All";
    return {
      enabled: typeof patch.enabled === "boolean" ? patch.enabled : base.enabled,
      autoSwitchOnNoMatch: typeof patch.autoSwitchOnNoMatch === "boolean" ? patch.autoSwitchOnNoMatch : base.autoSwitchOnNoMatch,
      companyName: typeof patch.companyName === "string" && patch.companyName.trim() ? patch.companyName.trim().slice(0, 60) : base.companyName,
      logoUrl: typeof patch.logoUrl === "string" ? sanitizeHttpUrl(patch.logoUrl) : base.logoUrl,
      anchorId,
      anchorName: typeof patch.anchorName === "string" && patch.anchorName.trim() ? patch.anchorName.trim().slice(0, 60) : anchorId === "female_pk" && base.anchorName === "Zain Tariq" ? "Ayesha Khan" : anchorId === "male_pk" && base.anchorName === "Ayesha Khan" ? "Zain Tariq" : base.anchorName,
      anchorTitle: typeof patch.anchorTitle === "string" && patch.anchorTitle.trim() ? patch.anchorTitle.trim().slice(0, 80) : base.anchorTitle,
      customAnchorImageUrl: typeof patch.customAnchorImageUrl === "string" ? sanitizeHttpUrl(patch.customAnchorImageUrl) : base.customAnchorImageUrl,
      voiceName,
      voiceStyle: typeof patch.voiceStyle === "string" && patch.voiceStyle.trim() ? patch.voiceStyle.trim().slice(0, 200) : base.voiceStyle,
      speechRate,
      autoSpeak: typeof patch.autoSpeak === "boolean" ? patch.autoSpeak : base.autoSpeak,
      tickerSpeed,
      broadcastTickerEnabled: typeof patch.broadcastTickerEnabled === "boolean" ? patch.broadcastTickerEnabled : base.broadcastTickerEnabled ?? true,
      broadcastTickerMode,
      broadcastTickerBreakingOnly: typeof patch.broadcastTickerBreakingOnly === "boolean" ? patch.broadcastTickerBreakingOnly : base.broadcastTickerBreakingOnly ?? true,
      broadcastTickerManualText,
      broadcastCategoryFilter,
      refreshIntervalMinutes,
      bulletinDurationSec,
      categories: safeCategories,
      showSourcesOnScreen: typeof patch.showSourcesOnScreen === "boolean" ? patch.showSourcesOnScreen : base.showSourcesOnScreen,
      updatedAt: Date.now()
    };
  }
  startScheduler() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
    }
    this.schedulerTimer = setInterval(() => {
      if (!this.initialized || !this.data.config.enabled || this.isFetching) return;
      const now = Date.now();
      if (now >= this.data.nextScheduledFetchAt) {
        this.refreshNewsNow({ triggerSource: "scheduler" }).catch(() => {
        });
      }
    }, 6e4);
  }
  emitState() {
    const snapshot = this.getState();
    for (const listener of this.listeners) {
      try {
        listener(snapshot);
      } catch {
      }
    }
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  getState() {
    return {
      config: structuredClone(this.data.config),
      bulletins: structuredClone(this.data.bulletins),
      coveredHistoryCount: this.data.coveredHistory.length,
      isFetching: this.isFetching,
      lastFetchedAt: this.data.lastFetchedAt,
      lastError: this.data.lastError,
      nextScheduledFetchAt: this.data.nextScheduledFetchAt
    };
  }
  async updateConfig(patch) {
    const prevInterval = this.data.config.refreshIntervalMinutes;
    this.data.config = this.mergeConfig(patch);
    if (prevInterval !== this.data.config.refreshIntervalMinutes && this.data.lastFetchedAt > 0) {
      this.data.nextScheduledFetchAt = this.data.lastFetchedAt + this.data.config.refreshIntervalMinutes * 6e4;
    }
    await this.saveToDisk();
    this.emitState();
    return this.getState();
  }
  async updateBulletin(bulletinId, patch) {
    const cleanId = bulletinId.replace(/[^a-zA-Z0-9_-]/g, "");
    const idx = this.data.bulletins.findIndex((b) => b.id === cleanId);
    if (idx < 0) {
      throw new Error("News bulletin not found.");
    }
    const existing = this.data.bulletins[idx];
    const nextBreaking = typeof patch.isBreaking === "boolean" ? patch.isBreaking : existing.isBreaking;
    const nextEditorial = patch.editorialCategory && VALID_EDITORIAL_CATEGORIES.has(patch.editorialCategory) ? patch.editorialCategory : existing.editorialCategory;
    this.data.bulletins[idx] = {
      ...existing,
      editorialCategory: nextEditorial,
      isBreaking: nextBreaking
    };
    await this.saveToDisk();
    this.emitState();
    return this.getState();
  }
  async deleteBulletin(bulletinId) {
    const cleanId = bulletinId.replace(/[^a-zA-Z0-9_-]/g, "");
    const before = this.data.bulletins.length;
    this.data.bulletins = this.data.bulletins.filter((b) => b.id !== cleanId);
    if (this.data.bulletins.length === before) {
      throw new Error("News bulletin not found.");
    }
    await this.saveToDisk();
    await this.cleanupOldAudioCache(new Set(this.data.bulletins.map((b) => b.id)));
    this.emitState();
    return this.getState();
  }
  async cleanupOldAudioCache(keepIds) {
    try {
      const files = await fs8.readdir(AUDIO_CACHE_DIR);
      for (const file of files) {
        const idPrefix = file.split("__")[0];
        if (!keepIds.has(idPrefix)) {
          await fs8.unlink(path8.join(AUDIO_CACHE_DIR, file)).catch(() => {
          });
        }
      }
    } catch {
    }
  }
  async generateWithTransientRetry(fn) {
    try {
      return await fn();
    } catch (err) {
      const classified = classifyGeminiError(err);
      if (classified.isTransient) {
        await new Promise((resolve) => setTimeout(resolve, 2e3));
        return await fn();
      }
      throw err;
    }
  }
  async refreshNewsNow(options = {}) {
    if (this.isFetching) {
      return this.getState();
    }
    if (!options.force && Date.now() < this.data.nextScheduledFetchAt) {
      return this.getState();
    }
    this.isFetching = true;
    this.data.lastError = null;
    this.emitState();
    const intervalMs = Math.max(5, this.data.config.refreshIntervalMinutes) * 6e4;
    try {
      const ai = getAiClient();
      const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      const selectedCats = this.data.config.categories.length > 0 ? this.data.config.categories : DEFAULT_CONFIG2.categories;
      const catPromptList = selectedCats.map((c) => `- ${c}: ${CATEGORY_SEARCH_DESCRIPTIONS[c]}`).join("\n");
      const recentHistorySnippet = this.data.coveredHistory.slice(0, 35).join("\n- ");
      const groundedBroadcastPrompt = `Current date: ${todayIso}.
You are the Senior Urdu Sports News Producer at "${this.data.config.companyName}".
Search Google right now for the LATEST verified sports and cricket news from reliable sports journalism sources (e.g. ESPNcricinfo, BBC Sport, ICC Cricket, Dawn Sports, Geo Super, Cricbuzz, Wisden, Reuters Sports).

Focus on these requested categories:
${catPromptList}

RECENTLY BROADCAST HEADLINES TO AVOID REPEATING (unless a major new verified update happened):
${recentHistorySnippet ? `- ${recentHistorySnippet}` : "- None yet"}

CRITICAL ACCURACY INSTRUCTIONS:
- Report ONLY verified facts, actual match results, official squad/transfer announcements, verified injuries, confirmed schedules, and major sports headlines appearing in Google Search results.
- NEVER fabricate or guess scores, quotes, dates, or events.

TASK:
Select up to 6 distinct, fresh, high-interest verified stories from your Google Search results and output a single valid JSON object inside a \`\`\`json code block matching this exact structure:
{
  "bulletins": [
    {
      "category": "one of [${selectedCats.join(", ")}]",
      "editorialCategory": "one of ['Domestic', 'International', 'Transfers', 'ICC', 'Match Update', 'Injuries', 'Breaking', 'General']",
      "isBreaking": false,
      "englishHeadline": "Concise factual English headline (max 110 chars)",
      "urduHeadline": "Crisp authentic Urdu news headline in Urdu script (max 140 chars)",
      "urduScript": "Natural 2 to 4 sentence Pakistani TV sports anchor spoken script in clear Urdu script (never invent quotes or facts; story 1 may open with \u0646\u0627\u0638\u0631\u06CC\u0646\u060C ${this.data.config.companyName} \u06A9\u06D2 \u0646\u06CC\u0648\u0632 \u0628\u0644\u06CC\u0679\u0646 \u0645\u06CC\u06BA \u062E\u0648\u0634 \u0622\u0645\u062F\u06CC\u062F!)",
      "urduSummaryPoints": ["Short Urdu bullet point 1", "Short Urdu bullet point 2"],
      "tickerUrdu": "Single short punchy Urdu headline for bottom TV ticker",
      "tickerEnglish": "Single short factual English headline for ticker",
      "matchedPlayerName": "Full player name if centered on one cricketer, else empty string",
      "matchedTeamCode": "Uppercase code (PAK, IND, AUS, ENG, NZ, SA, SL, BAN, WI, AFG) or empty string",
      "publishedAt": "${todayIso}"
    }
  ]
}
Return ONLY valid JSON inside the \`\`\`json block.`;
      const searchResponse = await this.generateWithTransientRetry(
        () => ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: groundedBroadcastPrompt,
          config: {
            tools: [{ googleSearch: {} }]
          }
        })
      );
      const groundedText = (searchResponse.text || "").trim();
      if (!groundedText) {
        throw new Error("Google Search returned an empty briefing.");
      }
      const groundingChunks = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const extractedSources = [];
      const seenUrls = /* @__PURE__ */ new Set();
      for (const chunk of groundingChunks) {
        const uri = chunk?.web?.uri;
        if (!uri || !/^https?:\/\//i.test(uri) || seenUrls.has(uri)) continue;
        seenUrls.add(uri);
        let hostName = "";
        try {
          hostName = new URL(uri).hostname.replace(/^www\./, "");
        } catch {
        }
        const rawTitle = (chunk?.web?.title || "").trim();
        const name = rawTitle && rawTitle.length <= 60 ? rawTitle : hostName || "Verified Web Source";
        extractedSources.push({ name, url: uri });
      }
      let parsed = extractJsonFromModelText(groundedText);
      let rawItems = Array.isArray(parsed?.bulletins) ? parsed.bulletins : [];
      if (rawItems.length === 0) {
        const sourceListForPrompt = extractedSources.slice(0, 20).map((s, idx) => `[${idx}] ${s.name} (${s.url})`).join("\n");
        const scriptPrompt = `You are the Senior Urdu Sports News Producer at "${this.data.config.companyName}".
Convert this verified Google Search sports briefing from ${todayIso} into structured Urdu TV bulletins JSON without adding any unverified facts.

VERIFIED SEARCH BRIEFING:
${groundedText}

VERIFIED GROUNDING SOURCES:
${sourceListForPrompt || "[0] Verified Google Search Wire"}

Categories allowed: ${selectedCats.join(", ")}`;
        const scriptResponse = await this.generateWithTransientRetry(
          () => ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents: scriptPrompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  bulletins: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        category: { type: Type.STRING },
                        editorialCategory: { type: Type.STRING },
                        isBreaking: { type: Type.BOOLEAN },
                        englishHeadline: { type: Type.STRING },
                        urduHeadline: { type: Type.STRING },
                        urduScript: { type: Type.STRING },
                        urduSummaryPoints: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        },
                        tickerUrdu: { type: Type.STRING },
                        tickerEnglish: { type: Type.STRING },
                        matchedPlayerName: { type: Type.STRING },
                        matchedTeamCode: { type: Type.STRING },
                        sourceIndices: {
                          type: Type.ARRAY,
                          items: { type: Type.INTEGER }
                        },
                        publishedAt: { type: Type.STRING }
                      },
                      required: [
                        "category",
                        "editorialCategory",
                        "isBreaking",
                        "englishHeadline",
                        "urduHeadline",
                        "urduScript",
                        "urduSummaryPoints",
                        "tickerUrdu",
                        "tickerEnglish",
                        "publishedAt"
                      ]
                    }
                  }
                },
                required: ["bulletins"]
              }
            }
          })
        );
        const rawJson = (scriptResponse.text || "").trim();
        parsed = extractJsonFromModelText(rawJson);
        rawItems = Array.isArray(parsed?.bulletins) ? parsed.bulletins : [];
      }
      if (rawItems.length === 0) {
        throw new Error("AI Script Producer did not return any verified bulletins.");
      }
      const historySet = new Set(this.data.coveredHistory);
      const freshBulletins = [];
      const fallbackBulletins = [];
      for (const item of rawItems) {
        const englishHeadline = String(item.englishHeadline || "").trim().slice(0, 140);
        const urduHeadline = String(item.urduHeadline || "").trim().slice(0, 180);
        const urduScript = String(item.urduScript || "").trim().slice(0, 1400);
        if (!englishHeadline || !urduHeadline || !urduScript) continue;
        const catRaw = String(item.category || "").trim();
        const category = VALID_CATEGORY_IDS.has(catRaw) ? catRaw : selectedCats[0] || "pakistan_cricket";
        const catMeta = CATEGORY_MAP.get(category) || {
          id: category,
          label: "Sports Update",
          urduLabel: "\u0627\u0633\u067E\u0648\u0631\u0679\u0633 \u0627\u067E\u0688\u06CC\u0679"
        };
        const srcIndices = Array.isArray(item.sourceIndices) ? item.sourceIndices.filter((n) => Number.isInteger(n) && n >= 0 && n < extractedSources.length) : [];
        const sources = srcIndices.length > 0 ? srcIndices.slice(0, 3).map((idx) => extractedSources[idx]) : extractedSources.slice(0, 2);
        const detection = detectTeamAndPlayer(
          `${englishHeadline} ${item.matchedPlayerName || ""}`,
          item.matchedPlayerName,
          item.matchedTeamCode
        );
        const hash = crypto2.createHash("sha1").update(`${normalizeTitleFingerprint(englishHeadline)}_${Date.now()}`).digest("hex").slice(0, 12);
        const editorialCategory = normalizeEditorialCategory(
          item.editorialCategory,
          category,
          `${englishHeadline} ${item.tickerEnglish || ""}`,
          Boolean(item.isBreaking)
        );
        const bulletin = {
          id: `nb_${hash}`,
          category,
          editorialCategory,
          categoryLabel: catMeta.label,
          categoryUrdu: catMeta.urduLabel,
          isBreaking: Boolean(item.isBreaking),
          englishHeadline,
          urduHeadline,
          urduScript,
          urduSummaryPoints: Array.isArray(item.urduSummaryPoints) ? item.urduSummaryPoints.filter((p) => typeof p === "string" && p.trim().length > 0).map((p) => p.trim().slice(0, 180)).slice(0, 3) : [],
          tickerUrdu: String(item.tickerUrdu || urduHeadline).trim().slice(0, 200),
          tickerEnglish: String(item.tickerEnglish || englishHeadline).trim().slice(0, 180),
          matchedPlayerName: detection.playerName,
          matchedTeamCode: detection.teamCode,
          imageUrl: detection.imageUrl,
          sources,
          publishedAt: String(item.publishedAt || todayIso).trim().slice(0, 32),
          createdAt: Date.now()
        };
        const fp = normalizeTitleFingerprint(englishHeadline);
        if (!options.force && fp && historySet.has(fp)) {
          fallbackBulletins.push(bulletin);
        } else {
          freshBulletins.push(bulletin);
        }
      }
      const chosen = freshBulletins.length > 0 ? freshBulletins : fallbackBulletins;
      if (chosen.length === 0) {
        throw new Error("No valid bulletins could be constructed from grounded search.");
      }
      const updatedHistory = [...this.data.coveredHistory];
      for (const b of chosen) {
        const fp = normalizeTitleFingerprint(b.englishHeadline);
        if (fp && !updatedHistory.includes(fp)) {
          updatedHistory.unshift(fp);
        }
      }
      this.consecutiveQuotaErrors = 0;
      this.data.bulletins = chosen.slice(0, 8);
      this.data.coveredHistory = updatedHistory.slice(0, 80);
      this.data.lastFetchedAt = Date.now();
      this.data.lastError = null;
      this.data.nextScheduledFetchAt = Date.now() + intervalMs;
      await this.saveToDisk();
      await this.cleanupOldAudioCache(new Set(this.data.bulletins.map((b) => b.id)));
      console.log(
        `[AI-NEWS-STUDIO] Synced ${this.data.bulletins.length} grounded Urdu bulletins (${options.triggerSource || "manual"}) with ${extractedSources.length} verified sources.`
      );
    } catch (err) {
      const classified = classifyGeminiError(err);
      this.data.lastError = classified.userMessage;
      if (classified.isQuotaOrRateLimit || classified.isAuthOrKeyError || classified.isModelNotFound) {
        this.consecutiveQuotaErrors += 1;
        const backoffFactor = Math.pow(2, Math.min(this.consecutiveQuotaErrors - 1, 2));
        const cooldownMs = Math.min(120 * 6e4, classified.retryAfterMs * backoffFactor);
        this.data.nextScheduledFetchAt = Date.now() + cooldownMs;
        console.warn(`[AI-NEWS-STUDIO] News refresh paused (${classified.status}): ${classified.userMessage}`);
      } else {
        this.data.nextScheduledFetchAt = Date.now() + Math.max(intervalMs, 10 * 6e4);
        console.warn(`[AI-NEWS-STUDIO] News refresh deferred: ${classified.userMessage}`);
      }
      await this.saveToDisk();
    } finally {
      this.isFetching = false;
      this.emitState();
    }
    return this.getState();
  }
  async synthesizeBulletinWav(bulletinId, requestedVoice) {
    const cleanId = bulletinId.replace(/[^a-zA-Z0-9_-]/g, "");
    const bulletin = this.data.bulletins.find((b) => b.id === cleanId);
    if (!bulletin) {
      throw new Error("News bulletin not found.");
    }
    const voiceName = requestedVoice && VALID_VOICE_IDS.has(requestedVoice) ? requestedVoice : this.data.config.voiceName;
    const cachePath = path8.join(AUDIO_CACHE_DIR, `${cleanId}__${voiceName}.wav`);
    if (fsSync3.existsSync(cachePath)) {
      return fs8.readFile(cachePath);
    }
    const wavBuffer = await this.generateUrduTtsWav(
      bulletin.urduScript,
      voiceName,
      this.data.config.voiceStyle
    );
    await fs8.mkdir(AUDIO_CACHE_DIR, { recursive: true });
    await fs8.writeFile(cachePath, wavBuffer);
    return wavBuffer;
  }
  async synthesizeSampleVoiceWav(voiceNameInput, anchorNameInput) {
    const voiceName = voiceNameInput && VALID_VOICE_IDS.has(voiceNameInput) ? voiceNameInput : this.data.config.voiceName;
    const anchor = (anchorNameInput || this.data.config.anchorName || "Zain Tariq").trim();
    const company = this.data.config.companyName || "DATA VAULT SPORTS HD";
    const sampleText = `\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u06CC\u06A9\u0645 \u0646\u0627\u0638\u0631\u06CC\u0646\u060C \u0645\u06CC\u06BA \u06C1\u0648\u06BA ${anchor} \u0627\u0648\u0631 \u0622\u067E \u062F\u06CC\u06A9\u06BE \u0631\u06C1\u06D2 \u06C1\u06CC\u06BA ${company}\u06D4 \u062A\u0627\u0632\u06C1 \u062A\u0631\u06CC\u0646 \u06A9\u0631\u06A9\u0679 \u0627\u0648\u0631 \u0627\u0633\u067E\u0648\u0631\u0679\u0633 \u062E\u0628\u0631\u0648\u06BA \u06A9\u06D2 \u0633\u0627\u062A\u06BE \u06C1\u0645 \u0622\u067E \u06A9\u06D2 \u0633\u0627\u062A\u06BE \u0645\u0648\u062C\u0648\u062F \u06C1\u06CC\u06BA\u06D4`;
    return this.generateUrduTtsWav(sampleText, voiceName, this.data.config.voiceStyle);
  }
  async generateUrduTtsWav(urduText, voiceName, styleDescription) {
    try {
      const ai = getAiClient();
      const response = await this.generateWithTransientRetry(
        () => ai.models.generateContent({
          model: "gemini-3.8-flash-lite-tts",
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: urduText,
                  speechMetadata: {
                    style: styleDescription || "Authoritative, natural, clear Pakistani Urdu television sports news presenter"
                  }
                }
              ]
            }
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName
                }
              }
            }
          }
        })
      );
      const parts = response.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p?.inlineData?.data);
      const b64 = audioPart?.inlineData?.data;
      if (!b64) {
        throw new Error("Gemini TTS did not return audio bytes.");
      }
      return Buffer.from(b64, "base64");
    } catch (err) {
      const classified = classifyGeminiError(err);
      throw new Error(classified.userMessage);
    }
  }
};
var aiNewsStudioService = new AiNewsStudioService();

// src/utils/adsense.ts
function normalizePublisherId(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/(?:ca-)?pub-(\d{10,20})/i);
  if (match) {
    return `ca-pub-${match[1]}`;
  }
  if (/^\d{14,20}$/.test(trimmed)) {
    return `ca-pub-${trimmed}`;
  }
  return trimmed;
}
function toAdsTxtPublisherRecord(publisherId) {
  const normalized = normalizePublisherId(publisherId);
  const match = normalized.match(/^ca-(pub-\d{10,20})$/i);
  if (!match) return "";
  return `google.com, ${match[1].toLowerCase()}, DIRECT, f08c47fec0942fa0`;
}
function buildAdsTxtContent(publisherId, customLines) {
  const lines = [];
  const googleLine = toAdsTxtPublisherRecord(publisherId);
  if (googleLine) {
    lines.push(googleLine);
  }
  if (customLines && customLines.trim()) {
    const extra = customLines.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0 && l !== googleLine);
    lines.push(...extra);
  }
  if (lines.length === 0) {
    return "# Google AdSense ads.txt - Configure your ca-pub Publisher ID in Studio Admin -> AdSense & Ads.\n";
  }
  return `${lines.join("\n")}
`;
}

// src/data/editorialBlogs.ts
var DEFAULT_EDITORIAL_BLOGS = [
  {
    id: "editorial_blog_dls_method_explained",
    slug: "how-dls-method-works-in-rain-affected-cricket",
    title: "How the Duckworth-Lewis-Stern (DLS) Method Works in Rain-Affected Matches",
    excerpt: "A complete breakdown of DLS par scores, resource percentages, wickets-in-hand weighting, and why targets jump or drop after rain delays.",
    status: "published",
    publishedAt: "2026-11-28",
    createdAt: 17959e8,
    updatedAt: 17959e8,
    content: `## Why Rain Delays Need More Than Simple Run Rate Math

Whenever rain interrupts a limited-overs cricket match, fans often ask why a chasing team needs a higher or lower target than a simple pro-rata calculation would suggest. Before 1997, cricket used Average Run Rate or Most Productive Overs, both of which created unfair advantages when overs were lost. The **Duckworth-Lewis-Stern (DLS)** system solved this by measuring a batting side's remaining **scoring resources** rather than just remaining overs.

## The Two Resources Every Batting Team Has

In DLS, every innings starts with **100% resources**. Those resources depend on two variables working together:

- **Overs remaining:** Fewer overs left means fewer opportunities to score.
- **Wickets in hand:** Ten wickets in hand allow aggressive strokeplay, whereas losing five or six early wickets forces consolidation and limits death-over acceleration.

At any ball in an innings, the official DLS table assigns an exact percentage of resources left. For example, at 20 overs left in a 50-over ODI with **zero wickets down**, a team still holds roughly **56.6%** of its total resources. With **six wickets down** at the exact same stage, remaining resources drop below **30%**.

## Why Targets Jump After Shortened Chases

Suppose Team A bats the full 50 overs and scores **275/7**. Rain delays Team B's reply, reducing the chase to **25 overs**. If Team A batted knowing they had 50 overs, they paced their middle overs conservatively with wickets kept back for a late surge. Team B, on the other hand, gets to sprint from ball one with all 10 wickets available for a 25-over dash.

Because Team B loses overs *before* spending wickets, their resource percentage in a 25-over sprint (about **66.5%** of a full innings) is higher than half of 50 overs. Therefore, the DLS target becomes higher than half of 275 \u2014 often around **183** rather than **138**.

### How Par Score Changes Ball by Ball

During a chase, coaches and broadcast scoreboards track the **DLS Par Score** at the end of every over. If the chasing team has scored more than the par score when rain forces play to stop permanently (after the minimum overs threshold is reached \u2014 5 overs in T20s and 20 overs in ODIs), the chasing side wins.

- **Key tactical takeaway:** Taking a wicket right before a rain break drastically raises the chasing team's par score, often flipping the match in seconds.
- **Batting priority under clouds:** Keeping wickets intact in the Powerplay protects resource percentages if interruptions occur later.

## Using DLS Effectively as a Fan or Analyst

Watching the par score alongside the live required run rate turns rain delays into one of the sharpest tactical chess matches in cricket. Every dot ball, boundary, or late wicket shifts the resource table immediately.`
  },
  {
    id: "editorial_blog_t20_powerplay_tactics",
    slug: "t20-powerplay-tactics-why-first-six-overs-matter",
    title: "Powerplay Tactics in Modern T20 Cricket: Why the First 6 Overs Decide 70% of Games",
    excerpt: "Exploring field restrictions, match-up bowling, intent vs wicket preservation, and how elite T20 openers attack pace and spin inside the circle.",
    status: "published",
    publishedAt: "2026-11-27",
    createdAt: 179582e7,
    updatedAt: 179582e7,
    content: `## How the T20 Powerplay Evolved

A decade ago, **42 to 45 runs** without losing more than one wicket was considered a solid Powerplay platform in T20 cricket. Today, franchise leagues and international T20s regularly produce **60 to 75 runs** inside the first six overs. With only **two fielders allowed outside the 30-yard circle**, batting sides have shifted from cautious sight-seeing to calculated boundary hunting from ball one.

## Batting Blueprint: Boundary Percentage Over Survival

Modern T20 openers evaluate the first 36 deliveries on two clear metrics: **boundary rate** and **dot-ball avoidance**.

- **Clearing the inner ring:** Pitching the ball up invites lofted drives over mid-off, mid-on, and extra cover where no boundary protection exists.
- **Using pace on the ball:** Against 140+ km/h seamers, openers use the crease and angle the bat face behind square to turn straight deliveries into four runs through fine leg or third man.
- **Left-right combinations:** Having a left-hander and right-hander at the crease forces new-ball bowlers to adjust their line constantly, disrupting swing channels.

### When Should Openers Slow Down?

Aggression does not mean blind slogging. If the new ball is swinging sharply or offering steep bounce off a green surface, losing **3+ wickets inside the Powerplay** reduces a team's expected final total by nearly 30 runs. Smart batting pairs absorb the most dangerous 9\u201312 balls and target the weaker change-up bowler in overs 4 to 6.

## Bowling Counter-Strategies Inside the Circle

Captains now treat the Powerplay as a wicket-taking phase rather than a containment phase.

1. **Mystery or finger spin early:** Bringing a left-arm orthodox spinner or off-spinner in over 2 or 3 slows the pace on the ball, forcing batters to generate their own power.
2. **Stump-to-stump hard lengths:** Pulling back the length slightly cramps batters trying to free their arms and brings top-edges into play inside the ring.
3. **Aggressive slip and mid-off positioning:** Keeping a genuine catcher at slip for the first two overs rewards swing bowlers who beat the outside edge.

## Reading the Match After Over 6

If a batting team finishes the Powerplay at **58/1**, they hold a decisive platform to target 190+. Conversely, **38/3** puts enormous pressure on middle-order finishers before spin even begins.`
  },
  {
    id: "editorial_blog_death_bowling_mastery",
    slug: "death-bowling-mastery-yorkers-variations-field-placements",
    title: "Death Bowling Mastery: Yorkers, Slower Bouncers, and Field Placements Under Pressure",
    excerpt: "How world-class T20 and ODI bowlers survive overs 16 to 20 with wide yorkers, off-pace cutters, and split-field plans.",
    status: "published",
    publishedAt: "2026-11-26",
    createdAt: 179574e7,
    updatedAt: 179574e7,
    content: `## Why Overs 16 to 20 Are Cricket's Hardest Job

With five fielders allowed outside the 30-yard ring in T20 death overs (and five outside in the final 10 overs of ODIs), batters still hold massive advantages: heavy bats, shorter boundaries, and predictable crease movement. A bowler conceding 10 runs per over at the death is often viewed as doing a solid job; conceding under 8 is match-winning.

## The Core Arsenal of a Death Bowler

Relying on just one stock ball at the death is fatal because modern finishers pre-meditate ramps, scoops, and deep-crease swings.

### 1. The Wide Yorker Outside Off Stump
Rather than aiming straight at middle stump\u2014where a slight miss turns into a full toss or slot ball\u2014elite bowlers target the **wide tramline** just inside the guideline. Even if a batter reaches it, hitting across the line against the angle increases the chance of a slice to deep cover or deep point.

### 2. Back-of-the-Hand and Off-Cutters
On used surfaces with a bit of grip, taking 15\u201320 km/h off the delivery into the pitch forces batters to wait longer. Because they are swinging hard for sixes, mistimed hits balloon toward deep mid-wicket or long-on.

### 3. The Surprise Hard-Length Bouncer
When a batter stands deep in the crease expecting a yorker, a sharp shoulder-high delivery directed at the ribcage disrupts their base and prevents clean bat swing.

## Designing the Death-Over Field

Every delivery must match the field placement:

- **Bowler's side protection:** Long-on, long-off, deep mid-wicket, deep square leg, and deep cover leave no straight gaps when bowling straight yorkers.
- **Off-side ring split:** Packing the off-side boundary (deep point, sweeper cover, third man, long-off) allows bowlers to bowl wide yorkers while giving away only singles on the leg side if executed.

## Mental Composure After Being Hit for Six

The biggest difference between good and great death bowlers is resetting after a boundary. Changing pace immediately, hitting the seam cleanly, and sticking to the side of the pitch with the longer boundary keeps pressure squarely on the chasing team.`
  },
  {
    id: "editorial_blog_reading_cricket_pitches",
    slug: "reading-cricket-pitches-green-seamers-flat-decks-spinners",
    title: "Reading Cricket Pitch Conditions: Green Seamers, Flat Decks, and Rank Turners Explained",
    excerpt: "Learn how soil type, grass cover, moisture, and cracks determine bounce, swing, and spin across five days or 40 overs.",
    status: "published",
    publishedAt: "2026-11-25",
    createdAt: 179566e7,
    updatedAt: 179566e7,
    content: `## Why Two Stadiums Never Play the Same Way

Cricket is unique among major global sports because the playing surface itself changes character every hour. Understanding the **22-yard pitch strip** helps explain toss decisions, team selections, and sudden batting collapses.

## The Four Primary Pitch Types

### 1. Green Top (Seamer-Friendly)
Covered with a live layer of grass, green pitches hold underlying moisture that keeps the surface tacky on Day 1. Fast bowlers get **lateral seam movement** off the deck and steep carry to the wicketkeeper. Batting gets noticeably easier once sunlight dries the grass and flattens the surface.

### 2. Flat Batting Deck
Rolled heavily with little grass and minimal moisture, flat tracks offer **true, predictable bounce**. The ball comes smoothly onto the bat, allowing batters to trust the line and play through the line on the up. Bowlers rely on reverse swing, cutters, or extra pace to create breakthroughs.

### 3. Dusty / Dry Turner
Common across the subcontinent and spin-heavy venues, dry surfaces break up under footmarks. By the second half of an ODI\u2014or Days 3 to 5 of a Test\u2014cracks widen and loose dust allows spinners to generate **sharp turn and variable bounce**.

### 4. Dual-Paced / Sticky Pitch
When moisture sits unevenly beneath a dry crust, some balls skid quickly while others stop in the surface. Strokeplay becomes risky, making 150 in a T20 feel like 200.

## Why Toss Decisions Depend on Weather and Dew

A captain winning the toss looks beyond the grass alone:

- **Overcast skies:** High humidity helps swing bowlers even on relatively bare surfaces.
- **Night dew:** In day-night white-ball matches, evening dew wets the outfield and makes the ball slippery. Spinners struggle to grip the seam, making **bowling first and chasing under lights** the preferred call.

## Key Clues Before Ball One

Watch the pitch report closely for **crack width, grass color (live green vs dead brown), and roller marks**. Those details tell you immediately whether batters or bowlers will dictate the first two hours.`
  },
  {
    id: "editorial_blog_net_run_rate_explained",
    slug: "net-run-rate-nrr-explained-cricket-tournaments",
    title: "Net Run Rate (NRR) Explained: How Tournament Qualification Math Really Works",
    excerpt: "Understand the exact formula behind Net Run Rate, why all-out innings count as full overs, and how teams chase NRR boosts in ICC and league tables.",
    status: "published",
    publishedAt: "2026-11-24",
    createdAt: 179558e7,
    updatedAt: 179558e7,
    content: `## Why Points Alone Rarely Decide Group Stages

In World Cups, Asia Cups, Champions Trophy groups, and franchise leagues like the PSL or IPL, two or three teams frequently finish level on points. When that happens, **Net Run Rate (NRR)** acts as the decisive tiebreaker separating semi-finalists from early eliminations.

## The Exact Net Run Rate Formula

NRR measures a team's overall scoring rate across the entire tournament compared to the rate scored against them:

**NRR = (Total Runs Scored / Total Overs Faced) - (Total Runs Conceded / Total Overs Bowled)**

Notice a critical detail: NRR is **not** an average of individual match NRRs. Every run and every over across all group matches is summed together before dividing.

### The Crucial "All-Out" Rule

If a team is bowled out in **14.2 overs** during a 20-over match (or **34 overs** in a 50-over ODI), they do **not** get credited with facing 14.2 overs in the denominator. Instead, the tournament counts the **full quota of 20 overs** (or 50 overs) against them!

- **Why this rule exists:** Otherwise, a team bowled out for 100 in 10 overs would look like they scored at 10.00 runs per over. Counting the full 20 overs penalizes batting collapses properly (giving a 5.00 run rate).
- **For the bowling side:** Bowling an opponent out early lets you divide their low total by the full 20 or 50 overs, supercharging your NRR.

## Overs Decimal Math Caution

Be careful when converting balls into decimal overs: **15.3 overs means 15 overs and 3 balls = 15.50 overs mathematically**, not 15.30! Every single legal delivery counts as **1/6** of an over (**0.1667**).

## How Teams Chase an NRR Target

When a side needs to overtake a rival's NRR in a chase, analysts calculate the exact over threshold\u2014for instance, *"Chase 145 within 13.4 overs to surpass +0.450 NRR."* Knowing whether you must finish inside 14 overs or simply win comfortably shapes every batting risk taken in the Powerplay.`
  },
  {
    id: "editorial_blog_odi_vs_t20_vs_test_strategy",
    slug: "odi-vs-t20-vs-test-cricket-format-strategy-compared",
    title: "ODI vs T20 vs Test Cricket: Comparing Batting Tempo, Bowling Plans, and Strategy",
    excerpt: "How cricket transforms across its three international formats \u2014 from five-day patience and red-ball swing to 20-over boundary sprints.",
    status: "published",
    publishedAt: "2026-11-23",
    createdAt: 17955e8,
    updatedAt: 17955e8,
    content: `## Three Formats, Three Completely Different Games

No other sport tests players across three distinct time horizons the way cricket does. What counts as smart cricket in a Test match can be catastrophic in a T20, while ODI cricket demands a delicate bridge between the two.

## 1. Test Cricket: The Ultimate Battle of Attrition

Played over **five days** with a hard **red (or pink) leather ball** that maintains seam pride and swings longer, Test cricket has no fielding restrictions and no over limit per bowler.

- **Batting goal:** Survive dangerous sessions, wear down fast bowlers across second and third spells, and punish tired lines. Leaving the ball outside off stump is a prized skill.
- **Bowling goal:** Build relentless pressure in one channel, rotate slips and short-leg catchers, and exploit changing pitch wear from Day 1 to Day 5.

## 2. One Day Internationals (ODIs): Pacing a 50-Over Narrative

ODIs divide naturally into three acts with **two new white balls** (one from each end):

- **Overs 1\u201310 (Powerplay 1):** Only two fielders outside the ring. Openers attack while respecting new-ball swing.
- **Overs 11\u201340 (Middle Overs):** Four fielders outside. Strike rotation, running hard between the wickets, and middle-order partnerships prevent collapses while keeping the run rate near 5.5\u20136.5.
- **Overs 41\u201350 (Death Overs):** Five fielders outside. Set batters accelerate to 9\u201311 runs per over with depth in hand.

## 3. T20 Cricket: High-Speed Resource Optimization

Every single delivery represents nearly **1% of the entire innings**. Dot balls are treated almost like half-wickets.

- **Batting mindset:** Maximize boundaries in the Powerplay and death overs while minimizing dot balls against middle-overs spin.
- **Bowling mindset:** Match-ups rule everything\u2014left-arm spin to right-handers, leg-spin away from the arc, and varied pace at the death.

## Why Multi-Format Stars Are Rare

Adapting footwork, bat swing, and mental patience between leaving a fourth-stump Test delivery and scooping a 145 km/h T20 yorker over fine leg is why elite all-format cricketers remain the most admired athletes in the game.`
  },
  {
    id: "editorial_blog_art_of_reverse_swing",
    slug: "art-of-reverse-swing-physics-and-iconic-spells",
    title: "The Art of Reverse Swing: Aerodynamics, Ball Maintenance, and Unplayable Spells",
    excerpt: "Discover the science behind conventional swing vs reverse swing and why older balls suddenly dip late toward the stumps at high pace.",
    status: "published",
    publishedAt: "2026-11-22",
    createdAt: 179542e7,
    updatedAt: 179542e7,
    content: `## Conventional Swing vs Reverse Swing

Most fans know that a **brand-new cricket ball** swings toward the rough side\u2014or away from the shiny side\u2014when a fast bowler holds the seam angled slightly toward slip or fine leg. That happens because air moves cleanly over the shiny half and separates early on the rough seam side, creating a pressure difference.

**Reverse swing** flips that rule completely once the ball gets older, heavier with sweat/moisture, and roughened up on one side.

## The Physics Happening at 140+ km/h

When one side of an older ball becomes significantly rougher and scuffed while the other stays dry and polished (only legal methods like wiping on clothing without artificial substances), airflow across **both sides** turns turbulent, but with a twist:

- At high speed (**typically 138 km/h and above**), the boundary layer separates **earlier** on the shiny side and stays attached **longer** on the rough side.
- As a result, the ball swings **toward the shiny side**\u2014the exact opposite direction batters expect from the bowler's wrist and seam angle!
- Even deadlier: reverse swing occurs **very late** in flight, often in the final few yards before reaching the crease, leaving batters trapped on the back foot or beaten onto middle and leg stump.

## How Teams Legally Prepare a Ball for Reverse Swing

1. **Dry, abrasive outfields:** Rough squares and dry grass scuff one side naturally as the ball bounces back from the outfield.
2. **Consistent polishing:** Fielders shine only one designated half while keeping the other completely dry and matte.
3. **Cross-seam or upright presentation:** Bowlers with fast arm speed and clean wrist position hide the shiny side in their hand until release.

## Why Batters Fear Late In-Dippers

When a batter sees the shiny side pointing toward slip, years of muscle memory tell them the ball will shape away. When it darts back in late at 145 km/h onto the pads, even elite Test batters look helpless\u2014making reverse swing one of cricket's most thrilling spectacles.`
  },
  {
    id: "editorial_blog_middle_overs_spin_bowling",
    slug: "spin-bowling-middle-overs-wrist-spin-vs-finger-spin",
    title: "Spin Bowling in the Middle Overs: Wrist Spin vs Finger Spin in White-Ball Cricket",
    excerpt: "Why wrist spinners take more wickets in T20s and ODIs while finger spinners control run rates through drift, angle, and subtle pace changes.",
    status: "published",
    publishedAt: "2026-11-21",
    createdAt: 179534e7,
    updatedAt: 179534e7,
    content: `## The Middle-Overs Engine Room

Between overs 7 and 15 in T20s\u2014and overs 11 to 40 in ODIs\u2014matches are rarely won with flashy highlights alone. They are squeezed and controlled by **spinners operating in tandem**, drying up boundaries and forcing batters into risky shots against the turn.

## Finger Spinners: Control, Angle, and Subtle Drift

Off-spinners and left-arm orthodox bowlers impart revolutions with their fingers, generating **accuracy, subtle drift in the air, and sharp bounce variation**.

- **Stump-to-stump discipline:** By firing the ball slightly flatter at 88\u201394 km/h into the pads or off stump, finger spinners deny batters room to free their arms.
- **Arm balls and sliders:** Mixing a delivery that skids straight on with the arm keeps front-foot sweepers honest.
- **Defensive matchups:** Left-arm finger spinners thrive against right-handers looking to hit over long-on against the angle.

## Wrist Spinners: Turn Both Ways and Wicket-Taking Bite

Leg-spinners and left-arm wrist spinners generate extra revolutions with wrist snap, producing **higher bounce, wider turn, and deceptive variations** off almost any surface\u2014even flat decks without dust.

- **The Googly (Wrong'un):** Turning back into the right-hander breaks through the gate between bat and pad when batters read only the stock leg-break.
- **Tempting flight:** Dropping the ball slightly slower and wider invites big hits toward the longer square boundaries where deep fielders wait.

### The Tactical Partnership

The strongest white-ball bowling attacks pair **one economical finger spinner** with **one attacking wrist spinner**. One builds dot-ball pressure from end A, and the wicket-taker cashes in on desperate big shots from end B.`
  },
  {
    id: "editorial_blog_drs_reviews_wicketkeeping",
    slug: "drs-reviews-ultraedge-ball-tracking-explained",
    title: "Understanding DRS Reviews: How Umpire\u2019s Call, UltraEdge, and Ball Tracking Decide Tight Calls",
    excerpt: "A clear guide to Decision Review System rules, why Umpire\u2019s Call exists, impact zones, and how captains and wicketkeepers manage reviews smartly.",
    status: "published",
    publishedAt: "2026-11-20",
    createdAt: 179526e7,
    updatedAt: 179526e7,
    content: `## How Technology Reshaped Cricket Umpiring

The **Decision Review System (DRS)** ensures howlers\u2014glaring mistakes like a clear inside edge given LBW or a ball missing leg stump by six inches\u2014no longer ruin major matches. At the same time, knowing the fine print of DRS rules helps fans understand why a tight review turns out **"Umpire's Call"** instead of **Out**.

## Step-by-Step Breakdown of an LBW Review

When a captain signals the **"T"** within the 15-second timer, the TV umpire checks four stages in strict order:

1. **Front-foot No-Ball:** Even if a bowler traps a batter plumb in front, overstepping cancels the dismissal immediately.
2. **Pitching Zone:** Did the ball pitch in line with the stumps or outside **off stump**? If it pitched outside **leg stump**, the batter is automatically Not Out.
3. **Impact Zone:** Did the ball hit the pad in line with the stumps (or outside off if the batter offered **no shot**)?
4. **Wickets (Ball Tracking):** Hawk-Eye projects the ball's path past the pad to see whether it would hit the stumps.

## Why "Umpire's Call" Exists

Ball-tracking technology estimates a future trajectory across several feet, meaning millimeter-level margin of error exists. To respect that tolerance:

- For a Not Out decision to be overturned to **Out**, **more than 50% of the ball** must be hitting the stumps (within the stump-to-stump boundary), and similarly more than half of the ball must impact in line.
- If the ball only clips the outer edge of the stumps (less than 50%), it registers **Umpire's Call**\u2014meaning the on-field umpire's original call stands, **and the reviewing team keeps its review!**

### The Wicketkeeper\u2019s Vital Role

Standing right behind the stumps, the wicketkeeper has the clearest view of **line, bounce height, and faint edges**. Smart captains rely heavily on the keeper and bowler together\u2014never letting an emotional bowler burn a desperate review on a ball sliding down leg.`
  },
  {
    id: "editorial_blog_dot_ball_percentage_t20",
    slug: "strike-rotation-vs-boundary-hitting-dot-ball-percentage",
    title: "Strike Rotation vs Boundary Hitting: Why Dot-Ball Percentage Is T20\u2019s Hidden Stat",
    excerpt: "Why minimizing dot balls during overs 7 to 15 unlocks cleaner finishing at the death and separates elite batting lineups from brittle ones.",
    status: "published",
    publishedAt: "2026-11-19",
    createdAt: 179518e7,
    updatedAt: 179518e7,
    content: `## The Illusion of Strike Rate Alone

Fans naturally admire batters striking at 160+, yet two batters with the exact same **145 strike rate** can have completely different impacts on a team's total.

- **Batter A** hits four sixes, three fours, and plays **22 dot balls** out of 40 deliveries faced.
- **Batter B** hits fewer boundaries early, turns **24 deliveries into singles and twos**, plays only **8 dot balls**, and still reaches 58 off 40 balls.

Batter B keeps the scoreboard moving continuously, prevents pressure from building on the non-striker, and forces captains to constantly change field angles.

## Why Dot Balls Snowball Into Wickets

In a 120-ball T20 innings, playing **45+ dot balls** leaves only 75 scoring deliveries\u2014forcing remaining batters to score at nearly **2.5 runs per scoring ball** just to reach 180. That mathematical squeeze triggers rushed sweeps, wild heave attempts, and multi-wicket collapses between overs 12 and 16.

### Three Habits of Elite Strike Rotators

1. **Soft hands into vacant pockets:** Dropping spinners gently past cover or square leg for immediate singles denies bowlers rhythm.
2. **Turning ones into twos:** Pushing deep fielders on big grounds keeps run rates above 8 an over even when boundaries dry up for 15 balls.
3. **Playing sweeps and reverse sweeps safely:** Having low-risk boundary and single options behind square breaks defensive spin fields.

## Keeping the Scoreboard Ticking

Boundary power wins highlight reels, while **dot-ball control** wins championships. Teams that keep their innings dot-ball percentage below **30%** consistently post above-par totals and chase steep targets calmly.`
  },
  {
    id: "editorial_blog_captaincy_under_lights_dew",
    slug: "captaincy-under-lights-dew-factor-toss-bowling-matchups",
    title: "Captaincy Under Lights: Managing Dew Factor, Toss Decisions, and Bowling Matchups",
    excerpt: "How tactical captains plan bowling rotations when evening dew neutralizes spin, and why matchup charts shape modern white-ball cricket.",
    status: "published",
    publishedAt: "2026-11-18",
    createdAt: 17951e8,
    updatedAt: 17951e8,
    content: `## The Hidden Opponent in Night Matches: Dew

At coastal venues and winter/autumn stadiums across South Asia, UAE, and Australia, evening humidity coats the outfield grass in **heavy moisture** by 8:30 PM. Once the white ball gets wet, defending a total becomes dramatically harder.

## What Dew Actually Changes on the Field

- **Spinners lose grip:** Fingers slip off the seam, reducing spin revolutions and turning sharp turners into straight, skiddy deliveries right into the hitting arc.
- **Faster skidding onto the bat:** Moisture lubricates the pitch surface slightly, making the ball come straight on at uniform height.
- **Wet outfield speed:** Mistimed drives race across damp grass toward the ropes faster than in dry afternoon conditions.

## How Captains Adapt When Defending With Dew

Great captains stay two overs ahead of the weather:

1. **Front-load spin overs early:** Finish your key spinners' overs before heavy dew peaks around over 12\u201314 of the second innings.
2. **Keep extra dry towels ready:** Regular drying between balls (within umpire guidelines) preserves seam grip for pace bowlers executing yorkers.
3. **Use cross-seam and back-of-the-hand slower balls:** Cutters grip less on a wet ball, so pace-off deliveries rolled from the palm remain more reliable than side-finger cutters.

## Matchup-Based Bowling Changes

Instead of sticking mechanically to *"two overs each"*, sharp captains match bowlers to individual batters\u2014saving a left-arm spinner for right-handed middle-order hitters or unleashing express 145+ km/h pace against batters weak against short balls.`
  },
  {
    id: "editorial_blog_building_balanced_t20_xi",
    slug: "building-balanced-t20-playing-xi-roles-all-rounders",
    title: "Building a Balanced T20 Playing XI: All-Rounders, Left-Right Combos, and Finisher Roles",
    excerpt: "Why specialist roles beat picking eleven big names, how a sixth bowling option saves games, and what makes a true finisher.",
    status: "published",
    publishedAt: "2026-11-17",
    createdAt: 179502e7,
    updatedAt: 179502e7,
    content: `## Why Star-Studded Lineups Still Lose Tournaments

Franchise auctions and World Cup squad announcements prove the same lesson every year: **eleven famous players do not automatically make a winning XI**. Balance, role clarity, and bowling depth decide tight knockouts.

## The Five Non-Negotiable Roles in a Modern T20 XI

### 1. Explosive Powerplay Pair
At least one opener must attack inside the first six overs without needing 15 sighter balls, ensuring the team never falls behind early.

### 2. Spin-Hitting Anchor at #3 or #4
Middle-order batters must dominate overs 7\u201315 against quality wrist and finger spin while keeping wickets intact for overs 16\u201320.

### 3. True Finishers (#5 and #6)
Finishing is cricket's most misunderstood skill. A finisher doesn't get 25 balls to settle\u2014they walk in during over 15 needing **180+ strike rate** against wide yorkers and bouncers immediately.

### 4. Genuine Pace-Bowling All-Rounder
Having a cricketer who bats in the top six and bowls 2\u20134 reliable overs gives the team **six bowling options**\u2014protecting the captain if one frontline bowler has an off day.

### 5. Distinct Bowling Phases
A complete five-bowler core covers **new-ball swing, middle-overs spin, and dedicated death yorkers** without forcing a powerplay specialist to bowl over 19.

## Left-Right Batting Flexibility

Keeping at least two left-handers in the top six stops opponents from bowling four comfortable overs of leg-spin or left-arm orthodox unchallenged.`
  },
  {
    id: "editorial_blog_fielding_positions_guide",
    slug: "cricket-fielding-positions-explained-complete-guide",
    title: "Understanding Cricket Fielding Positions: From Silly Point to Deep Cow Corner",
    excerpt: "A clear visual-by-zone guide to every cricket fielding position, naming logic, and why captains shift fielders inches to create wickets.",
    status: "published",
    publishedAt: "2026-11-16",
    createdAt: 179494e7,
    updatedAt: 179494e7,
    content: `## Why Cricket Fielding Names Sound So Unusual

New fans watching live commentary often hear phrases like **"deep backward square leg"**, **"fly slip"**, or **"cow corner"** and wonder where on earth those fielders stand. Once you learn the simple directional system around a right-handed batter, every position makes complete sense.

## Step 1: Off Side vs Leg Side

- **Off Side:** The side in front of the batter's body as they stand in their stance (to the right of a right-handed batter from the bowler's view).
- **Leg Side (On Side):** Behind the batter's legs (to the left of a right-hander from the bowler's view).

## Step 2: Distance Words

- **Silly / Short:** Standing dangerously close to the bat (usually wearing a helmet in Tests) to catch bat-pad deflections.
- **Ring (Standard):** Inside the 30-yard circle saving singles (cover, point, mid-off, mid-on, mid-wicket).
- **Deep / Long / Sweeper:** Patrolling the boundary ropes to stop fours and sixes.

## Key Positions You Hear Every Match

- **Slips & Gully:** Behind the wicket on the off side catching outside edges off fast bowlers and spinners.
- **Point & Cover:** Square and forward on the off side guarding square cuts and cover drives.
- **Mid-Off & Mid-On:** Straight either side of the bowler protecting straight drives.
- **Mid-Wicket & Square Leg:** Primary leg-side zones for pulls, flicks, and slog sweeps.
- **Third Man & Fine Leg:** Behind the batter on the boundary catching ramps, uppercuts, and thick edges.
- **Cow Corner:** Between deep mid-wicket and long-on\u2014where aggressive batters slog wild sixes!

## Watching Captaining Clues

Next time you watch a live match, notice when a fielder moves **10 yards squarer** at deep mid-wicket: it almost always signals a **short ball or slower cutter** is coming next.`
  },
  {
    id: "editorial_blog_psl_leagues_fast_bowlers",
    slug: "psl-and-franchise-leagues-how-young-fast-bowlers-rise",
    title: "How PSL & Global Franchise Leagues Produce Elite 145+ km/h Fast Bowlers",
    excerpt: "From tape-ball street cricket and emerging drafts to high-pressure international debuts \u2014 inside the modern fast-bowling talent pipeline.",
    status: "published",
    publishedAt: "2026-11-15",
    createdAt: 179486e7,
    updatedAt: 179486e7,
    content: `## Why T20 Leagues Accelerated Fast-Bowling Development

For decades, young fast bowlers spent years waiting in domestic red-ball queues before facing world-class international openers. Franchise competitions\u2014especially the **Pakistan Super League (PSL)**, IPL, BBL, and SA20\u2014changed that timeline forever by putting 19-year-old quicks straight up against global superstars in front of packed stadiums.

## From Tape-Ball Precision to Leather-Ball Pace

Across South Asia, many express pacers start by bowling with **taped tennis balls** on concrete streets and floodlit grounds:

- Tape-ball cricket rewards **yorker accuracy, wrist snap, and disguised slower balls**, because missing by six inches means losing the ball over the roof.
- When young bowlers transition into PSL Emerging Categories and high-performance academies, strength conditioning adds **core stability and landing alignment**, pushing speeds comfortably past 145 km/h.

## Mandatory Emerging Player Rules

Leagues like the PSL enforce **Emerging Player slots** in every Playing XI. That guarantees raw teenagers bowl the toughest overs\u2014inside the Powerplay or at the death\u2014forcing rapid tactical maturity.

### Learning Under Pressure

Bowling to top international hitters teaches young bowlers faster than any net session:

1. **Instant feedback on length:** Margin for error shrinks to centimeters under stadium lights.
2. **Data and video analysis:** Franchise analysts show release points and seam angles immediately after innings.
3. **Senior mentoring:** Sharing a dressing room with veteran pacers accelerates tactical growth by years.`
  },
  {
    id: "editorial_blog_odi_chases_pacing_targets",
    slug: "odi-run-chases-explained-pacing-required-run-rate",
    title: "ODI Run Chases Explained: Calculating Required Run Rate, Target Pacing, and Wickets in Hand",
    excerpt: "How master chasers break down 320+ ODI targets into calm 10-over checkpoints without panicking when the required rate climbs.",
    status: "published",
    publishedAt: "2026-11-14",
    createdAt: 179478e7,
    updatedAt: 179478e7,
    content: `## Why Chasing 330 Today Feels Very Different From 2005

Twenty years ago, chasing 300 in an ODI required near-miracles. Today, deeper batting lineups, two new white balls, and T20 hitting skills mean teams routinely chase **320 to 350**\u2014provided they manage **wickets in hand** accurately.

## Breaking a 50-Over Chase Into Mini-Targets

Elite ODI chasers never stare at "240 needed off 34 overs" all at once. Instead, they split the chase into manageable **10-over blocks**:

- **Overs 1\u201310 (Platform):** Reach **55\u201365** while losing at most **1 wicket**. Going too hard and falling to 45/3 destroys middle-over flexibility.
- **Overs 11\u201330 (Engine Room):** Build two 60+ partnerships through strike rotation and occasional bad-ball boundaries, keeping the required rate under **7.5\u20138.0**.
- **Overs 31\u201340 (Setup):** Set batters move from run-a-ball to **110+ strike rate** before the final 10 overs begin.
- **Overs 41\u201350 (Launch):** With 6+ wickets in hand, chasing **85\u201395 runs in the last 10 overs** is entirely routine on good decks.

## When Required Run Rate Looks Scary

Even if the Required Run Rate climbs to **8.5 or 9.0** with 12 overs left, **wickets in hand matter more than current run rate**. One set batter on 80* can take 20 runs off a single over against a fifth bowler, slashing the equation instantly.

## Watching the Turning Point

Keep your eye on the **partnership balls remaining vs runs needed**\u2014when a chase hits "run-a-ball with 5 wickets left", bowling captains run out of defensive answers.`
  },
  {
    id: "editorial_blog_fast_bowler_workload_fitness",
    slug: "cricket-fitness-recovery-managing-fast-bowler-workload",
    title: "Cricket Fitness & Recovery: Managing Fast Bowler Workload Across All Three Formats",
    excerpt: "Inside modern sports science in cricket \u2014 bowling workload caps, landing forces, injury prevention, and why rotation saves careers.",
    status: "published",
    publishedAt: "2026-11-13",
    createdAt: 17947e8,
    updatedAt: 17947e8,
    content: `## The Physical Toll of Bowling 145 km/h

Every time a fast bowler plants their front foot on the popping crease at high speed, their lower back, ankles, and knees absorb **7 to 9 times their body weight** in vertical impact force. Over a single Test match, a fast bowler may bowl 35\u201340 overs\u2014more than **220 explosive deliveries**\u2014followed days later by travel and white-ball fixtures.

## How Teams Track Bowling Load Scientifically

Modern cricket boards use **GPS vests, acute-to-chronic workload ratios, and ball-count logs** rather than guesswork:

- **Sharp spikes cause stress fractures:** Jumping suddenly from 15 overs a week in T20s to 45 overs in a Test match overloads lumbar bones before tissue adapts.
- **Consistent base load protects joints:** Keeping bowlers steadily conditioned between series keeps tendons and stabilizer muscles resilient.

## Key Pillars of Modern Cricket Recovery

1. **Sleep & Hydration Across Time Zones:** Flying between tournaments disrupts recovery hormones, making hydration protocols and sleep hygiene crucial.
2. **Eccentric Hamstring & Core Strength:** Decelerating cleanly at the crease protects bowlers from side strains and hamstring tears.
3. **Smart Format Rotation:** Resting lead pacers in bilateral series ensures they peak at 100% speed for **ICC World Cups and marquee Test series**.

## Why Squad Depth Matters More Than Ever

Because calendar schedules pack international tours alongside franchise leagues year-round, teams that develop **5\u20136 Test-ready fast bowlers** dominate long seasons without burning out their spearheads.`
  }
];

// server.ts
process.on("uncaughtException", (err) => {
  console.error("[UNCAUGHT EXCEPTION]", err);
});
process.on("unhandledRejection", (reason) => {
  console.error("[UNHANDLED REJECTION]", reason);
});
try {
  dotenv2.config({ quiet: true });
} catch {
}
if (!process.env.ADMIN_PIN) {
  try {
    dotenv2.config({ path: path9.resolve(process.cwd(), ".env.production"), quiet: true });
  } catch {
  }
}
if (!process.env.ADMIN_PIN) {
  try {
    dotenv2.config({ path: path9.resolve(process.cwd(), ".env.local"), quiet: true });
  } catch {
  }
}
var __filename = fileURLToPath(import.meta.url);
var __dirname = path9.dirname(__filename);
function resolvePort() {
  const portArgIndex = process.argv.indexOf("--port") !== -1 ? process.argv.indexOf("--port") : process.argv.indexOf("-p");
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const parsed = parseInt(process.argv[portArgIndex + 1], 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  if (process.env.NODE_ENV === "production") {
    if (process.env.PORT) {
      const parsed = parseInt(process.env.PORT, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    return 1e4;
  }
  return 3e3;
}
var app = express();
var PORT = resolvePort();
app.use(express.json({ limit: "6mb" }));
app.get("/firebase-messaging-sw.js", async (_req, res) => {
  res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  res.setHeader("Service-Worker-Allowed", "/");
  res.setHeader("Cache-Control", "no-cache");
  const pubPath = path9.resolve(__dirname, "public", "firebase-messaging-sw.js");
  const distSwPath = path9.resolve(__dirname, "dist", "firebase-messaging-sw.js");
  try {
    const content = await fs9.readFile(pubPath, "utf-8");
    return res.send(content);
  } catch {
    return res.sendFile(distSwPath);
  }
});
app.use(express.static(path9.resolve(__dirname, "public")));
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization, Range, x-admin-pin, x-file-name"
  );
  res.header("Access-Control-Allow-Methods", "GET, HEAD, POST, PUT, DELETE, OPTIONS");
  res.header(
    "Access-Control-Expose-Headers",
    "Accept-Ranges, Content-Range, Content-Length, Content-Type"
  );
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});
function getEffectiveAdminPin() {
  const envPin = process.env.ADMIN_PIN?.trim();
  if (envPin && envPin.length > 0) {
    return { pin: envPin, source: "env" };
  }
  try {
    const pinFile = path9.resolve(process.cwd(), "data", "admin-pin.key");
    if (fsSync4.existsSync(pinFile)) {
      const filePin = fsSync4.readFileSync(pinFile, "utf-8").trim();
      if (filePin.length > 0) {
        return { pin: filePin, source: "file" };
      }
    }
  } catch {
  }
  return { pin: null, source: "none" };
}
function verifyPin(pin) {
  if (!pin) return false;
  const pinStr = (Array.isArray(pin) ? pin[0] : String(pin)).trim();
  if (!pinStr) return false;
  const { pin: configuredPin } = getEffectiveAdminPin();
  if (configuredPin && configuredPin.length > 0 && pinStr === configuredPin) {
    return true;
  }
  return false;
}
function requireAdmin(req, res, next) {
  const pin = req.headers["x-admin-pin"] || req.body?.adminPin;
  if (verifyPin(pin)) {
    return next();
  }
  return res.status(401).json({ error: "Unauthorized: Invalid Admin PIN" });
}
app.get("/api/match/active", (_req, res) => {
  const active = crexService.getActiveMatch();
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  return res.json({
    success: true,
    data: active.matchState,
    config: active.config,
    serverTime: Date.now()
  });
});
app.get("/api/match/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  const sid = typeof req.query.sid === "string" ? req.query.sid.trim() : "";
  const initialView = typeof req.query.view === "string" ? req.query.view.trim() : "broadcast";
  res.write(`data: ${JSON.stringify({ type: "connected", serverTime: Date.now() })}

`);
  if (sid) {
    viewerTracker.registerPing(sid, initialView);
  }
  res.write(`event: viewers
data: ${JSON.stringify(viewerTracker.getStats())}

`);
  const heartbeatTimer = setInterval(() => {
    res.write(": heartbeat\n\n");
    if (sid) {
      viewerTracker.registerPing(sid, initialView);
    }
  }, 25e3);
  const unsubscribe = crexService.subscribeSSE((data) => {
    res.write(`data: ${data}

`);
  });
  const unsubscribeMonetization = monetizationService.subscribe((monetization) => {
    res.write(`event: monetization
data: ${JSON.stringify(monetization)}

`);
  });
  const unsubscribeViewers = viewerTracker.subscribe((stats) => {
    res.write(`event: viewers
data: ${JSON.stringify(stats)}

`);
  });
  const unsubscribeAiNews = aiNewsStudioService.subscribe((studioState) => {
    res.write(`event: ai_news_studio
data: ${JSON.stringify(studioState)}

`);
  });
  req.on("close", () => {
    clearInterval(heartbeatTimer);
    unsubscribe();
    unsubscribeMonetization();
    unsubscribeViewers();
    unsubscribeAiNews();
    if (sid) {
      viewerTracker.markOffline(sid);
    }
  });
});
app.post("/api/viewers/ping", (req, res) => {
  const { sessionId, view, leaving } = req.body || {};
  if (!sessionId || typeof sessionId !== "string") {
    return res.status(400).json({ error: "sessionId is required" });
  }
  const stats = leaving ? viewerTracker.markOffline(sessionId) : viewerTracker.registerPing(sessionId, view);
  return res.json({ success: true, total: stats.total });
});
app.get("/api/admin/viewers", requireAdmin, (_req, res) => {
  return res.json({
    success: true,
    stats: viewerTracker.getStats(),
    serverTime: Date.now()
  });
});
app.get("/api/monetization", (_req, res) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  return res.json({
    success: true,
    config: monetizationService.getConfig(),
    serverTime: Date.now()
  });
});
app.get("/ads.txt", (_req, res) => {
  const cfg = monetizationService.getConfig();
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  return res.send(buildAdsTxtContent(cfg.adsensePublisherId, cfg.adsTxtCustomLines));
});
app.get("/robots.txt", (req, res) => {
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "https";
  const host = req.get("host") || "localhost:3000";
  const origin = `${proto.split(",")[0].trim()}://${host}`;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  return res.send(
    `User-agent: *
Allow: /
Disallow: /api/admin/

Sitemap: ${origin}/sitemap.xml
`
  );
});
app.get("/sitemap.xml", (req, res) => {
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "https";
  const host = req.get("host") || "localhost:3000";
  const origin = `${proto.split(",")[0].trim()}://${host}`;
  const escapeXml = (str) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  const urls = [
    { loc: `${origin}/`, priority: "1.0", changefreq: "always" },
    { loc: `${origin}/?page=news`, priority: "0.9", changefreq: "hourly" },
    { loc: `${origin}/?page=blog`, priority: "0.9", changefreq: "daily" },
    { loc: `${origin}/?page=about`, priority: "0.6", changefreq: "monthly" },
    { loc: `${origin}/?page=privacy`, priority: "0.5", changefreq: "monthly" },
    { loc: `${origin}/?page=terms`, priority: "0.5", changefreq: "monthly" },
    { loc: `${origin}/?page=contact`, priority: "0.5", changefreq: "monthly" }
  ];
  for (const post of DEFAULT_EDITORIAL_BLOGS) {
    urls.push({
      loc: `${origin}/?page=blog&article=${encodeURIComponent(post.slug || post.id)}`,
      priority: "0.8",
      changefreq: "weekly",
      lastmod: post.publishedAt
    });
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `
    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : ""}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  ).join("\n")}
</urlset>
`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  return res.send(xml);
});
app.get("/api/news", (_req, res) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  return res.json({
    success: true,
    news: cricketNewsService.getAdminNews(),
    settings: cricketNewsService.getSettings(),
    serverTime: Date.now()
  });
});
app.get("/api/news/cricket-feed", async (_req, res) => {
  try {
    const settings = cricketNewsService.getSettings();
    if (!settings.autoSyncEnabled) {
      return res.json({
        success: true,
        enabled: false,
        settings,
        items: [],
        serverTime: Date.now()
      });
    }
    const items = await cricketNewsService.fetchCricketNewsFeed({
      source: settings.source,
      query: settings.query,
      limit: settings.maxItems,
      preferPlayerImage: settings.preferPlayerImage
    });
    res.setHeader("Cache-Control", "public, max-age=120");
    return res.json({
      success: true,
      enabled: true,
      settings,
      items,
      serverTime: Date.now()
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err?.message || "Failed to fetch cricket news feed", items: [] });
  }
});
app.get("/api/news-studio/state", (_req, res) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  return res.json({
    success: true,
    state: aiNewsStudioService.getState(),
    serverTime: Date.now()
  });
});
app.get("/api/news-studio/audio/:bulletinId", async (req, res) => {
  try {
    const bulletinId = String(req.params.bulletinId || "").trim();
    const voice = typeof req.query.voice === "string" ? req.query.voice.trim() : void 0;
    const wavBuffer = await aiNewsStudioService.synthesizeBulletinWav(bulletinId, voice);
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.send(wavBuffer);
  } catch (err) {
    return res.status(503).json({
      success: false,
      error: err?.message || "Failed to synthesize Urdu anchor audio"
    });
  }
});
app.get("/api/config", (req, res) => {
  res.setHeader("Cache-Control", "no-cache, no-store");
  const pinStatus = getEffectiveAdminPin();
  const host = req.get("host");
  const protocol = req.protocol === "https" || req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
  const autoUrl = host ? `${protocol}://${host}` : "";
  const resolvedBaseUrl = process.env.VITE_API_BASE_URL || process.env.RENDER_EXTERNAL_URL || process.env.APP_URL || autoUrl;
  res.json({
    success: true,
    apiBaseUrl: resolvedBaseUrl,
    environment: process.env.NODE_ENV || "development",
    hasAdminPin: Boolean(pinStatus.pin),
    adminPinConfigured: Boolean(pinStatus.pin),
    pinConfiguredSource: pinStatus.source,
    serverTime: Date.now()
  });
});
app.get("/api/team/flag/:teamCode", handleTeamFlag);
app.get("/api/player/photo", handlePlayerPhoto);
var PLAYER_UPLOADS_DIR = path9.resolve(process.cwd(), "data", "player-uploads");
try {
  fsSync4.mkdirSync(PLAYER_UPLOADS_DIR, { recursive: true });
} catch {
}
app.get("/api/player/uploaded/:filename", async (req, res) => {
  const safeName = path9.basename(req.params.filename || "").replace(/[^a-zA-Z0-9._-]/g, "");
  if (!safeName) {
    return res.status(400).json({ error: "Invalid filename" });
  }
  const filePath = path9.join(PLAYER_UPLOADS_DIR, safeName);
  if (!fsSync4.existsSync(filePath)) {
    return res.status(404).json({ error: "Photo not found" });
  }
  res.setHeader("Cache-Control", "public, max-age=86400");
  return res.sendFile(filePath);
});
app.get("/api/player/stats", handlePlayerStats);
app.get("/api/player/image/:playerId", (req, res) => {
  const playerId = req.params.playerId;
  const profile = resolvePlayerProfile(playerId);
  if (profile) {
    req.query.name = profile.name;
    req.query.team = profile.teamCode;
    req.query.playerId = profile.id;
  }
  return handlePlayerPhoto(req, res);
});
app.get("/api/players/verified", (_req, res) => {
  res.json({
    success: true,
    players: Object.values(VERIFIED_PLAYERS)
  });
});
app.get("/api/matches/discover", async (_req, res) => {
  try {
    const matches = await crexService.getAllDiscoverableMatches();
    res.json({
      success: true,
      matches
    });
  } catch (err) {
    res.json({
      success: true,
      matches: PRESET_MATCHES
    });
  }
});
app.get("/api/matches/history", (_req, res) => {
  try {
    const matches = crexService.getMatchHistory();
    return res.json({
      success: true,
      count: matches.length,
      matches,
      cachedAt: Date.now()
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to fetch match history" });
  }
});
app.get("/api/match/commentary", (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 40;
    const feed = crexService.getCommentaryFeed(limit);
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    return res.json({
      success: true,
      ...feed,
      serverTime: Date.now()
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || "Failed to fetch commentary feed" });
  }
});
app.get("/api/match/highlights", (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 30;
    const highlights = crexService.getMatchHighlights(limit);
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    return res.json({
      success: true,
      ...highlights,
      serverTime: Date.now()
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || "Failed to fetch match highlights" });
  }
});
app.get("/api/system/status", (_req, res) => {
  const active = crexService.getActiveMatch();
  res.json({
    status: "online",
    activeMatchId: active.config?.activeMatchId || null,
    isMatchConnected: !!active.matchState,
    lastSyncedAt: active.config?.lastSyncedAt || null,
    serverUrl: process.env.RENDER_EXTERNAL_URL || process.env.APP_URL || null,
    serverTime: Date.now()
  });
});
app.get("/.well-known/assetlinks.json", (_req, res) => {
  const fingerprints = (process.env.ANDROID_SHA256_FINGERPRINT || "").split(",").map((f) => f.trim()).filter(Boolean);
  if (fingerprints.length === 0) {
    return res.status(404).json({ error: "ANDROID_SHA256_FINGERPRINT is not set" });
  }
  const packageName = (process.env.ANDROID_PACKAGE_ID || "com.datavault.livecricket").trim();
  res.setHeader("Content-Type", "application/json");
  return res.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: packageName,
        sha256_cert_fingerprints: fingerprints
      }
    }
  ]);
});
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "healthy",
    uptime: process.uptime(),
    timestamp: Date.now()
  });
});
app.post("/api/notifications/register-device", async (req, res) => {
  try {
    const { token, platform, preferences } = req.body;
    if (!token) {
      return res.status(400).json({ error: "Device token is required" });
    }
    await fcmService.registerToken(token, platform || "android", preferences);
    return res.json({
      success: true,
      registeredCount: fcmService.getDeviceCount(),
      fcmConfigured: fcmService.isFcmConfigured()
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Registration failed" });
  }
});
app.post("/api/notifications/preferences", async (req, res) => {
  try {
    const { token, preferences } = req.body;
    if (!token) {
      return res.status(400).json({ error: "Device token is required" });
    }
    if (!preferences || typeof preferences !== "object") {
      return res.status(400).json({ error: "Preferences object is required" });
    }
    await fcmService.updateTokenPreferences(token, preferences);
    return res.json({ success: true, updated: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to update preferences" });
  }
});
app.get("/api/push/public-key", async (_req, res) => {
  res.json({ publicKey: await webPushService.getPublicKey() });
});
app.post("/api/push/subscribe", async (req, res) => {
  try {
    await webPushService.subscribe(req.body);
    return res.json({ success: true, subscribers: webPushService.getCount() });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Subscribe failed" });
  }
});
app.post("/api/push/unsubscribe", async (req, res) => {
  try {
    await webPushService.unsubscribe(req.body?.endpoint);
    return res.json({ success: true });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Unsubscribe failed" });
  }
});
app.get("/api/notifications/status", (_req, res) => {
  res.json({
    success: true,
    fcmConfigured: fcmService.isFcmConfigured(),
    activeDevicesCount: fcmService.getDeviceCount(),
    serverTime: Date.now()
  });
});
app.post("/api/admin/verify-pin", (req, res) => {
  const { pin } = req.body;
  const pinStatus = getEffectiveAdminPin();
  const isAuthorized = verifyPin(pin);
  const clientIp = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
  if (isAuthorized) {
    console.log(`[ADMIN AUTH] Verification SUCCESS from IP: ${clientIp} (Source: ${pinStatus.source})`);
    return res.json({
      success: true,
      authorized: true
    });
  }
  const isConfigured = Boolean(pinStatus.pin);
  console.warn(`[ADMIN AUTH] Verification FAILED from IP: ${clientIp}. Server hasAdminPin: ${isConfigured}, env: ${process.env.NODE_ENV || "development"}`);
  return res.status(401).json({
    success: false,
    authorized: false,
    error: !isConfigured ? "Admin PIN not configured on server. Please set ADMIN_PIN in environment or data/admin-pin.key" : "Invalid Admin PIN",
    hasAdminPin: isConfigured
  });
});
app.get("/api/admin/debug", (req, res) => {
  res.setHeader("Cache-Control", "no-cache, no-store");
  const pinStatus = getEffectiveAdminPin();
  const host = req.get("host") || "unknown";
  const protocol = req.protocol === "https" || req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
  res.json({
    status: "ok",
    timestamp: Date.now(),
    environment: {
      NODE_ENV: process.env.NODE_ENV || "undefined",
      PORT: process.env.PORT || "undefined",
      platform: process.platform,
      nodeVersion: process.version
    },
    adminPin: {
      isSetInProcessEnv: Boolean(process.env.ADMIN_PIN && process.env.ADMIN_PIN.trim().length > 0),
      envLength: process.env.ADMIN_PIN ? process.env.ADMIN_PIN.trim().length : 0,
      isSetInFileFallback: pinStatus.source === "file",
      effectivePinConfigured: Boolean(pinStatus.pin),
      activeSource: pinStatus.source
    },
    network: {
      inferredBaseUrl: `${protocol}://${host}`,
      configuredViteApiBaseUrl: process.env.VITE_API_BASE_URL ? "configured" : "empty",
      configuredRenderExternalUrl: process.env.RENDER_EXTERNAL_URL ? "configured" : "empty",
      configuredAppUrl: process.env.APP_URL ? "configured" : "empty"
    },
    fcm: {
      isFcmServerKeyConfigured: fcmService.isFcmConfigured(),
      deviceCount: fcmService.getDeviceCount()
    }
  });
});
app.post("/api/admin/match/connect", requireAdmin, async (req, res) => {
  try {
    const { crexUrlOrId } = req.body;
    if (!crexUrlOrId) {
      return res.status(400).json({ error: "crexUrlOrId is required" });
    }
    const state = await crexService.connectMatch(crexUrlOrId);
    return res.json({ success: true, matchState: state });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to connect match" });
  }
});
app.post("/api/admin/match/edit", requireAdmin, async (req, res) => {
  try {
    const updated = await crexService.updateLiveScoreDetails(req.body);
    return res.json({ success: true, matchState: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to update match" });
  }
});
app.post("/api/admin/match/disconnect", requireAdmin, async (_req, res) => {
  try {
    await crexService.disconnectMatch();
    return res.json({ success: true, message: "Match disconnected successfully" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to disconnect match" });
  }
});
app.post("/api/admin/match/trigger-event", requireAdmin, (req, res) => {
  const { type } = req.body;
  const allowed = [
    "four",
    "six",
    "wicket",
    "thirty",
    "fifty",
    "century",
    "one_fifty",
    "double_century",
    "three_wickets",
    "four_wickets",
    "five_wickets",
    "maiden",
    "innings_break",
    "match_result",
    "tight_finish",
    "single",
    "dot"
  ];
  if (!allowed.includes(type)) {
    return res.status(400).json({ error: "Invalid event type" });
  }
  crexService.triggerCustomEvent(type);
  return res.json({ success: true, message: `Event ${type} triggered` });
});
app.post("/api/admin/match/auto-sync", requireAdmin, (req, res) => {
  const { enabled } = req.body;
  crexService.setAutoSync(Boolean(enabled));
  return res.json({ success: true, isAutoSyncEnabled: Boolean(enabled) });
});
app.post("/api/admin/match/data-source", requireAdmin, async (req, res) => {
  try {
    const mode = req.body?.mode === "manual" ? "manual" : "auto";
    const config = await crexService.setDataSourceMode(mode);
    const active = crexService.getActiveMatch();
    return res.json({ success: true, config, matchState: active.matchState });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to change data source mode" });
  }
});
app.post("/api/admin/match/sync-now", requireAdmin, async (_req, res) => {
  try {
    const result = await crexService.tryAutoSyncOnce();
    const active = crexService.getActiveMatch();
    return res.json({
      success: result.success,
      error: result.error,
      config: active.config,
      matchState: active.matchState
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Sync attempt failed" });
  }
});
app.post("/api/admin/match/record-ball", requireAdmin, async (req, res) => {
  try {
    const outcome = String(req.body?.outcome || "").trim();
    const allowed = ["0", "1", "2", "3", "4", "6", "W", "wd", "nb"];
    if (!allowed.includes(outcome)) {
      return res.status(400).json({ error: "Invalid ball outcome. Allowed: 0,1,2,3,4,6,W,wd,nb" });
    }
    const matchState = await crexService.recordManualBall(outcome);
    return res.json({ success: true, matchState });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to record delivery" });
  }
});
app.get("/api/triggers", (_req, res) => {
  const triggers = crexService.getTriggers();
  res.json({ success: true, triggers });
});
app.post("/api/admin/triggers", requireAdmin, async (req, res) => {
  try {
    const { triggers } = req.body;
    if (!Array.isArray(triggers)) {
      return res.status(400).json({ error: "triggers must be an array" });
    }
    const updated = await crexService.updateTriggers(triggers);
    return res.json({ success: true, triggers: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to update triggers" });
  }
});
app.post("/api/admin/triggers/broadcast", requireAdmin, async (req, res) => {
  try {
    const { title, message, priority, sound } = req.body;
    if (!message) {
      return res.status(400).json({ error: "message is required" });
    }
    await crexService.broadcastCustomTrigger(title, message, priority, sound);
    return res.json({ success: true, message: "Broadcast sent to all connected apps" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to broadcast" });
  }
});
app.post("/api/admin/monetization", requireAdmin, async (req, res) => {
  try {
    const { config } = req.body;
    if (!config || typeof config !== "object") {
      return res.status(400).json({ error: "config object is required" });
    }
    const updated = await monetizationService.updateConfig(config);
    return res.json({ success: true, config: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to update monetization config" });
  }
});
app.get("/api/admin/cricket-news/feed", requireAdmin, async (req, res) => {
  try {
    const sourceRaw = typeof req.query.source === "string" ? req.query.source : void 0;
    const source = sourceRaw === "all" || sourceRaw === "espncricinfo" || sourceRaw === "bbc" || sourceRaw === "googlenews" ? sourceRaw : void 0;
    const query = typeof req.query.query === "string" ? req.query.query : void 0;
    const limit = typeof req.query.limit === "string" ? parseInt(req.query.limit, 10) : 10;
    const preferPlayerImage = typeof req.query.preferPlayerImage === "string" ? req.query.preferPlayerImage !== "false" : void 0;
    const forceRefresh = req.query.refresh === "1" || req.query.refresh === "true";
    const items = await cricketNewsService.fetchCricketNewsFeed({
      source,
      query,
      limit: Number.isFinite(limit) ? limit : 10,
      preferPlayerImage,
      forceRefresh
    });
    return res.json({
      success: true,
      items,
      settings: cricketNewsService.getSettings(),
      serverTime: Date.now()
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Failed to fetch cricket news" });
  }
});
app.post("/api/admin/cricket-news/settings", requireAdmin, async (req, res) => {
  try {
    const updated = await cricketNewsService.updateSettings(req.body || {});
    return res.json({ success: true, settings: updated });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Failed to save cricket news settings" });
  }
});
app.post("/api/admin/news", requireAdmin, async (req, res) => {
  try {
    const item = req.body?.item;
    if (!item || typeof item !== "object" || !item.title || !item.description) {
      return res.status(400).json({ error: "Valid news item with title and description is required" });
    }
    const list = await cricketNewsService.upsertAdminNews(item);
    return res.json({ success: true, news: list });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Failed to save news item" });
  }
});
app.delete("/api/admin/news/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!id) {
      return res.status(400).json({ error: "News id is required" });
    }
    const list = await cricketNewsService.deleteAdminNews(id);
    return res.json({ success: true, news: list });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Failed to delete news item" });
  }
});
app.post("/api/admin/news-studio/config", requireAdmin, async (req, res) => {
  try {
    const patch = req.body?.config && typeof req.body.config === "object" ? req.body.config : req.body;
    const state = await aiNewsStudioService.updateConfig(patch || {});
    return res.json({ success: true, state });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Failed to update AI News Studio configuration" });
  }
});
app.post("/api/admin/news-studio/refresh", requireAdmin, async (req, res) => {
  try {
    const force = req.body?.force !== false;
    const state = await aiNewsStudioService.refreshNewsNow({ force, triggerSource: "admin_manual" });
    return res.json({ success: true, state });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Failed to refresh AI News Studio bulletins" });
  }
});
app.post("/api/admin/news-studio/preview-voice", requireAdmin, async (req, res) => {
  try {
    const { voiceName, anchorName } = req.body || {};
    const wavBuffer = await aiNewsStudioService.synthesizeSampleVoiceWav(voiceName, anchorName);
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Cache-Control", "no-store");
    return res.send(wavBuffer);
  } catch (err) {
    return res.status(503).json({ error: err?.message || "Failed to synthesize voice preview" });
  }
});
app.patch("/api/admin/news-studio/bulletins/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!id) {
      return res.status(400).json({ error: "Bulletin id is required" });
    }
    const { editorialCategory, isBreaking } = req.body || {};
    const state = await aiNewsStudioService.updateBulletin(id, {
      editorialCategory,
      isBreaking
    });
    return res.json({ success: true, state });
  } catch (err) {
    return res.status(400).json({ error: err?.message || "Failed to update bulletin" });
  }
});
app.delete("/api/admin/news-studio/bulletins/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!id) {
      return res.status(400).json({ error: "Bulletin id is required" });
    }
    const state = await aiNewsStudioService.deleteBulletin(id);
    return res.json({ success: true, state });
  } catch (err) {
    return res.status(400).json({ error: err?.message || "Failed to delete bulletin" });
  }
});
async function saveUploadedImageDataUrl(imageDataUrl, prefix) {
  const match = imageDataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    throw new Error("Unsupported image format. Use PNG, JPG, WEBP, GIF, or SVG.");
  }
  const rawExt = match[1].toLowerCase();
  const ext = rawExt === "jpeg" ? "jpg" : rawExt === "svg+xml" ? "svg" : rawExt;
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error("Image size must be under 5MB");
  }
  await fs9.mkdir(PLAYER_UPLOADS_DIR, { recursive: true });
  const cleanSlug = (prefix || "asset").toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 28) || "asset";
  const filename = `${cleanSlug}_${Date.now()}.${ext}`;
  await fs9.writeFile(path9.join(PLAYER_UPLOADS_DIR, filename), buffer);
  return `/api/player/uploaded/${filename}`;
}
app.get("/api/media/custom", (_req, res) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  return res.json({
    success: true,
    ...crexService.getAllCustomMedia()
  });
});
app.post("/api/admin/player/photo", requireAdmin, async (req, res) => {
  try {
    const { role, imageUrl, imageDataUrl, playerName, teamCode } = req.body || {};
    if (role !== "striker" && role !== "nonStriker" && role !== "bowler" && role !== "player") {
      return res.status(400).json({ error: "role must be striker, nonStriker, bowler, or player" });
    }
    let finalUrl = typeof imageUrl === "string" ? imageUrl.trim() : "";
    if (typeof imageDataUrl === "string" && imageDataUrl.startsWith("data:image/")) {
      finalUrl = await saveUploadedImageDataUrl(imageDataUrl, playerName || role);
    }
    const matchState = await crexService.setCustomPlayerPhoto(role, finalUrl, playerName, teamCode);
    return res.json({ success: true, imageUrl: finalUrl, matchState });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to save player photo" });
  }
});
app.post("/api/admin/team/flag", requireAdmin, async (req, res) => {
  try {
    const { teamCode, teamName, role, imageUrl, imageDataUrl } = req.body || {};
    let finalUrl = typeof imageUrl === "string" ? imageUrl.trim() : "";
    if (typeof imageDataUrl === "string" && imageDataUrl.startsWith("data:image/")) {
      finalUrl = await saveUploadedImageDataUrl(imageDataUrl, `flag_${teamCode || teamName || role || "team"}`);
    }
    const matchState = await crexService.setCustomTeamFlag(teamCode || "", finalUrl, teamName, role);
    return res.json({ success: true, imageUrl: finalUrl, matchState });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to save team flag/logo" });
  }
});
app.post("/api/admin/media/upload", requireAdmin, async (req, res) => {
  try {
    const { imageDataUrl, prefix } = req.body || {};
    if (typeof imageDataUrl !== "string" || !imageDataUrl.startsWith("data:image/")) {
      return res.status(400).json({ error: "Valid base64 imageDataUrl is required" });
    }
    const finalUrl = await saveUploadedImageDataUrl(imageDataUrl, prefix || "sponsor");
    return res.json({ success: true, imageUrl: finalUrl });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to upload image" });
  }
});
var TV_MEDIA_DIR = path9.resolve(process.cwd(), "data", "tv-media");
try {
  fsSync4.mkdirSync(TV_MEDIA_DIR, { recursive: true });
} catch {
}
var TV_MEDIA_MIME_BY_EXT = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ogg": "video/ogg",
  ".ogv": "video/ogg",
  ".mov": "video/quicktime",
  ".m4v": "video/mp4",
  ".mkv": "video/x-matroska",
  ".3gp": "video/3gpp",
  ".avi": "video/x-msvideo",
  ".ts": "video/mp2t",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml"
};
var execFileAsync = promisify(execFile);
var TV_MEDIA_RANGE_CHUNK_BYTES = 8 * 1024 * 1024;
var TV_MEDIA_DIRECT_RANGE_LIMIT = 16 * 1024 * 1024;
var TV_MEDIA_OPTIMIZE_MAX_BYTES = 24 * 1024 * 1024;
var TV_MEDIA_VIDEO_EXTS = /* @__PURE__ */ new Set(["mp4", "m4v", "mov", "mkv", "3gp", "avi", "ts", "webm", "ogg", "ogv"]);
async function doesMp4NeedFaststart(filePath) {
  let fh = null;
  try {
    const stat = await fs9.stat(filePath);
    if (stat.size < 16) return false;
    fh = await fs9.open(filePath, "r");
    const hdr = Buffer.alloc(16);
    let offset = 0;
    let mdatOffset = -1;
    let moovOffset = -1;
    let boxesScanned = 0;
    while (offset + 8 <= stat.size && boxesScanned < 64) {
      const { bytesRead } = await fh.read(hdr, 0, 16, offset);
      if (bytesRead < 8) break;
      const size32 = hdr.readUInt32BE(0);
      const boxType = hdr.toString("ascii", 4, 8);
      let boxSize = size32;
      if (size32 === 1) {
        if (bytesRead < 16) break;
        const hi = hdr.readUInt32BE(8);
        const lo = hdr.readUInt32BE(12);
        boxSize = hi * 4294967296 + lo;
      } else if (size32 === 0) {
        boxSize = stat.size - offset;
      }
      if (!Number.isFinite(boxSize) || boxSize < 8) break;
      if (boxType === "mdat" && mdatOffset === -1) mdatOffset = offset;
      if (boxType === "moov" && moovOffset === -1) moovOffset = offset;
      if (mdatOffset !== -1 && moovOffset !== -1) break;
      offset += boxSize;
      boxesScanned += 1;
    }
    return moovOffset !== -1 && mdatOffset !== -1 && moovOffset > mdatOffset;
  } catch {
    return false;
  } finally {
    if (fh) await fh.close().catch(() => {
    });
  }
}
async function probeTvVideoStream(filePath) {
  try {
    const { stdout } = await execFileAsync(
      "ffprobe",
      ["-v", "quiet", "-print_format", "json", "-show_streams", filePath],
      { timeout: 15e3, maxBuffer: 2 * 1024 * 1024 }
    );
    const parsed = JSON.parse(stdout || "{}");
    const streams = Array.isArray(parsed?.streams) ? parsed.streams : [];
    const video = streams.find((s) => s?.codec_type === "video");
    const audio = streams.find((s) => s?.codec_type === "audio");
    return {
      videoCodec: String(video?.codec_name || "").toLowerCase(),
      pixFmt: String(video?.pix_fmt || "").toLowerCase(),
      audioCodec: String(audio?.codec_name || "").toLowerCase()
    };
  } catch {
    return null;
  }
}
async function optimizeTvMediaVideo(filePath, ext) {
  const cleanExt = ext.toLowerCase();
  if (!TV_MEDIA_VIDEO_EXTS.has(cleanExt)) {
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }
  let stat;
  try {
    stat = fsSync4.statSync(filePath);
  } catch {
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }
  const probe = await probeTvVideoStream(filePath);
  const isMp4Container = cleanExt === "mp4" || cleanExt === "m4v";
  const isBrowserWebmOrOgg = cleanExt === "webm" && (!probe || ["vp8", "vp9", "av1"].includes(probe.videoCodec)) || (cleanExt === "ogg" || cleanExt === "ogv") && (!probe || probe.videoCodec === "theora");
  if (isBrowserWebmOrOgg && stat.size <= TV_MEDIA_OPTIMIZE_MAX_BYTES) {
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }
  const isH264Safe = probe !== null && probe.videoCodec === "h264" && (!probe.pixFmt || probe.pixFmt === "yuv420p") && (!probe.audioCodec || probe.audioCodec === "aac" || probe.audioCodec === "mp3");
  const needsTranscode = !isMp4Container || !isH264Safe || stat.size > TV_MEDIA_OPTIMIZE_MAX_BYTES;
  const needsFaststartOnly = !needsTranscode && isMp4Container && await doesMp4NeedFaststart(filePath);
  if (!needsTranscode && !needsFaststartOnly) {
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }
  await fs9.mkdir(TV_MEDIA_TMP_DIR, { recursive: true });
  const tmpOut = path9.join(
    TV_MEDIA_TMP_DIR,
    `opt_${path9.basename(filePath, path9.extname(filePath))}_${Date.now()}.mp4`
  );
  const ffmpegArgs = needsTranscode ? [
    "-y",
    "-i",
    filePath,
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "24",
    "-maxrate",
    "2500k",
    "-bufsize",
    "5000k",
    "-vf",
    "scale='min(1280,iw)':-2",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-ar",
    "44100",
    "-ac",
    "2",
    "-avoid_negative_ts",
    "make_zero",
    "-movflags",
    "+faststart",
    tmpOut
  ] : ["-y", "-i", filePath, "-c", "copy", "-avoid_negative_ts", "make_zero", "-movflags", "+faststart", tmpOut];
  try {
    const started = Date.now();
    await execFileAsync("ffmpeg", ffmpegArgs, { timeout: 18e4, maxBuffer: 4 * 1024 * 1024 });
    const outStat = await fs9.stat(tmpOut);
    if (!outStat.isFile() || outStat.size < 256) {
      throw new Error("FFmpeg produced an empty output file");
    }
    const targetExt = isMp4Container ? cleanExt : "mp4";
    const targetPath = targetExt === cleanExt ? filePath : filePath.slice(0, filePath.length - path9.extname(filePath).length) + `.${targetExt}`;
    await fs9.rename(tmpOut, targetPath);
    if (targetPath !== filePath) {
      await fs9.unlink(filePath).catch(() => {
      });
    }
    console.info("[TV-MEDIA-OPTIMIZE] Optimized video for web streaming", {
      file: path9.basename(targetPath),
      mode: needsTranscode ? "transcode_h264_faststart" : "faststart_remux",
      beforeBytes: stat.size,
      afterBytes: outStat.size,
      elapsedMs: Date.now() - started
    });
    return { finalPath: targetPath, finalExt: targetExt, optimized: true };
  } catch (err) {
    await fs9.unlink(tmpOut).catch(() => {
    });
    console.warn("[TV-MEDIA-OPTIMIZE] Skipped optimization (serving original):", {
      file: path9.basename(filePath),
      message: err?.message || String(err)
    });
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }
}
var existingTvMigrationStarted = false;
async function migrateExistingTvMediaVideos() {
  if (existingTvMigrationStarted) return;
  existingTvMigrationStarted = true;
  try {
    const entries = await fs9.readdir(TV_MEDIA_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path9.extname(entry.name).toLowerCase().replace(".", "");
      if (!TV_MEDIA_VIDEO_EXTS.has(ext)) continue;
      const fullPath = path9.join(TV_MEDIA_DIR, entry.name);
      await optimizeTvMediaVideo(fullPath, ext);
    }
  } catch (err) {
    console.warn("[TV-MEDIA-OPTIMIZE] Startup scan warning:", err?.message || String(err));
  }
}
function handleTvMediaStream(req, res) {
  const safeName = path9.basename(req.params.filename || "").replace(/[^a-zA-Z0-9._-]/g, "");
  if (!safeName) {
    return res.status(400).json({ error: "Invalid filename" });
  }
  const filePath = path9.join(TV_MEDIA_DIR, safeName);
  let stat;
  try {
    stat = fsSync4.statSync(filePath);
    if (!stat.isFile()) {
      return res.status(404).json({ error: "Media not found" });
    }
  } catch {
    return res.status(404).json({ error: "Media not found" });
  }
  const fileSize = stat.size;
  const ext = path9.extname(safeName).toLowerCase();
  const mime = TV_MEDIA_MIME_BY_EXT[ext] || "application/octet-stream";
  const etag = `"${fileSize}-${Math.floor(stat.mtimeMs)}"`;
  const lastModified = stat.mtime.toUTCString();
  res.setHeader("Content-Type", mime);
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Expose-Headers",
    "Accept-Ranges, Content-Range, Content-Length, Content-Type, ETag, Last-Modified"
  );
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("ETag", etag);
  res.setHeader("Last-Modified", lastModified);
  res.setHeader("Cache-Control", "private, no-cache, must-revalidate");
  const rawRange = typeof req.headers.range === "string" ? req.headers.range.trim() : "";
  const ifRange = typeof req.headers["if-range"] === "string" ? req.headers["if-range"].trim() : "";
  const ifRangeMismatched = Boolean(ifRange) && ifRange !== etag && ifRange !== lastModified && fileSize <= TV_MEDIA_OPTIMIZE_MAX_BYTES;
  if (rawRange && !ifRangeMismatched) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rawRange);
    if (!match || match[1] === "" && match[2] === "") {
      res.setHeader("Content-Range", `bytes */${fileSize}`);
      return res.status(416).end();
    }
    let start = 0;
    let end = fileSize - 1;
    if (match[1] === "") {
      const suffixLen = parseInt(match[2], 10);
      if (!Number.isFinite(suffixLen) || suffixLen <= 0) {
        res.setHeader("Content-Range", `bytes */${fileSize}`);
        return res.status(416).end();
      }
      start = Math.max(0, fileSize - suffixLen);
      end = fileSize - 1;
    } else {
      start = parseInt(match[1], 10);
      end = match[2] !== "" ? parseInt(match[2], 10) : fileSize - 1;
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= fileSize || end < start) {
      res.setHeader("Content-Range", `bytes */${fileSize}`);
      return res.status(416).end();
    }
    const maxEndForFile = fileSize <= TV_MEDIA_DIRECT_RANGE_LIMIT ? fileSize - 1 : start + TV_MEDIA_RANGE_CHUNK_BYTES - 1;
    const clampedEnd = Math.min(end, fileSize - 1, maxEndForFile);
    const chunkLength = clampedEnd - start + 1;
    res.status(206);
    res.setHeader("Content-Range", `bytes ${start}-${clampedEnd}/${fileSize}`);
    res.setHeader("Content-Length", String(chunkLength));
    if (req.method === "HEAD") {
      return res.end();
    }
    const stream2 = fsSync4.createReadStream(filePath, { start, end: clampedEnd });
    stream2.on("error", (err) => {
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to stream media range" });
      } else {
        res.destroy(err);
      }
    });
    res.on("close", () => {
      if (!stream2.destroyed) stream2.destroy();
    });
    return stream2.pipe(res);
  }
  res.status(200);
  res.setHeader("Content-Length", String(fileSize));
  if (req.method === "HEAD") {
    return res.end();
  }
  const stream = fsSync4.createReadStream(filePath);
  stream.on("error", (err) => {
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to stream media file" });
    } else {
      res.destroy(err);
    }
  });
  res.on("close", () => {
    if (!stream.destroyed) stream.destroy();
  });
  return stream.pipe(res);
}
app.head("/api/media/tv/:filename", handleTvMediaStream);
app.get("/api/media/tv/:filename", handleTvMediaStream);
var TV_MEDIA_TMP_DIR = path9.join(TV_MEDIA_DIR, ".tmp");
var TV_MEDIA_MIME_TO_EXT = {
  "video/mp4": "mp4",
  "application/mp4": "mp4",
  "video/webm": "webm",
  "video/ogg": "ogg",
  "application/ogg": "ogg",
  "video/quicktime": "mov",
  "video/x-m4v": "m4v",
  "video/x-matroska": "mkv",
  "video/3gpp": "3gp",
  "video/3gpp2": "3gp",
  "video/x-msvideo": "avi",
  "video/avi": "avi",
  "video/msvideo": "avi",
  "video/mp2t": "ts",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg"
};
var TV_MEDIA_ALLOWED_EXTS = /* @__PURE__ */ new Set([
  "mp4",
  "webm",
  "ogg",
  "ogv",
  "mov",
  "m4v",
  "mkv",
  "3gp",
  "avi",
  "ts",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "svg"
]);
function resolveTvMediaExt(rawFileName, contentType) {
  const origExt = path9.extname(rawFileName).toLowerCase().replace(".", "");
  const normalizedOrigExt = origExt === "jpeg" ? "jpg" : origExt === "ogv" ? "ogg" : origExt;
  let ext = TV_MEDIA_ALLOWED_EXTS.has(normalizedOrigExt) ? normalizedOrigExt : "";
  if (!ext) {
    ext = TV_MEDIA_MIME_TO_EXT[contentType.split(";")[0].trim().toLowerCase()] || "";
  }
  return { ext, origExt };
}
async function cleanupStaleTvMediaChunks() {
  try {
    const entries = await fs9.readdir(TV_MEDIA_TMP_DIR, { withFileTypes: true });
    const cutoff = Date.now() - 30 * 60 * 1e3;
    await Promise.all(
      entries.map(async (entry) => {
        if (!entry.isFile()) return;
        const p = path9.join(TV_MEDIA_TMP_DIR, entry.name);
        try {
          const st = await fs9.stat(p);
          if (st.mtimeMs < cutoff) {
            await fs9.unlink(p);
          }
        } catch {
        }
      })
    );
  } catch {
  }
}
app.post(
  "/api/admin/tv-media/upload",
  (req, res, next) => {
    const rawHeaderName = String(req.headers["x-file-name"] || "");
    let decodedName = rawHeaderName;
    try {
      decodedName = decodeURIComponent(rawHeaderName);
    } catch {
    }
    console.info("[TV-MEDIA-UPLOAD] Incoming upload request", {
      fileName: decodedName || "(none)",
      contentType: String(req.headers["content-type"] || "(none)"),
      contentLength: String(req.headers["content-length"] || "(chunked)"),
      hasAdminPinHeader: Boolean(req.headers["x-admin-pin"])
    });
    res.on("finish", () => {
      if (res.statusCode === 401) {
        console.warn("[TV-MEDIA-UPLOAD] Rejected 401: Invalid or missing Admin PIN", {
          fileName: decodedName || "(none)",
          hasAdminPinHeader: Boolean(req.headers["x-admin-pin"])
        });
      }
    });
    next();
  },
  requireAdmin,
  express.raw({
    type: () => true,
    limit: "65mb"
  }),
  async (req, res) => {
    const encodedFileName = String(req.headers["x-file-name"] || "");
    let rawFileName = encodedFileName;
    try {
      rawFileName = decodeURIComponent(encodedFileName);
    } catch {
    }
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    try {
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        console.warn("[TV-MEDIA-UPLOAD] Rejected 400 EMPTY_PAYLOAD", {
          fileName: rawFileName || "(none)",
          contentType,
          isBuffer: Buffer.isBuffer(buf)
        });
        return res.status(400).json({
          error: "Empty media payload (0 bytes received by server).",
          code: "EMPTY_PAYLOAD"
        });
      }
      if (buf.length > 60 * 1024 * 1024) {
        const sizeMb = (buf.length / (1024 * 1024)).toFixed(2);
        console.warn("[TV-MEDIA-UPLOAD] Rejected 413 FILE_TOO_LARGE", {
          fileName: rawFileName || "(none)",
          sizeMb,
          byteLength: buf.length
        });
        return res.status(413).json({
          error: `File size (${sizeMb} MB) exceeds the 60 MB limit.`,
          code: "FILE_TOO_LARGE"
        });
      }
      const { ext, origExt } = resolveTvMediaExt(rawFileName, contentType);
      if (!ext) {
        console.warn("[TV-MEDIA-UPLOAD] Rejected 400 UNSUPPORTED_FORMAT", {
          fileName: rawFileName || "(none)",
          origExt: origExt || "(none)",
          contentType: contentType || "(none)",
          byteLength: buf.length
        });
        return res.status(400).json({
          error: `Unsupported media format (ext="${origExt || "none"}", type="${contentType.split(";")[0].trim() || "none"}"). Use MP4, WebM, MOV, M4V, MKV, OGG, 3GP, AVI, TS, PNG, JPG, or WEBP.`,
          code: "UNSUPPORTED_FORMAT"
        });
      }
      await fs9.mkdir(TV_MEDIA_DIR, { recursive: true });
      const baseSlug = path9.basename(rawFileName, path9.extname(rawFileName)).toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 28) || "tv_ad";
      const filename = `${baseSlug}_${Date.now()}.${ext}`;
      const rawSavedPath = path9.join(TV_MEDIA_DIR, filename);
      await fs9.writeFile(rawSavedPath, buf);
      const optimized = await optimizeTvMediaVideo(rawSavedPath, ext);
      const finalFilename = path9.basename(optimized.finalPath);
      const finalSize = fsSync4.existsSync(optimized.finalPath) ? fsSync4.statSync(optimized.finalPath).size : buf.length;
      console.info("[TV-MEDIA-UPLOAD] Saved media file successfully", {
        filename: finalFilename,
        ext: optimized.finalExt,
        optimized: optimized.optimized,
        byteLength: finalSize,
        sizeMb: (finalSize / (1024 * 1024)).toFixed(2)
      });
      return res.json({
        success: true,
        url: `/api/media/tv/${finalFilename}`
      });
    } catch (err) {
      console.error("[TV-MEDIA-UPLOAD] Server write error", {
        fileName: rawFileName || "(none)",
        message: err?.message || String(err)
      });
      return res.status(500).json({
        error: err.message || "Failed to upload TV media",
        code: "SERVER_WRITE_ERROR"
      });
    }
  },
  (err, _req, res, _next) => {
    const status = err?.status || err?.statusCode || (err?.type === "entity.too.large" ? 413 : 400);
    const code = err?.type === "entity.too.large" ? "PAYLOAD_TOO_LARGE" : err?.type || "RAW_BODY_ERROR";
    console.error("[TV-MEDIA-UPLOAD] Raw body parser error", {
      status,
      code,
      message: err?.message
    });
    return res.status(status).json({
      error: err?.type === "entity.too.large" ? "Video file exceeds the 65 MB server payload limit." : err?.message || "Failed to parse uploaded video payload",
      code
    });
  }
);
app.post(
  "/api/admin/tv-media/upload-chunk",
  requireAdmin,
  express.raw({
    type: () => true,
    limit: "8mb"
  }),
  async (req, res) => {
    const encodedFileName = String(req.headers["x-file-name"] || "");
    let rawFileName = encodedFileName;
    try {
      rawFileName = decodeURIComponent(encodedFileName);
    } catch {
    }
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    const rawUploadId = String(req.headers["x-upload-id"] || "").replace(/[^a-zA-Z0-9_-]/g, "");
    const chunkIndex = Number.parseInt(String(req.headers["x-chunk-index"] || ""), 10);
    const totalChunks = Number.parseInt(String(req.headers["x-total-chunks"] || ""), 10);
    if (!rawUploadId || rawUploadId.length < 4 || !Number.isInteger(chunkIndex) || !Number.isInteger(totalChunks) || totalChunks < 1 || totalChunks > 64 || chunkIndex < 0 || chunkIndex >= totalChunks) {
      return res.status(400).json({
        error: "Invalid chunked upload headers (x-upload-id, x-chunk-index, x-total-chunks).",
        code: "INVALID_CHUNK_HEADERS"
      });
    }
    const buf = req.body;
    if (!Buffer.isBuffer(buf) || buf.length === 0) {
      return res.status(400).json({
        error: "Empty media chunk payload (0 bytes received).",
        code: "EMPTY_PAYLOAD"
      });
    }
    const { ext, origExt } = resolveTvMediaExt(rawFileName, contentType);
    if (!ext) {
      return res.status(400).json({
        error: `Unsupported media format (ext="${origExt || "none"}", type="${contentType.split(";")[0].trim() || "none"}"). Use MP4, WebM, MOV, M4V, MKV, OGG, 3GP, AVI, TS, PNG, JPG, or WEBP.`,
        code: "UNSUPPORTED_FORMAT"
      });
    }
    const tmpPath = path9.join(TV_MEDIA_TMP_DIR, `${rawUploadId}.part`);
    try {
      await fs9.mkdir(TV_MEDIA_TMP_DIR, { recursive: true });
      if (chunkIndex === 0) {
        void cleanupStaleTvMediaChunks();
        await fs9.writeFile(tmpPath, buf);
      } else {
        let currentSize = 0;
        try {
          const stat = await fs9.stat(tmpPath);
          currentSize = stat.size;
        } catch {
          return res.status(409).json({
            error: "Upload session expired or missing initial chunk. Please retry upload.",
            code: "CHUNK_SESSION_MISSING"
          });
        }
        if (currentSize + buf.length > 60 * 1024 * 1024) {
          await fs9.unlink(tmpPath).catch(() => {
          });
          return res.status(413).json({
            error: "Combined file size exceeds the 60 MB upload limit.",
            code: "FILE_TOO_LARGE"
          });
        }
        await fs9.appendFile(tmpPath, buf);
      }
      if (chunkIndex < totalChunks - 1) {
        return res.json({
          success: true,
          partial: true,
          chunkIndex,
          totalChunks
        });
      }
      const finalStat = await fs9.stat(tmpPath);
      if (finalStat.size > 60 * 1024 * 1024) {
        await fs9.unlink(tmpPath).catch(() => {
        });
        return res.status(413).json({
          error: "Combined file size exceeds the 60 MB upload limit.",
          code: "FILE_TOO_LARGE"
        });
      }
      await fs9.mkdir(TV_MEDIA_DIR, { recursive: true });
      const baseSlug = path9.basename(rawFileName, path9.extname(rawFileName)).toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 28) || "tv_ad";
      const filename = `${baseSlug}_${Date.now()}.${ext}`;
      const rawSavedPath = path9.join(TV_MEDIA_DIR, filename);
      await fs9.rename(tmpPath, rawSavedPath);
      const optimized = await optimizeTvMediaVideo(rawSavedPath, ext);
      const finalFilename = path9.basename(optimized.finalPath);
      const finalSize = fsSync4.existsSync(optimized.finalPath) ? fsSync4.statSync(optimized.finalPath).size : finalStat.size;
      console.info("[TV-MEDIA-UPLOAD] Saved chunked media file successfully", {
        filename: finalFilename,
        ext: optimized.finalExt,
        optimized: optimized.optimized,
        chunks: totalChunks,
        byteLength: finalSize,
        sizeMb: (finalSize / (1024 * 1024)).toFixed(2)
      });
      return res.json({
        success: true,
        url: `/api/media/tv/${finalFilename}`
      });
    } catch (err) {
      await fs9.unlink(tmpPath).catch(() => {
      });
      console.error("[TV-MEDIA-UPLOAD] Chunked upload write error", {
        fileName: rawFileName || "(none)",
        chunkIndex,
        totalChunks,
        message: err?.message || String(err)
      });
      return res.status(500).json({
        error: err?.message || "Failed to save uploaded media chunk",
        code: "SERVER_WRITE_ERROR"
      });
    }
  },
  (err, _req, res, _next) => {
    const status = err?.status || err?.statusCode || (err?.type === "entity.too.large" ? 413 : 400);
    const code = err?.type === "entity.too.large" ? "CHUNK_TOO_LARGE" : err?.type || "RAW_BODY_ERROR";
    return res.status(status).json({
      error: err?.message || "Failed to parse media chunk payload",
      code
    });
  }
);
var ASSETS_DIR = path9.resolve(process.cwd(), "Assets");
try {
  fsSync4.mkdirSync(ASSETS_DIR, { recursive: true });
} catch {
}
app.use(
  "/Assets",
  express.static(ASSETS_DIR, {
    maxAge: "1h",
    setHeaders: (res) => {
      res.setHeader("Cache-Control", "public, max-age=3600");
    }
  })
);
app.get("/api/audio/assets", async (_req, res) => {
  const slots = [
    { key: "four", filename: "four.mp3", label: "Four (4) Boundary" },
    { key: "six", filename: "six.mp3", label: "Six (6) Maximum" },
    { key: "wicket", filename: "wicket.mp3", label: "Wicket Timber" },
    { key: "crowd", filename: "crowd.mp3", label: "Crowd Ambience Loop" }
  ];
  const assets = await Promise.all(
    slots.map(async (slot) => {
      const filePath = path9.join(ASSETS_DIR, slot.filename);
      try {
        const stat = await fs9.stat(filePath);
        return {
          key: slot.key,
          label: slot.label,
          filename: slot.filename,
          url: `/Assets/${slot.filename}`,
          exists: stat.isFile(),
          sizeBytes: stat.size
        };
      } catch {
        return {
          key: slot.key,
          label: slot.label,
          filename: slot.filename,
          url: `/Assets/${slot.filename}`,
          exists: false,
          sizeBytes: 0
        };
      }
    })
  );
  return res.json({ success: true, assets });
});
var AUDIO_MEDIA_DIR = path9.resolve(process.cwd(), "data", "audio-media");
try {
  fsSync4.mkdirSync(AUDIO_MEDIA_DIR, { recursive: true });
} catch {
}
app.get("/api/media/audio/:filename", (req, res) => {
  const safeName = path9.basename(req.params.filename || "").replace(/[^a-zA-Z0-9._-]/g, "");
  if (!safeName) {
    return res.status(400).json({ error: "Invalid filename" });
  }
  const filePath = path9.join(AUDIO_MEDIA_DIR, safeName);
  if (!fsSync4.existsSync(filePath)) {
    return res.status(404).json({ error: "Audio file not found" });
  }
  res.setHeader("Cache-Control", "public, max-age=86400");
  return res.sendFile(filePath);
});
app.post(
  "/api/admin/audio/upload",
  requireAdmin,
  express.raw({
    type: ["audio/*", "application/octet-stream"],
    limit: "3mb"
  }),
  async (req, res) => {
    try {
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        return res.status(400).json({ error: "Empty audio payload" });
      }
      if (buf.length > 3 * 1024 * 1024) {
        return res.status(413).json({ error: "Audio file 3MB se chhoti honi chahiye taake app fast rahe." });
      }
      const rawFileName = String(req.headers["x-file-name"] || "");
      const contentType = String(req.headers["content-type"] || "").toLowerCase();
      const origExt = path9.extname(rawFileName).toLowerCase().replace(".", "");
      const mimeToExt = {
        "audio/mpeg": "mp3",
        "audio/mp3": "mp3",
        "audio/wav": "wav",
        "audio/wave": "wav",
        "audio/x-wav": "wav",
        "audio/ogg": "ogg",
        "audio/webm": "webm",
        "audio/mp4": "m4a",
        "audio/x-m4a": "m4a",
        "audio/aac": "aac"
      };
      const allowedExts = /* @__PURE__ */ new Set(["mp3", "wav", "ogg", "webm", "m4a", "aac"]);
      let ext = mimeToExt[contentType.split(";")[0].trim()] || "";
      if (!ext && allowedExts.has(origExt)) {
        ext = origExt;
      }
      if (!ext) {
        return res.status(400).json({ error: "Unsupported audio format. Use MP3, WAV, OGG, WEBM, or M4A." });
      }
      await fs9.mkdir(AUDIO_MEDIA_DIR, { recursive: true });
      const baseSlug = path9.basename(rawFileName, path9.extname(rawFileName)).toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 28) || "cricket_sfx";
      const filename = `${baseSlug}_${Date.now()}.${ext}`;
      await fs9.writeFile(path9.join(AUDIO_MEDIA_DIR, filename), buf);
      return res.json({
        success: true,
        url: `/api/media/audio/${filename}`
      });
    } catch (err) {
      return res.status(500).json({ error: err.message || "Failed to upload audio file" });
    }
  }
);
var APK_DIR = path9.resolve(process.cwd(), "data", "apk");
var APK_TMP_DIR = path9.join(APK_DIR, ".tmp");
try {
  fsSync4.mkdirSync(APK_DIR, { recursive: true });
} catch {
}
function handleApkDownload(req, res) {
  const safeName = path9.basename(req.params.filename || "").replace(/[^a-zA-Z0-9._-]/g, "");
  if (!safeName || !safeName.toLowerCase().endsWith(".apk")) {
    return res.status(400).json({ error: "Invalid APK filename" });
  }
  const filePath = path9.join(APK_DIR, safeName);
  let stat;
  try {
    stat = fsSync4.statSync(filePath);
    if (!stat.isFile()) {
      return res.status(404).json({ error: "APK file not found" });
    }
  } catch {
    return res.status(404).json({ error: "APK file not found" });
  }
  const fileSize = stat.size;
  const etag = `"${fileSize}-${Math.floor(stat.mtimeMs)}"`;
  const lastModified = stat.mtime.toUTCString();
  res.setHeader("Content-Type", "application/vnd.android.package-archive");
  res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("ETag", etag);
  res.setHeader("Last-Modified", lastModified);
  res.setHeader("Cache-Control", "public, max-age=3600");
  const rawRange = typeof req.headers.range === "string" ? req.headers.range.trim() : "";
  if (rawRange) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rawRange);
    if (!match || match[1] === "" && match[2] === "") {
      res.setHeader("Content-Range", `bytes */${fileSize}`);
      return res.status(416).end();
    }
    const start = match[1] === "" ? Math.max(0, fileSize - parseInt(match[2], 10)) : parseInt(match[1], 10);
    const end = match[1] === "" ? fileSize - 1 : match[2] !== "" ? parseInt(match[2], 10) : fileSize - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= fileSize || end < start) {
      res.setHeader("Content-Range", `bytes */${fileSize}`);
      return res.status(416).end();
    }
    const clampedEnd = Math.min(end, fileSize - 1, start + 8 * 1024 * 1024 - 1);
    res.status(206);
    res.setHeader("Content-Range", `bytes ${start}-${clampedEnd}/${fileSize}`);
    res.setHeader("Content-Length", String(clampedEnd - start + 1));
    if (req.method === "HEAD") return res.end();
    const stream = fsSync4.createReadStream(filePath, { start, end: clampedEnd });
    stream.on("error", () => {
      if (!res.headersSent) res.status(500).json({ error: "Failed to read APK range" });
      else res.destroy();
    });
    res.on("close", () => {
      if (!stream.destroyed) stream.destroy();
    });
    return stream.pipe(res);
  }
  res.status(200);
  res.setHeader("Content-Length", String(fileSize));
  if (req.method === "HEAD") return res.end();
  return res.sendFile(filePath);
}
app.head("/api/app/download/:filename", handleApkDownload);
app.get("/api/app/download/:filename", handleApkDownload);
app.get("/api/admin/apk/list", requireAdmin, async (_req, res) => {
  try {
    await fs9.mkdir(APK_DIR, { recursive: true });
    const entries = await fs9.readdir(APK_DIR, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".apk")) continue;
      const fullPath = path9.join(APK_DIR, entry.name);
      try {
        const stat = await fs9.stat(fullPath);
        if (!stat.isFile() || stat.size <= 0) continue;
        files.push({
          filename: entry.name,
          url: `/api/app/download/${entry.name}`,
          sizeBytes: stat.size,
          sizeLabel: `${Math.max(1, Math.round(stat.size / (1024 * 1024)))} MB`,
          updatedAt: Math.floor(stat.mtimeMs)
        });
      } catch {
      }
    }
    files.sort((a, b) => b.updatedAt - a.updatedAt);
    return res.json({ success: true, files });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Failed to list uploaded APKs" });
  }
});
app.post(
  "/api/admin/apk/upload",
  requireAdmin,
  express.raw({
    type: () => true,
    limit: "25mb"
  }),
  async (req, res) => {
    try {
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        return res.status(400).json({ error: "Empty APK payload" });
      }
      if (buf.length > 100 * 1024 * 1024) {
        return res.status(413).json({ error: "APK file must be under 100MB" });
      }
      const encodedFileName = String(req.headers["x-file-name"] || "");
      let rawFileName = encodedFileName;
      try {
        rawFileName = decodeURIComponent(encodedFileName);
      } catch {
      }
      await fs9.mkdir(APK_DIR, { recursive: true });
      const baseSlug = path9.basename(rawFileName, path9.extname(rawFileName)).toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 28) || "live_cricket_app";
      const filename = `${baseSlug}_${Date.now()}.apk`;
      await fs9.writeFile(path9.join(APK_DIR, filename), buf);
      return res.json({
        success: true,
        filename,
        sizeBytes: buf.length,
        sizeLabel: `${Math.max(1, Math.round(buf.length / (1024 * 1024)))} MB`,
        url: `/api/app/download/${filename}`
      });
    } catch (err) {
      return res.status(500).json({ error: err.message || "Failed to upload APK file" });
    }
  }
);
app.post(
  "/api/admin/apk/upload-chunk",
  requireAdmin,
  express.raw({
    type: () => true,
    limit: "8mb"
  }),
  async (req, res) => {
    const encodedFileName = String(req.headers["x-file-name"] || "");
    let rawFileName = encodedFileName;
    try {
      rawFileName = decodeURIComponent(encodedFileName);
    } catch {
    }
    const rawUploadId = String(req.headers["x-upload-id"] || "").replace(/[^a-zA-Z0-9_-]/g, "");
    const chunkIndex = Number.parseInt(String(req.headers["x-chunk-index"] || ""), 10);
    const totalChunks = Number.parseInt(String(req.headers["x-total-chunks"] || ""), 10);
    if (!rawUploadId || rawUploadId.length < 4 || !Number.isInteger(chunkIndex) || !Number.isInteger(totalChunks) || totalChunks < 1 || totalChunks > 64 || chunkIndex < 0 || chunkIndex >= totalChunks) {
      return res.status(400).json({ error: "Invalid APK chunked upload headers." });
    }
    const buf = req.body;
    if (!Buffer.isBuffer(buf) || buf.length === 0) {
      return res.status(400).json({ error: "Empty APK chunk payload." });
    }
    const tmpPath = path9.join(APK_TMP_DIR, `${rawUploadId}.part`);
    try {
      await fs9.mkdir(APK_TMP_DIR, { recursive: true });
      if (chunkIndex === 0) {
        await fs9.writeFile(tmpPath, buf);
      } else {
        let currentSize = 0;
        try {
          currentSize = (await fs9.stat(tmpPath)).size;
        } catch {
          return res.status(409).json({ error: "APK upload session missing. Please retry." });
        }
        if (currentSize + buf.length > 100 * 1024 * 1024) {
          await fs9.unlink(tmpPath).catch(() => {
          });
          return res.status(413).json({ error: "APK file must be under 100MB" });
        }
        await fs9.appendFile(tmpPath, buf);
      }
      if (chunkIndex < totalChunks - 1) {
        return res.json({ success: true, partial: true, chunkIndex, totalChunks });
      }
      await fs9.mkdir(APK_DIR, { recursive: true });
      const baseSlug = path9.basename(rawFileName, path9.extname(rawFileName)).toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 28) || "live_cricket_app";
      const filename = `${baseSlug}_${Date.now()}.apk`;
      const finalApkPath = path9.join(APK_DIR, filename);
      await fs9.rename(tmpPath, finalApkPath);
      const finalSizeBytes = (await fs9.stat(finalApkPath)).size;
      return res.json({
        success: true,
        filename,
        sizeBytes: finalSizeBytes,
        sizeLabel: `${Math.max(1, Math.round(finalSizeBytes / (1024 * 1024)))} MB`,
        url: `/api/app/download/${filename}`
      });
    } catch (err) {
      await fs9.unlink(tmpPath).catch(() => {
      });
      return res.status(500).json({ error: err?.message || "Failed to save chunked APK file" });
    }
  }
);
app.post("/api/admin/apk/verify", requireAdmin, async (req, res) => {
  const rawUrl = typeof req.body?.url === "string" ? req.body.url.trim() : "";
  const startedAt = Date.now();
  const checkedAt = Date.now();
  if (!rawUrl) {
    return res.status(400).json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: "Bad Request",
      methodUsed: "HEAD",
      latencyMs: 0,
      checkedAt,
      error: "URL is required"
    });
  }
  if (rawUrl.startsWith("/api/app/download/")) {
    const safeName = path9.basename(rawUrl).replace(/[^a-zA-Z0-9._-]/g, "");
    const filePath = path9.join(APK_DIR, safeName);
    if (safeName.toLowerCase().endsWith(".apk") && fsSync4.existsSync(filePath)) {
      const stat = fsSync4.statSync(filePath);
      return res.json({
        valid: true,
        is200Ok: true,
        status: 200,
        statusText: "OK",
        methodUsed: "LOCAL",
        latencyMs: Date.now() - startedAt,
        contentType: "application/vnd.android.package-archive",
        finalUrl: rawUrl,
        contentLength: stat.size,
        checkedAt
      });
    }
    return res.json({
      valid: false,
      is200Ok: false,
      status: 404,
      statusText: "Not Found",
      methodUsed: "LOCAL",
      latencyMs: Date.now() - startedAt,
      checkedAt,
      error: "Uploaded APK file not found on server"
    });
  }
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return res.status(400).json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: "Invalid URL",
      methodUsed: "HEAD",
      latencyMs: 0,
      checkedAt,
      error: "Invalid URL format"
    });
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return res.status(400).json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: "Unsupported Protocol",
      methodUsed: "HEAD",
      latencyMs: 0,
      checkedAt,
      error: "Only http/https URLs are supported"
    });
  }
  const host = parsed.hostname.toLowerCase();
  const isPrivateHost = host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "0.0.0.0" || host.endsWith(".local") || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host) || /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);
  if (isPrivateHost) {
    return res.status(400).json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: "Blocked Host",
      methodUsed: "HEAD",
      latencyMs: 0,
      checkedAt,
      error: "Private or loopback addresses cannot be probed"
    });
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7e3);
  try {
    let methodUsed = "HEAD";
    let response = await fetch(parsed.toString(), {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal
    });
    if (response.status === 405 || response.status === 403) {
      methodUsed = "GET_RANGE";
      response = await fetch(parsed.toString(), {
        method: "GET",
        headers: { Range: "bytes=0-0" },
        redirect: "follow",
        signal: controller.signal
      });
    }
    const lenHeader = response.headers.get("content-length");
    const rangeHeader = response.headers.get("content-range");
    let contentLength = lenHeader ? Number(lenHeader) : void 0;
    if (methodUsed === "GET_RANGE" && rangeHeader) {
      const totalMatch = rangeHeader.match(/\/(\d+)\s*$/);
      if (totalMatch) {
        contentLength = Number(totalMatch[1]);
      }
    }
    const contentType = response.headers.get("content-type") || void 0;
    const is200Ok = methodUsed === "HEAD" ? response.status === 200 : response.status === 200 || response.status === 206;
    return res.json({
      valid: response.ok,
      is200Ok,
      status: response.status,
      statusText: response.statusText || (response.ok ? "OK" : "Error"),
      methodUsed,
      latencyMs: Date.now() - startedAt,
      contentType,
      finalUrl: response.url || parsed.toString(),
      contentLength: Number.isFinite(contentLength) ? contentLength : void 0,
      checkedAt,
      error: response.ok ? void 0 : `Server returned HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ""}`
    });
  } catch (err) {
    return res.json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: err?.name === "AbortError" ? "Timeout" : "Network Error",
      methodUsed: "HEAD",
      latencyMs: Date.now() - startedAt,
      checkedAt,
      error: err?.name === "AbortError" ? "Verification timed out" : err?.message || "Unable to reach URL"
    });
  } finally {
    clearTimeout(timeout);
  }
});
var DOWNLOAD_ANALYTICS_FILE = path9.resolve(process.cwd(), "data", "download-analytics.json");
async function readDownloadAnalyticsStore() {
  try {
    const raw = await fs9.readFile(DOWNLOAD_ANALYTICS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return {
      totalClicks: typeof parsed?.totalClicks === "number" ? parsed.totalClicks : 0,
      recentEvents: Array.isArray(parsed?.recentEvents) ? parsed.recentEvents : []
    };
  } catch {
    return { totalClicks: 0, recentEvents: [] };
  }
}
app.post("/api/analytics/download-intent", async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const sanitizeStr = (val, maxLen) => typeof val === "string" ? val.trim().slice(0, maxLen) : "";
    const rawAction = sanitizeStr(body.action, 32);
    const action = rawAction === "pwa_install" || rawAction === "install_modal" ? rawAction : "apk_download";
    const record = {
      id: `dl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      elementId: sanitizeStr(body.elementId, 64) || "app-download-button",
      variant: sanitizeStr(body.variant, 32) || "banner",
      action,
      fileUrl: sanitizeStr(body.fileUrl, 512),
      version: sanitizeStr(body.version, 32),
      siteName: sanitizeStr(body.siteName, 120),
      pagePath: sanitizeStr(body.pagePath, 256),
      userAgent: sanitizeStr(req.headers["user-agent"], 256),
      timestamp: Date.now()
    };
    const store = await readDownloadAnalyticsStore();
    store.totalClicks += 1;
    store.recentEvents = [record, ...store.recentEvents].slice(0, 200);
    await fs9.mkdir(path9.dirname(DOWNLOAD_ANALYTICS_FILE), { recursive: true });
    await fs9.writeFile(DOWNLOAD_ANALYTICS_FILE, JSON.stringify(store, null, 2), "utf-8");
    return res.status(200).json({
      success: true,
      totalClicks: store.totalClicks,
      eventId: record.id
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to log download intent" });
  }
});
app.get("/api/admin/analytics/downloads", requireAdmin, async (_req, res) => {
  try {
    const store = await readDownloadAnalyticsStore();
    return res.json({
      success: true,
      totalClicks: store.totalClicks,
      recentEvents: store.recentEvents
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to read download analytics" });
  }
});
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  const httpServer = http.createServer(app);
  httpServer.requestTimeout = 10 * 60 * 1e3;
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer }
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const dirDistPath = path9.resolve(__dirname, "dist");
    const cwdDistPath = path9.resolve(process.cwd(), "dist");
    const distPath = fsSync4.existsSync(path9.join(dirDistPath, "index.html")) ? dirDistPath : cwdDistPath;
    const indexHtmlPath = path9.resolve(distPath, "index.html");
    app.use(express.static(distPath));
    app.get("*", async (_req, res) => {
      try {
        const rawHtml = await fs9.readFile(indexHtmlPath, "utf-8");
        const rawApiBase = (process.env.VITE_API_BASE_URL || process.env.RENDER_EXTERNAL_URL || "").trim();
        const normalizedApiBase = rawApiBase ? /^https?:\/\//i.test(rawApiBase) ? rawApiBase.replace(/\/+$/, "") : `https://${rawApiBase.replace(/\/+$/, "")}` : "";
        const runtimeConfig = {
          apiBaseUrl: normalizedApiBase,
          deployedAt: Date.now()
        };
        const scriptTag = `<script>window.__RUNTIME_CONFIG__ = ${JSON.stringify(runtimeConfig)};</script>`;
        const finalHtml = rawHtml.includes("</head>") ? rawHtml.replace("</head>", `${scriptTag}</head>`) : rawHtml + scriptTag;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.send(finalHtml);
      } catch {
        res.status(200).send("Live Cricket HD & Studio Cloud API Server Online. Use /api/match/active or build web assets with npm run build.");
      }
    });
  }
  httpServer.listen(PORT, "0.0.0.0", () => {
    const pinStatus = getEffectiveAdminPin();
    console.log(`Live Cricket HD & Studio server listening on http://0.0.0.0:${PORT}`);
    if (pinStatus.pin) {
      console.log(`[SECURITY] Admin PIN initialized securely from source: ${pinStatus.source} (length: ${pinStatus.pin.length} chars)`);
    } else {
      console.warn(`[SECURITY WARNING] No ADMIN_PIN configured on server! Admin Studio will reject authentication until ADMIN_PIN is set in environment or data/admin-pin.key`);
    }
    void migrateExistingTvMediaVideos();
  });
  httpServer.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`[SERVER] Port ${PORT} is temporarily busy. Waiting for port release...`);
    } else {
      console.error("[SERVER ERROR]", err);
    }
  });
}
startServer().catch((err) => {
  console.error("Fatal server startup error:", err);
  process.exit(1);
});
export {
  getEffectiveAdminPin
};
