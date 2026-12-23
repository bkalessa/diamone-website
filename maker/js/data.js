// Everything a client can choose, and the ready-made styles that start a design.
const D = {};
D.DEFAULT = {type: "ring", base: "", design: "none", setting: "claw4", layout: "single", cut: "round", stone: "wd", ct: 1.2, cut2: "pear", stone2: "wd", accent: "wd", accent2: "wd", sides: "none", sideStone: "wd", band: "soft", bandW: 2.2, bandStones: "none", cover: "half", metal: "yg", head: "same", finish: "polished", size: 6.5, chain: "cable", chainW: .8, hang: "loop", len: 45, wrist: "M", drop: "M", mix: "one", match: "none", matchStones: "row", eng: "", grams: 0, unsure: 0};
D.TYPES = {ring: "Rings", earrings: "Earrings", necklace: "Necklaces", bracelet: "Bracelets"};
D.ONE = {ring: "ring", earrings: "earrings", necklace: "necklace", bracelet: "bracelet"};
D.BASE = {
  earrings: {stud: "Studs", drop: "Drops", double: "Two-stone drops", line: "Line drops", chandelier: "Chandelier", climber: "Climbers", huggie: "Huggies with drop", hoop: "Hoops", hoopfront: "Front hoops"},
  necklace: {pendant: "Pendant", toi: "Two-stone pendant", trio: "Three-stone drop", bar: "Bar pendant", curve: "Curved row", lariat: "Lariat", station: "Stones along chain", riviera: "Rivière", graduated: "Graduated rivière", collar: "Collar"},
  bracelet: {bangle: "Bangle", cuff: "Open cuff, two stones", tennis: "Tennis", tennis2: "Double tennis", chain: "Chain bracelet", station: "Five-stone chain"}
};
D.LAYOUT = {single: "One stone", ew: "Sideways stone", toi: "Two stones", none: "Band only"};
D.DESIGN = {none: "Stone only", hidden: "Hidden halo", halo: "Halo", double: "Double halo", scallop: "Scalloped halo", ballerina: "Ballerina", petals: "Petals", blossom: "Blossom", starburst: "Starburst", snow: "Snowflake", cluster: "Cluster", crescent: "Crescent moon", clover: "Clover", butterfly: "Butterfly"};
D.SETTING = {claw4: "Four claws", claw6: "Six claws", double: "Double claws", compass: "Compass claws", bezel: "Bezel", cathedral: "Cathedral"};
D.SIDES = {none: "None", same: "Three-stone", round: "Rounds", pear: "Pears", trillion: "Trillions", baguette: "Baguettes", halfmoon: "Squares", grad: "Graduated", leaves: "Leaves"};
D.BAND = {soft: "Classic", flat: "Flat", knife: "Knife edge", dome: "Domed", taper: "Tapered", cigar: "Wide", split: "Split", cross: "Twist", double: "Double", triple: "Triple", bypass: "Bypass", rope: "Rope", vine: "Vine", beaded: "Beaded", signet: "Signet"};
D.BSTONES = {none: "Plain", row: "Pavé", rows: "Wide pavé", shared: "Claw-set", channel: "Channel", bagu: "Baguettes", marq: "Marquise", dots: "Scattered"};
D.COVER = {third: "Shoulders", half: "Half way", full: "All around"};
D.CHAIN = {cable: "Cable", snake: "Snake", rope: "Rope", paper: "Paperclip", beads: "Beads", pearls: "Pearls", tennis: "Diamond line"};
D.HANG = {loop: "Hanging loop", fixed: "Fixed on both sides"};
D.MATCH = {none: "No band", single: "One band", double: "Two bands"};
D.CUTS = ["round", "oval", "cushion", "princess", "emerald", "asscher", "radiant", "pear", "marquise", "heart", "trillion", "baguette"];
D.WRIST = {S: "Small", M: "Medium", L: "Large", XL: "Extra large"};
D.DROP = {S: "Short", M: "Medium", L: "Long"};

