/* Wire accessible voyage controls, local narration, artwork and atomic single-slot saves. */
(() => {
  "use strict";
  const $=s=>document.querySelector(s), main=$("#main"), dialog=$("#overlay"), audio=$("#voice");
  const key="poetry-fishing.harbor.v1";
  const titles={poem:"桃花寻鳜",math:"两船分鱼",english:"海湾寻鲨"};
  const info={poem:["诗词江湖","循着诗句，找到水面上的桃花。"],math:["水乡鱼市","帮掌柜给两条小船分鱼。"],english:["世界海洋","听船员的口令，拍下鲨鱼。"]};
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let state=FishingRules.fresh(), writable=!ServiceAdapter.remote(), tick, modal="", busy=false;
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopVoice();});
  window.addEventListener("pagehide",()=>stopVoice());
  function notice(msg){$("#saveNotice").textContent=msg;}
  const work=()=>state.work||{};
  function button(label,action,value="",css=""){return '<button class="'+css+'" data-act="'+action+'" data-value="'+esc(value)+'">'+label+'</button>';}
  function listen(file,label="听一听"){return button("▷ "+label,"listen",file,"textBtn");}
  function painting(kind){return '<canvas data-art="'+kind+'" aria-hidden="true"></canvas>';}
  function redraw(){
    document.querySelectorAll("canvas[data-art]").forEach(c=>{
      const w=work(),live=c.closest(".scene"),a=state.book[Number(c.closest(".folio")?.dataset.index)];
      const amount=a?.variant%2?3:4;
      const scene=live?{flip:w.kind==="english"?Boolean(Math.floor(w.variant/2)%2):Boolean(w.variant%2),
        left:w.left,right:w.right,bank:w.total-w.left-w.right}:a?{flip:Boolean(Math.floor(a.variant/2)%2),subject:a.kind==="english"?(a.variant%2?"boat":"rocks"):null,left:amount,right:amount,bank:0,fishScale:a.title.startsWith("大")?1.9:a.title.startsWith("小")?1.15:1.6}:{};
      RiverArt.draw(c,c.dataset.art,{...scene,angler:state.angler});
    });
  }
  function narrate(id){
    if(!/^[a-z]+$/.test(id))return;
    stopVoice();audio.src="audio/"+id+".wav";
    audio.play().catch(()=>notice("语音暂时未能播放，点朗读可再听一次。"));
  }
  const familyPanel=k=>["wardrobe","wishes"].includes(k);
  function home(){
    return '<section class="hero spring-hero"><img class="spring-cover" alt="" src="art/spring-river'+(state.angler==="girl"?'-girl':'')+'.webp"><div class="heroText"><span class="eyebrow">西塞山 · 春汛</span><h1>星海渔记</h1><p><span lang="en">Astraline</span> · 桃花流水鳜鱼肥</p></div></section>'+
      '<div class="harbor-departure">'+WordHarborView.anglerPicker(state.angler)+button("衣橱","w-panel","wardrobe")+button("心愿券","w-panel","wishes")+'<button class="primary" data-act="w-textbooks">英语钓词 · 选年级与课本</button><button data-act="w-enter">继续航程 / 启蒙热身</button><a class="textBtn" href="?playtest=05g#words">试玩领 99,999 币</a></div>'+
      '<section aria-label="选择航线"><div class="hrow"><h2>今日出航</h2>'+listen("harbor","听引导")+'</div><div class="cards">'+
      Object.keys(titles).map(k=>'<button class="card" data-act="start" data-value="'+k+'"><span class="picture">'+painting(k)+'</span><span class="cardBody"><small>'+info[k][0]+'</small><strong>'+titles[k]+'</strong><span>'+info[k][1]+'</span></span></button>').join("")+
      '</div></section><div class="teaBanner"><div><strong>渡口茶棚</strong><small>接对两句诗，领 6 枚金币</small></div>'+button("去接诗 →","tea")+'</div>';
  }
  function localChoices(left,right){return '<div class="options">'+left+right+'</div>';}
  function details(){
    const w=work(), p=state.phase;
    if(p==="spot"){
      return '<h2>诗里写的是哪片水面？</h2><p>西塞山前白鹭飞，桃花流水鳜鱼肥。</p>'+listen("poem","听船夫读诗")+listen("spot","听玩法");
    }
    if(p==="cast")return '<h2>选个抛竿的位置</h2><p>浮漂沉下去，再点提竿。'+(w.misses>=2?"这次浮漂会等你。":"")+'</p>'+listen("cast","听钓法")+'<div class="options">'+button("近岸抛竿","cast","near","primary")+(state.rod?button("长竿 · 远水","cast","far"):"")+'</div>';
    if(p==="wait")return '<h2 id="biteLine" aria-live="polite">看浮漂，等它沉下去……</h2><p>'+(w.far?"远水":"近岸")+' · '+(w.misses>=2?"辅助提竿已开启":"鱼咬钩时提竿")+'</p>'+button("提竿","reel","","primary");
    if(p==="catch")return '<h2>上钩了！一尾'+["小","中","大"][w.size]+'型<ruby>鳜<rt>guì</rt></ruby>鱼</h2><p>选一种方式返航，鱼拓都会留下。</p>'+listen("fish","听鱼名")+localChoices(button("卖鱼 · "+[6,9,12][w.size]+" 币","land","sell","primary"),button("放回江里","land","release"));
    if(p==="math"){
      const bank=w.total-w.left-w.right;
      function bin(side,n){return '<div><strong>'+({left:"左船",right:"右船"}[side])+' · '+n+' 条</strong><div class="options"><button data-act="move" data-value="'+side+'" '+(!bank?"disabled":"")+'>装一条</button><button data-act="move" data-value="'+(side==="left"?"undoLeft":"undoRight")+'" '+(!n?"disabled":"")+'>取一条</button></div></div>';}
      return '<h2>把 '+w.total+' 条鱼全部平分给两条船</h2>'+listen("math","听掌柜说")+'<p class="counts">岸上还剩 '+bank+' 条</p><div class="bins">'+bin("left",w.left)+bin("right",w.right)+'</div>'+button("交货单","deliver","","primary");
    }
    if(p==="photo"){
      const target=w.variant%2?"boat":"rocks";
      return '<h2 lang="en">Find the shark near the '+target+'.</h2><p>听船员的口令，在两处海面中选一处拍照。</p>'+listen(target,"再听口令")+button("看中文提示","hint","","textBtn");
    }
    if(p==="tea"){
      const t=state.tea, q=FishingRules.teas[(t.q+t.seed)%3],right=button(q.next,"answer","yes"),wrong=button(q.other,"answer","no");
      return '<span class="tag">'+q.from+'　·　已接对 '+t.wins+' / 2</span><h2>'+q.first+'，下一句是？</h2>'+listen(q.audio==="poem"?"egret":q.audio,"听上句")+localChoices(...((t.q+t.seed)%2?[wrong,right]:[right,wrong]));
    }
    return '<h2>这一趟收获了 '+state.receipt.amount+' 枚金币</h2><p>'+esc(state.receipt.text)+'</p>'+button("收好，回码头","home","","primary");
  }
  function task(){
    const w=work(),p=state.phase,k=w.kind||"home";
    const title=p==="tea"?"渡口茶棚":p==="receipt"?"返航收账":titles[k];
    let pins="";
    if(p==="spot"){
      const sides=w.variant%2?["reeds","flower"]:["flower","reeds"];
      pins=sides.map((s,i)=>button(s==="flower"?"漂花水面":"芦苇浅湾","spot",s,"scenePick "+(i?"right":"left"))).join("");
    }else if(p==="photo"){
      const sides=Math.floor(w.variant/2)%2?["boat","rocks"]:["rocks","boat"];
      pins=sides.map((s,i)=>'<button class="scenePick '+(i?"right":"left")+'" data-act="photo" data-value="'+s+'" aria-label="'+(i?"右":"左")+'边，'+(s==="boat"?"靠船":"靠礁石")+'的鲨鱼">拍'+(i?"右":"左")+'边</button>').join("");
    }
    return '<section class="task"><div class="stageLabel"><span class="eyebrow voyage-player"><img src="art/angler-'+state.angler+'.webp" alt="'+(state.angler==="girl"?"女孩":"男孩")+'">'+(info[k]?.[0]||"西塞渡口")+'</span>'+
      (p!=="receipt"?button("回码头","exit","","textBtn docklink"):"")+'</div><h1>'+title+'</h1><div class="scene">'+painting(p==="catch"?"catch":k)+
      pins+(p==="wait"?'<span class="ripple"></span><span class="float"></span>':'')+'</div><div class="panel">'+details()+
      (state.note?'<p class="note" role="status">'+esc(state.note)+'</p>':'')+'</div></section>';
  }
  function timer(){
    clearTimeout(tick);
    if(state.phase!=="wait")return;
    const now=Date.now(),w=work();
    if(now>w.bite+3000 && w.misses<2){dispatch("timeout");return;}
    if(now>=w.bite){
      $(".float")?.classList.add("bite");
      const line=$("#biteLine");if(line)line.textContent="浮漂沉了！现在提竿";
      if(w.misses<2)tick=setTimeout(timer,Math.max(1,w.bite+3001-now));
    }else tick=setTimeout(timer,w.bite-now);
  }
  function render(focus=false){
    const old=document.activeElement;
    const previous=old?.dataset.act, val=old?.dataset.value;
    const words=state.phase==="words";
    FishingAudio.configure(words?state.words:null);
    main.innerHTML=words?WordHarborView.render(ServiceAdapter.present(state.words),Boolean(state.wordReturn),state.angler):state.phase==="harbor"?home():task();$("#balance").textContent=state.coins;
    $("#wordNav").hidden=!words;$("#harborBtn").hidden=!words;$("#harborBtn").textContent=state.wordReturn?"回原航程":"回母港";$("#bookBtn").hidden=words;$("#shopBtn").hidden=words;
    document.body.classList.toggle("word-voyage",words);
    document.body.classList.toggle("fishing-stage",words&&state.words.stage!=="courses");
    if(words){
      const canOpen=["ready","courses","complete"].includes(state.words.stage);
      $("#wordNav").querySelectorAll("button").forEach(b=>b.disabled=!canOpen&&b.dataset.value!=="settings");
      WordHarborView.paint(ServiceAdapter.present(state.words),state.angler);
    }else WordSea.stop();
    redraw();
    if(focus && !dialog.open){
      const matching=[...main.querySelectorAll("button:not(:disabled)")].find(b=>b.dataset.act===previous && b.dataset.value===val);
      (matching||main.querySelector("button.primary, .wh-answers button, .wh-lesson:not(:disabled), .scenePick, .options button, .card"))?.focus({preventScroll:true});
    }
    // Queue expired timers after a restore so a dispatch never nests inside a save.
    clearTimeout(tick);if(state.phase==="wait")tick=setTimeout(timer,0);
    if(words&&state.words.stage==="courses"){
      const midnight=new Date();midnight.setHours(24,0,0,0);
      tick=setTimeout(()=>render(),Math.max(1,midnight.getTime()-Date.now()));
    }
    if(words&&state.words.when)tick=setTimeout(()=>dispatch("w-tick"),Math.max(1,state.words.when-Date.now()));
  }
  async function sync(){
    if(!writable)return false;
    for(;;){
      const raw=localStorage.getItem(key);
      try{await ServiceAdapter.books.hydrate(raw);}catch{throw Object.assign(Error("课包读取失败，恢复连接后可重试。"),{code:"PACK_LOAD"});}
      if(raw!==localStorage.getItem(key))continue;
      const next=FishingRules.read(raw);if(next.rev===state.rev)return false;
      stopVoice();state=next;return true;
    }
  }
  async function dispatch(action,value){
    if(busy){if(action==="timeout")tick=setTimeout(timer,50);if(action==="w-tick")tick=setTimeout(()=>dispatch("w-tick"),30);return;}
    busy=true;
    try{
      if(action==="w-volume"&&!ServiceAdapter.remote()){
        notice("正在打开课本…");
        try{await ServiceAdapter.books.load(value);}catch{notice("课包未能打开。请检查连接或本地文件，再选择这册重试。");return;}
        notice("");
      }
      const commit=async()=>{
        if(writable){
          try{if(await sync()){render();if(dialog.open)showModal(modal);return;}}
          catch(e){if(e.code==="PACK_LOAD")throw e;throw Object.assign(Error("存档暂时无法同步，请重试。"),{code:"SAVE_SYNC"});}
        }
        const wish=action.startsWith("w-wish-");
        if(wish&&!ServiceAdapter.remote()&&!writable)throw Object.assign(new Error("本机存档不可用，心愿券尚未变更。"),{code:"WISH_INPUT"});
        const base=state;
        const next=await ServiceAdapter.command(base,action,value);
        if(next===state)return;
        // PIN verification can yield while another tab updates the wallet.
        if(writable&&(await sync()||state.rev!==base.rev)){render();if(dialog.open)showModal(modal);return;}
        if(writable){try{localStorage.setItem(key,JSON.stringify(next));}catch{if(wish)throw Object.assign(new Error("心愿券保存失败，金币和券保持原状。"),{code:"WISH_INPUT"});writable=false;notice("保存失败，可以继续本次航行。请保持页面打开。");}}
        const prior=state.words?.stage;
        state=next;
        const keepPanel=dialog.open&&(state.phase==="words"||familyPanel(modal));
        if(dialog.open&&!keepPanel){dialog.close();modal="";}
        if(["start","home","tea","land","photo","deliver","answer"].includes(action))audio.pause();
        render(true);
        if(keepPanel)showModal(modal);
        if(state.phase==="words"){
          const x=state.words;
          if(x.stage!==prior&&x.sound){
            if((x.stage!=="wait"&&x.stage!=="lure")||prior==="casting")WordHarborView.fx(x.stage);
            if(x.stage==="haul"&&SeaQuality.level()==="reduced")WordHarborView.fx("breach",x);
          }
          if(x.stage==="quiz"&&prior!=="quiz"&&x.voice){const prompt=ServiceAdapter.present(x).prompt;wordSpeak(prompt.wordId||prompt.word,"word");}
          else if(["w-home","w-courses","w-answer","w-lesson","w-volume","w-tide"].includes(action)||action==="w-voice"&&!x.voice)stopVoice();
        }else if(action==="w-home")stopVoice();
        if(action==="start"){
          narrate(value==="english"?(work().variant%2?"boat":"rocks"):value==="math"?"math":"poem");
        }else if(action==="tea")narrate("school");
      };
      if(writable && navigator.locks) await navigator.locks.request(key,commit);else await commit();
    }catch(error){
      if(["PACK_LOAD","SAVE_SYNC"].includes(error.code))notice(error.message);
      else if(error.code==="WISH_INPUT"&&$("#familyStatus"))$("#familyStatus").textContent=error.message;
      else if(ServiceAdapter.remote())offerReload();
      else notice("操作未完成，请重试。");
    }finally{busy=false;}
  }
  function showModal(which){
    const previous=modal;
    modal=which;let html="";
    if(familyPanel(which)){
      const profile=state.words?ServiceAdapter.present(state.words):{ownedSkins:["classic_cyan"],skinId:"classic_cyan",wishes:{offers:ServiceAdapter.freshWishes().offers,tickets:[],defaultPin:true}};
      html=which==="wardrobe"?FamilyPanels.wardrobe(profile,state.coins,state.angler):FamilyPanels.wishes(profile,state.coins);
    }else if(state.phase==="words")html=WordHarborView.modal(which,{coins:state.coins,words:ServiceAdapter.present(state.words)});
    if(which==="book")html='<h2>航海册</h2><p>共完成 '+state.trips.reduce((a,b)=>a+b,0)+' 趟委托 · 最近 60 张作品</p>'+
      (state.book.length?state.book.map((a,i)=>'<div class="folio" data-index="'+i+'">'+painting(a.kind==="poem"?"catch":a.kind)+'<div><strong>'+esc(a.title)+'</strong><small>'+titles[a.kind]+' · '+esc(a.evidence)+'</small></div></div>').join(""):'<p>第一张作品会在交付委托后入册。放流也能保留鱼拓。</p>');
    if(which==="shop")html='<h2>船具铺</h2><p>基础竿、普通饵与相机可免费借用。</p><h3>远水长竿</h3><p>解锁远水抛点，提高遇到大鳜鱼的机会。</p><p class="walletLine">售价 24 币　·　现有 '+state.coins+' 币</p>'+
      (state.rod?'<strong>已装船</strong>':state.phase!=="harbor"?'<p>回码头后可购买。</p>':state.coins<24?'<p>再攒 '+(24-state.coins)+' 币就能装船。</p>':button("买下长竿","buy","","primary"));
    if(which==="exit")html='<h2>结束这趟委托？</h2><p>回码头将放弃这趟未交的进度。直接关闭游戏，下次打开可以续玩。</p>'+button("放弃本单，回码头","home");
    const sheet=$("#sheet");sheet.innerHTML=html;
    const heading=sheet.querySelector("h2");$("#panelTitle").textContent=heading?.textContent||"航行面板";heading?.remove();
    if(previous!==which)sheet.scrollTop=0;
    if(!dialog.open)dialog.showModal();redraw();
    if(state.phase==="words")WordHarborView.paint(ServiceAdapter.present(state.words),state.angler);
  }
  function stopVoice(){NarrationPlayer.stop(audio);}
  function wordSpeak(id,kind){
    if(document.hidden)return;
    WordHarborView.speak(audio,id,kind,()=>{
      notice("语音暂时未能播放，可再次点击朗读。");
      // Audio rejection can arrive before the render's storage lock is released.
      function showFallback(){
        const x=state.words;
        if(state.phase!=="words"||x.stage!=="quiz"||x.format!=="pictures"||x.hint||(ServiceAdapter.present(x).prompt.wordId||ServiceAdapter.present(x).prompt.word)!==id)return;
        if(busy){setTimeout(showFallback,25);return;}
        dispatch("w-hint",id);
      }
      setTimeout(showFallback,0);
    },state.words?ServiceAdapter.present(state.words):null);
  }
  function parentPin(){
    const field=$("#sheet [name=pin]");
    if(!field||!field.reportValidity())return null;
    return field.value;
  }
  document.addEventListener("change",e=>{
    if(!e.target.matches("form[data-family] select"))return;
    const {title,cost}=e.target.selectedOptions[0].dataset,fields=e.target.form.elements;
    fields.title.value=title||"";fields.cost.value=cost||"";
  });
  document.addEventListener("submit",e=>{
    const form=e.target;if(!form.dataset.family)return;e.preventDefault();
    const pin=parentPin();if(!pin)return;
    const fields=new FormData(form);
    if(form.dataset.family==="offer")dispatch("w-wish-offer",{pin,id:Number(fields.get("offer")),title:fields.get("title").trim(),cost:Number(fields.get("cost"))});
    else dispatch("w-wish-pin",{pin,newPin:fields.get("newPin")});
  });
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-act]");if(!b)return;
    const {act,value}=b.dataset;
    if(act.startsWith("w-")){
      WordHarborView.unlockSound();NarrationPlayer.unlock();
      if(act==="w-textbooks"){
        (async()=>{
          const freshProfile=!state.words;
          if(state.phase!=="words")await dispatch("w-enter");
          if(state.words?.stage==="catch"){notice("先将当前鱼获入篓或放归，再切换课本。");return;}
          if(state.words?.stage!=="courses")await dispatch("w-courses");
          if(freshProfile&&state.words?.stage==="courses")await dispatch("w-volume","sz-oxford_1s");
          document.querySelector(".wh-grade-picker")?.scrollIntoView({block:"center"});
        })();return;
      }
      if(act==="w-photo"&&state.words?.world==="maple"&&BayWatercolor.scenery==="skiff"){dispatch(act,{id:value,site:"skiff"});return;}
      if(act==="w-site"&&state.words?.world==="maple"&&["ready","courses","complete"].includes(state.words.stage)){BayWatercolor.chooseScene(value);dialog.close();redraw();return;}
      if(act==="w-scenery"){if(!["courses","ready","complete"].includes(state.words?.stage)||value==="skiff"&&state.words.world!=="maple")return;BayWatercolor.chooseScene(value);showModal("settings");return;}
      if(act==="w-quality"){if(SeaQuality.choose(value))showModal("settings");return;}
      if(act==="w-wish-claim"){const [offer,next]=value.split("/").map(Number);dispatch(act,{offer,next});return;}
      if(act==="w-wish-settle"){const [id,status]=value.split("/"),pin=parentPin();if(pin)dispatch(act,{id:Number(id),status,pin});return;}
      if(act==="w-sell-all"){dispatch(act,value.split(",").filter(Boolean));return;}
      if(act==="w-panel"){showModal(value);return;}
      if(act==="w-museum"){
        const [key,kind]=value.split("/");
        if(!state.words.voice){notice("朗读已关闭，可在声音设置中开启。");return;}
        if(/^[a-z][a-z0-9_]{0,39}$/.test(key)&&ServiceAdapter.present(state.words).guide.some(f=>f.key===key&&(["name","fact"].includes(kind)||kind==="zh"&&f.localNarration))){
          stopVoice();audio.src="audio/museum/"+key+"-"+kind+".mp3";audio.play().catch(e=>{if(e.name!=="AbortError")notice("朗读暂时未能播放。");});
        }
        return;
      }
      if(act==="w-audio"){if(state.words?.voice)wordSpeak(...value.split("/"));else notice("朗读已关闭，可在声音设置中开启。");return;}
      dispatch(act,act==="w-cast"&&SeaQuality.level()==="reduced"?"reduced":value);return;
    }
    if(act==="listen"){narrate(value);return;}
    if(act==="exit"){showModal("exit");return;}
    dispatch(act,act==="answer"?value==="yes":value);
  });
  $("#shopBtn").onclick=()=>showModal("shop");$("#bookBtn").onclick=()=>showModal("book");
  $("#closeModal").onclick=()=>dialog.close();
  dialog.addEventListener("click",e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();});
  dialog.addEventListener("close",()=>{stopVoice();modal="";if(state.phase==="words")WordHarborView.paint(ServiceAdapter.present(state.words),state.angler);});
  window.addEventListener("resize",redraw);
  window.addEventListener("storage",async event=>{
    if(event.key!==key)return;
    try{if(await sync()){render();if(dialog.open)showModal(modal);}}catch{notice("另一窗口的进度无法读取。");}
  });
  // Reload remote games from their authority. Their public snapshots never replace local saves.
  function offerReload(){
    clearTimeout(tick);
    notice("航程状态需要重新载入。");
    const retry=document.createElement("button");retry.textContent="重新载入航程";
    retry.onclick=()=>{retry.disabled=true;start();};
    $("#saveNotice").append(retry);
  }
  async function start(){
    if(writable){
      let raw;
      try{raw=localStorage.getItem(key);}catch{writable=false;notice("本机存储不可用，本次仅在此页保存。");}
      while(raw){
        try{await ServiceAdapter.books.hydrate(raw);}catch{offerReload();return;}
        const current=localStorage.getItem(key);if(current!==raw){raw=current;continue;}
        try{state=FishingRules.read(raw);}catch{writable=false;notice("原存档暂时无法读取，本次航行仅保存在此页。");}break;
      }
    }
    if(ServiceAdapter.remote()){
      try{state=await ServiceAdapter.load();notice("");}
      catch{offerReload();return;}
    }
    if(!ServiceAdapter.remote()&&writable&&new URLSearchParams(location.search).get("playtest")==="05g"){
      // Grant once on this local profile, under the same lock as shopping and coupons.
      const grant=async()=>{
        await sync();
        if(state.playtestGrant==="05g")return;
        const funded={...state,coins:Math.min(Number.MAX_SAFE_INTEGER,state.coins+99999),rev:state.rev+1,playtestGrant:"05g"};
        localStorage.setItem(key,JSON.stringify(funded));state=funded;
      };
      try{if(navigator.locks)await navigator.locks.request(key,grant);else await grant();}
      catch{notice("测试金币未能写入存档，请重新载入。");}
    }
    render();
    if(location.hash==="#words"){
    // Consume the shortcut once so refreshing a resumed original voyage stays in that voyage.
    try{history.replaceState(null,"",location.pathname+location.search);}catch{/* Some file URL hosts restrict history changes. */}
    if(state.phase!=="words"){
      const freshProfile=!state.words;
      await dispatch("w-enter");
      if(freshProfile&&state.words?.stage==="courses")await dispatch("w-volume","sz-oxford_1s");
    }
    }
  }
  start();
})();
