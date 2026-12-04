/* Compose each coastal camera plate with its own grip, animated water, rod, line and bite position. */
const WordSea = (() => {
  "use strict";
  const tau = Math.PI * 2;
  // Coordinates follow the shoreline on each individual photograph. The two edge points
  // register both the contact plane and the water exclusion mask in plate space.
  function camera(file,stance,anchor,bodyHeight,tip,landing,edge,waterline,focus){
    const [a,b]=edge,lip=stance==="sit"?.024:.035;
    const lower=[ [a[0],a[1]+lip],[b[0],b[1]+lip] ];
    return {file:"sea/"+file+".webp",stance,[stance==="sit"?"seat":"foot"]:anchor,bodyHeight,tip,landing,focus,
      edge:Math.atan2(b[1]-a[1],b[0]-a[0]),waterline,
      surfaces:{deck:[[0,0],[b[0],0],b,a],face:[a,b,lower[1],lower[0]],
        water:[lower[0],lower[1],[1,lower[1][1]],[1,1],[0,1]]}};
  }
  const cameraSets={
    bay:{
      wide:camera("wide","sit",[.141,.746695],.31,[.49,.37],[.67,.74],[[0,.805],[.37,.652]],.888,[.14,.53]),
      portrait:camera("portrait","sit",[.143,.6558],.229,[.62,.40],[.73,.72],[[0,.713],[.38,.561]],.7552,[.08,.57])},
    maple:{
      wide:camera("watercolor/maple-wide","sit",[0.16, 0.713105],.31,[.5,.36],[0.67,0.78],[[0,0.823],[0.38,0.562]],0.8501053,[.10,.52]),
      portrait:camera("watercolor/maple-portrait","sit",[0.18, 0.755512],.240,[.5,.36],[0.69,0.84],[[0,0.843],[0.43,0.634]],0.8665116,[.10,.52])},
    coral:{
      wide:camera("watercolor/coral-wide","stand",[0.19, 0.699],0.243,[.5,.36],[0.67,0.74],[[0,0.699],[1,0.699]],0.799,[.10,.52]),
      portrait:camera("watercolor/coral-portrait","stand",[0.2, 0.655],0.178,[.5,.36],[0.69,0.78],[[0,0.655],[1,0.655]],0.755,[.10,.52])},
    fjord:{
      wide:camera("watercolor/fjord-wide","stand",[0.2, 0.668],0.249,[.5,.36],[0.67,0.72],[[0,0.668],[1,0.668]],0.768,[.10,.52]),
      portrait:camera("watercolor/fjord-portrait","stand",[0.17, 0.601],0.183,[.5,.36],[0.69,0.71],[[0,0.601],[1,0.601]],0.701,[.10,.52])},
    amazon:{
      wide:camera("watercolor/amazon-wide","stand",[0.204, 0.724],0.247,[.5,.36],[0.67,0.7899999999999999],[[0,0.724],[1,0.724]],0.824,[.10,.52]),
      portrait:camera("watercolor/amazon-portrait","stand",[0.255, 0.713],0.18,[.5,.36],[0.69,0.75],[[0,0.713],[1,0.713]],0.813,[.10,.52])}
  };
  for(const [id,set] of Object.entries(cameraSets))for(const cam of Object.values(set)){
    cam.world=id;cam.night=id==="fjord";cam.autumn=id==="maple";cam.rainforest=id==="amazon";
  }
  Object.assign(cameraSets.bay.wide,{horizon:.40,pile:[.331,.756]});
  Object.assign(cameraSets.bay.portrait,{horizon:.48,pile:[.345,.626]});
  for(const [world,set] of Object.entries(cameraSets))if(world!=="bay")for(const [layout,cam] of Object.entries(set)){
    cam.horizon=world==="maple"?.49:world==="fjord"?.43:.42;
    cam.pile=cam.seat||[.35,cam.waterline];cam.lampWater=layout==="wide"?[.37,.708]:[.384,.635];
  }
  // The near gunwale and water contact were measured on the two crops of the same skiff.
  const skiff={
    wide:camera("watercolor/skiff-wide","sit",[.24,.684],.27,[.5,.36],[.69,.79],[[0,.777],[.48,.591]],.847,[.15,.55]),
    portrait:camera("watercolor/skiff-portrait","sit",[.29,.687],.22,[.54,.38],[.78,.79],[[0,.726],[.68,.634]],.807,[.18,.57])
  };
  for(const cam of Object.values(skiff))Object.assign(cam,{world:"maple",autumn:true,horizon:cam===skiff.wide?.14:.38,pile:cam.seat});
  const plates=new Map();
  function plateFor(file){
    if(!plates.has(file)){
      // Retain only the active photographic camera among the registered background plates.
      if(/(?:wide|portrait)\.webp$/.test(file))for(const key of plates.keys())if(/(?:wide|portrait)\.webp$/.test(key))plates.delete(key);
      const image=new Image();
      image.src="art/"+file+"?v=worlds05g";
      plates.set(file,image);
    }
    return plates.get(file);
  }
  function path(c,points,fill,stroke,width=1){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=color;c.fill();}
  function line(c,x,y,x2,y2,color,width=1){path(c,[[x,y],[x2,y2]],null,color,width);}
  const smooth=n=>{const u=Math.max(0,Math.min(1,n));return u*u*(3-2*u);};
  // A fixed seat in plate coordinates is shared by the shadow, lower body, sleeve and rod.
  function framing(camera,image,w,h,role,skinId){
    const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
    const width=image.naturalWidth*scale,height=image.naturalHeight*scale;
    const dx=(w-width)*camera.focus[0],dy=(h-height)*camera.focus[1];
    const point=([x,y])=>[dx+width*x,dy+height*y];
    const seat=point(camera.seat||camera.foot);
    // Keep tackle dimensions in the accepted body-relative units across costumes.
    const bounds=[0,0,0,h*camera.bodyHeight*794/710];
    return {photo:image,camera,point,dx,dy,width,height,screenWidth:w,screenHeight:h,role,skinId,seat,bounds,
      tip:point(camera.tip),landing:[Math.min(w*.92,point(camera.landing)[0]),point(camera.landing)[1]]};
  }
  const casts={
    hand:{windup:.38,stop:.68,release:.535,flight:.68,backswing:.30,payout:.10},
    lure:{windup:.32,stop:.58,release:.455,flight:.82,backswing:.83,payout:.27}
  };
  // Integrate the tangent of an inextensible, tip-action blank in 24 equal arc-length steps.
  // Under load its outer third turns progressively into the leader. Lift rotates the entire
  // curve around the hand, preserving arc length, taper and a continuous tangent.
  function shaft(view,grip,state,time,reduced,finish,lipY){
    const unit=view.bounds[3]/100,lure=state.method==="lure",stage=state.stage;
    const action=casts[lure?"lure":"hand"];
    const cast=stage==="casting"&&!reduced?action.backswing*(smooth(time/action.windup)-1.22*smooth((time-action.windup)/(action.stop-action.windup))+.22*smooth((time-action.stop)/.49)):0;
    const load=stage==="haul"||stage==="quiz"?(reduced||stage==="quiz"?1:smooth(time/.23)):0;
    const trophy=(state.hookTier||0)*.38+(state.hookSize==="XL_CROWN"?.36:0)+Math.max(0,(state.encounterScale||1)-1);
    const shake=reduced?0:.022*Math.sin(time*(23+trophy*6))*load;
    const flex=stage==="casting"&&!reduced?.30*action.backswing*Math.sin(Math.PI*Math.max(0,Math.min(1,(time-action.windup)/(action.stop-action.windup)))):0;
    const bend=-flex+load*(.70+trophy*.83+shake)+.35*cast+(stage==="bite"?.25:0);
    const back=Math.max(0,cast);
    // Choose one rod length for the camera, including every frame of the overhead cast.
    // A portrait crop foreshortens a rod pointing out over the water. Leave room for the
    // terminal rig to travel forward from the idle tip rather than landing behind it.
    view.restGripX??=BayWatercolor.geometry(view,"ready",0,0).grip[0];
    const drop=leaderDrop(view);
    const forward=CastGrips[view.strokeSkin||view.skinId][view.role][lure?"drive":"swing"][12][0];
    const supportX=view.camera.stance==="stand"?150:90;
    const frontHand=view.seat[0]+(forward-supportX)*view.screenHeight*view.camera.bodyHeight/316;
    const broadside=(view.landing[0]-view.restGripX-view.screenWidth*.045)/Math.cos(Math.PI/6);
    const seaward=Math.min(broadside,view.landing[0]-frontHand-drop-view.screenWidth*.065);
    // The rod projects broadside as the angler lifts the fish out of the water.
    const projectedReach=seaward+(broadside-seaward)*load;
    const length=Math.min(Math.max(unit*9,projectedReach),unit*(lure?157:178),view.screenWidth*.62,view.seat[1]-view.screenHeight*view.camera.bodyHeight*(view.camera.stance==="stand"?1.12:.67)-12);
    let angle=-Math.PI/6-cast*.66*finish.spring-load*.55-back*.96;
    const local=[[0,0]];
    for(let i=0;i<24;i++){
      const u=(i+.5)/24,gravity=.085*Math.max(0,(u-.75)/.25)**2;
      const theta=gravity+bend*u**2.1,prev=local[i];
      local.push([prev[0]+length/24*Math.cos(theta),prev[1]+length/24*Math.sin(theta)]);
    }
    const last=local[24],radius=Math.hypot(...last),offset=Math.atan2(last[1],last[0]);
    if(lipY!==undefined){
      // Solve for the loaded tip height using the actual mouth path (screen Y increases down).
      const ceiling=lipY-view.screenHeight*.105;
      angle=Math.min(angle,Math.asin(Math.max(-1,Math.min(1,(ceiling-grip[1])/radius)))-offset);
    }
    if(back>0)angle=Math.max(angle,-Math.acos(Math.max(-1,Math.min(0,(8-grip[0])/radius)))-offset);
    const cs=Math.cos(angle),sn=Math.sin(angle);
    return local.map(([x,y])=>[grip[0]+x*cs-y*sn,grip[1]+x*sn+y*cs]);
  }
  function rod(c,view,grip,state,time,reduced,finish,lipY){
    const unit=view.bounds[3]/100,points=shaft(view,grip,state,time,reduced,finish,lipY);
    c.save();c.lineCap="round";
    for(let i=1;i<=24;i++){
      const a=points[i-1],b=points[i],width=unit*(1.50-1.08*(i-1)/23);
      line(c,...a,...b,finish.colors[0],width);
      c.globalAlpha=.56;line(c,a[0],a[1]-width*.12,b[0],b[1]-width*.12,finish.colors[2],width*.25);c.globalAlpha=1;
    }
    for(const i of [3,7,12,17,21]){
      const a=points[i],b=points[i+1],angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      c.save();c.translate(...a);c.rotate(angle);
      if(finish.reel){
        const r=unit*(.66-.017*i);c.beginPath();c.ellipse(0,r,r*.66,r,0,0,tau);
        c.lineWidth=unit*.20;c.strokeStyle="#82918d";c.stroke();
      }else{c.fillStyle=finish.wrap;c.globalAlpha=.68;c.fillRect(-unit*.24,-unit*.48,unit*.48,unit*.96);}
      c.restore();
    }
    if(finish.reel){
      const [x,y]=points[0],angle=Math.atan2(points[1][1]-y,points[1][0]-x);
      SeaTackle.reel(c,x,y,angle,unit,state.stage==="haul"?time*18:state.stage==="swim"?time*9:0);
    }
    c.restore();return points[24];
  }
  function rings(c,x,y,t,strength,scale){
    c.save();c.lineWidth=Math.max(.7,scale*.85);
    for(let i=0;i<3;i++){
      const u=(t*(strength>.6?.92:.46)+i/3)%1,r=(4+u*(strength>.6?47:27))*scale;
      const a=(1-u)*strength;
      c.strokeStyle="rgba(38,61,63,"+(a*.46)+")";
      c.beginPath();c.ellipse(x,y+1,r,r*.235,0,.05,6.12);c.stroke();
      c.strokeStyle="rgba(237,239,218,"+(a*.78)+")";
      c.beginPath();c.ellipse(x,y,r,r*.235,0,.14,5.8);c.stroke();
    }
    c.restore();
  }
  // A painted minnow with a foil flank, diving lip and two short treble hooks.
  function lure(c,x,y,s,yaw=0,deep=false){
    c.save();c.translate(x,y);c.rotate(yaw);c.scale(s,s*(1-.17*Math.abs(Math.sin(yaw))));
    const foil=c.createLinearGradient(0,-2.8,0,3.6);
    foil.addColorStop(0,deep?"#475d79":"#385e5d");foil.addColorStop(.4,"#86a6a2");
    foil.addColorStop(.53,"#f5e7bd");foil.addColorStop(.81,"#ad9374");foil.addColorStop(1,"#d6d6bd");
    c.beginPath();c.moveTo(-7,0);c.bezierCurveTo(-3,deep?-2.0:-4,4,deep?-2.4:-4,7,-.9);
    c.bezierCurveTo(5,2.9,0,4,-7,0);c.fillStyle=foil;c.fill();
    line(c,-4,-.6,3,-1.3,"rgba(255,245,211,.88)",.65);
    for(let i=0;i<4;i++)line(c,-3+i*1.45,-1.6,-3.8+i*1.45,-.4,"rgba(46,94,91,.59)",.48);
    if(!deep)path(c,[[5,.5],[9.3,2.4],[8.3,3.1],[4.7,1.5]],"rgba(202,229,224,.55)","#b9d1c9",.45);
    c.strokeStyle="#78847b";c.lineWidth=.42;c.beginPath();c.ellipse(7,-.6,.61,.48,0,0,tau);c.stroke();
    oval(c,4.4,-1,1.05,1.05,"#dac589");oval(c,4.5,-1,.53,.53,"#273937");
    c.strokeStyle="#526564";c.lineWidth=.65;
    for(const [hx,hy] of [[-5,1],[1.2,2.7]]){
      c.beginPath();c.moveTo(hx,hy);c.lineTo(hx-.35,hy+2.5);c.quadraticCurveTo(hx-1.8,hy+3.9,hx-2.2,hy+1.7);c.moveTo(hx-.35,hy+2.5);c.quadraticCurveTo(hx+1.5,hy+3.8,hx+1.8,hy+1.8);c.stroke();
    }
    c.restore();
  }
  // The hook-set selects a species in the reducer. Keep that same fish on the leader
  // across the untimed question, including when the player requests reduced motion.
  function encounter(view,w,h,state,elapsed,reduced){
    const lifting=state.stage==="haul"&&!reduced;
    const duration=(state.when-state.started)/1000;
    const lift=lifting?smooth(elapsed/Math.max(.001,duration*.72)):1;
    const isLure=state.method==="lure",scale=state.encounterScale||1,length=Math.min(135*scale,w*.29,h*.35);
    const startX=view.landing[0]-(isLure?w*.09*(state.retrieveMs||0)/6500:0),waterY=view.landing[1];
    const endX=Math.max(length*.30,Math.min(w-length*.58,view.tip[0]-w*.025));
    const endY=Math.max(8,Math.min(h-length-8,waterY-length-5,Math.max(h*.31,view.tip[1]+Math.min(86,h*.23),view.seat[1]-h*view.camera.bodyHeight*(view.camera.stance==="sit"?.60:1.12))));
    const startY=waterY+length*.11;
    function position(u,wag=0){
      const x=startX+(endX-startX)*u,y=startY+(endY-startY)*u;
      const pitch=.16+1.04*u+.04*Math.sin(7*u)*u*(1-u);
      return {x,y,pitch,...WordHookFish.waterContact(state.candidate,x,y,length,pitch,wag)};
    }
    const organic=state.candidate!=="compass"&&state.candidate!=="bottle"&&state.candidate!=="mussel";
    const wagAt=seconds=>lifting&&organic ? .043*Math.sin(seconds*12.5)*smooth(seconds/.13) : 0;
    const wag=wagAt(elapsed);
    const fish=position(lift,wag),angle=fish.pitch,mouthX=fish.x,mouthY=fish.y;
    return {lifting,duration,isLure,scale,length,waterY,position,wagAt,wag,fish,angle,mouthX,mouthY};
  }
  function hookedRig(c,view,tip,w,h,state,t,elapsed,reduced,budget,track){
    const {lifting,duration,isLure,scale,length,waterY,position,wagAt,wag,fish,angle,mouthX,mouthY}=track;
    if(mouthY>waterY){
      const fraction=(waterY-tip[1])/(mouthY-tip[1]),wetX=tip[0]+fraction*(mouthX-tip[0]);
      SeaTackle.thread(c,tip,wetX,waterY,0,isLure,true);
      line(c,wetX,waterY,mouthX,mouthY,"rgba(196,229,202,.48)",.9);
      SeaTackle.cutting(c,wetX,waterY,t,length/110);
    }else SeaTackle.thread(c,tip,mouthX,mouthY,0,isLure,true);
    if(lifting&&fish.tailY>=waterY&&mouthY<=waterY){
      const contact=(waterY-mouthY)/(fish.tailY-mouthY||1);
      const x=mouthX+(fish.tailX-mouthX)*contact;
      SeaTackle.cutting(c,x,waterY,t,length/102);rings(c,x,waterY,elapsed,.72,.95);
    }
    if(lifting&&fish.tailY<waterY){
      // Find the one tail exit on the same trajectory used to paint the specimen.
      if(!view.breakout){
        let lo=0,hi=1;
        for(let i=0;i<14;i++){const mid=(lo+hi)/2;if(position(smooth(mid),wagAt(mid*duration*.72)).tailY>=waterY)lo=mid;else hi=mid;}
        view.breakout={at:hi*duration*.72};
      }
      const age=elapsed-view.breakout.at;
      if(age>=0&&!view.breakout.sounded){view.breakout.sounded=true;if(age<.24)FishingAudio.fx("breach",state);}
      // The live foam follows the projected lowest point of this very frame, including tail motion.
      SeaTackle.burst(c,fish.tailX,waterY,age,.74+scale*.52,budget,state.hookTier===2||state.hookSize==="XL_CROWN",true);
      SeaTackle.drips(c,fish.tailX,fish.tailY,waterY,age,budget);
    }
    if(lifting&&fish.tailY>waterY){
      // Below the surface the same body is attenuated. Above it the scales become fully visible.
      c.save();c.beginPath();c.rect(0,waterY,w,h-waterY);c.clip();const trophy=scale>1||state.hookTier===2||state.hookSize==="XL_CROWN";
      if(trophy&&budget){c.shadowColor="rgba(11,52,53,.47)";c.shadowBlur=6;c.shadowOffsetY=3;}
      c.globalAlpha=trophy?.62:.36;
      WordHookFish.draw(c,state.candidate,mouthX,mouthY,length,angle,wag);c.restore();
      c.save();c.beginPath();c.rect(0,0,w,waterY);c.clip();
      WordHookFish.draw(c,state.candidate,mouthX,mouthY,length,angle,wag);c.restore();
    }else WordHookFish.draw(c,state.candidate,mouthX,mouthY,length,angle,wag);
    if(isLure)lure(c,mouthX-2,mouthY-1,.68,.14,state.lure==="sinking");
    else{
      const lead=Math.min(.65,25/Math.max(1,Math.hypot(tip[0]-mouthX,tip[1]-mouthY)));
      SeaTackle.float(c,mouthX+(tip[0]-mouthX)*lead,mouthY+(tip[1]-mouthY)*lead,view.bounds[3]/100*.43,0,0,false,state.floatStyle==="night",false);
    }
  }
  // A short hanging rig follows the moving tip before release. Its attachment and
  // launch do not depend on the destination. Sample the same swing at any frame rate.
  function leaderDrop(view){return Math.min(view.screenHeight*.12,view.screenWidth*.065,56);}
  function carried(view,state,finish,t,drop){
    const action=casts[state.method],spinning=state.method==="lure";
    function tipAt(time){return shaft(view,BayWatercolor.geometry(view,"casting",time,0).grip,state,time,false,finish).at(-1);}
    if(!view.releaseMotion){
      const end=tipAt(action.release),before=tipAt(action.release-.001);
      const vy=(end[1]-before[1])/.001,back=spinning?-.98:-.57;
      const lift=Math.min(view.screenHeight*(spinning?.58:.36),Math.max(0,end[1]-8)*1.9);
      // At the horizontal leader the tangential velocity is vertical. Match it
      // to the tip's downward speed plus the upward impulse of the swinging rig.
      const power=Math.max(1.1,(vy+lift)*(action.release-action.windup)/(drop*(Math.PI/2-back)));
      view.releaseMotion={back,power};
    }
    const {back,power}=view.releaseMotion,tip=tipAt(t);
    const swing=t<=action.windup?back*smooth(t/action.windup):
      back+(Math.PI/2-back)*Math.pow(Math.min(1,(t-action.windup)/(action.release-action.windup)),power);
    return [tip[0]+drop*Math.sin(swing),tip[1]+drop*Math.cos(swing)];
  }
  function tackle(c,view,grip,w,h,state,t,elapsed,reduced,profile){
    const stage=state.stage,isLure=state.method==="lure",bite=stage==="bite",casting=stage==="casting";
    const D=ServiceAdapter.catalog,finish=D.rods[isLure?"carbon":D.gear[state.rod]?.finish]||D.rods.bamboo;
    const night=state.floatStyle==="night",budget=profile.motes?profile.motes+5:0;
    const track=["haul","quiz"].includes(stage)?encounter(view,w,h,state,elapsed,reduced):null;
    const tip=rod(c,view,grip,state,elapsed,reduced,finish,track?.mouthY);
    if(stage==="haul"||stage==="quiz"){
      c.save();
      if(stage==="quiz")c.globalAlpha=reduced?0:1-smooth(elapsed/.18);
      hookedRig(c,view,tip,w,h,state,t,elapsed,reduced,budget,track);
      c.restore();return;
    }
    if(!["casting","wait","lure","swim","bite","escape"].includes(stage)){
      // Between casts the terminal rig hangs from the rod; it has not touched the sea yet.
      const x=tip[0]+Math.sin(t*.93)*1.3,y=tip[1]+leaderDrop(view);
      SeaTackle.thread(c,tip,x,y,2,isLure,false);
      if(isLure)lure(c,x,y,.85,.07*Math.sin(t),state.lure==="sinking");else SeaTackle.float(c,x,y,view.bounds[3]/100*.55,.025*Math.sin(t),0,false,night,false);
      return;
    }
    const {release:releaseAt,flight:flightTime,payout}=casts[state.method];
    const travel=casting&&!reduced?Math.min(1,Math.max(0,(elapsed-releaseAt)/flightTime)):1;
    let [targetX,surface]=view.landing;
    const retrieve=stage==="swim"?Math.min(6.5,elapsed):(state.retrieveMs||0)/1000;
    if(isLure&&!casting){
      targetX-=w*.09*retrieve/6.5;
      if(!reduced)surface+=Math.sin(retrieve*6)*h*.008*(stage==="wait"?1-smooth(elapsed/.45):stage==="swim"?1:0);
    }
    if(bite&&!reduced)targetX+=w*.009*Math.sin(elapsed*8);
    let fx=targetX,waterY=surface,slack=bite?1:8,pitch=0;
    if(casting&&!reduced){
      const drop=leaderDrop(view);
      if(elapsed<releaseAt){
        [fx,waterY]=carried(view,state,finish,elapsed,drop);
        pitch=Math.atan2(waterY-tip[1],fx-tip[0])-.5*Math.PI;
      }else{
        view.launch??=[carried(view,state,finish,releaseAt,drop),carried(view,state,finish,releaseAt-.001,drop)];
        const [[x0,y0],[px,py]]=view.launch;
        const dx=targetX-x0,dy=surface-y0,u=travel;
        const vx=(x0-px)*flightTime/.001,vy=(y0-py)*flightTime/.001;
        // Exponential horizontal drag keeps the measured release velocity and
        // approaches the landing without overshooting; vertical acceleration is constant.
        const drag=Math.max(2,2*vx/Math.max(1,dx)),carry=-Math.expm1(-drag)/drag;
        const drift=(dx-vx*carry)/(1-carry);
        fx=x0+drift*u+(vx-drift)*(-Math.expm1(-drag*u))/drag;
        waterY=y0+vy*u+(dy-vy)*u*u;
        pitch=Math.atan2(vy+2*(dy-vy)*u,drift+(vx-drift)*Math.exp(-drag*u));
      }
      slack=2+Math.sin(Math.PI*travel)*drop*payout+6*travel;
    }
    const size=Math.min(1.15,view.bounds[3]/100*.67);
    const wet=!casting||travel===1,taut=bite||stage==="escape";
    const age=casting?elapsed-releaseAt-flightTime:stage==="bite"||stage==="escape"?1+elapsed:elapsed+.14;
    const left=stage==="wait"?(state.when-state.started)/1000-elapsed:-1;
    const pose=SeaTackle.floatPose(Math.max(age,0),left,bite,elapsed,reduced);
    const depth=isLure&&wet?size*((state.lure==="sinking"?10:3)+(stage==="wait"?6*smooth(elapsed/Math.max(.001,(state.when-state.started)/1000)):bite?6:0)):0;
    if(view.camera.horizon&&!isLure&&wet&&!reduced&&!bite){
      const phase=age/.85;
      pose.dip+=1.9*Math.sin(phase*tau);
      BayWatercolor.ripples(c,fx,waterY,24*size,((phase+.25)*2)%1,.65);
    }
    const fy=waterY+depth;
    // Interpolate the actual entry point; refracted leader begins at this exact water contact.
    const hit=depth&&!casting?Math.max(0,Math.min(1,(surface-tip[1])/(fy-tip[1]||1))):1;
    const entryX=tip[0]+(fx-tip[0])*hit;
    SeaTackle.thread(c,tip,entryX,waterY,taut?0:slack,isLure,taut,casting&&isLure?travel:null);
    if(wet){
      const submergedX=fx+1.5*size,submergedY=fy+(isLure?0:(10+pose.dip)*size);
      line(c,entryX,waterY,submergedX,submergedY,isLure?"rgba(178,228,155,.46)":"rgba(218,233,210,.37)",.85);
      if(!isLure){SeaTackle.bait(c,state.bait,submergedX,submergedY,t,size,budget);
        oval(c,submergedX,submergedY,1.65*size,1.1*size,state.bait==="shrimp"?"#d39474":"#c4ad83");}
      if(taut){SeaTackle.cutting(c,entryX,waterY,t,size);rings(c,fx,waterY,elapsed,.95,size);}
      else rings(c,fx,waterY+1,t,.39,size);
      if(!reduced&&(casting||stage==="wait"&&!isLure||stage==="lure"))SeaTackle.burst(c,fx,waterY,age,.57*size,budget);
      if(bite&&!reduced)SeaTackle.burst(c,fx,waterY,elapsed,.82*size,budget);
    }
    if(isLure){
      if(wet&&budget&&["swim","wait","bite"].includes(stage)){
        const chase=stage==="swim"?.25+.28*smooth(elapsed/2):bite?1:.53+.47*smooth(elapsed/Math.max(.1,(state.when-state.started)/1000));
        SeaTackle.pursuer(c,fx,fy,stage==="swim"?elapsed:retrieve+elapsed,chase,size);
        if(stage==="swim"){c.beginPath();c.moveTo(fx+4,fy);c.bezierCurveTo(fx+10,fy+4,fx+18,fy-5,fx+26,fy+Math.sin(elapsed*6)*3);c.strokeStyle="rgba(221,240,219,.46)";c.lineWidth=.9;c.stroke();}
      }
      const coast=stage==="swim"?1:stage==="wait"?1-smooth(elapsed/.55):0;
      const phase=stage==="swim"?elapsed:retrieve+Math.min(elapsed,.55);
      lure(c,fx,fy,size,!wet?pitch:reduced?0:.47*coast*Math.sin(phase*6),state.lure==="sinking");
    }else SeaTackle.float(c,fx,waterY,size,wet?pose.tilt:-.85*Math.sin(Math.PI*travel),wet?pose.dip:0,wet,night,bite&&(reduced||elapsed<.32));

  }
  let dispose=null;
  function stop(){
    if(dispose)dispose();
    dispose=null;SeaQuality.reset();
  }
  /** Mount only the current camera. Reduced motion paints once, then wakes on layout or game events. */
  function mount(canvas,state,angler){
    if(dispose)dispose();dispose=null;
    if(!canvas){stop();return;}

    const c=canvas.getContext("2d"),role=angler==="girl"?"girl":"boy";
    const appearance=state.appearance||WordHarborData.appearance(state),skinId=appearance.id;
    const skin=appearance.field?"sea/watercolor/field/":BayWatercolor.directory(skinId);
    const strokeSkin=appearance.field?"field":skinId,strokePrefix="sea/strokes/"+strokeSkin+"/"+role+"-";
    for(const file of plates.keys())if(/(?:boy|girl)(?:-|\.)/.test(file)&&!file.startsWith(skin+role)&&!file.startsWith(strokePrefix))plates.delete(file);
    const failed=new Set();
    let frame=0,closed=false,signature="",view,next=0;
    const mountTime=performance.now();
    const seen=new WeakSet(),orientation=matchMedia("(orientation: portrait)");
    function wake(){if(!closed&&!document.hidden&&!frame)frame=requestAnimationFrame(draw);}
    function asset(file){
      const img=plateFor(file);
      if(!seen.has(img)){
        seen.add(img);if(!img.complete)img.decode().then(wake,()=>{failed.add(file);wake();});
        else if(!img.naturalWidth)failed.add(file);
      }
      return img.complete&&img.naturalWidth?img:null;
    }
    function reconfigure(){signature="";next=0;wake();}
    function visible(){SeaQuality.reset();if(document.hidden){cancelAnimationFrame(frame);frame=0;}else reconfigure();}
    function draw(stamp){
      frame=0;if(closed||!canvas.isConnected||document.hidden)return;
      const tier=SeaQuality.level(),profile=SeaQuality.profiles[tier],reduced=tier==="reduced";
      if(stamp+.5<next){wake();return;}
      const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
      const scenery=state.stage==="releasePhoto"?state.scenery||"original":BayWatercolor.scenery;
      const boat=state.world==="maple"&&scenery==="skiff";
      const cameraSet=boat?skiff:cameraSets[state.world]||cameraSets.bay;
      const cam=orientation.matches?cameraSet.portrait:cameraSet.wide;
      const bay=cameraSet===cameraSets.bay,photo=asset(cam.file);
      const paintedFile=skin+role+".webp";
      const sheet=asset(paintedFile);
      const painted=sheet||(failed.has(paintedFile)?asset(skin+role+"-idle.webp"):null);
      const dpr=tier==="low"?1:Math.min(devicePixelRatio||1,profile.dpr);
      const key=[w,h,dpr,tier,cam.file,painted?.src,!!photo].join("/");
      if(key!==signature){
        signature=key;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
        canvas.style.backgroundImage="url('art/"+cam.file+"?v=worlds05g')";canvas.style.backgroundSize="cover";
        canvas.style.backgroundPosition=cam.focus.map(n=>n*100+"%").join(" ");
        canvas.dataset.quality=tier;

        canvas.dataset.stance=cam.stance;canvas.dataset.skin=skinId;canvas.dataset.field=String(!!appearance.field);
        view=photo?framing(cam,photo,w,h,role,skinId):null;
        if(view){
          view.method=state.method;view.reduced=reduced;view.strokeSkin=strokeSkin;
          const [x,y]=view.landing,hookX=x-(state.method==="lure"?w*.09*(state.retrieveMs||0)/6500:0);
          canvas.parentElement.style.setProperty("--hook-x",Math.min(w-65,Math.max(65,hookX))+"px");
          canvas.parentElement.style.setProperty("--hook-y",Math.max(65,y-28)+"px");
        }
      }
      if(view){
        c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
        const t=reduced||state.stage==="releasePhoto"?0:stamp/1000,elapsed=Math.max(0,(Date.now()-state.started)/1000);
        const layers=bay?{willow:asset("sea/bay/willow.webp"),lotus:asset("sea/bay/lotus.webp"),egrets:profile.bands?asset("sea/bay/egrets.webp"):null}
          :{branch:asset("sea/watercolor/"+state.world+".webp"),egrets:state.world==="coral"&&profile.bands?asset("sea/watercolor/gulls.webp"):null};
        if(["bay","maple"].includes(state.world)&&!["original","skiff"].includes(scenery))layers.scenery=asset("sea/watercolor/"+scenery+".webp");
        BayWatercolor.landscape(c,view,t,profile,layers);
        // Keep an entire stroke on one set of cels even on a cold, slow connection.
        if(!reduced&&["ready","casting"].includes(state.stage)&&!view.strokeChoiceMade){
          const names=state.method==="lure"?["lift","drive","swing"]:["gather","swing"];
          const assets=names.map(n=>asset(strokePrefix+n+".webp"));
          if(state.stage==="casting"&&!assets.every(Boolean)&&stamp-mountTime<120&&!names.some(n=>failed.has(strokePrefix+n+".webp"))){
            if(painted){
              const grip=BayWatercolor.actor(c,view,painted,"ready",0,t);
              tackle(c,view,grip,w,h,{...state,stage:"ready"},t,0,reduced,profile);
            }
            wake();return;
          }
          view.strokeChoiceMade=assets.every(Boolean)||state.stage==="casting";
          if(assets.every(Boolean)){view.strokeSkin=strokeSkin;view.strokes=Object.fromEntries(names.map((n,i)=>[n,assets[i]]));}
        }
        const grip=painted?BayWatercolor.actor(c,view,painted,state.stage,elapsed,t):null;

        if(grip&&state.stage==="releasePhoto"){
          const [px,py]=view.point([.50,.72]),span=Math.min(w*.35,h*.35);
          c.save();c.globalAlpha=.79;WordHookFish.draw(c,state.candidate,px,py,span,-.09);c.restore();
          rings(c,px+span*.42,py+span*.07,.31,.58,.53);
        }else if(grip)tackle(c,view,grip,w,h,state,t,elapsed,reduced,profile);
        if(state.stage!=="releasePhoto")SeaQuality.sample(stamp);
      }
      if(!reduced&&state.stage!=="releasePhoto"){
        const step=1000/profile.fps;
        next=next&&stamp-next<step?next+step:stamp+step;
        wake();
      }
    }
    const observer=new ResizeObserver(reconfigure);observer.observe(canvas);
    orientation.addEventListener("change",reconfigure);SeaQuality.media.addEventListener("change",reconfigure);
    document.addEventListener("visibilitychange",visible);
    dispose=()=>{closed=true;cancelAnimationFrame(frame);observer.disconnect();
      orientation.removeEventListener("change",reconfigure);SeaQuality.media.removeEventListener("change",reconfigure);
      document.removeEventListener("visibilitychange",visible);};
    if(state.stage==="haul")SeaTackle.prepareSpray();
    if(state.candidate&&["haul","quiz","releasePhoto"].includes(state.stage))WordHookFish.preload(state.candidate).then(wake,()=>{});
    wake();
  }
  return {mount,stop};
})();