const R = (n, o) => [n, "ring", o], E = (n, base, o) => [n, "earrings", {base, bandW: 2.4, ...o}], N = (n, base, o) => [n, "necklace", {base, ...o}], B = (n, base, o) => [n, "bracelet", {base, bandW: 4, chain: "cable", chainW: 1.3, ...o}];
D.STYLES = [
  R("Classic solitaire", {cut: "round", setting: "claw6", ct: 1.5, metal: "pt"}),
  R("Oval pavé", {cut: "oval", ct: 1.8, bandStones: "row", bandW: 2}),
  R("Hidden halo", {cut: "oval", ct: 2.2, design: "hidden", setting: "double", bandW: 1.9, metal: "wg"}),
  R("Cushion halo", {cut: "cushion", stone: "pd", ct: 1.6, design: "halo", bandStones: "row", bandW: 2, metal: "rg"}),
  R("Double halo", {cut: "cushion", stone: "yd", ct: 1.8, design: "double", bandStones: "row", metal: "wg", head: "yg", accent2: "wd"}),
  R("Emerald three-stone", {cut: "emerald", stone: "em", ct: 2.2, sides: "baguette", metal: "yg"}),
  R("Trilogy", {cut: "round", ct: 1.3, sides: "same", metal: "wg"}),
  R("Sapphire and trillions", {cut: "oval", stone: "sa", ct: 2.4, sides: "trillion", metal: "wg"}),
  R("Ruby and pears", {cut: "cushion", stone: "ru", ct: 2, sides: "pear", metal: "yg"}),
  R("Graduated shoulders", {cut: "round", ct: 1.4, sides: "grad", metal: "pt"}),
  R("Toi et moi", {layout: "toi", cut: "emerald", stone: "em", cut2: "pear", stone2: "wd", ct: 1.5, bandW: 2}),
  R("Toi et moi hearts", {layout: "toi", cut: "heart", stone: "pd", cut2: "oval", stone2: "wd", ct: 1.3, metal: "rg", bandStones: "row"}),
  R("Split shank", {cut: "radiant", ct: 2.2, band: "split", bandStones: "row", bandW: 2.8, metal: "wg"}),
  R("Twist", {cut: "round", ct: 1.2, band: "cross", bandStones: "row", bandW: 2.8, metal: "rg"}),
  R("Knife edge", {cut: "asscher", ct: 1.9, band: "knife", bandW: 2.6, metal: "pt"}),
  R("Cathedral", {cut: "princess", ct: 1.5, setting: "cathedral", bandW: 2.3, bandStones: "channel", metal: "wg"}),
  R("Bezel", {cut: "round", stone: "aq", ct: 1.8, setting: "bezel", band: "flat", bandW: 2.8, finish: "satin"}),
  R("Sideways marquise", {layout: "ew", cut: "marquise", stone: "tz", ct: 1.7, setting: "bezel", bandW: 2.1}),
  R("Sideways emerald", {layout: "ew", cut: "emerald", ct: 1.8, bandW: 2.2, bandStones: "row"}),
  R("Ballerina", {cut: "oval", stone: "ru", ct: 1.8, design: "ballerina", bandW: 2.2, metal: "wg"}),
  R("Flower petals", {cut: "round", stone: "yd", ct: .9, design: "petals", bandW: 2, metal: "yg"}),
  R("Blossom", {cut: "round", stone: "ysa", ct: .5, design: "blossom", accent: "pd", bandW: 1.9, metal: "rg"}),
  R("Starburst", {cut: "round", stone: "sa", ct: .9, design: "starburst", band: "taper", metal: "wg"}),
  R("Snowflake", {cut: "round", ct: .5, design: "snow", bandW: 1.8, metal: "wg"}),
  R("Cluster", {cut: "oval", stone: "pt", ct: 1.8, design: "cluster", accent2: "psa", bandW: 1.9, metal: "rg"}),
  R("Butterfly", {cut: "round", stone: "psa", ct: .6, design: "butterfly", bandW: 1.9, metal: "wg"}),
  R("Clover", {cut: "round", stone: "ts", ct: 1, design: "clover", bandW: 1.9}),
  R("Vine and leaves", {cut: "pear", stone: "mo", ct: 1.8, sides: "leaves", band: "vine", bandW: 3, metal: "rg"}),
  R("Rope", {cut: "round", stone: "ga", ct: 1.4, setting: "bezel", band: "rope", bandW: 2.7}),
  R("Pearl", {stone: "pl", ct: 5, design: "none", bandStones: "row", bandW: 2.1}),
  R("Pearl halo", {stone: "tp", ct: 6, design: "halo", accent: "wd", bandW: 2.2, metal: "wg"}),
  R("Black diamond", {cut: "cushion", stone: "bd", ct: 2.4, design: "halo", metal: "bk", bandStones: "row"}),
  R("Bypass", {cut: "pear", stone: "pa", ct: 1.3, band: "bypass", bandStones: "row", bandW: 2.6, metal: "wg"}),
  R("Eternity", {layout: "none", band: "flat", bandStones: "shared", cover: "full", bandW: 2.6, metal: "pt"}),
  R("Baguette eternity", {layout: "none", band: "flat", bandStones: "bagu", cover: "full", bandW: 4, metal: "wg"}),
  R("Marquise eternity", {layout: "none", band: "flat", bandStones: "marq", cover: "full", bandW: 3, metal: "rg"}),
  R("Wide pavé band", {layout: "none", band: "dome", bandStones: "rows", cover: "half", bandW: 7}),
  R("Scattered stars", {layout: "none", band: "flat", bandStones: "dots", cover: "full", bandW: 5, finish: "satin"}),
  R("Triple stack", {layout: "none", band: "triple", bandStones: "row", cover: "full", bandW: 4}),
  R("Hammered band", {layout: "none", band: "dome", bandW: 6, finish: "hammered"}),
  R("Men's signet", {cut: "cushion", stone: "bd", ct: 1.6, setting: "bezel", band: "signet", bandW: 4.4, size: 10}),
  R("Men's brushed band", {layout: "none", band: "flat", bandW: 7, finish: "brushed", bandStones: "none", size: 10, metal: "pt"}),

  E("Round studs", "stud", {ct: 1, metal: "wg"}),
  E("Halo studs", "stud", {cut: "cushion", stone: "sa", ct: 1.3, design: "halo", metal: "wg"}),
  E("Flower studs", "stud", {cut: "round", stone: "yd", ct: .5, design: "petals"}),
  E("Blossom studs", "stud", {cut: "round", stone: "wd", ct: .35, design: "blossom", accent: "pd", metal: "rg"}),
  E("Snowflake studs", "stud", {ct: .4, design: "snow", metal: "wg"}),
  E("Butterfly studs", "stud", {ct: .5, stone: "pa", design: "butterfly", metal: "wg"}),
  E("Clover studs", "stud", {ct: .7, stone: "em", design: "clover"}),
  E("Moon studs", "stud", {ct: .4, stone: "sa", design: "crescent", metal: "wg"}),
  E("Pearl studs", "stud", {stone: "pl", ct: 5, design: "none"}),
  E("Pear drops", "drop", {cut: "pear", stone: "em", ct: 2.6, design: "halo"}),
  E("Emerald cut drops", "drop", {cut: "emerald", stone: "aq", ct: 3, metal: "wg"}),
  E("Pearl drops", "drop", {stone: "gp", ct: 6}),
  E("Heart drops", "double", {cut: "heart", stone: "ru", cut2: "round", stone2: "wd", ct: 1.8, metal: "wg"}),
  E("Line drops", "line", {cut: "pear", stone: "wd", ct: 1.6, metal: "wg"}),
  E("Chandelier", "chandelier", {cut: "oval", stone: "tz", cut2: "pear", stone2: "tz", ct: 1.2, metal: "wg"}),
  E("Climbers", "climber", {cut: "round", ct: .6, metal: "rg"}),
  E("Huggies with drop", "huggie", {cut: "pear", stone: "pt", ct: 1.6, bandStones: "row", cover: "full", metal: "rg"}),
  E("Pavé hoops", "hoopfront", {bandStones: "row", cover: "full", bandW: 2.6}),
  E("Twisted hoops", "hoopfront", {band: "rope", bandW: 4}),
  E("Hoops with stone", "hoop", {ct: 1, bandW: 2.2, bandStones: "row", cover: "full", metal: "wg"}),

  N("Solitaire pendant", "pendant", {ct: 1.5, metal: "wg"}),
  N("Halo pendant", "pendant", {cut: "pear", stone: "sa", ct: 2.2, design: "halo", metal: "wg"}),
  N("Bezel pendant", "pendant", {cut: "oval", stone: "ci", ct: 2.5, setting: "bezel", chain: "snake"}),
  N("Ballerina pendant", "pendant", {cut: "emerald", stone: "em", ct: 2, design: "ballerina"}),
  N("Flower pendant", "pendant", {ct: .7, stone: "yd", design: "petals"}),
  N("Starburst pendant", "pendant", {ct: .9, stone: "ru", design: "starburst", metal: "wg"}),
  N("Butterfly pendant", "pendant", {ct: .8, stone: "psa", design: "butterfly", metal: "rg"}),
  N("Clover pendant", "pendant", {ct: 1.2, stone: "ts", design: "clover"}),
  N("Moon pendant", "pendant", {ct: .7, stone: "tz", design: "crescent", metal: "wg"}),
  N("Heart pendant", "pendant", {cut: "heart", stone: "ru", ct: 2.4, design: "halo", metal: "rg"}),
  N("Two-stone pendant", "toi", {cut: "pear", stone: "em", cut2: "oval", stone2: "wd", ct: 1.6}),
  N("Three-stone drop", "trio", {cut: "pear", stone: "pd", cut2: "oval", stone2: "wd", ct: 2, metal: "rg"}),
  N("Bar pendant", "bar", {cut: "emerald", stone: "sa", ct: 1, chain: "paper"}),
  null, // keeps the numbers of the styles after it
  N("Lariat", "lariat", {cut: "pear", stone: "wd", ct: 1.8, chain: "snake"}),
  N("Stones along chain", "station", {ct: .8, setting: "bezel", stone: "wd"}),
  N("Rivière", "riviera", {ct: .35, metal: "wg"}),
  N("Emerald cut rivière", "riviera", {cut: "emerald", stone: "em", ct: .7, mix: "alt"}),
  N("Graduated rivière", "graduated", {cut: "round", stone: "wd", ct: 2.6, metal: "pt"}),
  N("Pearl strand", "pendant", {chain: "pearls", chainW: 1.7, cut: "cushion", stone: "ru", ct: 2, design: "halo", accent: "wd"}),
  N("Collar with drop", "collar", {cut: "pear", stone: "em", ct: 3, bandW: 4}),
  N("Pavé collar", "collar", {layout: "none", bandStones: "row", cover: "half", bandW: 4, metal: "wg"}),

  B("Open cuff", "cuff", {cut: "pear", stone: "em", cut2: "emerald", stone2: "wd", ct: 2, bandW: 3.4}),
  B("Pavé cuff", "cuff", {cut: "round", stone: "yd", cut2: "round", stone2: "wd", ct: 1.5, bandStones: "row", metal: "wg", bandW: 3.6}),
  B("One-stone bangle", "bangle", {cut: "oval", stone: "sa", ct: 2.6, design: "halo", metal: "wg"}),
  B("Flower bangle", "bangle", {ct: 1, stone: "yd", design: "petals", bandW: 3.4}),
  B("Pavé bangle", "bangle", {layout: "none", bandStones: "rows", band: "flat", bandW: 5, cover: "half", metal: "rg"}),
  B("Rope bangle", "bangle", {layout: "none", band: "rope", bandW: 6}),
  B("Twist bangle", "bangle", {layout: "none", band: "cross", bandStones: "row", bandW: 5, metal: "wg"}),
  B("Baguette bangle", "bangle", {layout: "none", band: "flat", bandStones: "bagu", accent: "em", bandW: 5}),
  B("Hammered cuff bangle", "bangle", {layout: "none", band: "dome", finish: "hammered", bandW: 12}),
  B("Tennis", "tennis", {ct: .25, metal: "wg"}),
  B("Emerald cut tennis", "tennis", {cut: "emerald", stone: "wd", ct: .6, accent: "sa", mix: "alt", metal: "wg"}),
  B("Oval tennis", "tennis", {cut: "oval", stone: "ru", ct: .5, layout: "ew"}),
  B("Double tennis", "tennis2", {ct: .15, stone: "wd", metal: "yg"}),
  B("Chain with stone", "chain", {cut: "marquise", stone: "pa", ct: 1.6, metal: "wg"}),
  B("Paperclip with moon", "chain", {ct: .6, stone: "sa", design: "crescent", chain: "paper", chainW: 1.5}),
  B("Five-stone chain", "station", {ct: 1.2, setting: "bezel", stone: "am", mix: "one"}),
  // new styles go last: the number of a style is also the number of its picture
  N("Fixed bezel pendant", "pendant", {ct: .15, stone: "sa", setting: "bezel", hang: "fixed", chainW: .6, metal: "wg"}),
  R("Pear solitaire", {cut: "pear", ct: 1.8, bandW: 1.8, metal: "yg"}),
  R("Heart halo", {cut: "heart", stone: "ru", ct: 1.8, design: "halo", bandStones: "row", bandW: 2, metal: "wg"}),
  R("Marquise halo", {cut: "marquise", stone: "aq", ct: 1.6, design: "halo", bandW: 2, metal: "yg"}),
  E("Bezel studs", "stud", {ct: .6, stone: "em", setting: "bezel", metal: "yg"}),
  E("Sapphire halo drops", "drop", {cut: "oval", stone: "sa", ct: 2, design: "halo", metal: "wg"}),
  N("Fixed halo pendant", "pendant", {ct: .7, design: "halo", hang: "fixed", chainW: .6, metal: "wg"}),
  N("Sideways emerald pendant", "pendant", {cut: "emerald", stone: "em", ct: 1.2, layout: "ew", hang: "fixed", chainW: .6}),
  N("Sideways marquise pendant", "pendant", {cut: "marquise", stone: "aq", ct: .8, layout: "ew", setting: "bezel", hang: "fixed", chainW: .6, metal: "wg"}),
  N("Fixed butterfly", "pendant", {ct: .5, stone: "psa", design: "butterfly", hang: "fixed", chainW: .6, metal: "rg"}),
  N("Fixed pearl", "pendant", {stone: "pl", ct: 3, hang: "fixed", chainW: .6}),
  N("Curved row", "curve", {ct: .3, chainW: .7, metal: "wg"}),
  B("Bezel chain bracelet", "chain", {ct: .3, stone: "sa", setting: "bezel", chainW: .9, metal: "wg"}),
  B("Butterfly chain bracelet", "chain", {ct: .4, stone: "pd", design: "butterfly", chainW: .9, metal: "rg"})
].map((x, i) => x && ({id: i, name: x[0], type: x[1], s: {...D.DEFAULT, type: x[1], ...x[2]}})).filter(Boolean);

