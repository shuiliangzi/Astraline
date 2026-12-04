/* Paper-gallery wardrobe previews and parental coupon forms shared by the harbor and English port. */
const FamilyPanels=(()=>{
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const action=(text,act,value,disabled=false)=>'<button type="button" data-act="'+act+'" data-value="'+esc(value)+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
  function wardrobe(x,coins,role){
    return '<h2>人物衣橱</h2><p>现有 '+coins+' 币 · 珊瑚海提供水手装借穿，永久解锁后也可在雨林穿戴。</p><div class="wh-wardrobe">'+Object.entries(ServiceAdapter.catalog.skins).map(([id,item])=>{
      const owned=!item.price||x.ownedSkins.includes(id),look=x.appearance||WordHarborData.appearance(x);
      const wearing=look.id===id&&!look.field,src="art/"+BayWatercolor.directory(id);
      const compatible=x.world==="fjord"?id==="arctic_warm":item.stance===(["coral","amazon"].includes(x.world)?"stand":"sit");
      const status=wearing?(owned?" · 正在穿戴":" · 本海域借穿"):"";
      const label=owned?(wearing?"已穿戴":compatible?"换上":"设为"+(item.stance==="sit"?"坐钓":"站钓")+"偏好"):item.price+" 币 · 永久解锁";
      return '<article><div class="wh-looks">'+[role,role==="boy"?"girl":"boy"].map(r=>'<img src="'+src+r+'-preview.webp?v=watercolor" alt="'+item.name+(r==="boy"?"男孩":"女孩")+'预览">').join("")+'</div><h3>'+item.name+'</h3><small>'+(item.stance==="sit"?"坐钓":"站钓")+(id==="arctic_warm"?" · 峡湾自带":"")+status+'</small>'+action(label,"w-outfit",id,(owned&&wearing)||(!owned&&coins<item.price))+'</article>';

    }).join("")+'</div>';
  }
  function wishes(x,coins){
    const w=x.wishes,pending=w.tickets.filter(t=>t.status==="pending"),history=w.tickets.filter(t=>t.status!=="pending").reverse();
    const pinField='<label>家长 PIN <input name="pin" type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]{4}" maxlength="4" required></label>';
    return '<h2>亲子心愿券</h2><p>可用 '+coins+' 币 · 待兑现 '+pending.reduce((n,t)=>n+t.cost,0)+' 币</p><div class="wh-wishes">'+w.offers.map(o=>{
      const waiting=pending.some(t=>t.offer===o.id);
      return '<article><h3>'+esc(o.title)+'</h3><small>'+o.cost+' 币</small>'+action(waiting?"待家长兑现":"申请兑换","w-wish-claim",o.id+"/"+(w.tickets.length+1),waiting||coins<o.cost)+'</article>';
    }).join("")+'</div><p>申请时冻结金币。家长取消后，按申请时的金额全额退回。</p><details class="wh-parent"><summary>家长管理</summary>'+
      '<p>'+(w.defaultPin?"初始 PIN 为 1234，可在下方更改。":"输入本机家长 PIN 确认操作。")+'</p>'+pinField+
      pending.map(t=>'<article><strong>'+esc(t.title)+'</strong> · '+t.cost+' 币 '+action("确认兑现","w-wish-settle",t.id+"/fulfilled")+action("取消退回","w-wish-settle",t.id+"/refunded")+'</article>').join("")+
      '<form data-family="offer"><h3>设置心愿</h3><label>选择心愿 <select name="offer"><option value="'+(w.offers.length+1)+'">新增心愿</option>'+w.offers.map(o=>'<option value="'+o.id+'" data-title="'+esc(o.title)+'" data-cost="'+o.cost+'">'+esc(o.title)+'</option>').join("")+'</select></label><label>心愿名称 <input name="title" maxlength="50" required></label><label>所需金币 <input name="cost" type="number" min="1" max="999999" required></label><button>保存心愿</button></form>'+
      '<form data-family="pin"><h3>修改 PIN</h3><label>新 PIN <input name="newPin" type="password" inputmode="numeric" autocomplete="new-password" pattern="[0-9]{4}" maxlength="4" required></label><button>保存新 PIN</button></form></details>'+
      (history.length?'<details><summary>已归档 · '+history.length+' 张</summary>'+history.map(t=>'<p>'+esc(t.title)+' · '+t.cost+' 币 · '+(t.status==="fulfilled"?"已兑现":"已退回")+'</p>').join("")+'</details>':'')+'<p id="familyStatus" role="status"></p>';
  }
  return {wardrobe,wishes};
})();
