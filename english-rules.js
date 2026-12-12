/* Pure state machine for English casts. One accepted action commits the lesson, inventory and shared wallet together. */
const WordHarbor = (() => {
  "use strict";
  const D = typeof module !== "undefined" && module.exports ? require("./english-data.js") : WordHarborData;
  const S=typeof module!=="undefined"&&module.exports?require("./service-adapter.js"):ServiceAdapter;
  const has = (o,k) => Object.hasOwn(o,k);
  const natural = n => Number.isSafeInteger(n) && n>=0;
  const transient = ["casting","wait","lure","swim","bite","haul","quiz","recover","escape"];
  const fishing = ["ready",...transient];
  const fishCount=Object.keys(D.fish).length;
  const openWorlds=Object.keys(D.worlds).filter(k=>D.worlds[k].open);
  const newCounts=()=>Object.fromEntries(openWorlds.map(k=>[k,0]));
  function fresh() {
    return {schema:2,wordNotes:{},volume:"warmup_harbor",dullStreak:0,ambient:false,practiceDay:"",practiceCount:0,wishes:S.freshWishes(),ownedSkins:[D.defaultSkin],world:"bay",ownedWorlds:["bay"],worldCatches:newCounts(),wrongWords:[],memories:{},photos:{},skinId:D.defaultSkin,floatStyle:"day",fjordFloat:"night",retrieveMs:0,studyWords:[],recentFish:[],recentHooks:[],records:{},radar:0,giant:0,tideDay:"",specimen:null,lesson:"",stage:"courses",method:"lure",format:"words",sound:true,voice:true,slow:false,
      rod:"basic",bait:"rice",lure:"surface",sinking:false,coastal:false,shrimp:0,serial:0,bag:[],found:[],cleared:[],runs:{},
      when:0,started:0,misses:0,choices:[],candidate:"",pending:null,message:"",lastWrong:"",hint:false,earned:0};
  }
  const isLesson=k=>k==="tide"||has(D.lessons,k)||S.books.reference(k);
  const knownWord=k=>has(D.words,k)||S.books.reference(k,true);
  const matchesLesson=(k,w)=>k==="tide"?knownWord(w):D.lessons[k]?D.lessons[k].words.includes(w):S.books.reference(k)&&S.books.reference(w,true)&&w.startsWith(k+"_w");
  const owns=(x,k)=>k==="basic"||k==="rice"||k==="surface"||(["sinking","coastal"].includes(k)&&x[k])||(["shrimp","radar","giant"].includes(k)&&x[k]>0);
  const dateKey=now=>{
    const d=new Date(now);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  };
  function study(x,word){
    if(!x.studyWords.includes(word))x.studyWords.push(word);
    const entry=D.words[word];
    if(entry?.word&&!x.wordNotes[word])x.wordNotes[word]={id:word,word:entry.word,line:entry.line,meaning:entry.meaning,icon:"",...(entry.audio?{audio:entry.audio}:{})};
  }
  // Old landed fish keep their quoted price. No historical measurements or badges are invented.
  function migrate(x){
    if(!x||typeof x!=="object")return;
    x.wordNotes??={};x.volume??="warmup_harbor";x.ambient??=false;x.practiceDay??="";x.practiceCount??=0;
    x.dullStreak??=0;
    if(x.recentHooks==null)x.recentHooks=Array.isArray(x.recentFish)?x.recentFish.slice(-8):[];
    // Legacy catch queues could contain duplicates. Keep the most recent occurrence.
    if(Array.isArray(x.recentHooks)&&new Set(x.recentHooks).size!==x.recentHooks.length)
      x.recentHooks=[...new Set(x.recentHooks.slice().reverse())].reverse();
    x.wishes??=S.freshWishes();x.ownedSkins??=[...new Set([D.defaultSkin,x.skinId||D.defaultSkin])];
    x.skinId??=D.defaultSkin;x.floatStyle??="day";x.retrieveMs??=0;
    x.world??="bay";x.ownedWorlds??=["bay"];x.worldCatches??={bay:x.serial,maple:0};x.photos??={};
    // Sprint 2 saves already contain valid bay/lake counts; only the new counters are missing.
    if(dictionary(x.worldCatches)){
      for(const world of openWorlds)x.worldCatches[world]??=0;
    }
    x.fjordFloat??="night";
    if(!x.wrongWords)x.wrongWords=[...new Set(Object.values(x.runs||{}).flatMap(r=>Object.keys(r.errors||{})).concat(x.lastWrong||[]))].filter(w=>has(D.words,w));
    if(x.memories===undefined){
      x.memories={};
      for(const f of [...(x.bag||[]),...(x.pending?[x.pending]:[])])if(validFish(f)){
        remember(x,f.fish,f.word);
        if(Array.isArray(x.found)&&!x.found.includes(f.fish))x.found.push(f.fish);
      }
    }
    if(x.schema!==undefined)return;
    const caught=[...(x.pending?[x.pending]:[]),...x.bag];
    Object.assign(x,{schema:2,studyWords:[],recentFish:caught.slice(0,4).reverse().map(f=>f.fish),records:{},radar:0,giant:0,tideDay:"",specimen:null});
    for(const f of caught){
      study(x,f.word);
      if(has(D.fish,f.fish)&&has(D.words,f.word)){
        if(!x.found.includes(f.fish))x.found.push(f.fish);
        remember(x,f.fish,f.word);
      }
    }
    for(const key of x.cleared)for(const w of D.lessons[key].words)study(x,w);
    for(const [key,r] of Object.entries(x.runs)){
      for(const w of D.lessons[key].words)if(!r.queue.includes(w)||r.errors[w])study(x,w);
      r.lastFish=caught.find(f=>f.lesson===key)?.fish??"";
    }
    if(x.choices.length){
      const w=x.runs[x.lesson]?.queue[0];
      if(w&&x.choices.length===4&&x.choices.includes(w))x.choices=S.issue(w,Math.random);
      else x.choices=[];
    }
    if(["haul","quiz"].includes(x.stage)&&has(D.fish,x.candidate)){
      const [lo,hi]=D.fish[x.candidate].cm;
      x.specimen={fish:x.candidate,sizeTier:"M",lengthCm:Math.round((lo+hi)/2)};
    }
  }
  function standing(x){return D.standingCycle(x.world,D.appearance(x).id);}
  function stage(x,name,now,delay=0){
    if(name==="haul"||(D.seatedCycle(x.world)||standing(x))&&["recover","escape","catch"].includes(name)){
      x.bayFrom=x.stage;x.bayAge=Math.max(0,now-x.started);
    }else{delete x.bayFrom;delete x.bayAge;}
    x.stage=name;x.started=now;x.when=delay?now+delay:0;
  }
  function bringBack(x,now){
    if((D.seatedCycle(x.world)||standing(x))&&x.stage==="swim")x.retrieveMs=Math.min(6500,Math.max(0,now-x.started));
    if(!x.slow&&(standing(x)||(D.seatedCycle(x.world)&&D.appearance(x).id==="classic_cyan")))stage(x,"recover",now,1050);
    else stage(x,"ready",now);
  }
  function rotate(run){run.queue.push(run.queue.shift());}
  function escape(x,now,message){rotate(x.runs[x.lesson]);x.message=message;stage(x,"escape",now,1400);}
  function advance(x,now){
    if(!x.when||now<x.when)return false;
    switch(x.stage){
      case "casting": if(x.method==="lure")stage(x,"lure",now);else stage(x,"wait",now,x.slow?500:2600);break;
      case "wait": stage(x,"bite",now,x.misses>=2?0:x.slow?5000:4500);break;
      case "swim": x.misses++;x.message="拟饵游回来了。下次慢收后点停顿，让鱼追上。";bringBack(x,now);break;
      case "bite": study(x,x.runs[x.lesson].queue[0]);x.misses++;escape(x,now,"鱼游开了，这个词稍后再来。");break;
      case "haul": stage(x,"quiz",now);break;
      case "recover":case "escape": stage(x,"ready",now);break;
      default:return false;
    }
    return true;
  }
  function validFish(f){
    if(!(f&&natural(f.id)&&f.id>0&&has(D.fish,f.fish)&&isLesson(f.lesson)&&matchesLesson(f.lesson,f.word)&&typeof f.practice==="boolean"))return false;
    if(f.sizeTier===undefined)return f.lesson!=="tide"&&f.catchId===undefined&&f.variant===undefined&&f.lengthCm===undefined&&f.price===(f.practice?1:(D.fish[f.fish].legacyPrice??D.fish[f.fish].price));
    return validSpecimen(f)&&f.catchId===f.id&&f.variant===(f.lesson==="tide"?"starlight":"normal")
      &&(!Object.hasOwn(f,"consolidation")||(f.consolidation===true&&f.practice&&f.variant==="normal"))
      &&f.price===S.price(f.fish,f.sizeTier,f.practice,f.variant,f.consolidation===true);
  }
  function validSpecimen(f){
    if(!f||!has(D.fish,f.fish)||!["S","M","L","XL_CROWN"].includes(f.sizeTier))return false;
    const [lo,hi]=D.fish[f.fish].cm;
    return (!Object.hasOwn(f,"caughtWorld")||S.eligibleOrigin(f.fish,f.caughtWorld))&&Number.isFinite(f.lengthCm)&&f.lengthCm>=lo&&f.lengthCm<=hi;
  }
  /** Reject malformed stored references before rendering or changing coins. */
  function remember(x,fish,word){
    const list=x.memories[fish]??=[];if(!list.includes(word))list.push(word);
  }
  const dictionary=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
  const knownWords=list=>Array.isArray(list)&&new Set(list).size===list.length&&list.every(knownWord);
  function valid(x){
    if(!x||!(x.volume==="warmup_harbor"||S.books.available.has(x.volume))||!natural(x.dullStreak)||x.dullStreak>4||x.schema!==2||!D.validSkinId(x.skinId)||!["day","night"].includes(x.fjordFloat)||!["day","night"].includes(x.floatStyle)||!natural(x.retrieveMs)||x.retrieveMs>6500||!["courses","catch","complete",...fishing].includes(x.stage)||!(D.worlds[x.world]?.ice?x.method==="ice":["hand","lure"].includes(x.method))
      ||!["words","pictures"].includes(x.format)||!["sound","ambient","voice","slow","coastal"].every(k=>typeof x[k]==="boolean")
      ||!["serial","shrimp","misses","started","when","earned"].every(k=>natural(x[k]))||typeof x.message!=="string"
      ||!["basic","coastal"].includes(x.rod)||!["rice","shrimp","radar","giant"].includes(x.bait)||!owns(x,x.rod)||!owns(x,x.bait)
      ||!Array.isArray(x.bag)||!x.bag.every(validFish)||!Array.isArray(x.found)||!x.found.every(k=>has(D.fish,k))
      ||!Array.isArray(x.cleared)||!x.cleared.every(k=>k!=="tide"&&isLesson(k))||!x.runs||typeof x.runs!=="object"
      ||!Array.isArray(x.choices)||!natural(x.radar)||!natural(x.giant)||!Array.isArray(x.studyWords)
      ||new Set(x.studyWords).size!==x.studyWords.length||!x.studyWords.every(knownWord)
      ||!Array.isArray(x.recentHooks)||x.recentHooks.length>fishCount||!x.recentHooks.every(k=>has(D.fish,k))
      ||!Array.isArray(x.recentFish)||x.recentFish.length>4||!x.recentFish.every(k=>has(D.fish,k))
      ||!x.records||typeof x.records!=="object"||Array.isArray(x.records)
      ||!Object.entries(x.records).every(([k,r])=>has(D.fish,k)&&r&&Number.isFinite(r.maxLengthCm)&&r.maxLengthCm>=D.fish[k].cm[0]&&r.maxLengthCm<=D.fish[k].cm[1]&&typeof r.crown==="boolean"&&typeof r.starlight==="boolean")
      ||typeof x.tideDay!=="string"||(x.tideDay!==""&&!/^\d{4}-\d{2}-\d{2}$/.test(x.tideDay)))return false;
    if(!dictionary(x.wordNotes)||!Object.entries(x.wordNotes).every(([key,w])=>S.books.reference(key,true)&&w&&w.id===key&&[w.word,w.line,w.meaning].every(s=>typeof s==="string"&&s.length>0)))return false;
    const remembered=[...Object.values(x.memories||{}).flat(),...x.bag.map(f=>f.word),x.pending?.word,x.lastWrong];
    if(remembered.some(k=>S.books.reference(k,true)&&!Object.hasOwn(x.wordNotes,k)))return false;
    if(x.jigAt!==undefined&&!natural(x.jigAt)||x.openWaterMethod!==undefined&&!["hand","lure"].includes(x.openWaterMethod))return false;
    if(!natural(x.practiceCount)||x.practiceCount>10||!(x.practiceDay===""?x.practiceCount===0:/^\d{4}-\d{2}-\d{2}$/.test(x.practiceDay)))return false;
    for(const [field,stance] of [["sitSkin","sit"],["standSkin","stand"]])if(x[field]!==undefined&&(D.skins[x[field]]?.stance!==stance||!Array.isArray(x.ownedSkins)||!x.ownedSkins.includes(x[field])))return false;
    if(!S.validWishes(x.wishes)||!Array.isArray(x.ownedSkins)||!x.ownedSkins.every(D.validSkinId)||!x.ownedSkins.includes(D.defaultSkin)||!x.ownedSkins.includes(x.skinId))return false;
    if(!Array.isArray(x.ownedWorlds)||!x.ownedWorlds.includes("bay")||!x.ownedWorlds.includes(x.world)
      ||!x.ownedWorlds.every(k=>D.worlds[k]?.open)||!dictionary(x.worldCatches)||!openWorlds.every(k=>natural(x.worldCatches[k]))
      ||!knownWords(x.wrongWords)||!dictionary(x.memories)||!dictionary(x.photos)
      ||!Object.entries(x.memories).every(([k,v])=>has(D.fish,k)&&knownWords(v))
      ||!Object.entries(x.photos).every(([k,p])=>D.fish[k]?.protected&&p&&(!Object.hasOwn(p,"scenery")||p.scenery==="skiff"&&p.world==="maple")&&(!Object.hasOwn(p,"field")||(p.field===true&&p.world==="amazon"&&p.skinId==="sailor"))&&D.validSkinId(p.skinId??D.defaultSkin)&&S.eligibleOrigin(k,p.world)&&["boy","girl"].includes(p.angler)&&natural(p.catchId)&&p.catchId<=x.serial)
      ||x.bag.some(f=>D.fish[f.fish].protected||!x.found.includes(f.fish)))return false;
    const ids=[...x.bag,...(x.pending?[x.pending]:[])].map(f=>f.id);
    if(new Set(ids).size!==ids.length||ids.some(id=>id>x.serial))return false;
    for(const [key,r] of Object.entries(x.runs)){
      if(!isLesson(key)||!r||typeof r.practice!=="boolean"||!Array.isArray(r.queue)||new Set(r.queue).size!==r.queue.length
        ||!r.queue.every(w=>matchesLesson(key,w))||!r.errors||typeof r.errors!=="object"
        ||!Object.entries(r.errors).every(([w,n])=>matchesLesson(key,w)&&natural(n)))return false;
    }
    if(x.lesson!==""&&!isLesson(x.lesson))return false;
    if(!["surface","sinking"].includes(x.lure??"surface")||!owns(x,x.lure??"surface"))return false;
    if(x.lastWrong&&!knownWord(x.lastWrong))return false;
    if(x.stage!=="courses"&&(!x.lesson||!has(x.runs,x.lesson)))return false;
    if(fishing.includes(x.stage)&&!x.runs[x.lesson].queue.length)return false;
    if(["quiz","haul"].includes(x.stage)&&(!has(D.fish,x.candidate)||(x.specimen?.caughtWorld??D.fish[x.candidate].world)!==x.world||!validSpecimen(x.specimen)||x.specimen.fish!==x.candidate||!S.validTicket(x.choices,x.runs[x.lesson].queue[0])))return false;
    if(x.stage==="catch"?(!validFish(x.pending)||(x.pending.caughtWorld??D.fish[x.pending.fish].world)!==x.world||x.pending.lesson!==x.lesson||!x.found.includes(x.pending.fish)):x.pending!==null)return false;
    return true;
  }
  /** Shared reducer entry. An unknown, stale or unaffordable action preserves the original snapshot. */
  function act(state,action,value,now,random){
    const harborWardrobe=state.phase==="harbor"&&["w-outfit","w-skin"].includes(action);
    if(!harborWardrobe&&(action==="w-enter"?state.phase==="words":state.phase!=="words"))return state;
    const s=JSON.parse(JSON.stringify(state)),x=s.words||(s.words=fresh());
    const run=x.runs[x.lesson],word=run?.queue[0];
    switch(action){
      case "w-enter":
        // The shortcut can pause a first-edition voyage without discarding its work or timer.
        if(s.phase!=="harbor")s.wordReturn={phase:s.phase,note:s.note,at:now};
        s.phase="words";break;
      case "w-home":
        if(transient.includes(x.stage))stage(x,"ready",now);
        s.phase=s.wordReturn?.phase||"harbor";
        if(s.phase==="wait"&&s.wordReturn)s.work.bite+=Math.max(0,now-s.wordReturn.at);
        s.note=s.wordReturn?.note||"";delete s.wordReturn;break;
      case "w-courses":
        if(x.stage==="catch")return state;
        stage(x,"courses",now);x.message="";break;
      case "w-tide":{
        if(!["courses","complete"].includes(x.stage)||x.studyWords.length<6)return state;
        const today=dateKey(now);
        if(!x.runs.tide?.queue.length){
          if(x.tideDay>=today)return state;
          x.tideDay=today;
          x.runs.tide={practice:true,queue:[...S.shuffle(x.wrongWords.filter(w=>x.studyWords.includes(w)),random),...S.shuffle(x.studyWords.filter(w=>!x.wrongWords.includes(w)),random)].slice(0,6),errors:{},hints:{}};
        }
        x.lesson="tide";x.misses=0;x.message="";x.lastWrong="";stage(x,"ready",now);break;
      }
      case "w-volume":
        if(x.stage!=="courses"||!S.books.has(value)||x.volume===value)return state;
        x.volume=value;break;
      case "w-lesson":
        if(!["courses","complete"].includes(x.stage)||!has(D.lessons,value)||(D.lessons[value].previous&&!x.cleared.includes(D.lessons[value].previous)))return state;
        if((D.lessons[value].volume||"warmup_harbor")!==(x.volume||"warmup_harbor"))return state;
        x.lesson=value;
        if(x.cleared.includes(value)||!x.runs[value]?.queue.length)x.runs[value]={practice:x.cleared.includes(value),lastHook:x.runs[value]?.lastHook||"",lastFish:x.runs[value]?.lastFish||"",queue:S.shuffle(D.lessons[value].words,random),errors:{},hints:{}};
        x.misses=0;x.message="";x.lastWrong="";stage(x,"ready",now);break;
      case "w-method": case "w-format":{
        if(!["ready","courses","complete"].includes(x.stage))return state;
        const method=action==="w-method";
        if(method&&D.worlds[x.world].ice)return state;
        if(!(method?["hand","lure"]:["words","pictures"]).includes(value))return state;
        x[method?"method":"format"]=value;break;
      }
      case "w-world":{
        const dest=D.worlds[value];
        if(!dest?.open||!["ready","courses","complete"].includes(x.stage)||x.world===value)return state;
        if(!x.ownedWorlds.includes(value)){
          if(s.coins<dest.price||(dest.previous&&!x.ownedWorlds.includes(dest.previous)))return state;
          s.coins-=dest.price;x.ownedWorlds.push(value);
        }
        const previousIce=D.worlds[x.world].ice;
        if(dest.ice&&!previousIce)x.openWaterMethod=x.method;
        x.method=dest.ice?"ice":previousIce&&["hand","lure"].includes(x.openWaterMethod)?x.openWaterMethod:dest.water==="salt"?"lure":"hand";
        if(!dest.ice)delete x.openWaterMethod;
        x.world=value;x.message="已抵达"+dest.name+"。";break;
      }
      case "w-outfit":
        if(!Object.hasOwn(D.skins,value)||s.coins<D.skins[value].price&&!x.ownedSkins.includes(value))return state;
        if(!x.ownedSkins.includes(value)){s.coins-=D.skins[value].price;x.ownedSkins.push(value);}
        // Purchase also equips the selected outfit; both angler roles share the entitlement.
      case "w-skin":
        if(!x.ownedSkins.includes(value)||x.skinId===value)return state;
        // Preserve the previous stance on the first wardrobe change after loading a pre-panorama save.
        const previous=D.skins[x.skinId];
        if(previous)x[previous.stance==="sit"?"sitSkin":"standSkin"]??=x.skinId;
        x.skinId=value;
        if(D.skins[value])x[D.skins[value].stance==="sit"?"sitSkin":"standSkin"]=value;break;
      case "w-float":if(!["day","night"].includes(value))return state;x[D.worlds[x.world].night?"fjordFloat":"floatStyle"]=value;break;
      case "w-voice":case "w-sound":case "w-ambient":x[action.slice(2)]=!x[action.slice(2)];break;
      case "w-cast":
        if(x.stage!=="ready"||!word)return state;
        delete x.jigAt;x.retrieveMs=0;x.slow=value==="reduced";x.message="";x.lastWrong="";x.hint=false;x.candidate="";x.choices=S.issue(word,random);x.specimen=null;
        stage(x,"casting",now,x.slow?160:1400);break;
      case "w-tick":if(!advance(x,now))return state;break;
      case "w-jig":
        if(x.method!=="ice"||x.stage!=="wait"||now>=x.when)return state;
        x.jigAt=now;x.when=Math.min(x.when,now+800);break;
      case "w-early":
        if(!["wait","lure","swim"].includes(x.stage))return state;
        x.message="收回了。这一词留在下一投。";bringBack(x,now);break;
      case "w-swim":
        if(x.stage!=="lure")return state;
        stage(x,"swim",now,x.misses>=2?0:6500);break;
      case "w-pause":
        if(x.stage!=="swim")return state;
        if(x.when&&now>=x.when){advance(x,now);break;}
        x.retrieveMs=Math.min(6500,Math.max(0,now-x.started));stage(x,"wait",now,x.slow?500:850);break;
      case "w-hook":
        if(x.stage!=="bite")return state;
        if(x.when&&now>=x.when){advance(x,now);break;}
        x.specimen=S.roll(x,random);x.candidate=x.specimen.fish;
        x.recentHooks=[...x.recentHooks.filter(k=>k!==x.candidate),x.candidate];
        x.dullStreak=D.fish[x.candidate].tier===0&&x.found.includes(x.candidate)?Math.min(4,x.dullStreak+1):0;run.lastHook=x.candidate;x.misses=0;stage(x,"haul",now,x.slow?200:1750);break;
      case "w-hint":
        if(x.stage!=="quiz"||x.hint||(value&&value!==word))return state;
        x.hint=true;run.hints ||= {};run.hints[word]=(run.hints[word]||0)+1;break;
      case "w-answer":{
        if(x.stage!=="quiz")return state;
        const correct=S.verify(x,value,word);if(correct===null)return state;
        study(x,word);
        if(!correct){
          if(!x.wrongWords.includes(word))x.wrongWords.push(word);
          run.errors[word]=(run.errors[word]||0)+1;x.lastWrong=word;
          escape(x,now,(D.words[word].word||word)+" · "+D.words[word].meaning+"。记住了，稍后再遇见它。");break;
        }
        run.queue.shift();
        const id=++x.serial,variant=x.lesson==="tide"?"starlight":"normal";
        const {fish,sizeTier,lengthCm}=x.specimen;
        // Consume a daily slot at capture, alongside the immutable price. Sales may happen days later.
        const day=dateKey(now);
        const daily=variant==="normal"&&run.practice;
        if(daily&&day>x.practiceDay){x.practiceDay=day;x.practiceCount=0;}
        const consolidation=daily&&day===x.practiceDay&&x.practiceCount<10;
        if(consolidation)x.practiceCount++;
        x.pending={...(consolidation?{consolidation:true}:{}),id,catchId:id,fish,caughtWorld:x.world,sizeTier,lengthCm,variant,lesson:x.lesson,word,practice:run.practice,price:S.price(fish,sizeTier,run.practice,variant,consolidation)};
        x.recentFish=[...x.recentFish,fish].slice(-4);run.lastFish=fish;
        if(!x.found.includes(fish)){
          x.found.push(fish);
          if(!D.fish[fish].protected){s.coins+=15;x.earned+=15;x.pending.discoveryAward=15;}
        }
        const prev=x.records[fish];
        remember(x,fish,word);x.worldCatches[x.world]++;x.pending.newRecord=lengthCm>(prev?.maxLengthCm||0);
        x.records[fish]={maxLengthCm:Math.max(prev?.maxLengthCm||0,lengthCm),crown:Boolean(prev?.crown||sizeTier==="XL_CROWN"),starlight:Boolean(prev?.starlight||variant==="starlight")};
        if(!run.practice&&x.method==="hand"&&x.bait!=="rice"&&--x[x.bait]===0)x.bait="rice";
        x.message="";stage(x,"catch",now);break;
      }
      case "w-bag":case "w-photo":
        if(x.stage!=="catch"||String(x.pending.id)!==String(action==="w-photo"&&value?.site?value.id:value))return state;
        if(!!D.fish[x.pending.fish].protected!==(action==="w-photo"))return state;
        if(action==="w-photo"){
          if(value?.site&&!(value.site==="skiff"&&x.world==="maple"))return state;
          x.photos[x.pending.fish]={...(value?.site?{scenery:value.site}:{}),catchId:x.pending.id,angler:s.angler,skinId:D.appearance(x).id,...(D.appearance(x).field?{field:true}:{}),world:x.world};
          s.coins+=x.pending.price;x.earned+=x.pending.price;
          x.message="合影已收入图鉴，科考赏金 +"+x.pending.price+" 币。";
        }else{x.bag.unshift(x.pending);x.message="已放入鱼篓，卖出后金币到账。";}
        x.pending=null;
        if(!run.queue.length){
          if(x.lesson!=="tide"&&!run.practice&&!x.cleared.includes(x.lesson)){
            x.cleared.push(x.lesson);s.coins+=20;x.earned+=20;x.message+=" 首次通关 +20 币。";
          }
          stage(x,"complete",now);
        }else stage(x,"ready",now);
        break;
      case "w-sell-all":if(!S.sellAll(s,value))return state;break;
      case "w-sell":case "w-release":{
        if(!S.dispose(s,value,action==="w-sell"))return state;
        break;
      }
      case "w-buy":case "w-equip":{
        if(!has(D.gear,value)||!["ready","courses","complete"].includes(x.stage))return state;
        const item=D.gear[value];
        if(action==="w-buy"){
          if(!item.price||s.coins<item.price||(item.kind!=="bait"&&owns(x,value)))return state;
          s.coins-=item.price;if(item.kind==="bait")x[value]+=item.units;else x[value]=true;
          x.message="已购入"+item.name+"。点装备即可换上。";
        }else{if(x.method==="ice"||!owns(x,value))return state;x[item.kind]=value;x.method=item.kind==="lure"?"lure":"hand";x.message="已装备"+item.name+"。";}
        break;
      }
      default:return state;
    }
    if(action!=="w-home")s.note="";s.rev++;return s;
  }
  return {fresh,valid,act,migrate,dateKey,chances:S.chances,owns};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WordHarbor;
