/* Views, specimen illustrations and local sound for the English unit. Mutations go through the shared save reducer. */
const WordHarborView=(()=>{
  "use strict";
  const D=ServiceAdapter.catalog;
  const escapeText=value=>String(value).replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]));
  const button=(label,act,value="",style="",disabled=false)=>'<button type="button" class="'+style+'" data-act="w-'+act+'" data-value="'+escapeText(value)+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
  const safeKey=key=>typeof key==="string"&&/^[a-z][a-z0-9_]{0,39}$/.test(key)?key:"";
  const deepMat=new Set(["fresh_jelly","moon_jelly","sea_angel","firefly_squid","glass_cat"]);
  const fishImage=(key,thumb=false,name="展品")=>'<img class="'+(thumb?'wh-fish-thumb':'wh-fish-large')+(deepMat.has(key)?' wh-deep-mat':'')+'" src="'+WordHookFish.photoUrl(key)+'" alt="'+(thumb?'':escapeText(name)+'的全身图')+'">';
  const wordAudio=(id,kind,label)=>button("▷ "+label,"audio",id+"/"+kind,"wh-speak");
  const switches=(x,key,opts)=>'<div class="wh-switch" role="group" aria-label="'+(key==="method"?'选择钓法':'选择答题方式')+'">'+opts.map(([v,label])=>'<button aria-pressed="'+(x[key]===v)+'" data-act="w-'+key+'" data-value="'+v+'">'+label+'</button>').join("")+'</div>';
  const methods=x=>x.method==="ice"?'<strong>冰钓 · 短路亚</strong>':switches(x,"method",[["hand","手竿"],["lure","路亚"]]);
  const formats=x=>switches(x,"format",[["words","认词"],["pictures","听图"]]);
  const cues={
    ready:"准备抛竿",casting:"抛竿入水",wait:"留意水面",lure:"拟饵已入水",swim:"鱼影在追饵",bite:"咬钩了！",
    recover:"收竿中",haul:"稳住，正在收线",escape:"鱼游开了",quiz:"听词辨义",catch:"鱼获上岸",complete:"本关完成"
  };
  function anglerPicker(selected){
    return '<div class="angler-picker" role="group" aria-label="选择出航角色"><strong>出航角色</strong>'+
      [["boy","男孩"],["girl","女孩"]].map(([id,name])=>'<button type="button" data-act="angler" data-value="'+id+'" aria-pressed="'+(selected===id)+'"><img src="art/sea/bay/'+id+'-avatar.webp" alt="">'+name+'</button>').join("")+'</div>';
  }
  function courses(x){
    const volume=x.volume||"warmup_harbor",book=ServiceAdapter.books.courses.find(c=>volume.startsWith(c.id+"_"))||ServiceAdapter.books.courses[0];
    const cap=(text,id,current,disabled=false)=>'<button type="button" data-act="w-volume" data-value="'+id+'" aria-pressed="'+current+'" '+(disabled?'disabled':'')+'>'+escapeText(text)+'</button>';
    const first=c=>c.id+"_"+c.volumes[0]?.[0];
    const row=(label,items)=>'<div class="wh-course-row"><strong>'+label+'</strong><div>'+items.join("")+'</div></div>';
    const stages=[...new Set(ServiceAdapter.books.courses.map(c=>c.stage))].map(stage=>cap(stage,first(ServiceAdapter.books.courses.find(c=>c.stage===stage)),book.stage===stage));
    const grade=volume.match(/_(\d)/)?.[1];
    const gradeVolume=c=>c.id+"_"+(c.volumes.find(([id])=>grade&&id.startsWith(grade))||c.volumes[0])?.[0];
    const versions=ServiceAdapter.books.courses.filter(c=>c.stage===book.stage).map(c=>cap(c.name+(c.volumes.length?"":" · 后续扩充"),gradeVolume(c),c===book,!c.volumes.length));
    const volumes=book.volumes.map(([id,name,edition,disabled])=>cap(name+(disabled?" · 待开放":""),book.id+"_"+id,volume===book.id+"_"+id,disabled));
    const edition=x.edition||book.volumes.find(v=>volume===book.id+"_"+v[0])?.[2]||"";
    const grades=[["一年级","sz-oxford_1s","sz-oxford_1"],["二年级","starter_2s","starter_2"],["三年级","pep_3s","pep_3"]];
    const direct='<div class="wh-grade-picker"><h3>选年级 · 课本</h3><div>'+grades.map(([name,id,pre])=>cap(name,book.id==="field"?"field_"+id.split("_")[1][0]:id,volume.startsWith(pre)||name==="一年级"&&volume.startsWith("starter_1")||volume==="field_"+id.split("_")[1][0])).join("")+'</div></div>';
    const picker=direct+row("学段",stages)+row("教材版本",versions)+row("年级 · 册次",volumes)+'<h3>单元关卡 <small>'+escapeText(edition)+'</small></h3>';
    const lessons=Object.entries(x.lessons).map(([key,l],i)=>{
      const locked=l.previous&&!x.cleared.includes(l.previous),done=x.cleared.includes(key),run=x.runs[key],n=run?l.count-run.remaining:0;
      return '<button class="wh-lesson" data-act="w-lesson" data-value="'+key+'" '+(locked?'disabled':'')+'><span><small>'+escapeText(l.subtitle)+' · '+l.count+' 词</small><strong>'+escapeText(l.title)+'</strong><em>'+(locked?'完成「'+escapeText(x.lessons[l.previous].subtitle)+'」后开启':done?'已通关 · 再钓':n?'继续 · 已钓 '+n+' 词':'开始钓词')+'</em></span><b aria-hidden="true">'+(locked?'◇':'→')+'</b></button>';
    }).join("");
    const active=x.runs.tide?.remaining>0,done=x.tideDay>=WordHarbor.dateKey(Date.now());
    const tideLabel=active?"继续 · 剩 "+x.runs.tide.remaining+" 词":done?"今日已完成":x.eligible<6?"先积累 6 个学过或错过的词（"+x.eligible+"/6）":"开始今日六词复习";
    const tide=button('<span><small>每日复习 · 6 词</small><strong>星辉复习潮</strong><em>'+tideLabel+'</em></span>',"tide","","wh-lesson",!active&&(done||x.eligible<6));
    const samples=x.guide.filter(f=>f.key).slice(-3).map(f=>'<figure>'+fishImage(f.key,true)+'<figcaption>'+escapeText(f.name)+'<small lang="en">'+escapeText(f.notes[0])+'</small></figcaption></figure>').join("");
    return '<section class="wh-wrap wh-port"><div class="wh-port-nav">'+button(x.canResume?"返回原航程":"回码头","home","","textBtn")+anglerPicker(x.angler)+button("衣橱","panel","wardrobe","textBtn")+button("心愿券","panel","wishes","textBtn")+'</div>'+
      '<div class="wh-port-cover"><div class="wh-cover-art"><canvas id="wordSea" aria-label="垂钓者坐在木栈桥上"></canvas><div><small>'+D.worlds[x.world].name+'</small><h1>奇境渔湾</h1></div></div>'+
      '<section class="wh-chart"><h2>选择课程</h2>'+picker+'<div class="wh-course-lessons">'+lessons+tide+'</div></section></div>'+
      '<div class="wh-bar"><h2>我的博物图鉴</h2>'+button("查看图鉴 · "+x.found.length+" / "+x.guide.length,"panel","guide","textBtn")+'</div><div class="wh-specimens">'+samples+'</div></section>';
  }
  function quiz(x){
    const {word,wordId=word,ipa,pos,line,options}=x.prompt,pictures=x.format==="pictures"&&!ipa;
    return '<div class="wh-question"><div><small>'+(pictures?'听发音，选图':'选出这个词的意思')+'</small><h2 lang="en">'+(pictures?'Listen &amp; choose':escapeText(word))+'</h2></div><div>'+wordAudio(wordId,"word","听单词")+wordAudio(wordId,"line","听例句")+'</div></div>'+
      (ipa?'<p class="wh-pronunciation">'+escapeText(ipa)+' · '+escapeText(pos)+(x.prompt.sourceUnit?' · Unit '+escapeText(x.prompt.sourceUnit):'')+'</p>':'')+(!pictures?'<p class="wh-example" lang="en">'+escapeText(line)+'</p>':x.hint||!x.voice?'<p class="wh-example">单词：<b lang="en">'+escapeText(word)+'</b></p>':button("看单词提示","hint","","textBtn"))+
      '<div class="wh-answers">'+options.map(({icon,label,id},i)=>button((pictures?'<span class="wh-picto">'+escapeText(icon)+'</span>':'<small>'+String.fromCharCode(65+i)+'</small>')+escapeText(label),"answer",id)).join("")+'</div>';
  }
  function controls(x,run){
    const phase=x.stage;
    const correction=x.lastWrong?'<div class="wh-correction"><b>'+escapeText(x.reviewed[x.lastWrong].icon)+'　'+escapeText(x.reviewed[x.lastWrong].word)+' · '+escapeText(x.reviewed[x.lastWrong].meaning)+'</b>'+wordAudio(x.lastWrong,"word","重听这个词")+'</div>':'';
    if(phase==="ready")return correction+'<div class="wh-controlgrid"><div>'+methods(x)+formats(x)+'</div>'+button(x.method==="ice"?"下钩":"抛竿","cast","","primary wh-big")+'</div>';
    if(phase==="quiz")return quiz(x);
    if(phase==="catch"){
      const f=x.pending,v=x.guide.find(g=>g.key===f.fish),z=x.reviewed[f.word];
      const action=v.protected?button("📸 合影放归大自然 · 领科考赏金 +"+escapeText(f.price)+" 币","photo",f.id,"primary"):button("放入鱼篓","bag",f.id,"primary");
      const origin=f.caughtWorld&&v.world!==f.caughtWorld?'跨海奇遇 · 来自'+D.worlds[v.world].name:'';
      const highlight=[origin,v.tier>0?D.tiers[v.tier]:'',f.sizeTier==='XL_CROWN'?'👑 皇冠':''].filter(Boolean).join('　·　');
      return (highlight?'<div class="wh-highlight">'+escapeText(highlight)+'</div>':'')+'<div class="wh-caught"><div><small>'+D.tiers[v.tier]+' · '+escapeText(v.category)+measure(f)+(f.variant==="starlight"?' · <span class="wh-badge">🌟 星辉</span>':'')+'</small><h2>'+escapeText(v.name)+'</h2></div><div class="wh-landing-actions">'+(f.discoveryAward===15?'<small>图鉴首发现 +15 币 · 已到账</small>':'')+(v.protected?'':'<small>入篓后可卖 '+escapeText(f.price)+' 币</small>')+action+'</div></div>'+museum(v)+'<p>记住了 <b lang="en">'+escapeText(z.word)+'</b> · '+escapeText(z.meaning)+' '+wordAudio(z.id,"word","重听")+'</p>';
    }
    if(phase==="complete"&&x.lesson==="tide")return '<h2>今日星辉复习完成</h2><p>六次星辉观察已记录，每次价值 8 币。</p>'+button("打开鱼篓","panel","basket")+button("返回选课","courses");
    if(phase==="complete")return '<h2>'+escapeText(x.lessons[x.lesson].title)+' · '+(run.practice?'复练完成':'通关')+'</h2><p>已收齐 '+x.lessons[x.lesson].count+' 个词。学习记录已收入图鉴。</p><div class="wh-actions">'+(Object.entries(x.lessons).filter(([,l])=>l.previous===x.lesson).map(([key,l])=>button("下一关 · "+escapeText(l.subtitle)+" →","lesson",key,"primary")).join(""))+button("打开鱼篓","panel","basket")+button("再钓这一关","lesson",x.lesson)+'</div>';
    const statuses={
      casting:x.method==="ice"?"冰漂正垂直落入冰洞。":"鱼线正飞向海面。",wait:x.method==="ice"?"观察红头冰漂，也可以轻抖竿尖逗鱼。":x.method==="hand"?"漂在轻晃，沉漂时点提竿。":"让拟饵停一下，等鱼追上来。",lure:"点慢收，让拟饵在水中游动。",
      swim:"现在点停顿诱鱼。",bite:x.misses>=2?"提示会停在这里，准备好就提竿。":"点海面提示或下方按钮提竿。",recover:"收回钓组，准备下一投。",haul:"鱼上钩了，跟着鱼线看它出水。",escape:escapeText(x.message)
    };
    const actions={wait:["提前收竿","early"],lure:["慢收拟饵","swim"],swim:["停顿诱鱼","pause"],bite:["收竿","hook"]};
    const a=actions[phase];
    if(x.method==="ice"&&phase==="wait")return '<div class="wh-live"><h2>冰钓 · 候漂</h2>'+button("逗鱼","jig","","primary")+button("提前收竿","early")+'</div>';
    return '<div class="wh-live"><div><h2>'+(x.method==="ice"&&phase==="casting"?"冰钓 · 下钩":cues[phase])+'</h2><p>'+statuses[phase]+'</p></div>'+(a?button(a[0],a[1],"",phase==="wait"?"":"primary wh-big"):'')+'</div>'+(phase==="escape"?correction:"");
  }
  function render(x){
    if(x.stage==="courses")return courses(x);
    const lesson=x.lesson==="tide"?{title:"每日星辉复习潮"}:x.lessons[x.lesson],run=x.runs[x.lesson];
    const total=x.lesson==="tide"?6:lesson.count,count=total-run.remaining;
    const volume=ServiceAdapter.books.courses.flatMap(c=>c.volumes.map(v=>[c.id+"_"+v[0],v[1]])).find(v=>v[0]===x.volume)?.[1]||"启蒙热身";
    const card=["quiz","catch","complete"].includes(x.stage);
    const hero=x.stage==="catch"?'<figure class="wh-fish-hero"><input type="checkbox" id="fishZoom" aria-label="放大鱼获细节"><label for="fishZoom"><span>＋ 看细节</span><span>－ 看全鱼</span></label><div class="wh-fish-view" tabindex="0" aria-label="鱼获图片">'+fishImage(x.pending.fish,false,x.guide.find(g=>g.key===x.pending.fish).name)+'</div></figure>':"";
    const course=button('<span>'+escapeText(volume)+' · '+escapeText(lesson.title)+'</span><small>已钓 '+count+' / '+total+' · 换年级</small>',"courses","","wh-course-pill",x.stage==="catch");
    const world='<details class="wh-region"><summary>'+escapeText(D.worlds[x.world].name)+' ▾</summary><div>'+(x.ownedWorlds||[x.world]).map(id=>button(escapeText(D.worlds[id].name),"world",id,"",id===x.world||!["ready","complete"].includes(x.stage))).join("")+button("海域地图","panel","map")+'</div></details>';
    return '<section class="wh-wrap wh-stage" data-method="'+x.method+'" data-wordstage="'+x.stage+'"><div class="wh-sea"><canvas id="wordSea" aria-label="'+escapeText(x.hookName||D.worlds[x.world].name)+'垂钓场景"></canvas>'+
      (x.stage==="bite"?button('<small>鱼咬钩了！</small><strong>收！</strong>',"hook","","wh-hook"):"")+'</div>'+world+course+
      '<div class="wh-panel '+(card?'wh-paper-card':'wh-deck-controls')+'" aria-live="polite">'+hero+controls(x,run)+
      (x.message&&["ready","complete"].includes(x.stage)?'<p class="wh-detail">'+escapeText(x.message)+'</p>':'')+'</div></section>';
  }
  function measure(f){return f.sizeTier?" · "+escapeText(f.lengthCm)+" cm · "+(f.sizeTier==="XL_CROWN"?(f.newRecord?"👑 XL 皇冠新纪录":"👑 XL 皇冠"):escapeText(f.sizeTier)):"";}
  function museum(v){
    const [english,note]=v.notes;
    return '<section class="wh-museum"><div class="wh-latin"><b lang="en">'+escapeText(english)+'</b> <span>/'+escapeText(v.ipa)+'/</span> '+button("▷ 读英文名","museum",v.key+"/name","wh-speak")+'</div><h3>💡 奇妙自然科普简介</h3><p>'+escapeText(note)+' '+(v.localNarration?button("▷ 听中文","museum",v.key+"/zh","wh-speak"):"")+button("▷ 听科普","museum",v.key+"/fact","wh-speak")+'</p><p class="wh-en" lang="en">'+escapeText(v.fact)+'</p><h3>🔗 跨学科小拓展 <small>'+escapeText(v.subject)+'</small></h3><p>'+escapeText(v.prompt)+'</p></section>';
  }
  function gallery(x){
    return '<h2>博物图鉴</h2><p>已发现 '+x.found.length+' / '+x.guide.length+' 种</p>'+Object.keys(D.worlds).filter(id=>D.worlds[id].open).map(id=>'<h3>'+D.worlds[id].name+'</h3><div class="wh-exhibits">'+x.guide.filter(f=>f.world===id).map(f=>{
      if(!f.key)return '<div class="wh-undiscovered"><span aria-hidden="true"></span> 尚待发现 <small>'+D.tiers[f.tier]+'</small></div>';
      const memories=f.memory.map(k=>'<li><b>'+escapeText(x.reviewed[k].word)+'</b> · '+escapeText(x.reviewed[k].meaning)+' '+wordAudio(k,"word","听词")+'<p lang="en">'+escapeText(x.reviewed[k].line)+' '+wordAudio(k,"line","听例句")+'</p></li>').join("");
      return '<details class="wh-fish-entry"><summary>'+fishImage(f.key,true)+'<span><strong>'+escapeText(f.name)+'</strong><small>'+D.tiers[f.tier]+' · '+escapeText(f.category)+'</small><small class="wh-records">'+(f.maxLengthCm?'<span>最长 '+escapeText(f.maxLengthCm)+' cm</span>':'')+(f.crown?'<span class="wh-badge" title="皇冠">👑 皇冠</span>':'')+(f.starlight?'<span class="wh-badge" title="星辉">🌟</span>':'')+'</small></span><span class="wh-zoom">看大图</span></summary>'+fishImage(f.key,false,f.name)+museum(f)+'<h3>📚 我用它记住的英语单词</h3><ul class="wh-memory">'+memories+'</ul>'+(f.photo?button("📸 查看放归合影","panel","photo/"+f.key):'')+'</details>';
    }).join("")+'</div>').join("");
  }
  function worldMap(x,coins){
    const busy=!["courses","ready","complete"].includes(x.stage);
    return '<h2>海域地图</h2><p>现有 '+coins+' 币 · 已解锁海域可自由往返</p><div class="wh-world-grid">'+Object.entries(D.worlds).map(([id,w])=>{
      const owned=x.ownedWorlds.includes(id),locked=!owned&&w.previous&&!x.ownedWorlds.includes(w.previous);
      const action=id===x.world?'<strong>当前海域</strong>':w.open?button(owned?"前往":locked?"先到"+D.worlds[w.previous].name.split(" · ")[0]:w.price+" 币 · 永久解锁","world",id,"primary",busy||locked||(!owned&&coins<w.price)):'<small>即将开放 · '+w.price+' 币</small>';
      return '<section class="wh-destination">'+(w.open?'<img src="art/sea/'+w.plate+'wide.webp?v=stage05f" alt="">':'')+'<div><h3>'+w.name+'</h3><small>'+(w.ice?'淡水 · 冰钓':w.water==='salt'?'海水 · 默认路亚':'淡水 · 默认手竿')+' · '+x.guide.filter(f=>f.world===id).length+' 种展品</small></div>'+action+(id==='maple'&&id===x.world?button(BayWatercolor.scenery==='skiff'?'返回岸钓':'登舟 · 湖心舟钓','site',BayWatercolor.scenery==='skiff'?'original':'skiff','',busy):'')+'</section>';
    }).join("")+'</div>'+(busy?'<p>收好本竿后即可出发。</p>':'');
  }
  function modal(which,state){
    const x=state.words;
    if(which==="basket"){
      const protectedKeys=new Set(x.guide.filter(f=>f.protected).map(f=>f.key)),sale=x.bag.filter(f=>!protectedKeys.has(f.fish));
      return '<h2>我的鱼篓</h2><p>'+x.bag.length+' 条在篓 · 钓获与学习累计收入 '+x.earned+' 币</p>'+
      (sale.length?button('一键卖出全部可售鱼 · '+sale.length+' 条 / '+sale.reduce((n,f)=>n+f.price,0)+' 币','sell-all',sale.map(f=>f.catchId??f.id).join(','),'primary'):'')+
      (x.bag.length?x.bag.map(f=>'<div class="wh-item">'+fishImage(f.fish,true)+'<div><strong>'+escapeText(x.guide.find(g=>g.key===f.fish).name)+'</strong><small>'+escapeText(x.reviewed[f.word].word)+' · '+escapeText(x.reviewed[f.word].meaning)+' · '+(f.variant==='starlight'?'星辉':f.practice?'复练':'首轮')+measure(f)+'</small>'+wordAudio(f.word,"line","听例句")+'</div><div>'+button("卖 "+escapeText(f.price)+" 币","sell",f.id,"primary")+button("放流","release",f.id,"textBtn")+'</div></div>').join(""):'<p>鱼入篓后，会带着刚学的词一起出现在这里。</p>')+status(x);
    }
    if(which==="guide")return gallery(x);
    if(which==="map")return worldMap(x,state.coins);
    if(which.startsWith("photo/")){
      const f=x.guide.find(g=>g.key===which.slice(6));
      if(f?.photo)return '<h2>'+escapeText(f.name)+' · 放归合影</h2><p>'+D.worlds[f.photo.world].name+' · 科考记录 '+escapeText(f.photo.catchId)+'</p><div class="wh-sea wh-photo"><canvas id="releasePhoto" data-key="'+safeKey(f.key)+'" aria-label="垂钓者与放归伙伴的合影"></canvas></div>'+button("返回图鉴","panel","guide");
    }
    if(which==="wordshop"&&D.worlds[x.world].ice)return '<h2>冰钓装备</h2><p>短路亚冰钓竿 · 小型纺车轮 · 红头冰漂</p>';
    if(which==="wordshop"){
      const enabled=["ready","courses","complete"].includes(x.stage);
      const rows=kind=>Object.entries(D.gear).filter(([,g])=>g.kind===kind).map(([k,g])=>{
        const method=g.kind==="lure"?"lure":"hand",equipped=x[g.kind]===k&&x.method===method,owned=WordHarbor.owns(x,k);
        const effect=g.kind==="lure"?(k==="sinking"?"缓沉搜索深水层":"慢收摆泳，停顿诱鱼"):g.kind==="rod"?"永久手竿":k==="rice"?"无限供应":"每包 5 份 · 剩 "+x[k]+" 份";
        const bonus=k==="radar"?" · 未发现物种权重 ×3":k==="giant"?" · 皇冠与典藏概率 ×2":g.bonus?" · 罕见概率 +"+g.bonus+" 个百分点":"";
        return '<div class="wh-item"><div><strong>'+g.name+'</strong><small>'+effect+bonus+'</small></div><div>'+
          (g.price&&(g.kind==="bait"||!owned)?button("购买 "+g.price+" 币","buy",k,"",!enabled||state.coins<g.price):'')+
          (equipped?'<small class="wh-worn">已装备</small>':owned?button("装备","equip",k,"primary",!enabled):'')+'</div></div>';
      }).join("");
      return '<h2>海湾渔具铺</h2><p>现有 '+state.coins+' 币</p><h3>路亚竿 · 纺车轮</h3><img class="wh-tackle-study" src="art/sea/watercolor/tackle.webp" alt="纺车轮、带潜水舌板的浅泳米诺和沉水拟饵"><p>基础套装免费，搭配拟饵慢收或停顿。</p>'+
        button(x.method==="lure"?"路亚竿已启用":"使用路亚竿","method","lure","primary",!enabled||x.method==="lure")+rows("lure")+
        '<h3>手竿与诱饵</h3>'+rows("rod")+rows("bait")+button("海域地图","panel","map","textBtn")+status(x);
    }
    const quality=Object.entries(SeaQuality.labels).map(([value,label])=>'<button type="button" data-act="w-quality" data-value="'+value+'" aria-pressed="'+(SeaQuality.preference===value)+'">'+(SeaQuality.preference===value?'✓　':'')+label+'</button>').join("");
    return '<h2>画面与声音</h2><a class="textBtn" href="?playtest=05g#words">试玩领 99,999 币</a>'+button("人物衣橱","panel","wardrobe")+button("亲子心愿券","panel","wishes")+'<h3>晨潮与枫湖 · 景致（舟钓在枫湖）</h3><div class="wh-actions">'+Object.entries(BayWatercolor.sceneryNames).filter(([key])=>key!=='skiff'||x.world==='maple').map(([key,name])=>button((BayWatercolor.scenery===key?'✓ ':'')+name,'scenery',key,'',!['courses','ready','complete'].includes(x.stage))).join('')+'</div><h3>画质</h3><div class="wh-actions" role="group" aria-label="画质">'+quality+ '</div><h3>浮漂</h3><div class="wh-actions">'+[["day","漆木日漂"],["night","电子夜光漂"]].map(([id,label])=>'<button data-act="w-float" data-value="'+id+'" aria-pressed="'+((x.floatStyle||"day")===id)+'">'+label+'</button>').join("")+'</div><h3>声音</h3><div class="wh-actions">'+button("英语朗读 · "+(x.voice?"开":"关"),"voice")+button("钓鱼音效 · "+(x.sound?"开":"关"),"sound")+button("海风环境声 · "+(x.ambient?"开":"关"),"ambient")+'</div>';
  }
  function status(x){return x.message?'<p role="status" class="wh-detail">'+escapeText(x.message)+'</p>':'';}
  function paint(x,angler){
    const photo=document.querySelector("#overlay[open] #releasePhoto"),record=photo&&x.guide.find(g=>g.key===photo.dataset.key);
    if(record?.photo)WordSea.mount(photo,{...x,stage:"releasePhoto",appearance:{id:WordHarborData.outfit(record.photo.world,record.photo.skinId),field:!!record.photo.field},skinId:record.photo.skinId||"classic_cyan",scenery:record.photo.scenery||"original",world:record.photo.world,candidate:record.key},record.photo.angler);
    else WordSea.mount(document.querySelector("#wordSea"),x,angler);
  }
  function speak(audio,key,kind,onFail,view){
    return NarrationPlayer.play(audio,ServiceAdapter.narration(key,kind,view),key+"/"+kind,onFail);
  }
  return {anglerPicker,render:(x,canResume,angler)=>render({...x,canResume,angler,methodLabel:x.method==="ice"?"冰钓 · 短路亚":x.method==="hand"?"手竿 · "+D.gear[x.rod].name:"路亚 · "+D.gear[x.lure||"surface"].name}),modal,paint,speak,fx:FishingAudio.fx,unlockSound:FishingAudio.unlock};
})();
