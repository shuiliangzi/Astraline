/* Museum labels, observation prompts and permanent expeditions for the English field guide. */
const HarborMuseum=(()=>{
  const worlds={
    bay:{water:"salt",name:"晨潮海湾",english:"Morning Tide Bay",price:0,open:true,plate:""},maple:{water:"fresh",name:"枫叶星湖",english:"Maple Star Lake",price:80,open:true,plate:"watercolor/maple-"},
    coral:{water:"salt",name:"珊瑚梦幻堡礁",english:"Coral Wonderland",price:150,open:true,plate:"watercolor/coral-"},fjord:{water:"salt",name:"极光深蓝峡湾",english:"Aurora Deep Fjord",price:220,open:true,plate:"watercolor/fjord-",night:true},amazon:{water:"fresh",name:"亚马逊奇幻雨林河",english:"Amazon Mystic River",price:300,open:true,plate:"watercolor/amazon-"},
    lijiang:{"previous":"maple","water": "fresh", "name": "漓江烟雨 · 一叶扁舟", "english": "Misty Li River", "price": 120, "open": true, "plate": "watercolor/lijiang-"},
    huizhou:{"previous":"lijiang","water": "fresh", "name": "徽州青石巷 · 烟雨月沼", "english": "Moon Pond", "price": 140, "open": true, "plate": "watercolor/huizhou-"},
    terrace:{"previous":"huizhou","water": "fresh", "name": "云上梯田 · 稻花镜湖", "english": "Mirror Terraces", "price": 160, "open": true, "plate": "watercolor/terrace-"},
    lotus:{"previous":"terrace","water": "fresh", "name": "老家荷塘 · 乡野炊烟", "english": "Village Lotus Pond", "price": 180, "open": true, "plate": "watercolor/lotus-"},
    chagan:{ice:true,previous:"lotus",water:"fresh",name:"查干湖雪原 · 冰洞冬捕",english:"Chagan Winter Lake",price:95,open:true,plate:"watercolor/chagan-"},
    baikal:{ice:true,previous:"chagan",water:"fresh",name:"贝加尔湖 · 蓝冰星泡",english:"Lake Baikal",price:110,open:true,plate:"watercolor/baikal-"}
  };
  // Measurements are specimen spans in cm; jellyfish use bell diameter and crabs use shell width.
  const additions={bay:[
    ["white_shark","大白鲨","Great White Shark",2,180,550,"鱼类","ɡreɪt waɪt ʃɑrk","大白鲨能感知猎物发出的微弱电信号。看它的鼻尖，感受器就藏在这些小孔里。","Tiny pores on the snout help this shark sense faint electric fields.","物理·电场","闭上眼睛也能定位，电信号给鲨鱼提供了哪种线索？"],
    ["dolphin","微笑瓶鼻海豚","Bottlenose Dolphin",2,180,380,"哺乳动物","ˈbɑtəlnoʊz ˈdɑlfɪn","瓶鼻海豚会发出短促的咔嗒声，再听回声判断物体的位置。它用肺呼吸，得浮上来换气。","A dolphin listens to echoes of its clicks and surfaces to breathe air.","物理·声波","面对远近两面墙发声，哪一声回音先回来？"],
    ["octopus","小短爪章鱼","Little Octopus",0,8,38,"头足类","ˈlɪtəl ˈɑktəpəs","章鱼有三颗心脏，其中两颗把血送往鳃。腕里也有丰富的神经，让吸盘能在石缝中灵巧地探索。","An octopus has three hearts. Nerves in its arms help its suckers explore.","数学·分工","三颗心脏中有两颗为鳃送血，这占总数的几分之几？"],
    ["squid","火箭小鱿鱼","Reef Squid",0,10,35,"头足类","rif skwɪd","鱿鱼把水吸进外套腔，再从漏斗喷出去。向后喷水，身体就像小火箭一样向前冲。","A squid jets water through its funnel and moves in the opposite direction.","物理·反冲力","松开吹鼓的气球，看看气流与气球朝哪两个方向运动。"],
    ["puffer","鼓气刺河豚","Pufferfish",1,12,48,"鱼类","ˈpʌfərfɪʃ","受到惊吓时，水里的刺鲀会吞水鼓起身体，原本贴伏的棘刺也随之竖起。","A threatened porcupinefish swallows water, making its spines stand out.","数学·体积变化","鼓起前后身体占据的空间变了，棘刺的数量也会变吗？"],
    ["moon_jelly","透明海月水母","Moon Jellyfish",1,8,35,"刺胞动物","mun ˈdʒɛlifɪʃ","透过海月水母的伞盖，常能看到四个马蹄形生殖腺。伞盖收缩一下，它就向前挪一点。","Four horseshoe-shaped organs often show through the pulsing bell.","数学·对称","绕着伞盖中心转四分之一圈，哪些形状又对齐了？"],
    ["turtle","呆萌绿海龟","Green Sea Turtle",1,45,115,"爬行动物","ɡrin si ˈtɝtəl","绿海龟用前肢划水，却必须浮到水面呼吸。许多成体会在海草床觅食。","Green turtles surface to breathe. Many adults graze on seagrass.","生物·食物网","海草床缩小，哪些在这里觅食的动物会受影响？"],
    ["seahorse","卷尾小海马","Seahorse",1,5,24,"鱼类","ˈsiˌhɔrs","海马爸爸用腹部育儿袋孵育小海马。它的卷尾像一只小手，可以缠住海草。","A male seahorse carries eggs in a pouch and gives birth to the young.","生物·繁育","海马哪一方提供卵，哪一方用育儿袋照顾它们？"],
    ["blue_crab","蓝钳招潮蟹","Blue Crab",0,8,22,"甲壳类","blu kræb","这位蓝钳明星的原型是蓝蟹。看看它后面那对桨状泳足，真正的招潮蟹没有这样一对小船桨。","The blue crab swims with paddle-shaped hind legs. It is a swimming crab.","物理·划水","比较细棒与扁桨，哪一种每次能推动更多水？"],
    ["bottle","港湾漂流瓶","Message Bottle",0,9,29,"海洋奇物","ˈmɛsɪdʒ ˈbɑtəl","密封瓶内留着空气，就可能漂在水面。风和表层洋流会把它带离出发的海岸。","A sealed bottle can float and travel with winds and surface currents.","地理·洋流","在地图上画一条沿岸流，想想一封海上来信可能在哪里靠岸。"],
  ],maple:[
    ["axolotl","呆萌六角恐龙","Axolotl",0,12,30,"两栖动物","ˈæksəlɑtəl","美西螈脑袋两侧长着羽毛状外鳃。即便长大，它通常也保留外鳃，还能再生受损的肢体。","Axolotls usually keep their feathery external gills as adults and can regrow limbs.","生物·再生","仔细观察它头两侧的分枝，这样的形状怎样增加接触水的面积？"],
    ["koi","锦绣红白锦鲤","Koi Carp",0,20,85,"鱼类","kɔɪ kɑrp","锦鲤是鲤鱼的观赏品系。嘴边的触须能帮助它在湖底寻找食物，每条鱼的红白斑纹也各有不同。","Koi use barbels near their mouths to explore the bottom for food.","美术·纹样","沿着背部描出红色斑块，再找一找两侧花纹是否完全对称。"],
    ["mussel","发光河蚌珍珠","Pearl Mussel",0,5,16,"淡水奇物","pɝl ˈmʌsəl","河蚌体内沉积的珍珠层会反射光，转一个角度，颜色也会变。这颗珍珠的亮意来自照在它身上的光。","Layers of nacre reflect light and give a pearl its changing sheen.","物理·光","关掉所有光源，一颗珍珠还能自己照亮蚌壳吗？"],
    ["eel","闪电电鳗","Electric Eel",1,45,190,"鱼类","ɪˈlɛktrɪk il","电鳗体内有许多排列整齐的电细胞。它能发出微弱电脉冲探路，也能以更强的放电制服猎物。","An electric eel uses weak pulses to sense its surroundings and stronger ones to stun prey.","物理·串联","想象一排小电池首尾相连，它们怎样一起发挥作用？"],
    ["fresh_jelly","桃花水母","Freshwater Jellyfish",1,1,2.5,"刺胞动物","ˈfrɛʃˌwɔtər ˈdʒɛlifɪʃ","桃花水母的透明小伞通常只有硬币大小。在淡水中，细触手能捕捉更小的浮游动物。","This tiny freshwater jelly catches zooplankton with tentacles around its bell.","数学·测量","用尺画出两厘米的圆，再与展图上的伞盖比较。"],
    ["otter","牵手小海獭","River Otter",1,65,135,"哺乳动物","ˈrɪvər ˈɑtər","这位湖中朋友的原型是北美河獭，它靠蹼足和长尾游泳。常被拍到仰漂牵手的是它住在海边的亲戚海獭。","River otters swim with webbed feet and strong tails. Sea otters are their ocean relatives.","生物·栖息地","比较河獭与海獭的游姿，再说说它们各自生活的水域。"],
    ["salmon","瀑布洄游大鲑鱼","King Salmon",2,45,140,"鱼类","kɪŋ ˈsæmən","帝王鲑在淡水孵化，通常游向海洋长大，再逆流回到淡水繁殖。沿途的急流是它归途的一部分。","King salmon hatch in freshwater and usually grow at sea before returning upstream to spawn.","地理·流域","从河口向上游追踪一条河，画出鲑鱼的归途。"]
  ],coral:[
    ["clownfish","霓虹小丑鱼","Clownfish",0,4,11,"鱼类","ˈklaʊnfɪʃ","小丑鱼穿梭在海葵的触手间。体表的黏液能帮助它和这位带刺的邻居一起生活。","A clownfish shelters among an anemone’s tentacles. A mucus coating helps protect its skin.","生物·共生","海葵为小丑鱼提供藏身处，小丑鱼又可能怎样帮助海葵？"],
    ["blue_tang","健忘蓝倒吊","Regal Blue Tang",0,8,30,"鱼类","ˈriɡəl blu tæŋ","钴蓝的身体像调色板，亮黄的尾巴特别醒目。尾柄两侧各藏着一枚尖刺，健忘则只是它在故事里的昵称。","A dark pattern crosses its blue sides. A sharp spine sits on either side of its tail base.","美术·对比色","遮住黄色尾巴再移开，你的目光先落在哪里？"],
    ["parrotfish","造沙鹦嘴鱼","Parrotfish",0,18,72,"鱼类","ˈpærətfɪʃ","许多鹦嘴鱼用喙状牙齿刮取礁石上的藻，也吞下一些碳酸钙。磨碎的颗粒排出后，便成了白沙的一部分。","Many parrotfish graze on reef surfaces and release fine grains of sand.","地理·沉积","一粒从礁石上磨下的沙，会怎样到达沙滩？"],
    ["flying_fish","海面滑翔飞鱼","Flying Fish",0,15,42,"鱼类","ˈflaɪɪŋ fɪʃ","飞鱼在水中靠尾巴加速。跃出水面后，它张开特别大的胸鳍，借着速度在空中滑翔。","Flying fish accelerate with their tails, then spread their pectoral fins to glide above the waves.","物理·滑翔","想象把纸飞机的机翼折小，滑行距离会怎样改变？"],
    ["cuttlefish","火焰小乌贼","Flamboyant Cuttlefish",0,4,12,"头足类","flæmˈbɔɪənt ˈkʌtəlˌfɪʃ","火焰乌贼能迅速改变皮肤上的色块。它还会用腕和腹侧的突起在海底慢慢挪步。","The flamboyant cuttlefish changes its skin patterns and can walk along the bottom.","美术·动态图案","从背部选三种颜色，排出一组由暗到亮的色带。"],
    ["compass","航海黄金罗盘箱","Sunken Compass",0,8,24,"航海奇物","ˈsʌŋkən ˈkʌmpəs","黄铜盒里的磁针能自由转动。船身换了方向，指针仍会顺着当地地磁场的方向排列。","A freely turning magnetic needle aligns with the local magnetic field as its case turns.","地理·方位","船从向北改为向东时，罗盘盒与磁针谁跟着船转？"],
    ["lionfish","羽毛狮子鱼","Lionfish",1,12,38,"鱼类","ˈlaɪənfɪʃ","狮子鱼的条纹把轮廓分成细碎的暗带。扇开的胸鳍能围拢猎物，背上的尖刺则带有毒腺。","A lionfish fans out its pectoral fins to corner prey. Its dorsal spines are venomous.","生物·结构与功能","找出宽大的胸鳍和尖细的背刺，分别猜猜它们的用途。"],
    ["leafy_dragon","翡翠叶海龙","Leafy Seadragon",1,18,35,"鱼类","ˈlifi ˈsiˌdræɡən","叶海龙生活在澳大利亚南部温带海域。那些叶片状附属物帮助它藏进海藻间，真正推动身体的是细小的鳍。","Leaf-like appendages camouflage this southern Australian fish. Small fins propel it.","生物·拟态","哪些部位像海藻的叶，哪些部位才是游泳用的鳍？"],
    ["mimic","变脸拟态章鱼","Mimic Octopus",1,18,60,"头足类","ˈmɪmɪk ˈɑktəpəs","拟态章鱼会改变条纹，也会收拢或展开细长的腕。游动时改变身体轮廓，能让它看上去像另一种海洋动物。","The mimic octopus changes its posture, movements and markings to resemble other animals.","美术·剪影","只改变腕的位置，能画出几种看似不同的剪影？"],
    ["sunfish","呆萌大翻车鱼","Ocean Sunfish",1,65,260,"鱼类","ˈoʊʃən ˈsʌnˌfɪʃ","翻车鱼的身体末端像被截平了一样。它主要靠高耸的背鳍和相对的臀鳍摆动，在开阔海域前进。","The ocean sunfish swims by moving its tall dorsal and anal fins. Its rounded rear edge helps it steer.","物理·推进","和用尾鳍左右摆动的鱼相比，它把推水的工作交给了哪里？"],
    ["hammerhead","霸气双髻鲨","Hammerhead Shark",2,150,480,"鱼类","ˈhæmərˌhɛd ʃɑrk","双髻鲨的眼睛长在锤形头部的两端。头部还分布着感受微弱电场的器官，可以帮助寻找猎物。","Eyes sit at the ends of a hammerhead’s wide head. Pores on the head help it detect electric fields.","数学·空间观察","如果双眼分得更开，从两边看同一物体会有什么差别？"],
    ["whale_shark","星空斑点鲸鲨","Whale Shark",2,300,1150,"鱼类","weɪl ʃɑrk","鲸鲨是现生最大的鱼，常把浮游生物和小鱼从水中滤出来。它身上的斑点排列可用来辨认个体。","Whale sharks filter small animals from the water. Their spot patterns help researchers identify individuals.","数学·图案匹配","选三个白点连成三角形，下次能从照片里认出同一条鲸鲨吗？"]
  ],fjord:[
    ["sea_angel","冰海海天使","Sea Angel",0,1,5,"腹足类","si ˈeɪndʒəl","海天使是一种游泳的海蛞蝓。两片像翅膀的结构由足演化而来，拍动时能带它穿过海水。","Sea angels are swimming sea slugs. Two wing-like parts of the foot beat to move them through the water.","生物·演化","蜗牛用足爬行，海天使的足怎样帮助它游泳？"],
    ["firefly_squid","蓝光萤火鱿","Firefly Squid",0,5,15,"头足类","ˈfaɪərˌflaɪ skwɪd","萤火鱿的腕端和身体上有细小的发光器。蓝色亮点来自它自身的发光反应，像一串会移动的星。","Tiny light organs on the arms and body of the firefly squid emit blue light.","物理·光源","珍珠反射外来的光，萤火鱿发出的蓝光来自哪里？"],
    ["blobfish","委屈水滴鱼","Blobfish",0,12,36,"鱼类","ˈblɑbˌfɪʃ","在深海原生环境里，水滴鱼的身体有柔软的组织，也有清楚的鱼形。人们熟悉的塌鼻形象来自被带到水面的标本。","In its deep-water habitat a blobfish has a recognizable fish shape. Its soft tissues look different at the surface.","物理·水压","一张在水面拍的标本照，能完整代表它在深海的样子吗？"],
    ["nautilus","螺旋壳鹦鹉螺","Nautilus",0,8,23,"头足类","ˈnɔtələs","鹦鹉螺住在螺旋外壳最外面的一间。后方隔成许多小室，气体与液体的比例会影响身体浮力。","A nautilus lives in the outermost chamber of its shell. Gas and liquid in the other chambers help regulate buoyancy.","数学·螺旋","用手指沿外壳绕一圈，离中心越来越远还是越来越近？"],
    ["batfish","红唇蝙蝠鱼","Red-Lipped Batfish",0,12,35,"鱼类","ˈrɛdˌlɪpt ˈbætˌfɪʃ","红唇蝙蝠鱼生活在东太平洋海底，鲜红的嘴唇十分醒目。它用特化的鳍支撑身体，像在海床上走路。","This eastern Pacific bottom-dweller has bright red lips and uses modified fins to walk over the seafloor.","生物·运动","把它的胸鳍和飞鱼的胸鳍相比较，哪一个更适合撑地？"],
    ["seal","冰海小海豹","Harbor Seal",0,75,185,"哺乳动物","ˈhɑrbər sil","港海豹潜水时可以闭合鼻孔。它灵敏的胡须能察觉游过的鱼留下的水流扰动。","Harbor seals close their nostrils underwater. Sensitive whiskers detect trails left by swimming fish.","物理·水流","即使鱼已游远，它身后的水会立刻恢复平静吗？"],
    ["dumbo","萌系小飞象章鱼","Dumbo Octopus",1,8,32,"头足类","ˈdʌmboʊ ˈɑktəpəs","小飞象章鱼头顶两侧像耳朵的结构其实是鳍。它可以拍动这对鳍，在深海中安静地游过。","The ear-like structures of a dumbo octopus are fins. It flaps them to swim in deep water.","语文·比喻","给这对鳍想一个新的比喻，再说出它真正的作用。"],
    ["king_crab","霸王帝王蟹","King Crab",1,35,145,"甲壳类","kɪŋ kræb","帝王蟹能看见三对长步足和一对大螯。还有一对小得多的附肢藏在身体后部，不容易从照片上数到。","A king crab shows three pairs of long walking legs and a pair of claws. A much smaller final pair stays tucked away.","数学·成对计数","只数看得见的长步足和螯，一共有几对？"],
    ["anglerfish","提灯深海鮟鱇鱼","Anglerfish",1,5,19,"鱼类","ˈæŋɡlərˌfɪʃ","雌性黑角鮟鱇的头上伸出一根像钓竿的鳍棘。末端发亮的小球在黑暗中引来好奇的猎物。","A female black seadevil carries a glowing lure on a modified spine in front of its mouth.","生物·适应","在日光难以到达的水层，一个亮点为什么容易被发现？"],
    ["oarfish","深海银龙皇带鱼","Oarfish",1,130,700,"鱼类","ˈɔrˌfɪʃ","皇带鱼有银带般的长身子，红色背鳍沿背部延伸。它能让背鳍像波浪一样起伏，身体本身却相对平稳。","The oarfish can swim by sending waves along its long red dorsal fin while its body stays relatively still.","物理·行波","把一根长绳的一端上下摆动，观察波峰沿哪个方向传播。"],
    ["giant_squid","深渊大王乌贼","Giant Squid",2,180,1100,"头足类","ˈdʒaɪənt skwɪd","大王乌贼有八条腕和两条格外长的捕食触腕。它的大眼睛能收集深水中稀少的光。","A giant squid has eight arms and two long feeding tentacles. Its large eyes collect faint light.","数学·比例","比较最长的触腕和外套膜，哪一段占总长的比例更大？"],
    ["narwhal","冰海独角鲸","Narwhal",2,230,510,"哺乳动物","ˈnɑrˌwɑl","独角鲸的长牙从上颌长出，通常是雄鲸的左侧牙齿伸得特别长。看似一圈圈缠绕的纹路，就在这枚牙的表面。","A narwhal’s tusk is a long tooth, usually the male’s upper left tooth. Its surface has a spiral pattern.","数学·螺旋线","从牙根向牙尖追踪一条纹路，它怎样围绕长轴前进？"]
  ],amazon:[
    ["tetra","霓虹灯鱼","Neon Tetra",0,2,4,"鱼类","ˈniˌɑn ˈtɛtrə","霓虹灯鱼来自南美。蓝色亮带沿着身体伸展，红色条纹则集中在体侧后半段。","A neon tetra has a bright blue stripe and a red stripe on the rear half of its body.","数学·分段","沿着侧线比一比，蓝带和红带哪一段更长？"],
    ["glass_cat","透明玻璃猫鱼","Glass Catfish",0,4,8,"鱼类","ɡlæs ˈkætˌfɪʃ","这位来自东南亚的访客身体近乎透明。隔着体侧就能看见脊柱，嘴边还有两条醒目的长须。","This Southeast Asian catfish has a translucent body that reveals its spine.","物理·透光","透明的身体和不透明的头部，分别让多少光透过去？"],
    ["guppy","彩尾孔雀鱼","Guppy",0,2,6,"鱼类","ˈɡʌpi","雄性孔雀鱼常有鲜艳的尾鳍，花纹各不相同。雌鱼生下的是已经会游动的幼鱼。","Male guppies often have colorful tails. Female guppies give birth to live young.","美术·配色","选两种尾鳍上的颜色，为它画一张观察卡。"],
    ["pleco","吸盘清道夫","Pleco Catfish",0,12,47,"鱼类","ˈplɛkoʊ ˈkætˌfɪʃ","它的口长在头部下方，能贴在水下表面刮食。体侧一行行骨板像贴身的小铠甲。","A pleco has a sucker-like mouth underneath its head and rows of bony plates along its sides.","生物·适应","嘴朝下时，在哪些表面取食最方便？"],
    ["archer","喷水神枪射水鱼","Archerfish",0,9,26,"鱼类","ˈɑrtʃərˌfɪʃ","来自亚洲和大洋洲一带的射水鱼会向水面外喷水。被水柱击落的昆虫会掉入水中，成为它的一餐。","Archerfish can knock insects from overhanging branches with jets of water.","物理·折射","隔着水面看枝头的昆虫，为什么瞄准它需要本领？"],
    ["leaf_fish","伪装枯叶鱼","Amazon Leaf Fish",0,4,10,"鱼类","ˈæməzɑn lif fɪʃ","侧扁的身体有枯叶的轮廓，下巴上的小突起又像叶柄。顺着缓流漂动时，它很容易混进落叶里。","The Amazon leaf fish resembles a dead leaf, complete with a stem-like projection on its chin.","美术·轮廓","把鱼和一片落叶画成剪影，找出它们最像的地方。"],
    ["piranha","红腹食人鱼","Red-Bellied Piranha",1,14,32,"鱼类","rɛd ˈbɛlid pɪˈrɑnə","红腹食人鱼有闪亮的鳞和橘红色腹部。它会吃鱼，也会吃无脊椎动物等其他食物。","Red-bellied piranhas eat fish and other foods, including invertebrates.","生物·食物网","画一条从小型水生动物指向红腹食人鱼的箭头。"],
    ["discus","七彩神仙鱼","Discus Fish",1,9,20,"鱼类","ˈdɪskəs fɪʃ","七彩神仙鱼从侧面看像一块圆盘。幼鱼会在父母身边游动，啄食亲鱼皮肤分泌的营养黏液。","Young discus fish feed on nutritious mucus from their parents’ skin.","数学·视角","从侧面与正面观察同一条鱼，它的宽度看起来一样吗？"],
    ["gar","史前鳄雀鳝","Alligator Gar",1,60,235,"鱼类","ˈæləˌɡeɪtər ɡɑr","这位北美来客有宽大的吻和菱形硬鳞。它有时会上浮吞一口空气，用能交换气体的鳔辅助呼吸。","This North American gar has hard diamond-shaped scales and can gulp air at the surface.","数学·几何","找出相邻的菱形鳞片，试着画出它们的排列方式。"],
    ["river_turtle","亚马逊巨河龟","Giant River Turtle",1,35,85,"爬行动物","ˈdʒaɪənt ˈrɪvər ˈtɝtəl","南美巨河龟在淡水里用带蹼的脚游泳。水位降低、沙洲露出时，雌龟会上岸挖巢产卵。","Giant South American river turtles swim with webbed feet and nest on exposed sandy banks.","地理·河流水位","如果沙洲一直淹在水下，河龟会少了哪种重要场所？"],
    ["arapaima","水中活化石巨骨舌鱼","Arapaima",2,75,270,"鱼类","ˌærəˈpaɪmə","巨骨舌鱼是亚马逊流域的大型淡水鱼。它会定期浮出水面吞空气，尾部附近的鳞片常带红边。","The arapaima surfaces regularly to breathe air. Many scales near its tail have reddish edges.","生物·呼吸","观察水面时，除了鱼鳍，还能留意什么迹象？"],
    ["pink_dolphin","粉红微笑河豚","Pink River Dolphin",2,120,255,"哺乳动物","pɪŋk ˈrɪvər ˈdɑlfɪn","这位展名带有「河豚」的伙伴是亚马逊河豚，也叫亚马逊河海豚。它用肺呼吸，以回声在浑水中寻找方向。","The Amazon river dolphin breathes air and uses echolocation to navigate murky water.","物理·回声","浑水挡住了视线，返回的声音还能告诉它什么？"]
  ]};
  const labels={
    mullet:["ˈmʌlɪt","Two separated dorsal fins rise above the striped flanks.","美术·线条","画出背鳍之间那段平滑的轮廓。"],
    bream:["blæk si brim","A row of spines guards the high back.","数学·形状","沿着背部画弧线，比较它与腹线的弧度。"],
    bass:["ˈspɑtɪd si bæs","Dark spots break up the long outline of this bass.","数学·分类","按大小把背部斑点分成两组。"],
    seabream:["rɛd si brim","Pink scales give way to a silvery belly.","美术·渐变","从背到腹调出三个连续的色阶。"],
    amberjack:["ˈjɛloʊteɪl","A yellow stripe runs toward a deeply forked tail.","物理·推进","观察尾鳍，想象它左右摆动如何推水。"],
    mackerel:["tʃʌb ˈmækərəl","Wavy stripes cover the blue-green back.","美术·纹理","用弯线画波纹，再用点画马鲛的花纹。"],
    sardine:["ˌdʒæpəˈniz sɑrˈdin","A row of small spots marks the silvery side.","数学·计数","从鳃盖开始数，怎样避免重复数同一个点？"],
    hairtail:["ˈrɪbənfɪʃ","The flat silver body tapers to a fine tip.","数学·比例","比一比身体长度和最宽处的宽度。"],
    gurnard:["ˈɡɝnərd","Separate fin rays sit below the broad pectoral fin.","美术·扇形","展开的胸鳍，让你想起什么形状？"],
    flounder:["ˈɑlɪv ˈflaʊndər","Both eyes sit on the same side of the flattened adult.","生物·适应","伏在底沙上时，眼睛在哪一面更方便观察？"],
    filefish:["ˈθrɛdseɪl ˈfaɪlfɪʃ","A prominent spine rises above the small projecting mouth.","语文·比喻","用一个比喻描述它叶片般的侧影。"],
    spanish:["ˌdʒæpəˈniz ˈspænɪʃ ˈmækərəl","Small finlets run toward the tail behind the spotted body.","生物·观察","找到尾部前的小鳍，再比较它们与背鳍的位置。"],
    anchovy:["ˌdʒæpəˈniz ˈæntʃoʊvi","A silvery stripe runs along each side of the small body.","物理·反光","转动一张银纸，观察亮带怎样随角度变化。"],
    greenling:["ˈɡrinlɪŋ","Mottled markings blend with the rocky bottom.","生物·保护色","想象它游过浅色沙地，斑纹还同样隐蔽吗？"]
  };
  // Guest exhibits are assigned to game routes; museum notes identify their natural habitat.
  additions.bay.push(
    ["goldspot_bream","金冠鱼","Goldspot Seabream",1,9,30,"鱼类","ˈɡoʊldspɑt ˈsiːbriːm","背鳍后方有一枚醒目的金斑。白天这些礁鱼常聚成群，夜里觅食小型底栖动物。","A golden spot marks the back of this reef fish. It often gathers in schools during the day.","美术·识别色","沿着鱼身画出条纹，再标出金斑的位置。"]
  );
  additions.maple.push(
    ["jewel_cichlid","红宝石鱼","Jewel Cichlid",1,6,14,"鱼类","ˈdʒuːəl ˈsɪklɪd","繁殖期的红宝石慈鲷会显出更鲜明的红色，亲鱼轮流守护卵和幼鱼。","Breeding jewel cichlids brighten in colour and guard their eggs and fry.","生物·育幼","找一找亲鱼守巢与鸟类护雏的相似之处。"],
    ["butterflyfish","非洲蝴蝶鱼","African Butterflyfish",1,5,13,"鱼类","ˈæfrɪkən ˈbʌtərflaɪfɪʃ","它常贴着水面等候昆虫。一对宽大的胸鳍平铺在两侧，像展开的蝴蝶翅。","It waits under the surface for insects with its winglike pectoral fins spread wide.","物理·表面","从水下观察水面上的影子，它会怎样移动？"],
    ["pulchra","蓝宝石雷龙鱼","Blue Pulchra Snakehead",2,12,32,"鱼类","bluː ˈpʊlkrə ˈsneɪkhed","这条来自缅甸的鳢鱼拥有蓝色鳍和点斑。它能浮到水面呼吸空气。","This snakehead from Myanmar has blue fins and can rise to the surface to breathe air.","地理·淡水栖地","在地图上寻找缅甸，再沿河流的方向观察地势。"]
  );
  additions.coral.push(
    ["marine_comet","辐射石斑鱼","Marine Comet",1,6,20,"鱼类","məˈriːn ˈkɑmɪt","游戏里的辐射石斑鱼取材于彗星鱼。它身上的白点像星光，背鳍的大眼斑可以让头尾变得难辨。","The marine comet has a large eyespot on its dorsal fin and many small pale spots on its body.","生物·拟态","遮住真眼，用眼斑猜一次鱼头的方向。"]
  );
  additions.fjord.push(
    ["atlantic_tarpon","大眼海鲢","Atlantic Tarpon",2,45,250,"鱼类","ətˈlæntɪk ˈtɑrpən","它的大片银鳞像一面面小镜子。这种大西洋暖水鱼还有一种特别本领，能浮出水面吞咽空气。","This warm-water Atlantic fish has large silvery scales and can gulp air at the surface.","物理·反射","改变光照方向，观察银色鱼鳞上的亮点如何移动。"]
  );
  additions.amazon.push(
    ["elephantnose","长吻象鼻鱼","Elephantnose Fish",1,9,35,"鱼类","ˈeləfəntnoʊz fɪʃ","嘴下柔软的长突起能在泥沙中探寻小虫。它也能用微弱电脉冲感知身边的物体。","Its soft chin appendage probes the bottom. Weak electric pulses help it sense nearby objects.","物理·电场","猜一猜，浑水里哪些感官仍能帮它找食物？"],
    ["giraffe_catfish","长颈鹿鲶","Giraffe Catfish",1,12,70,"鱼类","dʒəˈræf ˈkætfɪʃ","它身上的斑块像长颈鹿的花纹。嘴边的须帮助它贴着河床寻找食物。","This African catfish has giraffe-like markings and feels along the riverbed with its barbels.","数学·图案","选三块相邻花纹，比较它们的形状和大小。"],
    ["platinum_arowana","铂金银龙鱼","Platinum Arowana",2,30,120,"鱼类","ˈplætɪnəm ˌærəˈwɑnə","铂金是银龙鱼的浅色外观。它的嘴朝上，下颌尖端的一对触须跟着身体在水面下轻摆。","This pale colour form of the silver arowana has an upturned mouth and two barbels on the lower jaw.","物理·方位","把鱼嘴朝向和食物可能出现的位置画在同一张图上。"],
    ["goliath_tiger","非洲巨虎鱼","Goliath Tigerfish",2,35,150,"鱼类","ɡəˈlaɪəθ ˈtaɪɡərfɪʃ","在非洲刚果河流域，它靠强健的身体追逐猎物。两排突出的尖齿合拢时交错排列。","This powerful Congo Basin fish has large interlocking teeth for gripping its prey.","数学·交错排列","用两排三角形模拟牙齿交错时留下的空隙。"]
  );
  additions.maple.push(["mandarin_perch", "斑纹鳜鱼", "Mandarin Fish", 1, 12, 65, "鱼类", "ˈmændərɪn fɪʃ", "鳜鱼身上的深色斑纹像水草投下的影子。藏在河湖的草丛边，它可以等小鱼游近再扑上去。", "Dark blotches help this freshwater predator blend into vegetation.", "美术·保护色", "把相同的斑纹放在浅沙和深色水草上，哪处更难发现？"]);
  additions.maple.push(["yellow_catfish", "长须黄颡鱼", "Yellow Catfish", 0, 7, 32, "鱼类", "ˈjeloʊ ˈkætfɪʃ", "黄颡鱼的嘴边伸着几对长须。这些须能帮助它在光线较暗的水底感知食物。", "Barbels around the mouth help this river fish sense food near the bottom.", "生物·感觉", "如果光线变暗，除了眼睛，鱼还可以靠什么找食物？"]);
  additions.bay.push(["opah", "朱鳍月神鱼", "Opah", 2, 45, 160, "鱼类", "ˈoʊpə", "月神鱼的身体宽扁，红色胸鳍很醒目。它不停拍动胸鳍游泳，身体还能留住肌肉工作时产生的部分热量。", "Opah swim by flapping their pectoral fins and can retain heat generated by their muscles.", "物理·热量", "摸摸跑步后发热的手臂，想想肌肉活动会产生什么。"]);
  additions.coral.push(["emperor_angel", "蓝纹帝王神仙鱼", "Emperor Angelfish", 1, 8, 38, "鱼类", "ˈempərər ˈeɪndʒəlˌfɪʃ", "帝王神仙鱼长大时会换上一身新花纹。幼鱼的浅色环纹，到了成鱼身上变成蓝黄相间的条纹。", "Young emperor angelfish have curved pale bands. Adults wear yellow and blue stripes.", "数学·图案", "观察幼鱼的弧线和成鱼的条纹，试着分别延续两种图案。"]);
  additions.maple.push(["crucian", "金鳞欧鲫", "Crucian Carp", 0, 9, 38, "鱼类", "ˈkruːʃən kɑrp", "欧鲫体侧扁，背部隆起。和长着口须的普通鲤鱼相比，它的嘴角光溜溜的。", "Unlike the common carp, the crucian carp has no barbels at the corners of its mouth.", "生物·形态", "看一看它的嘴角，画出你观察到的差别。"]);
  additions.maple.push(["grass_carp", "草鱼", "Grass Carp", 0, 18, 110, "鱼类", "ɡræs kɑrp", "成年的草鱼爱吃水草。它的牙齿长在咽部，可以磨碎植物。", "Adult grass carp use teeth in the throat to grind aquatic plants.", "科学·食物网", "如果湖里的水草变少，哪些动物会受到影响？"]);
  additions.maple.push(["tench", "橄榄绿丁鱥", "Tench", 1, 10, 55, "鱼类", "tentʃ", "丁鱥常在水草间活动。它的鳞片很小，圆润的鳍和橄榄绿色的身体很容易辨认。", "Tench have tiny scales and rounded fins and often live among aquatic plants.", "美术·色彩", "在水草中寻找与它体色相近的三种颜色。"]);
  additions.maple.push(["northern_pike", "白斑狗鱼", "Northern Pike", 2, 28, 125, "鱼类", "ˈnɔrðərn paɪk", "狗鱼长着扁长的嘴。它常伏在水草旁，等小鱼游近才突然冲出。", "A northern pike waits among plants and darts forward to catch prey.", "物理·加速", "比较它静止与突然冲出的两秒钟，速度怎样变化？"]);
  additions.maple.push(
    ["eurasian_perch","河鲈","European Perch",0,9,45,"鱼类","ˌjʊrəˈpiːən pɝtʃ","河鲈的身侧像刷了几笔深色竖纹。第一片背鳍有一排硬棘，腹侧的鳍却常是鲜亮的橘红色。","Dark bars cross its sides, and its first dorsal fin carries stiff spines.","美术·线条","在鱼身轮廓里画出竖纹，再找找哪些鳍带着暖色。"],
    ["rudd","红眼鱼","Common Rudd",0,9,35,"鱼类","ˈkɑmən rʌd","红眼鱼的嘴微微朝上，红色的鳍衬着金色鱼身。它会在水草边寻找食物。","The rudd has an upturned mouth and reddish fins. It often feeds near aquatic plants.","科学·观察","观察嘴巴开口的方向，猜猜它怎样靠近水面上的食物。"],
    ["pumpkinseed","驼背太阳鱼","Pumpkinseed Sunfish",1,7,23,"鱼类","ˈpʌmpkɪnsiːd ˈsʌnfɪʃ","找找它脸上的蓝绿色波纹，再往后看：鳃盖末端的黑色小瓣上，还有一抹红橙色。","Wavy blue-green lines cross its cheeks. A red-orange spot marks the edge of the dark gill flap.","美术·配色","把鳃盖周围看见的三种颜色排成一张小色卡。"],
    ["rainbow_trout","虹鳟","Rainbow Trout",1,15,75,"鱼类","ˈreɪnboʊ traʊt","虹鳟身侧常有一道粉红色的亮带，鱼背和尾鳍却撒着许多小黑点。亮带和斑点可以一起用来辨认它。","A pink stripe often runs along the flank, while small dark spots speckle the back and tail.","数学·分布","把侧面分成三段，在哪一段还能看见尾鳍上的斑点？"],
    ["burbot","江鳕","Burbot",1,15,85,"鱼类","ˈbɝbət","江鳕生活在淡水里，下巴上有一根短须。顺着花斑鱼背往后找，可以看到很长的第二背鳍。","This freshwater cod relative has one chin barbel and a long second dorsal fin.","生物·辨认","比较江鳕和黄颡鱼，哪一条鱼的下巴上只有一根短须？"],
    ["wels","欧洲六须鲇","Wels Catfish",2,35,220,"鱼类","wɛlz ˈkætfɪʃ","欧洲六须鲇的头宽宽扁扁，嘴边一共有六根须。上颌的一对特别长，下颌的四根短一些。","Two long barbels grow from its upper jaw and four shorter ones from below.","数学·成对","把六根须按左右配对，上颌和下颌各有几对？"]
  );
  additions.amazon.push(
    ["redtail_catfish","红尾鲶","Redtail Catfish",2,20,120,"鱼类","ˈrɛdteɪl ˈkætfɪʃ","红尾鲶的背部深、腹部浅，尾鳍却像蘸过橘红色颜料。嘴边的长须帮助它在河底附近寻找食物。","This Amazon catfish has a broad head, long barbels and a striking orange-red tail.","美术·识别色","只涂一个部位，你会选哪里，让同学一下就认出它？"],
    ["oscar","眼斑星丽鱼","Oscar Cichlid",1,10,35,"鱼类","ˈɑskər ˈsɪklɪd","眼斑星丽鱼尾柄旁的圆斑像另一只眼睛。仔细观察，真正的眼睛在嘴巴的上方。","A dark eyespot near the tail looks quite different from the real eye near the mouth.","生物·眼斑","找出真眼和眼斑，它们的外圈和中央分别是什么颜色？"],
    ["silver_angelfish","淡水神仙鱼","Freshwater Angelfish",1,5,15,"鱼类","ˈfrɛʃˌwɔtər ˈeɪndʒəlfɪʃ","淡水神仙鱼的身体侧扁，背鳍和臀鳍向上下伸展。侧面看过去，细长的腹鳍像两根随水移动的丝线。","Its tall dorsal and anal fins frame a flattened body, with thin pelvic fins hanging below.","数学·轮廓","沿着鳍尖画出侧面轮廓，它让你想起哪种四边形？"],
    ["rummynose","红鼻剪刀鱼","Rummy-nose Tetra",0,3,5,"鱼类","ˈrʌmi noʊz ˈtɛtrə","红鼻剪刀鱼的头部透着红色，银色身体的另一端有黑白相间的尾纹。小鱼游动时，两端的颜色都很醒目。","A red head and a striped black-and-white tail mark opposite ends of this small tetra.","数学·图案","用黑白两色画尾纹，再指出哪一端最靠近鱼头。"],
    ["silver_hatchet","银胸斧鱼","Silver Hatchetfish",0,3,7,"鱼类","ˈsɪlvər ˈhætʃɪtfɪʃ","银胸斧鱼有平直的背和向下鼓出的胸腹，侧面像一把小斧头。它常靠近水面活动，胸鳍向两侧展开。","Its straight back and deep curved chest form a hatchet shape. It swims near the surface.","语文·比喻","换一个日常物件，形容这条鱼的侧面轮廓。"],
    ["black_ghost","黑魔鬼刀鱼","Black Ghost Knifefish",1,10,45,"鱼类","blæk ɡoʊst ˈnaɪffɪʃ","黑魔鬼刀鱼的腹侧有一道长鳍，能像波浪一样起伏。它还会发出微弱电信号，帮助自己感知周围的物体。","A long fin ripples along its underside. Weak electric signals help it sense nearby objects.","物理·波动","让手指依次抬起落下，模拟一道沿长鳍前进的波。"]
  );
  Object.assign(additions,{
    lijiang:[
      ["jiang_cat", "漓江长吻鮠（剑骨鱼）", "Longsnout catfish", 1, 20, 80, "鱼类", "ˈlɔŋsnaʊt ˈkætˌfɪʃ", "长吻和嘴边的触须帮助它在河底寻找食物。水变浑时，触觉有什么用？", "Its long snout and whiskers help it find food near the riverbed.", "生物·感知", "水变浑时，触觉有什么用？"],
      ["spiny_barbel", "中华倒刺鲃", "Chinese barbel", 2, 18, 65, "鱼类", "tʃaɪˈniːz ˈbɑrbəl", "背鳍前缘有硬刺，身上覆盖着整齐的大鳞片。能用弧线画出三排相叠的鳞片吗？", "Look for large scales and a strong spine at the front of its dorsal fin.", "美术·纹理", "能用弧线画出三排相叠的鳞片吗？"],
      ["horse_mouth", "马口鱼", "Hooksnout carp", 0, 8, 21, "鱼类", "ˈhʊksnaʊt kɑrp", "嘴部凹凸相扣，是辨认马口鱼的线索。从侧面看，上下颌在哪里相扣？", "Its jaws fit together like a small hook and notch.", "观察·形状", "从侧面看，上下颌在哪里相扣？"],
      ["river_prawn", "青绿江虾", "Oriental river prawn", 0, 4, 11, "甲壳类", "ˌɔriˈɛntəl ˈrɪvər prɔn", "细长触角探路，腹部弯曲时能向后弹游。身体向哪个方向弯，虾会往哪里游？", "A quick flick of its abdomen sends the prawn swimming backward.", "物理·推进", "身体向哪个方向弯，虾会往哪里游？"],
      ["raft_letter", "竹筏漂流诗笺", "Bamboo raft letter", 1, 9, 20, "水乡奇物", "bæmˈbu ræft ˈlɛtər", "轻巧的竹段绑成小筏，带着诗笺随水流移动。给远方的读者写一句江上的景色。", "A little raft of bamboo carries a folded poem downstream.", "语文·诗笺", "给远方的读者写一句江上的景色。"]
    ],
    huizhou:[
      ["sculpin", "松江四鳃鲈", "Roughskin sculpin", 1, 8, 16, "鱼类", "ˈrʌfskɪn ˈskʌlpɪn", "鳃盖附近的折褶让它看起来多了一对鳃。从侧面找出真正的鳃盖。", "Folds near the gill covers look like an extra pair of gills.", "观察·辨别", "从侧面找出真正的鳃盖。"],
      ["icefish", "太湖银鱼", "Chinese icefish", 0, 6, 18, "鱼类", "tʃaɪˈniːz ˈaɪsfɪʃ", "半透明的细长身体在水中很难被发现。透明与银色反光有什么不同？", "Its slender translucent body is hard to see in open water.", "物理·透光", "透明与银色反光有什么不同？"],
      ["highfin", "中华胭脂鱼", "Chinese high-fin sucker", 2, 12, 72, "鱼类", "tʃaɪˈniːz haɪ fɪn ˈsʌkər", "幼鱼有高耸的背鳍和明显的深色横带。数数幼鱼侧面的深色带。", "Young fish have a tall dorsal fin and bold dark bands.", "美术·对比", "数数幼鱼侧面的深色带。"],
      ["reeves", "中华草龟", "Reeves's turtle", 2, 8, 25, "爬行动物", "riːvzɪz ˈtɜrtəl", "背甲纵向的三条棱，是观察草龟的重要线索。背甲中间的棱把两边怎样分开？", "Three lengthwise ridges run along the shell.", "数学·对称", "背甲中间的棱把两边怎样分开？"],
      ["porcelain", "青花瓷小瓶", "Blue porcelain bottle", 0, 6, 15, "水乡奇物", "blu ˈpɔrsəlɪn ˈbɑtəl", "青花纹饰绘在釉下，烧成后蓝色花纹隔着釉面可见。试着用一种蓝色画出深浅两层花纹。", "Blue designs sit beneath the smooth glaze.", "美术·陶瓷", "试着用一种蓝色画出深浅两层花纹。"]
    ],
    terrace:[
      ["field_barb", "高体鳑鲏", "Rosy bitterling", 0, 4, 9, "鱼类", "ˈroʊzi ˈbɪtərlɪŋ", "小小的鳑鲏身体侧扁，繁殖与淡水蚌密切相关。如果水里的蚌减少，鳑鲏会遇到什么困难？", "Bitterlings lay their eggs inside living freshwater mussels.", "生态·依存", "如果水里的蚌减少，鳑鲏会遇到什么困难？"],
      ["mud_loach", "田园泥鳅", "Weather loach", 0, 8, 24, "鱼类", "ˈwɛðər loʊtʃ", "嘴边的短须能帮泥鳅在软泥里寻找食物。缓慢探路时，触须适合朝哪个方向伸？", "Short barbels help it search for food in soft mud.", "生物·感官", "缓慢探路时，触须适合朝哪个方向伸？"],
      ["field_snail", "中华圆田螺", "Chinese mystery snail", 1, 2, 7, "软体动物", "tʃaɪˈniːz ˈmɪstəri sneɪl", "田螺用宽大的腹足爬行，缩回时能合上厣。顺着壳顶能找到几圈螺纹？", "The snail crawls on a muscular foot and can close its shell with a lid.", "几何·螺旋", "顺着壳顶能找到几圈螺纹？"],
      ["mitten_crab", "中华绒螯蟹", "Chinese mitten crab", 1, 4, 10, "甲壳类", "tʃaɪˈniːz ˈmɪtən kræb", "成年蟹的螯足上长有密毛，像戴着绒手套。哪一对附肢和其余的步足不同？", "Dense hairs on the adult claws look like mittens.", "观察·结构", "哪一对附肢和其余的步足不同？"],
      ["paradise", "中国斗鱼", "Paradise fish", 2, 5, 10, "鱼类", "ˈpærədaɪs fɪʃ", "体侧蓝红色条纹醒目，还能到水面吞空气。鱼浮到水面时，哪一端先露出来？", "This striped fish can take air at the water surface.", "生物·呼吸", "鱼浮到水面时，哪一端先露出来？"]
    ],
    lotus:[
      ["goldfish_wild", "野生鲫鱼", "Wild goldfish", 0, 8, 30, "鱼类", "waɪld ˈɡoʊldfɪʃ", "野生鲫鱼常呈青褐或银灰色，与观赏金鱼同属一支。哪种颜色在泥底旁更难被看见？", "Wild goldfish usually wear bronze or silvery scales.", "美术·保护色", "哪种颜色在泥底旁更难被看见？"],
      ["swamp_eel", "稻田黄鳝", "Asian swamp eel", 1, 20, 70, "鱼类", "ˈeɪʒən swɑmp iːl", "黄鳝身体细长，能钻进湿软的泥洞。细长的身体适合穿过怎样的通道？", "Its long flexible body slips into muddy burrows.", "物理·运动", "细长的身体适合穿过怎样的通道？"],
      ["blackfish", "乌鳢", "Northern snakehead", 2, 16, 68, "鱼类", "ˈnɔrðərn ˈsneɪkhɛd", "斑驳体色能让乌鳢隐在水草的影子里。把斑纹画在草影旁，轮廓还明显吗？", "Dark blotches help it blend into patches of reeds and shade.", "美术·伪装", "把斑纹画在草影旁，轮廓还明显吗？"],
      ["pond_goby", "子陵吻虾虎鱼", "Barcheek goby", 0, 4, 11, "鱼类", "ˈbɑrtʃiːk ˈɡoʊbi", "小型底栖鱼贴近石块活动，腹鳍在腹面相连。贴底生活时，腹鳍朝向哪里？", "Its joined pelvic fins help it hold close to the bottom.", "生物·附着", "贴底生活时，腹鳍朝向哪里？"],
      ["marble_jar", "童年玻璃弹珠罐", "Glass marble jar", 1, 5, 12, "乡野奇物", "ɡlæs ˈmɑrbəl dʒɑr", "彩色玻璃弹珠透过弯曲的罐壁，看起来会有轻微变形。从侧面和正面看同一颗珠子，大小一样吗？", "A curved glass wall can make the marbles inside look distorted.", "物理·折射", "从侧面和正面看同一颗珠子，大小一样吗？"]
    ]
  });
  additions.chagan=[["bighead", "查干湖胖头鱼（鳙鱼）", "Bighead carp", 0, 28, 95, "鱼类", "ˈbɪɡhɛd kɑrp", "鳙鱼的大头里藏着细密的鳃耙，游动时能滤出水里的浮游生物。", "Gill rakers strain tiny drifting animals from the water.", "观察·过滤", "粗筛和细筛分别能拦下什么？"], ["culter", "东北大白鱼（翘嘴鲌）", "Topmouth culter", 1, 22, 75, "鱼类", "ˈtɑpmaʊθ ˈkʌltər", "翘嘴鲌的下颌向上翘起，能从下方靠近游在上层的小鱼。", "Its upturned mouth helps it catch small fish overhead.", "几何·角度", "从侧面画出嘴尖向上的角度。"], ["taimen", "黑龙江哲罗鲑", "Siberian taimen", 2, 40, 130, "鱼类", "saɪˈbɪəriən ˈtaɪmən", "哲罗鲑需要清凉而富氧的河水，保持支流相通有助于它往返产卵场。", "Connected cold rivers let taimen reach their spawning grounds.", "地理·河网", "在支流和干流之间画一条游动路线。"], ["amur_pike", "黑斑狗鱼", "Amur pike", 1, 30, 90, "鱼类", "əˈmʊr paɪk", "黑斑狗鱼浅色体侧散布深色斑点，静候猎物时能藏进水草阴影里。", "Dark spots help the Amur pike hide among underwater plants.", "美术·伪装", "对照枫湖白斑狗鱼，哪一种斑点更深？"], ["lenok", "细鳞鲑", "Lenok", 0, 22, 58, "鱼类", "ˈliːnɒk", "细鳞鲑身上的鳞片细小，冰下流动的水仍能给鳃带来氧气。", "Flowing water carries oxygen to the gills of a lenok.", "物理·密度", "淡水约在四摄氏度时密度最大，为何湖面会先结冰？"]];
  additions.baikal=[["omul", "贝加尔秋白鲑", "Baikal omul", 0, 20, 48, "鱼类", "baɪˈkɑl ˈoʊmʊl", "秋白鲑在贝加尔湖里觅食，到繁殖季会沿河流游向产卵场。", "Baikal omul swim up rivers to spawn.", "地理·迁徙", "在湖和河之间标出秋白鲑的迁徙方向。"], ["golomyanka", "胎生透明贝湖鱼", "Golomyanka", 1, 10, 23, "鱼类", "ɡəʊləˈmjæŋkə", "贝湖鱼身体半透明，宽大的胸鳍像两把扇子，雌鱼直接产下幼鱼。", "These translucent fish give birth to live young.", "光学·透光", "半透明鱼身与完全透明的冰有什么区别？"], ["nerpa", "贝加尔小海豹", "Baikal seal", 2, 80, 145, "哺乳动物", "baɪˈkɑl siːl", "贝加尔海豹生活在淡水中，冬天需要回到冰面呼吸孔换气。", "A Baikal seal returns to breathing holes for air.", "生物·呼吸", "用肺呼吸的海豹为什么需要上浮？"], ["grayling", "西伯利亚茴鱼", "Arctic grayling", 1, 18, 50, "鱼类", "ˈɑrktɪk ˈɡreɪlɪŋ", "茴鱼背上长着像小帆一样的背鳍，在清凉的水流里寻找昆虫幼体。", "Grayling have a tall sail-like dorsal fin.", "美术·轮廓", "用连续曲线画出帆状背鳍。"], ["deep_sculpin", "深湖大杜父鱼", "Baikal deepwater sculpin", 0, 12, 29, "鱼类", "baɪˈkɑl ˈdiːpwɔːtər ˈskʌlpɪn", "深湖杜父鱼在贝加尔湖水底活动，大头和宽胸鳍适合贴近湖床。", "Broad pectoral fins help this sculpin stay close to the lake bed.", "地学·气泡", "湖泥释放的甲烷被冰封住，为什么会留下层层白泡？"]];
  function populate(fish,notes){
    for(const [key,f] of Object.entries(fish)){
      const [ipa,fact,subject,prompt]=labels[key];
      Object.assign(f,{world:"bay",category:"鱼类",ipa,fact,subject,prompt});
    }
    for(const [world,rows] of Object.entries(additions))for(const [key,name,english,tier,lo,hi,category,ipa,note,fact,subject,prompt] of rows){
      fish[key]={name,tier,price:[9,18,50][tier],cm:[lo,hi],world,color:world==="bay"?"#628883":"#887d62",category,ipa,fact,subject,prompt,protected:["white_shark","dolphin","turtle","otter","hammerhead","whale_shark","seal","narwhal","river_turtle","pink_dolphin","reeves","highfin","sculpin","nerpa","taimen","lenok"].includes(key)};
      if(worlds[world].ice||["lijiang","huizhou","terrace","lotus"].includes(world))fish[key].localNarration=true;
      notes[key]=[english,note];
    }
  }
  return {worlds,populate};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HarborMuseum;
