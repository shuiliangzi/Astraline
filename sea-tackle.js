/* Water-contact optics for the English harbour. All coordinates and line widths use CSS pixels. */
const SeaTackle=(()=>{
  "use strict";
  const tau=Math.PI*2;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function ellipse(c,x,y,rx,ry,color,fill=true){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
    if(fill){c.fillStyle=color;c.fill();}else{c.strokeStyle=color;c.stroke();}
  }
  // Reel casing, rotor and knob all fit within a 4.4-unit hand-sized envelope.
  function reel(c,x,y,angle,unit,turn,crankScale=1){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(unit,unit);
    const metal=c.createLinearGradient(0,.7,0,2.8);
    metal.addColorStop(0,"#edf0df");metal.addColorStop(.31,"#677a76");metal.addColorStop(.58,"#c6c9af");metal.addColorStop(1,"#475855");
    c.lineCap="round";c.strokeStyle="#77847f";c.lineWidth=.28;
    c.beginPath();c.moveTo(0,0);c.lineTo(-.42,.93);c.lineTo(-.48,1.62);c.stroke();
    ellipse(c,-.45,1.82,1.00,.72,"#41544f");ellipse(c,-.43,1.75,.73,.49,metal);
    const spool=.74+.08*Math.sin(turn*2),rotor=turn*4.8;
    c.fillStyle=metal;c.fillRect(spool-.43,.88,.86,1.18);
    for(let i=0;i<4;i++)ellipse(c,spool-.34+i*.18,1.47,.11,.46,i%2?"#91a797":"#b1be9c");
    ellipse(c,spool+.45,1.47,.17,.67,metal);
    c.lineWidth=.15;c.strokeStyle="#d2d9ce";c.beginPath();c.moveTo(.14,1.81);
    c.bezierCurveTo(.28,1.06+.80*Math.sin(rotor),1.38,1.02+.74*Math.sin(rotor),1.39,1.47);c.stroke();
    const dx=-.64+.95*crankScale*Math.cos(turn),dy=1.93+.61*crankScale*Math.sin(turn);
    c.strokeStyle="#b6b99f";c.lineWidth=.23;c.beginPath();c.moveTo(-.55,1.82);c.lineTo(-.75,2.01);c.lineTo(dx,dy);c.stroke();
    ellipse(c,dx,dy,.26*crankScale,.18*crankScale,crankScale===1?"#96724f":"#806247");c.restore();
  }
  // The cast travels away from the camera. Perspective shortens the projected
  // chord, so a short on-screen chord is not spare line hanging in the air.
  // Solve the depth span of a gently sagging strand for its material length.
  function poleLine(tip,x,y,length){
    const dx=x-tip[0],dy=y-tip[1],span=Math.hypot(dx,dy);
    const sag=Math.min(5,span*.025,Math.max(0,length-span)*.25);
    const points=Array.from({length:17},(_,i)=>{
      const u=i/16;
      return [tip[0]+dx*u,tip[1]+dy*u+4*sag*u*(1-u)];
    });
    const steps=points.slice(1).map(([px,py],i)=>Math.hypot(px-points[i][0],py-points[i][1]));
    let low=0,high=length;
    for(let i=0;i<16;i++){
      const depth=(low+high)/2;
      if(steps.reduce((sum,d)=>sum+Math.hypot(d,depth/16),0)<length)low=depth;else high=depth;
    }
    return points.map(([px,py],i)=>[px,py,(low+high)*i/32]);
  }
  function thread(c,tip,x,y,slack,pe,tight,flight=null,fixed=null){
    c.beginPath();c.moveTo(...tip);
    if(fixed){for(const [px,py] of poleLine(tip,x,y,fixed.length).slice(1))c.lineTo(px,py);}
    else if(tight)c.lineTo(x,y);
    else{
      // Endpoint-normalised catenary sag, superimposed on the chord.
      const n=12,den=Math.cosh(1)-1;
      for(let i=1;i<=n;i++){
        const u=i/n,sag=(Math.cosh(1)-Math.cosh(2*u-1))/den;
        // The lure pulls the outer line straight first; a small travelling belly pays out from the spool.
        const belly=flight===null?0:slack*.55*Math.sin(Math.PI*flight)*Math.sin(Math.PI*u)*Math.sin(2*Math.PI*(u-flight));
        const drift=Math.abs(x-tip[0])<4?.65*sag:0;
        c.lineTo(tip[0]+(x-tip[0])*u+drift,tip[1]+(y-tip[1])*u+slack*sag+belly);
      }
    }
    c.strokeStyle=pe?"rgba(193,237,126,.63)":tight?"rgba(250,253,235,.71)":"rgba(237,242,226,.54)";
    c.lineWidth=tight?1.02:.82;c.stroke();
  }
  // Elliptical density fields have soft edges at every quality tier.
  function mist(c,x,y,rx,ry,opacity,warm=false){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1),tint=warm?"250,218,157":"230,249,246";
    g.addColorStop(0,"rgba("+tint+","+opacity+")");g.addColorStop(.42,"rgba("+tint+","+opacity*.66+")");g.addColorStop(1,"rgba("+tint+",0)");
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function wakeRing(c,r,opacity){
    c.save();c.scale(r,Math.max(1,r*.17));const g=c.createRadialGradient(0,0,0,0,0,1);
    for(const [at,a] of [[0,0],[.72,0],[.86,opacity*.28],[.91,opacity],[1,0]])g.addColorStop(at,"rgba(220,241,236,"+a+")");
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function cutting(c,x,y,t,s){
    c.save();c.translate(x,y);c.scale(s,s);
    mist(c,0,0,12,2.4,.66);
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const u=(i+.5)/5,drift=Math.sin(t*10+i*2+side);
      mist(c,side*u*18,-4*u+drift*.4,4.5-u,1.6-u*.5,.50*(1-u*.67));
    }c.restore();
  }
  // Spray fragments follow a ballistic arc above a shallow, spreading pressure ring.
  let spray;
  function prepareSpray(){
    if(!spray){spray=new Image();spray.src="art/sea/breakout-spray.webp";}
  }
  function burst(c,x,y,age,scale,budget,warm=false,breach=false){
    if(age<0||age>=1.05)return;
    const u=age/1.05,fade=1-u,flight=Math.sqrt(u);c.save();c.translate(x,y);c.scale(scale,scale);
    wakeRing(c,5+50*flight,.68*fade);if(u>.13)wakeRing(c,3+36*Math.sqrt(u-.13),.42*fade);
    mist(c,0,-1,13+u*15,2.8+u*2,.72*fade,warm);
    if(warm&&breach)mist(c,0,-5-4*flight,19+17*flight,7+5*flight,.28*fade,true);
    const sheet=breach&&spray?.complete&&spray.naturalWidth;
    if(sheet){
      // The lowest tuft is at x=.46 on the alpha plate. It stays planted as the torn sheet rises and collapses.
      const width=34+69*Math.sqrt(u),height=(10+21*Math.sin(Math.PI*Math.min(1,u/.62)))*fade;
      c.save();c.globalAlpha=.80*fade;c.drawImage(spray,-width*.46,-height,width,height);c.restore();
    }
    const count=budget?Math.min(36,12+budget):7;
    for(let i=0;i<count;i++){
      const p=(i*.618+.19)%1,h=(i*.377+.23)%1,side=i%2?1:-1;
      const v=Math.min(1,u*(1.45+h*.8));
      const px=side*(1.8+(8+32*p)*v),py=-(6+27*h)*4*v*(1-v);
      const density=(1-v)*fade;
      if(density<.025)continue;
      mist(c,px,py,(1.2+(1-p)*2)*(sheet?.62:1),(1.6+(1-h)*2.5)*(sheet?.7:1),density*(sheet?.4:.68),warm&&h>.8);
      if(budget&&i%3===0)mist(c,px-.6,py-.8,.9,1.3,density*.85);
    }
    c.restore();
  }
  function drips(c,x,y,surface,age,budget){
    if(age<0||surface-y<2)return;
    for(let i=0;i<(budget?4:2);i++){
      const t=(age+i*.12)%.58,dy=165*t*t;
      if(y+dy<surface)mist(c,x+Math.sin(i*2.7)*2,y+dy,.8,1.6+t,.50*(1-t));
    }
  }
  function floatPose(age,remaining,bite,biteAge,reduced){
    if(reduced)return {tilt:0,dip:bite?17:0};
    const right=clamp((age-.25)/.32),flip=right*right*(3-2*right);
    const probe=remaining>=0&&remaining<.5?Math.sin((.5-remaining)*Math.PI*8)*Math.sin(Math.PI*(.5-remaining)/.5):0;
    return {tilt:-1.32*(1-flip)+.034*Math.sin(age*3)*flip,
      dip:bite?27*clamp(biteAge/.105):probe*6+.85*Math.sin(age*3.5)};
  }
  function float(c,x,surface,s,tilt,dip,wet,night,bite){
    function paint(){
      c.translate(x,surface+dip*s);c.scale(s,s);c.rotate(tilt);
      const lacquer=c.createLinearGradient(-3,0,3,0);
      lacquer.addColorStop(0,"#554134");lacquer.addColorStop(.45,"#e3b877");lacquer.addColorStop(1,"#77553d");
      ellipse(c,0,-3,3.2,7,lacquer);c.fillStyle="#e9dca7";c.fillRect(-.9,-23,1.8,16);
      for(let i=0;i<3;i++){c.fillStyle=i%2?"#303f38":"#d65735";c.fillRect(-1.05,-24+i*4,2.1,2.6);}
      if(night){
        const light=bite?"255,110,72":"139,249,151",r=bite?10:6;
        const g=c.createRadialGradient(0,-21,0,0,-21,r);g.addColorStop(0,"rgba("+light+",.90)");g.addColorStop(.45,"rgba("+light+",.39)");g.addColorStop(1,"transparent");
        c.fillStyle=g;c.fillRect(-r,-21-r,2*r,2*r);c.fillStyle=bite?"#ffd8af":"#d9ffce";c.fillRect(-1.3,-23,2.6,5);
      }
    }
    if(!wet){c.save();paint();c.restore();return;}
    // Split the same lacquer shape at the horizontal water surface, including when tilted.
    for(const above of [false,true]){
      c.save();c.beginPath();c.rect(x-48*s,above?surface-52*s:surface,96*s,52*s);c.clip();
      if(!above){c.globalAlpha=.38;c.translate(1.2*s,0);}paint();c.restore();
    }
    c.save();c.lineWidth=.7;ellipse(c,x,surface+.5,6*s,1.6*s,"rgba(221,242,228,.66)",false);c.restore();
  }
  function bait(c,kind,x,y,t,s,count){
    if(!count||!["shrimp","radar","giant"].includes(kind))return;
    c.save();c.translate(x,y);c.scale(s,s);
    if(kind==="radar"){
      const u=t%1;c.lineWidth=1.1;
      ellipse(c,0,6,3+u*27,1+u*8,"rgba(112,222,216,"+(.56*(1-u))+")",false);
    }else{
      const shrimp=kind==="shrimp";
      if(shrimp){const g=c.createRadialGradient(0,6,1,0,6,15);g.addColorStop(0,"rgba(238,160,103,.27)");g.addColorStop(1,"transparent");c.fillStyle=g;c.fillRect(-15,-9,30,30);}
      for(let i=0;i<count;i++){
        const u=(t*(shrimp?.32:.55)+i*.618)%1,px=Math.sin(i*2.4+u*2)*(4+u*16),py=3+u*19;
        ellipse(c,px,py,shrimp?1.4:1,shrimp?1:1.7,(shrimp?"rgba(255,175,112,":"rgba(255,217,139,")+(.74*(1-u))+")");
      }
    }c.restore();
  }
  // Local (0,0) is the embedded hook point and (1,0) the knot on the taut leader.
  function lipBait(c,kind,x,y,knotX,knotY){
    const dx=knotX-x,dy=knotY-y;
    c.save();c.transform(dx,dy,-dy,dx,x,y);
    c.strokeStyle="#50564d";c.lineWidth=.16;
    c.stroke(new Path2D("M1 0L.48 .06Q-.55 .50-.32 -.11L0 0"));
    c.fillStyle=kind==="shrimp"?"#dd9370":kind==="giant"?"#d7b86f":"#d1b58a";
    c.beginPath();c.ellipse(.30,.01,.43,.25,-.12,0,Math.PI*2);c.fill();c.stroke();
    c.restore();
  }
  function pursuer(c,x,y,phase,progress,s){
    const u=clamp(progress),dx=(1-u)*(48+10*Math.sin(phase)),dy=(1-u)*(10+6*Math.cos(phase));
    c.save();c.translate(x+dx,y+dy);c.scale(s,s);c.rotate(Math.atan2(dy,Math.max(dx,1))+.15*Math.sin(phase*2)*(1-u));c.translate(5,0);
    c.fillStyle="rgba(28,66,66,.27)";c.beginPath();c.moveTo(-5,0);c.bezierCurveTo(0,-5,12,-4,19,-1);
    const wag=3*Math.sin(phase*4);c.lineTo(27,-4+wag);c.lineTo(25,4+wag);c.lineTo(18,1);c.bezierCurveTo(8,6,0,4,-5,0);c.fill();c.restore();
  }
  return {reel,poleLine,thread,cutting,prepareSpray,burst,drips,floatPose,float,bait,lipBait,pursuer};
})();
