/* Shared voyage rules. Each accepted action produces one complete save snapshot. */
const FishingRules = (() => {
  "use strict";
  const english = typeof module!=="undefined" && module.exports ? require("./english-rules.js") : WordHarbor;
  const ids = ["poem", "math", "english"];
  const phases = ["harbor", "spot", "cast", "wait", "catch", "math", "photo", "receipt", "tea", "words"];
  const teas = [
    { from: "张志和《渔歌子》", first: "西塞山前白鹭飞", next: "桃花流水鳜鱼肥", other: "独钓寒江雪", audio: "poem" },
    { from: "汉乐府《江南》", first: "鱼戏莲叶东", next: "鱼戏莲叶西", other: "万径人踪灭", audio: "lotus" },
    { from: "柳宗元《江雪》", first: "孤舟蓑笠翁", next: "独钓寒江雪", other: "鱼戏莲叶南", audio: "snow" }
  ];
  function fresh() {
    return { version: 1, rev: 0, phase: "harbor", angler:"boy", coins: 0, rod: false, trips: [0,0,0],
      book: [], work: null, tea: null, receipt: null, note: "" };
  }
  const nat = x => Number.isSafeInteger(x) && x >= 0;
  const validType = x => ids.includes(x);
  function valid(s) {
    if (!(s && s.version === 1 && phases.includes(s.phase) && nat(s.coins) && nat(s.rev)
      && typeof s.rod === "boolean" && typeof s.note === "string" && Array.isArray(s.trips) && s.trips.length===3 && s.trips.every(nat)
      && Array.isArray(s.book) && s.book.length<=60 && s.book.every(a=>a && validType(a.kind) && typeof a.title==="string" && typeof a.evidence==="string" && nat(a.variant) && typeof a.help==="boolean"))) return false;
    if (s.words!==undefined && !english.valid(s.words)) return false;
    if (s.phase==="words") {
      if(!s.words)return false;
      const back=s.wordReturn;
      return back===undefined || (back && phases.includes(back.phase) && back.phase!=="words"
        && nat(back.at) && typeof back.note==="string" && valid({...s,phase:back.phase,wordReturn:undefined}));
    }
    if (s.phase==="harbor") return true;
    if (s.phase==="receipt") return s.receipt && typeof s.receipt.text==="string" && nat(s.receipt.amount);
    if (s.phase==="tea") return s.tea && nat(s.tea.q) && nat(s.tea.wins) && s.tea.wins<2 && nat(s.tea.seed);
    const w=s.work;
    if (!(w && validType(w.kind) && nat(w.variant) && typeof w.help==="boolean" && nat(w.left) && nat(w.right)
      && [6,8].includes(w.total) && w.left+w.right<=w.total && nat(w.bite) && nat(w.misses) && typeof w.far==="boolean" && [0,1,2].includes(w.size))) return false;
    return w.kind==="math" ? s.phase==="math" : w.kind==="english" ? s.phase==="photo" : ["spot","cast","wait","catch"].includes(s.phase);
  }
  function read(raw) {
    if (!raw) return fresh();
    const saved=JSON.parse(raw);
    if(saved?.words)english.migrate(saved.words);
    if (!valid(saved)) throw new Error("存档格式无法读取");
    if(!["boy","girl"].includes(saved.angler))saved.angler="boy";
    return saved;
  }
  function finish(s,title,amount,detail) {
    const w=s.work;
    if (w) {
      const prior=s.book.some(a=>a.kind===w.kind && !a.help && a.variant%2!==w.variant%2);
      const evidence=w.help ? "提示后完成" : prior ? "换情境独立完成" : "独立完成";
      s.book.unshift({kind:w.kind,title,help:w.help,evidence,variant:w.variant});
      s.book=s.book.slice(0,60);
      s.trips[ids.indexOf(w.kind)]++;
    }
    s.coins+=amount; s.receipt={text:detail,amount}; s.work=null; s.tea=null; s.phase="receipt";
  }
  /** Invalid/stale controls return the original object. Time is milliseconds since epoch. */
  function act(state,action,value,now=Date.now(),rand=Math.random) {
    if(action==="angler"){
      const selectable=state.phase==="harbor" || state.phase==="words" && state.words.stage==="courses";
      return selectable && ["boy","girl"].includes(value) && value!==state.angler
        ? {...state,angler:value,rev:state.rev+1}:state;
    }
    if (action.startsWith("w-")) return english.act(state,action,value,now,rand);
    if (state.phase==="words") return state;
    const s=JSON.parse(JSON.stringify(state)), p=s.phase, w=s.work;
    s.note="";
    if (action==="start" && p==="harbor" && validType(value)) {
      const variant=s.trips[ids.indexOf(value)];
      s.work={kind:value,variant,help:false,left:0,right:0,total:variant%2?6:8,far:false,size:0,misses:0,bite:0};
      s.phase={poem:"spot",math:"math",english:"photo"}[value];
    } else if (action==="spot" && p==="spot") {
      if (value==="flower") s.phase="cast";
      else { w.help=true;s.note="船夫指了指水面：再找一找漂着桃花的地方。"; }
    } else if (action==="cast" && p==="cast" && (value==="near" || (value==="far" && s.rod))) {
      w.far=value==="far"; w.bite=now+1400+Math.floor(rand()*900);s.phase="wait";
    } else if (action==="reel" && p==="wait") {
      if (now<w.bite || (now>w.bite+3000 && w.misses<2)) {
        w.misses++;s.phase="cast";s.note=now<w.bite?"水纹才动，再等浮漂沉下去。":"鱼游开了，再抛一次。";
      } else {
        const r=rand(),smallLimit=w.far?0.15:0.30,mediumLimit=w.far?0.55:0.85;
        w.size=r<smallLimit?0:r<mediumLimit?1:2;s.phase="catch";
      }
    } else if (action==="timeout" && p==="wait" && w.misses<2 && now>w.bite+3000) {
      w.misses++;s.phase="cast";s.note="鱼游开了，再抛一次。";
    } else if (action==="land" && p==="catch" && ["sell","release"].includes(value)) {
      const size=["小","中","大"][w.size],price=value==="sell"?[6,9,12][w.size]:0;
      finish(s,size+"型鳜鱼拓",10+price,"委托 10 枚 · "+(price?"卖鱼 "+price+" 枚":"已放流")+" · "+size+"型鳜鱼拓已入册");
    } else if (action==="move" && p==="math" && ["left","right","undoLeft","undoRight"].includes(value)) {
      if (["left","right"].includes(value) && w.left+w.right<w.total) w[value]++;
      else if (value==="undoLeft" && w.left) w.left--;
      else if (value==="undoRight" && w.right) w.right--;
      else return state;
    } else if (action==="deliver" && p==="math") {
      if (w.left+w.right===w.total && w.left===w.right) finish(s,"两船均分货单",10,"每船 "+w.left+" 条 · 货单已入册");
      else {w.help=true;s.note=w.left+w.right<w.total?"岸上还有鱼牌，把它们都装上船。":"比比两船的鱼牌，从多的一船取回一条试试。";}
    } else if (action==="hint" && p==="photo") {
      w.help=true;s.note=w.variant%2?"找靠近小船的鲨鱼。":"找靠近礁石的鲨鱼。";
    } else if (action==="photo" && p==="photo" && ["boat","rocks"].includes(value)) {
      if (value===(w.variant%2?"boat":"rocks")) finish(s,value==="boat"?"船边鲨影":"礁边鲨影",10,"摄影委托 10 枚 · 鲨鱼观察画页已入册");
      else {w.help=true;s.note="拍到另一条了。再听听 near the 后面的词。";}
    } else if (action==="tea" && p==="harbor") {
      s.tea={q:0,wins:0,seed:Math.floor(rand()*3)};s.phase="tea";
    } else if (action==="answer" && p==="tea" && typeof value==="boolean") {
      if (value) s.tea.wins++;
      const correct=teas[(s.tea.q+s.tea.seed)%3].next;
      s.tea.q++;
      if (s.tea.wins===2) finish(s,"茶棚接诗",6,"接对两句 · 茶棚酬劳 6 枚");
      else if(s.tea.q===3) finish(s,"茶棚接诗",0,"本单三句已练完。末题应接“"+correct+"”。回码头可免费接新单。");
      else s.note=value?"接对了，再听一句。":"上一句应接“"+correct+"”。换一句试试。";
    } else if (action==="buy" && p==="harbor" && !s.rod && s.coins>=24) {
      s.rod=true;s.coins-=24;s.note="长竿已装船，下次可以抛到远水。";
    } else if (action==="home" && p!=="harbor") {
      s.work=null;s.tea=null;s.receipt=null;s.phase="harbor";
    } else return state;
    s.rev++;
    return s;
  }
  return { fresh,read,act,teas };
})();
if (typeof module!=="undefined" && module.exports) module.exports=FishingRules;
