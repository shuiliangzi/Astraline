/* Original harbour lessons, prompt choices, local narration keys and species for the English voyage. */
const WordHarborData = (() => {
  "use strict";
  const rows = [
    ["boat","船","The boat is on the water.","⛵","net bucket flag"],
    ["net","网","Bring the net to the boat.","🥅","boat bucket flag"],
    ["rod","钓竿","Hold the rod with both hands.","🎣","rope net hook"],
    ["rope","绳","Tie the rope to the boat.","🪢","rod bucket shell"],
    ["hook","鱼钩","There is a hook on the line.","🪝","net flag map"],
    ["bucket","桶","Put some water in the bucket.","🪣","boat net rock"],
    ["flag","旗","The flag moves in the wind.","🚩","map shell rope"],
    ["map","地图","Look at the map of the bay.","🗺️","net rod rock"],
    ["rock","岩石","A gull is standing on the rock.","🪨","bucket flag shell"],
    ["shell","贝壳","I found a shell by the sea.","🐚","rock hook boat"],
    ["cast","抛投","Cast the line into the bay.","🎣 ↗ 🌊","reel look lift"],
    ["reel","收线","Reel in the line slowly.","🎣 ⟲ 🐟","cast stop push"],
    ["pull","拉","Pull the rope towards you.","🧍 ⬅ 🪢","push lift look"],
    ["push","推","Push the boat away.","🧍 ➡ ⛵","pull turn listen"],
    ["stop","停下","Stop when you see the flag.","✋ 🛑","turn lower cast"],
    ["turn","转动","Turn the wheel to the left.","🖐️ ⟳ 🛞","stop listen pull"],
    ["lift","提起","Lift the bucket out of the water.","🪣 ⬆️","lower stop reel"],
    ["lower","放低","Lower the bucket into the water.","🪣 ⬇️","lift push cast"],
    ["look","看","Look at the boat near the rocks.","👀 → ⛵","listen stop turn"],
    ["listen","听","Listen to the waves.","👂 🎵 🌊","look pull reel"],
    ["river","河流","The river runs past the trees.","🏞️","ocean leaf bird"],
    ["lake","湖泊","The lake is still this morning.","🏞️💧","island flower fish"],
    ["ocean","海洋","The ocean is home to many fish.","🌊","tree bird turtle"],
    ["island","岛屿","We can see an island from the boat.","🏝️","leaf fish river"],
    ["tree","树","A tree grows beside the river.","🌳","flower turtle lake"],
    ["leaf","叶子","A leaf floats on the water.","🍃","bird river ocean"],
    ["flower","花","A flower opens in the sun.","🌸","fish lake island"],
    ["bird","鸟","A bird rests on the branch.","🐦","turtle ocean tree"],
    ["fish","鱼","A fish swims under our boat.","🐟","river island leaf"],
    ["turtle","龟","The turtle rests on a rock.","🐢","lake tree flower"],
    ["beach","海滩","The beach is warm today.","🏖️","sun wind storm"],
    ["sand","沙子","The sand feels soft under my feet.","🏖️👣","cloud snow wave"],
    ["sun","太阳","The sun shines over the bay.","☀️","rain storm sky"],
    ["cloud","云","A cloud moves across the sky.","☁️","wind wave beach"],
    ["rain","雨","The rain makes rings on the lake.","🌧️","snow sky sand"],
    ["wind","风","The wind moves the little flag.","💨","storm beach sun"],
    ["snow","雪","The snow covers the mountain.","❄️","wave sand cloud"],
    ["storm","暴风雨","We stay inside during the storm.","⛈️","sky sun rain"],
    ["wave","海浪","A wave rolls onto the beach.","🌊🏖️","beach cloud wind"],
    ["sky","天空","The sky turns pink at sunset.","🌌","sand rain snow"],
    ["red","红色","The red flag is easy to see.","🔴","green one three"],
    ["blue","蓝色","The blue boat is near the shore.","🔵","yellow two four"],
    ["green","绿色","A green leaf lands on the deck.","🟢","white three five"],
    ["yellow","黄色","The yellow flower faces the sun.","🟡","one four red"],
    ["white","白色","A white cloud floats above us.","⚪","two five blue"],
    ["one","一","I see one fish in the water.","1️⃣","three red green"],
    ["two","二","There are two shells in my hand.","2️⃣","four blue yellow"],
    ["three","三","We count three birds on the pier.","3️⃣","five green white"],
    ["four","四","My boat has four blue seats.","4️⃣","red yellow one"],
    ["five","五","I can see five stars above the lake.","5️⃣","blue white two"],
    ["watch","观看","Watch the float on the water.","👀🎣","wash help write"],
    ["count","数数","Count the fish in the picture.","🔢","wait read draw"],
    ["wash","清洗","Wash your hands before lunch.","🧼","share write smile"],
    ["wait","等待","Wait for your turn on the pier.","⌛","help draw watch"],
    ["share","分享","Share the book with your friend.","🤲📖","read smile count"],
    ["help","帮助","Help your friend carry the bag.","🤝","write watch wash"],
    ["read","阅读","Read the words on the card.","📖","draw count wait"],
    ["write","书写","Write the name in your notebook.","✍️","smile wash share"],
    ["draw","画画","Draw a fish with your pencil.","✏️🐟","watch wait help"],
    ["smile","微笑","Smile for our photo by the river.","😊","count share read"]
  ];
  const words = Object.fromEntries(rows.map(([id,meaning,line,icon,distractors]) =>
    [id,{id,meaning,line,icon,distractors:distractors.split(" ")}]));
  const lessons = {
    port:{title:"港口里的十样东西", subtitle:"港湾名词", words:rows.slice(0,10).map(row=>row[0])},
    motions:{previous:"port",title:"海面上的动作", subtitle:"出海动词", words:rows.slice(10,20).map(row=>row[0])},
    nature:{previous:"motions",title:"沿河寻找自然伙伴",subtitle:"海洋与自然",words:rows.slice(20,30).map(row=>row[0])},
    weather:{previous:"nature",title:"海滩上的天气日记",subtitle:"海滩与天气",words:rows.slice(30,40).map(row=>row[0])},
    colors:{previous:"weather",title:"用颜色和数字画海湾",subtitle:"颜色与数字",words:rows.slice(40,50).map(row=>row[0])},
    habits:{previous:"colors",title:"小小观察员的一天",subtitle:"观察与好习惯",words:rows.slice(50,60).map(row=>row[0])}
  };
  const fish = {
    mullet:{cm:[20,80],name:"鲻鱼",tier:0,price:9,legacyPrice:5,color:"#73988e"},
    bream:{cm:[15,45],name:"黑鲷",tier:0,price:9,legacyPrice:5,color:"#688a9a"},
    bass:{cm:[25,85],name:"花鲈",tier:1,price:15,color:"#59968a"},
    seabream:{cm:[20,75],name:"真鲷",tier:1,price:18,color:"#d68a72"},
    amberjack:{cm:[35,115],name:"黄条鰤",tier:2,price:50,color:"#d7ae5b"},
    mackerel:{cm:[16,42],name:"鲐鱼",tier:0,price:9,legacyPrice:5,color:"#50848a"},
    sardine:{cm:[10,22],name:"远东拟沙丁鱼",tier:0,price:9,legacyPrice:5,color:"#7494a3"},
    hairtail:{cm:[45,140],name:"带鱼",tier:1,price:16,color:"#a6b7c5"},
    gurnard:{cm:[12,35],name:"红娘鱼",tier:1,price:17,color:"#bf7258"},
    flounder:{cm:[25,80],name:"牙鲆",tier:1,price:18,color:"#9b8e67",deep:true},
    filefish:{cm:[10,26],name:"丝背细鳞鲀",tier:0,price:9,legacyPrice:5,color:"#9d995a"},
    spanish:{cm:[40,95],name:"蓝点马鲛",tier:2,price:50,color:"#63879a"},
    anchovy:{cm:[6,14],name:"日本鳀",tier:0,price:9,legacyPrice:5,color:"#9eafbb"},
    greenling:{cm:[15,40],name:"六线鱼",tier:1,price:15,color:"#96834f",deep:true}
  };
  // Observation prompts refer to the features visible on the accompanying specimen art.
  const fieldNotes={
    mullet:["Mullet","先看钝圆的头和小嘴，再顺着体侧的细纹找到分叉的尾巴。两枚背鳍之间留着一段空隙。"],
    bream:["Black sea bream","身子侧扁，背部高高拱起。沿着深灰色背脊往后看，可以找到一排硬刺。"],
    bass:["Spotted sea bass","嘴大，身子比黑鲷修长。找找背部的黑点，再看看它们和真鲷身上的亮点有什么不同。"],
    seabream:["Red sea bream","粉红色的背部渐渐过渡到银白的腹部。放大看鳞片，再沿着背鳍数一数前面的尖刺。"],
    greenling:["Greenling","斑驳的体色像一块长了海藻的礁石。长背鳍几乎一路延伸到尾部，装上沉水拟饵可以在游戏里找到它。"],
    amberjack:["Yellowtail","从眼睛向尾巴看，有一道暖黄色的线。细细的尾柄突然分成两叉，像一把张开的剪刀。"],
    mackerel:["Chub mackerel","青绿色的背上排列着波浪状暗纹，到了银白的肚皮就淡下去。和蓝点马鲛并排看，一个像水波，一个像墨点。"],
    sardine:["Japanese sardine","银亮的身体侧面排着一列深色小圆点。你能从鳃盖后面一路找到最靠近尾巴的那个点吗？"],
    hairtail:["Ribbonfish","身子又扁又长，像一条银带。沿着细长的背鳍往后看，尾端慢慢收成细丝。"],
    gurnard:["Gurnard","红色的大头很显眼，胸鳍展开像一把有颜色的扇子。胸鳍下面还能找到几根分开的细鳍条。"],
    flounder:["Olive flounder","身子扁平，两个眼睛长在同一侧。找找褐色皮肤上的斑点，再看看身体上下两边长长的鳍。游戏里要用沉水拟饵寻找。"],
    filefish:["Threadsail filefish","小嘴向前突出，头顶有一根醒目的硬刺。身体像一片宽叶子，尾鳍则像一把小扇子。"],
    spanish:["Japanese Spanish mackerel","吻部尖，身子修长，侧面散布着一排排深色斑点。看完尖尖的头，再找找尾巴前方细小的鳍。"],
    anchovy:["Japanese anchovy","体形细小，背部偏蓝，身体两侧像两条银带。注意它的嘴，嘴角一直向眼睛后方延伸。"]
  };
  const tiers = ["常见","罕见","典藏"];
  const defaultSkin="classic_cyan";
  const validSkinId=id=>typeof id==="string"&&/^[a-z][a-z0-9_]{0,39}$/.test(id);
  // Paint and spring response are cosmetic. Shop prices and catch probabilities live in gear.
  const rods={
    bamboo:{colors:["#56432d","#ac844e","#edd5a0"],wrap:"#64492e",tip:"#f5bb69",spring:1,reel:false},
    coastal:{colors:["#174e57","#389798","#f3ce84"],wrap:"#c79b51",tip:"#f9dc93",spring:.80,reel:true},
    carbon:{colors:["#30383a","#708692","#cedde3"],wrap:"#b47c58",tip:"#d6ee94",spring:.86,reel:true},
    starlight:{colors:["#383651","#776caa","#d4cef9"],wrap:"#ddb875",tip:"#faf3b4",spring:.74,reel:true}
  };
  const gear = {
    basic:{name:"竹节手竿",finish:"bamboo",kind:"rod",price:0,bonus:0},
    coastal:{name:"海风手竿",finish:"coastal",kind:"rod",price:25,bonus:8},
    rice:{name:"基础饵",kind:"bait",price:0,bonus:0},
    shrimp:{name:"鲜虾饵",kind:"bait",price:15,units:5,bonus:8},
    radar:{name:"图鉴雷达饵",kind:"bait",price:28,units:5,bonus:0},
    giant:{name:"巨物星辉饵",kind:"bait",price:40,units:5,bonus:0},
    surface:{name:"通用拟饵",kind:"lure",price:0,bonus:0},
    sinking:{name:"沉水拟饵",kind:"lure",price:18,bonus:0}
  };
  const museum=typeof module!=="undefined"&&module.exports?require("./museum-data.js"):HarborMuseum;
  museum.populate(fish,fieldNotes);
  const skins={
    classic_cyan:{name:"晴山新中式",price:0,stance:"sit"},blossom:{name:"春江桃花汉服",price:80,stance:"sit"},
    sailor:{name:"海风阳光水手装",price:60,stance:"stand"},arctic_warm:{name:"雪夜保暖冬装",price:0,stance:"stand"}
  };
  // Regional loaner outfits never confer a permanent wardrobe purchase.
  function outfit(world,choice){
    if(world==="fjord")return "arctic_warm";
    if(world==="coral"||world==="amazon")return choice==="arctic_warm"?"arctic_warm":"sailor";
    return skins[choice]?.stance==="sit"?choice:defaultSkin;
  }
  function appearance(x){
    if(museum.worlds[x.world]?.ice)return {id:"arctic_warm",field:false};
    const stand=["coral","amazon","fjord"].includes(x.world),preferred=stand?x.standSkin:x.sitSkin;
    const id=outfit(x.world,preferred||x.skinId);
    return {id,field:x.world==="amazon"&&id==="sailor"&&!x.ownedSkins?.includes("sailor")};
  }
  // Paired seated cast and retrieval use the same timing in both lake cameras.
  const seatedCycle=world=>world==="bay"||world==="maple"||world==="lijiang"||world==="huizhou";
  // Opt in by scene AND calibrated outfit. Other standing costumes still use the original cels.
  const standingCycle=(world,skin)=>world==="fjord"?skin==="arctic_warm":(world==="coral"||world==="amazon")&&skin==="sailor";
  return {skins,outfit,appearance,seatedCycle,standingCycle,worlds:museum.worlds,words,lessons,fish,fieldNotes,tiers,gear,rods,defaultSkin,validSkinId};
})();
if(typeof module!=="undefined" && module.exports) module.exports=WordHarborData;