// families, so the styles can be browsed in groups
D.FAMILIES = {
  ring: {"One stone": /^(Classic solitaire|Oval pavé|Split shank|Twist|Knife edge|Cathedral|Bezel|Sideways|Pear solitaire|Rope|Pearl$|Bypass)/, "Halo": /halo|Ballerina|Black diamond|Cluster/i, "Several stones": /three-stone|Trilogy|trillions|pears|shoulders|Toi/, "Flowers and nature": /Flower|Blossom|Starburst|Snowflake|Butterfly|Clover|Vine/, "Bands": /ternity|Wide pavé|Scattered|Triple|Hammered/, "Men's": /^Men/},
  earrings: {"Studs": /studs/, "Drops": /drops?$|Chandelier/i, "Hoops and climbers": /hoops|Huggies|Climbers/i},
  necklace: {"Pendants": /^(Solitaire|Halo|Bezel|Fixed bezel|Ballerina|Two-stone) pendant/, "Symbols": /Flower|Starburst|[Bb]utterfly|Clover|Moon|Heart/, "Long drops": /Three-stone|Bar|Lariat/, "Collars and rivières": /rivière|collar|strand|along/i},
  bracelet: {"Bangles": /bangle/, "Cuffs": /^(Open|Pavé) cuff/, "Tennis": /tennis/i, "Chains": /chain|Paperclip/i}
};
D.STYLES.forEach(s => { s.fam = Object.keys(D.FAMILIES[s.type]).find(f => D.FAMILIES[s.type][f].test(s.name)) || Object.keys(D.FAMILIES[s.type])[0]; });
D.STONE_GROUPS = {"Diamonds": ["wd", "yd", "pd", "bld", "gd", "cd", "bd"], "Sapphire, ruby, emerald": ["sa", "psa", "ysa", "pad", "ru", "em"], "Coloured stones": ["ts", "tz", "aq", "mo", "pt", "pa", "ga", "ci", "am", "pe", "to"], "Pearls": ["pl", "tp", "gp"]};
