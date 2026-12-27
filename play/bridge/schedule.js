// Bridge daily schedule: "YYYY-MM-DD": five [left, answer, right] rows (2 easy, 2 medium, 1 hard).
// Dates are US Eastern. Days not listed fall back to the bank in bridges.js.
// Only ever ADD future dates; never edit today or past days (players may be mid-puzzle).
// Check with: node tools/check-puzzles.js
window.BRIDGE_SCHEDULE = {
  "2026-12-17": [["MILK", "SHAKE", "UP"], ["MOON", "WALK", "WAY"], ["NUT", "CRACKER", "JACK"], ["SUIT", "CASE", "LOAD"], ["CROW", "BAR", "TENDER"]],
  "2026-12-18": [["EYE", "BALL", "GAME"], ["SEA", "SIDE", "WALK"], ["TOOTH", "PASTE", "BOARD"], ["HEAD", "LAMP", "POST"], ["WAIST", "BAND", "WIDTH"]],
  "2026-12-19": [["BIRTH", "DAY", "DREAM"], ["PEA", "NUT", "SHELL"], ["COPY", "CAT", "WALK"], ["BAR", "CODE", "BOOK"], ["HAND", "CUFF", "LINK"]],
  "2026-12-20": [["LIP", "STICK", "MAN"], ["BUTTER", "CUP", "BOARD"], ["PIN", "WHEEL", "CHAIR"], ["MOTOR", "HOME", "LAND"], ["SWEET", "BREAD", "WINNER"]],
  "2026-12-21": [["SKY", "LINE", "MAN"], ["HAIR", "CUT", "OUT"], ["SAFE", "GUARD", "HOUSE"], ["TRADE", "MARK", "DOWN"], ["FOX", "GLOVE", "BOX"]],
  "2026-12-22": [["GRAPE", "FRUIT", "CAKE"], ["FISH", "HOOK", "UP"], ["BULL", "FROG", "MAN"], ["FLAG", "SHIP", "MATE"], ["TURN", "COAT", "TAIL"]],
  "2026-12-23": [["TOOTH", "PICK", "AXE"], ["WINE", "GLASS", "HOUSE"], ["OVER", "LOOK", "OUT"], ["HONEY", "COMB", "OVER"], ["BLUE", "GRASS", "HOPPER"]],
  "2026-12-24": [["RAIL", "ROAD", "SIDE"], ["PIG", "TAIL", "GATE"], ["QUICK", "SAND", "STORM"], ["CORK", "SCREW", "BALL"], ["DOG", "EAR", "MARK"]],
  "2026-12-25": [["HONEY", "BEE", "LINE"], ["PAD", "LOCK", "SMITH"], ["SLING", "SHOT", "GUN"], ["WILD", "LIFE", "STYLE"], ["SPEAR", "HEAD", "STRONG"]],
  "2026-12-26": [["TEA", "SPOON", "FEED"], ["CHECK", "POINT", "LESS"], ["PITCH", "FORK", "LIFT"], ["STAR", "DUST", "PAN"], ["PINE", "APPLE", "JACK"]],
  "2026-12-27": [["BIRD", "HOUSE", "PLANT"], ["BOOK", "STORE", "ROOM"], ["SHOE", "STRING", "BEAN"], ["LADY", "BUG", "BEAR"], ["WALL", "FLOWER", "BED"]],
  "2026-12-28": [["RAIN", "DROP", "LET"], ["HEART", "BURN", "OUT"], ["FOOT", "NOTE", "BOOK"], ["BACK", "PACK", "HORSE"], ["WISH", "BONE", "YARD"]],
  "2026-12-29": [["BIRTH", "PLACE", "MAT"], ["BED", "TIME", "LINE"], ["RAIN", "FALL", "OUT"], ["SKATE", "BOARD", "WALK"], ["CROSS", "WORD", "PLAY"]],
  "2026-12-30": [["EGG", "SHELL", "FISH"], ["DOOR", "BELL", "HOP"], ["UNDER", "GROUND", "HOG"], ["SILK", "WORM", "HOLE"], ["FIRE", "TRAP", "DOOR"]],
  "2026-12-31": [["PAN", "CAKE", "WALK"], ["SNOW", "MAN", "HOLE"], ["JUNK", "YARD", "STICK"], ["FLASH", "LIGHT", "HOUSE"], ["BLUE", "PRINT", "OUT"]],
  "2027-01-01": [["BUTTER", "FLY", "WHEEL"], ["SUN", "SET", "BACK"], ["PASS", "PORT", "HOLE"], ["SNOW", "SHOE", "LACE"], ["TOUCH", "STONE", "WALL"]],
  "2027-01-02": [["NEWS", "PAPER", "BACK"], ["HOME", "WORK", "SHOP"], ["SWEAT", "SHIRT", "TAIL"], ["GOLD", "FISH", "BOWL"], ["FOOT", "BRIDGE", "WORK"]],
  "2027-01-03": [["TEA", "POT", "LUCK"], ["DAY", "DREAM", "LAND"], ["UP", "TOWN", "HOUSE"], ["HIGH", "WAY", "SIDE"], ["WHIRL", "POOL", "SIDE"]],
  "2027-01-04": [["HONEY", "MOON", "LIGHT"], ["EAR", "DRUM", "STICK"], ["BED", "SPREAD", "SHEET"], ["WIND", "PIPE", "LINE"], ["BROAD", "CAST", "AWAY"]],
  "2027-01-05": [["RAIN", "WATER", "MELON"], ["POST", "CARD", "BOARD"], ["OFF", "SHORE", "LINE"], ["CHAIN", "SAW", "DUST"], ["HEDGE", "HOG", "WASH"]],
  "2027-01-06": [["BATH", "ROOM", "MATE"], ["BARE", "FOOT", "PRINT"], ["PAY", "ROLL", "BACK"], ["HORSE", "POWER", "HOUSE"], ["BACK", "STAGE", "COACH"]],
  "2027-01-07": [["BUTTER", "MILK", "MAN"], ["COW", "BOY", "FRIEND"], ["FINGER", "TIP", "TOE"], ["HEART", "BREAK", "DOWN"], ["WAR", "FARE", "WELL"]],
  "2027-01-08": [["MAIL", "BOX", "CAR"], ["DOWN", "HILL", "TOP"], ["PIG", "PEN", "KNIFE"], ["WHIRL", "WIND", "MILL"], ["TURN", "KEY", "STONE"]],
  "2027-01-09": [["EAR", "RING", "LEADER"], ["WRIST", "WATCH", "TOWER"], ["FIRE", "WOOD", "PECKER"], ["FARM", "LAND", "LORD"], ["BOOT", "LEG", "ROOM"]],
  "2027-01-10": [["SCRAP", "BOOK", "SHELF"], ["EVER", "GREEN", "HOUSE"], ["SUN", "SCREEN", "PLAY"], ["BLACK", "JACK", "POT"], ["ARM", "PIT", "FALL"]]
};
