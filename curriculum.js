/* Four-level course catalog and atomic, per-volume registration for the offline adapter. */
const Curriculum=(()=>{
  "use strict";
  const unitSizes={"sz-oxford_1s":[11,8,11,8,8,9],"sz-oxford_1x":[8,9,14,11,10,12]};
  const courses=[
    {id:"sz-oxford",stage:"小学",name:"沪教深圳 · 英语口语交际",volumes:[["1s","深圳一年级上册","2024–2025 新版"],["1x","深圳一年级下册","2024–2025 新版"]]},
    {id:"warmup",stage:"小学",name:"奇境渔湾 · 启蒙热身",volumes:[["harbor","启蒙热身包","原创 · 六关"]] },
    {id:"starter",stage:"小学",name:"小学启蒙",volumes:["1s","1x","2s","2x"].map(k=>[k,"一二"[+k[0]-1]+"年级"+(k[1]==="s"?"上":"下")+"册","原创高频启蒙"])},
    {id:"field",stage:"小学",name:"自然观察 · 课外拓展",volumes:["一","二","三"].map((n,i)=>[String(i+1),n+"年级拓展","原创自然观察"])},
    {id:"pep",stage:"小学",name:"人教 PEP · 三年级起点",volumes:["3s","3x"].map(k=>[k,"三年级"+(k[1]==="s"?"上":"下")+"册","人教 PEP · 2024年起逐级修订"])}
  ];
  const extra=typeof module!=="undefined"&&module.exports?require("./curriculum-releases"):CurriculumReleases;
  const counts={"sz-oxford_1s":6,"sz-oxford_1x":6,field_1:2,field_2:2,field_3:2,starter_1s:5,starter_1x:5,starter_2s:5,starter_2x:5,pep_3s:9,pep_3x:11,...extra};
  const slots=new Map(),available=new Map(),pending=new Map(),loaded=new Set();
  for(const course of courses)for(const v of course.volumes){
    const [volume,,edition,optional]=v,key=course.id+"_"+volume;
    if(course.id==="warmup")continue;
    const meta={pack:course.id,volume,edition,optional:!!optional};slots.set(key,meta);
    if(!optional||Object.hasOwn(extra,key)){available.set(key,meta);if(optional)v[3]=false;}
  }
  const data=()=>typeof module!=="undefined"&&module.exports?require("./english-data"):WordHarborData;
  const warm=Object.freeze(["port","motions","nature","weather","colors","habits"]);
  function validate(book){
    if(!book||!slots.has(book.pack+"_"+book.volume)||!Array.isArray(book.lessons)||!book.lessons.length)throw Error("册次无效");
    const keys=new Set(),lines=new Set();
    for(const [i,unit] of book.lessons.entries()){
      if(book.pack==="sz-oxford")lines.clear();
      if(unit.id!=="l"+(i+1)||typeof unit.unit!=="string"||!unit.unit.trim()||keys.has(unit.id)||!unit.title?.trim()||unit.words?.length!==(unitSizes[book.pack+"_"+book.volume]?.[i]??10))throw Error("关卡编号、标题或词数错误");
      keys.add(unit.id);const meanings=new Set(unit.words.map(w=>w.meaning));
      for(const w of unit.words){
        if(![w.word,w.pos,w.meaning,w.ipa,w.line].every(t=>typeof t==="string"&&t.trim())||!/^\/[\s\S]+\/$/.test(w.ipa)||!/[a-z]/i.test(w.line)||!/\p{Script=Han}/u.test(w.meaning))throw Error("缺少词条字段 "+w.word);
        if(lines.has(w.word.toLowerCase()))throw Error("同册词形重复 "+w.word);
        lines.add(w.word.toLowerCase());
        if(w.distractors?.length!==3||new Set([w.meaning,...w.distractors]).size!==4||!w.distractors.every(m=>meanings.has(m)))throw Error("干扰项冲突 "+w.word);
      }
    }
    return book;
  }
  function install(book){
    validate(book);const key=book.pack+"_"+book.volume;if(loaded.has(key))return;
    const d=data(),newLessons={},newWords={};let previous;
    for(const l of book.lessons){
      const id=key+"_"+l.id,ids=l.words.map((w,i)=>id+"_w"+i);
      for(const [i,w] of l.words.entries())newWords[ids[i]]={...w,id:ids[i],icon:"",distractors:w.distractors.map(m=>ids[l.words.findIndex(row=>row.meaning===m)])};
      newLessons[id]={title:l.title,subtitle:l.unit,volume:key,previous,words:ids};previous=id;
    }
    available.get(key).edition=book.edition;Object.assign(d.words,newWords);Object.assign(d.lessons,newLessons);loaded.add(key);
  }
  // file:// cannot fetch a sibling JSON in Chromium. The build makes a byte-equivalent
  // classic-script delivery for a single selected volume; HTTP uses ordinary JSON.
  function readVolume(key){
    const {pack,volume}=available.get(key),base="data/packs/"+pack+"/"+volume;
    if(typeof module!=="undefined"&&module.exports)return Promise.resolve(require("./"+base+".json"));
    if(location.protocol!=="file:")return fetch(base+".json").then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json();});
    return new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.src=base+".offline.js";
      script.onload=()=>{script.remove();const b=files.get(key);files.delete(key);if(b)resolve(b);else reject(Error("课包内容为空"));};
      script.onerror=()=>{script.remove();reject(Error("本地课包未能打开"));};document.head.append(script);
    });
  }
  const files=new Map();
  function load(key,reader=readVolume){
    if(key==="warmup_harbor"||loaded.has(key))return Promise.resolve();
    if(!available.has(key))return Promise.reject(Error("册次尚未开放"));
    if(!pending.has(key))pending.set(key,Promise.resolve().then(()=>reader(key)).then(book=>{
      if(book.pack+"_"+book.volume!==key)throw Error("课包与册次不匹配");install(book);
    }).finally(()=>pending.delete(key)));
    return pending.get(key);
  }
  // References are structural and bounded by the release manifest. Historic saves need
  // no textbook payload to validate queues, paid catches, or learned-word memories.
  function volumeFor(id){return typeof id==="string"?id.split("_").slice(0,2).join("_"):"";}
  function reference(id,word=false){
    if(typeof id!=="string")return false;
    const m=/^([a-z]+(?:-[a-z]+)*_[a-z0-9]+)_l([1-9][0-9]*)(?:_w(0|[1-9][0-9]*))?$/.exec(id);
    return !!m&&word===(m[3]!==undefined)&&Object.hasOwn(counts,m[1])&&Number(m[2])<=counts[m[1]]&&(!word||Number(m[3])<(unitSizes[m[1]]?.[Number(m[2])-1]??10));
  }
  function hydrate(raw){
    let state;try{state=JSON.parse(raw);}catch{return Promise.resolve();}
    const x=state?.words;if(!x)return Promise.resolve();
    const need=new Set();
    if(state.phase==="words"&&x.stage==="courses")need.add(x.volume);
    if(state.phase==="words"&&x.stage!=="courses")need.add(volumeFor(x.lesson));
    if(state.phase==="words"&&(x.lesson==="tide"||["quiz","haul"].includes(x.stage)))need.add(volumeFor(x.runs?.[x.lesson]?.queue?.[0]));
    return Promise.all([...need].filter(k=>available.has(k)).map(k=>load(k)));
  }
  return {courses,slots,available,counts,reference,volumeFor,warm,validate,install,load,hydrate,has:key=>key==="warmup_harbor"||loaded.has(key),file:book=>files.set(book.pack+"_"+book.volume,book)};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=Curriculum;
