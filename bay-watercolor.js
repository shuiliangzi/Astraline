/* Compose registered watercolor costumes and moving environments. Each cell measures 320 × 400. */
const BayWatercolor=(()=>{
  const tau=Math.PI*2;
  const hands={boy:[[167,190],[56,33],[262,174],[183,198],[146,128],[124,109]],girl:[[154,176],[52,32],[261,137],[177,196],[154,124],[119,92]]};
  function directory(skin){return skin==="classic_cyan"?"sea/bay/":"sea/watercolor/"+skin+"/";}
  const worldColors={maple:["255,239,201","232,186,120"],coral:["227,255,244","159,234,222"],fjord:["146,178,212","144,210,201"],amazon:["210,234,177","228,203,133"]};
  const nightLight=new WeakMap();
  // Mask the cool ambient wash and the warm rim from the lantern to the painted silhouette.
  function litSheet(image){
    if(nightLight.has(image))return nightLight.get(image);
    const cv=document.createElement("canvas");cv.width=image.width;cv.height=image.height;
    const g=cv.getContext("2d");g.drawImage(image,0,0);g.globalCompositeOperation="source-atop";
    for(let x=0;x<cv.width;x+=320){
      const wash=g.createLinearGradient(x+35,0,x+263,0);
      wash.addColorStop(0,"rgba(27,47,92,.53)");wash.addColorStop(.52,"rgba(67,73,112,.3)");wash.addColorStop(1,"rgba(255,189,99,.26)");
      g.fillStyle=wash;g.fillRect(x,0,320,cv.height);
    }
    nightLight.set(image,cv);return cv;
  }
  const sceneryNames={original:"原景",pavilion:"水榭烟雨",sampan:"夕照归舟",skiff:"湖心舟钓"};
  let scenery="original";
  try{const saved=localStorage.getItem("astraline.scenery.v1");if(Object.hasOwn(sceneryNames,saved))scenery=saved;}catch{}
  function chooseScene(id){
    if(!Object.hasOwn(sceneryNames,id))return;
    scenery=id;try{localStorage.setItem("astraline.scenery.v1",id);}catch{}
  }
  function riverScene(c,v,image,t){
    if(!image||scenery==="skiff")return;
    const rain=scenery==="pavilion",w=v.screenWidth,h=v.screenHeight;
    const tint=c.createLinearGradient(0,0,0,h);
    tint.addColorStop(0,rain?"rgba(148,173,173,.19)":"rgba(246,167,117,.24)");
    tint.addColorStop(1,rain?"rgba(213,229,219,.12)":"rgba(245,199,147,.12)");
    c.save();c.fillStyle=tint;c.fillRect(0,0,w,h);
    const size=Math.min(w*(rain?.21:.105),rain?225:115),height=size*image.height/image.width;
    const horizon=v.point([0,v.camera.horizon])[1],x=w*(rain?.70:.57)+(!rain?Math.sin(t*.085)*w*.08:0);
    const y=rain?horizon+height*.07:Math.max(horizon+h*.08,h*.59)+Math.sin(t*.79)*1.5;
    c.globalAlpha=rain?.75:.86;c.drawImage(image,x,y-height,size,height);
    c.translate(x,y);c.scale(1,-.19);c.globalAlpha=.15;c.drawImage(image,0,-height,size,height);c.restore();
  }
  const ease=n=>{const u=Math.max(0,Math.min(1,n));return u*u*(3-2*u);};
  // Both strokes meet the watching pose after follow-through. Spinning gear loads at
  // the chest. A fixed-line pole swings underhand from a shorter, lower preparation.
  function strokeAt(method,t){
    const spinning=method==="lure",load=spinning?.32:.38,drive=spinning?.58:.68;
    if(t<=load)return [spinning?"lift":"gather",ease(t/load)];
    if(t<=drive)return [spinning?"drive":"swing",ease((t-load)/(drive-load))];
    return ["swing",1-ease((t-drive-.045)/.49)];
  }
  function pose(stage){return ["wait","swim","lure"].includes(stage)?3:stage==="bite"?4:["haul","quiz"].includes(stage)?5:0;}
  function geometry(v,stage,elapsed,time){
    const i=v.neutral?0:pose(stage),[stroke,u]=stage==="casting"&&!v.neutral?strokeAt(v.method,elapsed):[null,0];
    const sheet=v.strokes?.[stroke],s=v.screenHeight*v.camera.bodyHeight/316;
    const breath=stage!=="casting"&&(i===0||i===3)?1+.004*Math.sin(time*2):1;
    const [ax,ay]=v.camera.stance==="stand"?[150,366]:[90,250];
    const x=v.seat[0]-ax*s,y=v.seat[1]-ay*s*breath;
    const grips=sheet?CastGrips[v.strokeSkin][v.role][stroke]:null;
    const f=12*u,j=Math.round(f),k=Math.floor(f);
    const hand=grips?grips[k].map((n,d)=>n+(grips[Math.min(12,k+1)][d]-n)*(f-k)):
      (v.skinId==="classic_cyan"?hands[v.role]:WatercolorHands[v.skinId][v.role])[i];
    // When a strip is unavailable, lean the original upper body slightly about the
    // hips. Both shoes remain planted and the grip follows the same affine transform.
    const hip=v.camera.stance==="stand"?235:245;
    const lean=stage==="casting"&&!sheet&&!v.neutral&&!v.reduced?
      (stroke==="lift"?-.060*u:stroke==="drive"?-.060+.125*u:stroke==="swing"?.065*u:.015*u):0;
    const palmX=hand[0]+lean*Math.max(0,hip-hand[1]);
    return {i,lean,hip,x,y,w:320*s,h:400*s*breath,s,sheet,j,hand,ink:grips?.[j],grip:[x+palmX*s,y+hand[1]*s*breath]};
  }
  // Only the small patch surrounding the painted fingers moves between adjacent baked
  // exposures. Its four edges stay fixed; the head, torso and knees are never sheared.
  function strokeCel(v,e){
    if(!v.cel){v.cel=document.createElement("canvas");v.cel.width=320;v.cel.height=400;}
    const g=v.cel.getContext("2d"),cx=(e.j%4)*224,cy=Math.floor(e.j/4)*280;
    const paint=()=>g.drawImage(e.sheet,cx,cy,224,280,0,0,320,400);
    g.clearRect(0,0,320,400);paint();
    const [hx,hy]=e.ink,[tx,ty]=e.hand,r=19;
    if(Math.hypot(tx-hx,ty-hy)>.001){
      const edges=[[hx-r,hy-r],[hx+r,hy-r],[hx+r,hy+r],[hx-r,hy+r]];
      g.clearRect(hx-r,hy-r,2*r,2*r);
      for(let n=0;n<4;n++){
        const [ax,ay]=edges[n],[bx,by]=edges[(n+1)%4],nx=ay-by,ny=bx-ax;
        const den=nx*(hx-ax)+ny*(hy-ay),dx=(tx-hx)/den,dy=(ty-hy)/den;
        g.save();g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.lineTo(tx,ty);g.closePath();g.clip();
        g.transform(1+dx*nx,dy*nx,dx*ny,1+dy*ny,-dx*(nx*ax+ny*ay),-dy*(nx*ax+ny*ay));paint();g.restore();
      }
    }
    if(v.camera.night){
      g.save();g.globalCompositeOperation="source-atop";const wash=g.createLinearGradient(35,0,263,0);
      wash.addColorStop(0,"rgba(27,47,92,.53)");wash.addColorStop(.52,"rgba(67,73,112,.3)");wash.addColorStop(1,"rgba(255,189,99,.26)");
      g.fillStyle=wash;g.fillRect(0,0,320,400);g.restore();
    }
    return v.cel;
  }
  function actor(c,v,image,stage,elapsed,t){
    v.neutral=image.width===320;
    const e=geometry(v,stage,elapsed,t),{i,x,y,w,h,s,grip}=e,[sx,sy]=v.seat;
    const source=e.sheet?strokeCel(v,e):v.camera.night?litSheet(image):image;
    const seated=v.camera.stance==="sit",col=e.sheet?0:i%3*320,row=e.sheet?0:Math.floor(i/3)*400;
    function pressure(dx,dy,rx,ry,alpha){
      c.save();c.translate(sx+dx*s,sy+dy*s);c.rotate(seated?Math.atan(Math.tan(v.camera.edge)*v.height/v.width):0);
      c.scale(rx*s,ry*s);
      const shade=c.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,"rgba(45,48,38,"+alpha+")");shade.addColorStop(1,"transparent");
      c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
    }
    if(seated){
      pressure(13,-8,64,9,.48);pressure(5,-10,28,4,.43);
      const water=v.point([0,v.camera.waterline])[1];
      c.save();c.translate(x+Math.sin(t*1.42)*s,water+(water-(y+h*.90))*.25);
      c.scale(1,-.32);c.globalAlpha=.16;c.drawImage(source,col,row+248,320,152,0,-152*s,w,152*s);c.restore();
    }else{
      // On these opaque banks the soles cast shadows onto land, with no mirror below them.
      pressure(v.camera.night?-15:4,0,87,10,.26);pressure(-34,0,28,4,.44);pressure(34,0,28,4,.44);
    }
    if(v.camera.night&&!e.sheet&&!e.lean)c.drawImage(image,col,row,320,400,x,y,w,h);
    if(e.lean){
      c.drawImage(source,col,row+e.hip,320,400-e.hip,x,y+h*e.hip/400,w,h*(400-e.hip)/400);
      c.save();c.translate(x,y);c.scale(w/320,h/400);c.transform(1,0,-e.lean,1,e.lean*e.hip,0);
      c.drawImage(source,col,row,320,e.hip,0,0,320,e.hip);c.restore();
    }else c.drawImage(source,col,row,320,400,x,y,w,h);
    return grip;
  }
  function ripples(c,x,y,r,phase,opacity){
    const g=phase%1;c.save();c.strokeStyle="rgba(255,250,224,"+((1-g)*opacity)+")";c.lineWidth=1.2;
    c.beginPath();c.ellipse(x,y,1+r*g,1+r*g*.16,0,0,tau);c.stroke();c.restore();
  }
  // Lift soft-edged patches from the plate itself: highlights and reflected shapes
  // stretch together. Feathering keeps the shoreline free of hard slice edges.
  function reflections(v){
    const rects=[[.41,.57,.24,.07],[.69,.73,.29,.10],[.46,.88,.32,.09]];
    return rects.map(([x,y,w,h])=>{
      const cv=document.createElement("canvas");cv.width=320;cv.height=76;
      const g=cv.getContext("2d"),p=v.photo;
      g.drawImage(p,x*p.width,y*p.height,w*p.width,h*p.height,0,0,320,76);
      g.globalCompositeOperation="destination-in";g.scale(160,38);
      const mask=g.createRadialGradient(1,1,0,1,1,1);
      mask.addColorStop(0,"#fff");mask.addColorStop(.62,"#fffc");mask.addColorStop(1,"transparent");
      g.fillStyle=mask;g.fillRect(0,0,2,2);return {cv,xy:v.point([x,y]),w:w*v.width,h:h*v.height};
    });
  }
  function landscape(c,v,t,profile,assets){
    const w=v.screenWidth,h=v.screenHeight,moving=profile.bands>0;
    const clock=profile.fps?t:0,world=v.camera.world,colors=worldColors[world]||["252,245,216","255,216,141"];
    if(moving){
      v.reflections??=reflections(v);
      for(const [i,p] of v.reflections.entries()){
        const a=clock*.78+i*2.1;
        c.drawImage(p.cv,p.xy[0]+Math.sin(a)*4,p.xy[1]+Math.cos(a)*2,p.w*(1+.018*Math.cos(a)),p.h*(1+.095*Math.sin(a)));
      }
      c.save();
      // Screen-space bands stay within unobstructed water, leaving the pier silhouette intact.
      const horizon=v.point([0,v.camera.horizon])[1],top=Math.max(horizon,h*.34);
      const bands=profile.motes>4?78:42;
      for(let i=0;i<bands;i++){
        const depth=(i*.618034)%1,y=top+(h-top)*depth;
        const phase=clock*(.52+depth*.43)+i*2.18;
        const x=w*(.38+.61*((i*.3549)%1)) + Math.sin(phase*.64)*w*.031;
        const len=w*(.022+.048*depth)*(.85+.27*Math.sin(phase)),weight=(.18+.20*depth)*(.72+.28*Math.sin(phase));
        const glow=c.createLinearGradient(x-len,0,x+len,0);glow.addColorStop(0,"transparent");glow.addColorStop(.49,"rgba("+ colors[i%3?0:1]+","+weight+")");glow.addColorStop(1,"transparent");
        c.strokeStyle=glow;c.lineWidth=1.05+3.1*depth;c.beginPath();c.moveTo(x-len,y);
        c.bezierCurveTo(x-len*.38,y-2*depth,x+len*.21,y+2.6*depth,x+len,y+.8*Math.sin(phase));c.stroke();
      }
      c.restore();const [px,py]=v.point(v.camera.pile);for(let j=0;j<2;j++)ripples(c,px,py,w*.047,(t*.31+j*.5)%1,.38);
    }
    if(!moving&&profile.fps){
      const [x,y]=v.point(v.camera.pile);ripples(c,x,y,w*.032,clock*.28,.28);
    }
    riverScene(c,v,assets.scenery,clock);
    if(assets.branch){
      const width=Math.min(w*(world==="fjord"?.68:.46),world==="fjord"?820:530);
      c.save();c.translate(world==="fjord"?w*.22:-width*.05,world==="fjord"?h*.055:0);
      c.rotate(.030*Math.sin(clock*(world==="amazon"?.58:.78)));
      c.globalAlpha=world==="fjord"?.35+.13*Math.sin(clock*.43):.94;
      c.drawImage(assets.branch,0,0,width,width*assets.branch.height/assets.branch.width);c.restore();
    }
    if(moving){
      c.save();
      if(world==="fjord"){
        const [x,y]=v.point(v.camera.lampWater);
        for(let i=0;i<6;i++)ripples(c,x,y+i*3,w*(.015+i*.002),clock*.24+i/6,.34);
      }
      const count={maple:9,amazon:18,fjord:26}[world]||0;
      for(let i=0;i<(profile.motes<4?Math.ceil(count*.55):count);i++){
        const phase=(i*.618+clock*(world==="amazon"?.028:.07))%1;
        const x=w*(.02+.90*((i*.387)%1))+(world==="amazon"?9:20)*Math.sin(i+clock*.76),y=h*(world==="amazon"?.62+.25*Math.sin(i+clock*.39):phase*.74);
        c.save();c.translate(x,y);
        if(world==="maple"){
          c.rotate(clock*.9+i);c.scale(.7+.25*Math.sin(clock+i),1);c.fillStyle=i%2?"#ae543fb8":"#e3924fa8";
          c.beginPath();c.moveTo(0,-5);c.lineTo(1,-1.5);c.lineTo(4,-3);c.lineTo(3,0);c.lineTo(5,0);c.lineTo(1,3);c.lineTo(0,5);c.lineTo(-1,2);c.lineTo(-4,0);c.lineTo(-2,0);c.lineTo(-3,-3);c.lineTo(-1,-1);c.closePath();c.fill();
        }else{
          c.globalAlpha=.25+.36*(.5+.5*Math.sin(clock*1.3+i));c.fillStyle=world==="fjord"?"#edf4ff":"#fae7a2";
          if(world==="amazon"){c.shadowBlur=5;c.shadowColor="#ffdc73";}
          c.beginPath();c.arc(0,0,1.1+(i%3)*.45,0,tau);c.fill();
        }
        c.restore();
      }
      c.restore();
    }
    if(assets.egrets){const ww=Math.min(w*.15,170),cx=w*(.45+.23*Math.sin(clock*.062)),cy=h*(.27+.012*Math.cos(clock*.19));c.save();c.globalAlpha=.80;c.drawImage(assets.egrets,cx,cy,ww,ww*assets.egrets.height/assets.egrets.width);c.restore();}
    if(assets.lotus){const ww=Math.min(w*.24,245),x=w*.82,y=h*.86;c.save();c.translate(x+Math.sin(clock*.83)*2.8,y+Math.cos(clock*1.08)*2);c.rotate(.017*Math.sin(clock*.91));c.drawImage(assets.lotus,-ww*.5,-ww*.15,ww,ww*assets.lotus.height/assets.lotus.width);c.restore();}
    if(assets.willow){const ww=Math.min(w*.57,640);c.save();c.translate(-ww*.04,h*.006);c.rotate(.031*Math.sin(clock*.84));c.transform(1,.012*Math.sin(clock*1.37),0,1,0,0);c.drawImage(assets.willow,0,0,ww,ww*assets.willow.height/assets.willow.width);c.restore();}
  }
  return {sceneryNames,chooseScene,get scenery(){return scenery;},directory,actor,geometry,landscape,pose,ripples};
})();