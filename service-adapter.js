/* Offline service for quiz tickets, catch rolls, inventory settlement and public field-guide entries. */
const ServiceAdapter=(()=>{
  "use strict";
  const D=typeof module!=="undefined"&&module.exports?require("./english-data.js"):WordHarborData;
  const books=typeof module!=="undefined"&&module.exports?require("./curriculum"):Curriculum;
  const family=typeof module!=="undefined"&&module.exports?require("./family-wishes.js"):FamilyWishes;
  const multipliers={S:.9,M:1,L:1.25,XL_CROWN:1.6};
  const bands={S:[0,.25],M:[.25,.6],L:[.6,.85],XL_CROWN:[.85,1]};
  function shuffle(values,random){
    const a=[...values];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  // The offline snapshot owns this ticket. The rendering contract contains only display options.
  function issue(word,random){
    const bytes=crypto.getRandomValues(new Uint32Array(4));
    const salt=Array.from(bytes,n=>n.toString(16).padStart(8,"0")).join("");
    return shuffle([word,...D.words[word].distractors],random).map((key,i)=>({id:salt+"-"+i,key}));
  }
  function validTicket(ticket,word){
    if(!Array.isArray(ticket)||ticket.length!==4||!D.words[word])return false;
    const allowed=[word,...D.words[word].distractors];
    return ticket.every(v=>v&&typeof v.id==="string"&&/^[a-f0-9]{32}-[0-3]$/.test(v.id)&&allowed.includes(v.key))
      &&new Set(ticket.map(v=>v.id)).size===4&&new Set(ticket.map(v=>v.key)).size===4;
  }
  function question(x){
    const word=x.runs[x.lesson].queue[0];
    const entry=D.words[word];
    return {word:entry.word||word,...(entry.word?{wordId:word,ipa:entry.ipa,pos:entry.pos,sourceUnit:entry.sourceUnit,audio:entry.audio}:{}),line:entry.line,options:x.choices.map(({id,key})=>({id,label:D.words[key].meaning,icon:D.words[key].icon}))};
  }
  function verify(x,id,word){
    const option=x.choices.find(item=>item.id===id);
    return option?option.key===word:null;
  }
  function chances(x){
    const hand=x.method==="hand",bait=hand?x.bait:"rice";
    const gear=hand?D.gear[x.rod].bonus+D.gear[bait].bonus:0;
    return {rare:27+gear+(bait==="giant"?8:0),collection:(8+Math.round(gear/4))*(bait==="giant"?2:1)};
  }
  // Kept solely to validate photos and specimen tickets issued by earlier releases.
  const historicVisitors=new Set("clownfish blue_tang leafy_dragon lionfish axolotl eel discus nautilus white_shark whale_shark oarfish arapaima cuttlefish turtle jewel_cichlid butterflyfish elephantnose giraffe_catfish goldspot_bream marine_comet pulchra platinum_arowana goliath_tiger atlantic_tarpon".split(" "));
  const silver=new Set("mullet bream bass seabream amberjack greenling".split(" "));
  function eligibleOrigin(key,world){return Object.hasOwn(D.worlds,world)&&Object.hasOwn(D.fish,key)&&(D.fish[key].world===world||historicVisitors.has(key));}
  function weighted(items,weight,random){
    let draw=random()*items.reduce((sum,k)=>sum+weight(k),0);
    for(const k of items){draw-=weight(k);if(draw<0)return k;}
    return items.at(-1);
  }
  function roll(x,random){
    const run=x.runs[x.lesson],deep=x.method==="lure"&&x.lure==="sinking";
    const ticket=[random(),random(),random(),random()];
    const local=Object.keys(D.fish).filter(k=>D.fish[k].world===x.world&&(!D.fish[k].deep||deep));
    let pool=local.filter(k=>k!==run.lastHook&&k!==run.lastFish);
    const unseen=k=>!x.found.includes(k);
    if(x.worldCatches[x.world]<3&&pool.some(unseen))pool=pool.filter(unseen);
    if(x.dullStreak>=4)pool=pool.filter(k=>D.fish[k].tier>0||unseen(k));
    // Record hooks (including escaped catches), independently of owned field-guide entries.
    // Only eligible neighbours in this water count toward its rest period.
    const history=(x.recentHooks||x.recentFish).filter(k=>local.includes(k));
    const fresh=D.worlds[x.world].water==="fresh";
    const windowSize=fresh?Math.ceil(local.length*.8):8;
    const recent=history.slice(-windowSize);
    const firstVisit=fresh?pool.filter(k=>!history.includes(k)):[];
    const rested=pool.filter(k=>!recent.includes(k));
    if(firstVisit.length)pool=firstVisit;
    else if(rested.length)pool=rested;
    else pool=[history.find(k=>pool.includes(k))]; // Oldest eligible highlight if the guarantee takes priority.
    const {rare,collection}=chances(x),prob=[100-rare-collection,rare,collection];
    const groups=[0,1,2].map(tier=>pool.filter(k=>D.fish[k].tier===tier));
    const radar=k=>x.method==="hand"&&x.bait==="radar"&&!x.found.includes(k)?3:1;
    const weight=k=>radar(k)*(x.found.includes(k)?1:2)*(silver.has(k)&&x.found.includes(k)?.62:1);
    const tiers=[2,1,0].filter(t=>groups[t].length);
    // Reweight the individual species, including across rarity groups. Empty tiers redistribute.
    const tier=weighted(tiers,t=>prob[t]*groups[t].reduce((n,k)=>n+radar(k),0)/groups[t].length,()=>ticket[0]);
    const fish=weighted(groups[tier],weight,()=>ticket[1]);
    const r=ticket[2],crown=x.method==="hand"&&x.bait==="giant" ? .10 : .05;
    const sizeTier=r>=1-crown?"XL_CROWN":r<.30?"S":r<.75?"M":"L";
    const [lo,hi]=D.fish[fish].cm,[a,b]=bands[sizeTier];
    const lengthCm=Math.round((lo+(hi-lo)*(a+(b-a)*ticket[3]))*10)/10;
    return {fish,sizeTier,lengthCm,caughtWorld:x.world};
  }
  function price(fish,sizeTier,practice,variant,consolidation=false){
    if(variant==="starlight")return 8;
    const base=Math.round(D.fish[fish].price*multipliers[sizeTier]);
    if(!practice)return base;
    return consolidation?Math.max(4,Math.min(12,Math.ceil(base*.35))):1;
  }
  function guide(x){
    return Object.entries(D.fish).map(([key,f])=>x.found.includes(key)
      ?{key,world:f.world,protected:!!f.protected,category:f.category,localNarration:!!f.localNarration,ipa:f.ipa,fact:f.fact,subject:f.subject,prompt:f.prompt,memory:x.memories[key]||[],photo:x.photos[key],name:f.name,tier:f.tier,basePrice:f.price,notes:D.fieldNotes[key],maxLengthCm:x.records[key]?.maxLengthCm,crown:!!x.records[key]?.crown,starlight:!!x.records[key]?.starlight}
      :{tier:f.tier,world:f.world});
  }
  // Removing the uniquely identified inventory record and crediting the wallet occur in one save commit.
  function dispose(s,catchId,sale){
    const x=s.words,i=x.bag.findIndex(f=>String(f.catchId??f.id)===String(catchId));
    if(i<0||D.fish[x.bag[i].fish].protected)return false;
    const [f]=x.bag.splice(i,1);
    if(sale){s.coins+=f.price;x.earned+=f.price;}
    x.message=sale?"已卖出"+D.fish[f.fish].name+"，收入 "+f.price+" 币。":"已经放流，图鉴仍保留。";
    return true;
  }
  // Only settle inventory rows named in the displayed quote. A stale replay cannot sell later catches.
  function sellAll(s,ids){
    if(!Array.isArray(ids)||!ids.length)return false;
    const selected=new Set(ids.map(String)),bag=s.words.bag;
    const rows=bag.filter(f=>selected.has(String(f.catchId??f.id))&&!D.fish[f.fish].protected);
    if(!rows.length||rows.length!==selected.size)return false;
    const sold=new Set(rows),total=rows.reduce((n,f)=>n+f.price,0);
    s.words.bag=bag.filter(f=>!sold.has(f));s.coins+=total;s.words.earned+=total;
    s.words.message="已卖出 "+rows.length+" 条鱼，收入 "+total+" 币。";return true;
  }
  /** Public view of the lesson, excluding the answer mapping and private run queues. */
  const catalog={
    lessons:D.lessons,gear:D.gear,tiers:D.tiers,rods:D.rods,
    skins:D.skins,worlds:D.worlds
  };
  function present(x){
    if(transport){
      if(x.lessons||x.volume&&x.volume!=="warmup_harbor")return x;
      // Older servers sent warm-up snapshots before the per-volume menu existed.
      return {...x,volume:"warmup_harbor",lessons:Object.fromEntries(books.warm.map(k=>{
        const l=D.lessons[k];return [k,{title:l.title,subtitle:l.subtitle,previous:l.previous,count:l.words.length}];
      }))};
    }

    const {stage,lesson,method,format,rod,lure,bait,coastal,sinking,voice,sound,hint,misses,started,when,
      shrimp,radar,giant,lastWrong,message,earned,found,cleared,pending,bag,candidate}=x;
    const runs=Object.fromEntries(Object.entries(x.runs).map(([key,r])=>[key,{remaining:r.queue.length,practice:r.practice}]));
    const reviewed={};
    for(const key of new Set([...Object.values(x.memories).flat(),...bag.map(f=>f.word),pending?.word,lastWrong].filter(Boolean))){
      const entry=D.words[key]||x.wordNotes?.[key];if(!entry)continue;const {id,word,meaning,icon,line}=entry;reviewed[key]={id,word:word||id,meaning,icon,line,...(entry.audio?{audio:entry.audio}:{})};
    }
    const volume=x.volume||"warmup_harbor";
    const lessons=Object.fromEntries(Object.entries(D.lessons).filter(([id,l])=>(l.volume||"warmup_harbor")===volume||stage!=="courses"&&id===x.lesson).map(([id,l])=>[id,{title:l.title,subtitle:l.subtitle,previous:l.previous,count:l.words.length}]));
    const onLine=["haul","quiz"].includes(stage),encounter=onLine?D.fish[candidate]:null;
    return {bayFrom:x.bayFrom,bayAge:x.bayAge,volume,edition:books.available.get(volume)?.edition,lessons,appearance:D.appearance(x),ambient:x.ambient,ownedSkins:x.ownedSkins,wishes:family.publicView(x.wishes),world:x.world,ownedWorlds:x.ownedWorlds,hookTier:encounter?.tier,hookName:encounter?.name,encounterScale:encounter&&D.fish[candidate].cm[1]>150?1.35:encounter&&D.fish[candidate].cm[1]<6?.62:1,reviewed,skinId:x.skinId,floatStyle:D.worlds[x.world].night?x.fjordFloat:x.floatStyle,retrieveMs:x.retrieveMs,jigAt:x.jigAt||0,hookSize:x.specimen?.sizeTier,stage,lesson,method,format,rod,lure,bait,coastal,sinking,voice,sound,hint,misses,started,when,
      shrimp,radar,giant,lastWrong,message,earned,found,cleared,pending,bag,candidate:onLine?candidate:"",runs,
      guide:guide(x),eligible:x.studyWords.length,tideDay:x.tideDay,prompt:stage==="quiz"?question(x):null};
  }
  // A remote implementation receives only the command and expected revision. It must authenticate
  // the player, apply the command atomically and return the next compatible snapshot.
  let transport=null;
  function setTransport(provider){
    if(provider!==null&&(typeof provider?.load!=="function"||typeof provider?.command!=="function"))throw new TypeError("Invalid service transport");
    transport=provider;
  }
  function load(){return transport.load();}
  const remote=()=>transport!==null;
  function command(state,action,value){
    if(transport)return transport.command({action,value,revision:state.rev});
    const rules=typeof module!=="undefined"&&module.exports?require("./rules.js"):FishingRules;
    if(action.startsWith("w-wish-")){
      const english=typeof module!=="undefined"&&module.exports?require("./english-rules.js"):WordHarbor;
      return family.command(state,action,value,english.fresh);
    }
    if(action==="w-volume"&&!books.has(value))return books.load(value).then(()=>rules.act(state,action,value));
    const current=state.words?.runs?.[state.words.lesson]?.queue?.[0],target=books.volumeFor(current);
    if(action==="w-cast"&&books.available.has(target)&&!books.has(target))return books.load(target).then(()=>rules.act(state,action,value));
    const next=rules.act(state,action,value);
    if(["w-enter","w-courses"].includes(action)&&next.words&&!books.has(next.words.volume))return books.hydrate(JSON.stringify(next)).then(()=>next);
    return next;
  }
  function narration(key,kind,view){
    if(!["word","line"].includes(kind))return null;
    const p=view?.prompt,entry=(!transport&&D.words[key])||(p&&(p.wordId||p.word)===key?p:view?.reviewed?.[key]);
    if(!entry)return null;
    const text=kind==="word"?entry.word||key:entry.line;
    if(books.reference(key,true)&&books.volumeFor(key).startsWith("sz-oxford_"))return {text,recording:"data/packs/sz1/audio/"+key+"-"+kind+".mp3"};
    if(books.warm.some(l=>D.lessons[l].words.includes(key)))return {text,recording:"audio/words/"+key+"-"+kind+".mp3"};
    const volume=books.available.get(books.volumeFor(key)),clip=entry.audio?.[kind];
    if(volume&&Array.isArray(clip)&&clip.length===2&&clip.every(Number.isFinite)&&clip[0]>=0&&clip[1]>clip[0])
      return {text,recording:"data/packs/"+volume.pack+"/"+volume.volume+".mp3",clip:clip.slice()};
    return {text,recording:""};
  }
  return {books,narration,eligibleOrigin,freshWishes:family.fresh,validWishes:family.valid,load,remote,catalog,issue,validTicket,question,verify,roll,chances,price,guide,shuffle,dispose,sellAll,present,command,setTransport};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ServiceAdapter;
