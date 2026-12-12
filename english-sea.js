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
  const villageCameras={"lijiang": [[0.22, 0.69, 0.38], [0.25, 0.675, 0.43]], "huizhou": [[0.286, 0.674, 0.4], [0.366, 0.579, 0.4]], "terrace": [[0.254, 0.589, 0.38], [0.302, 0.539, 0.4]], "lotus": [[0.263, 0.632, 0.37], [0.33, 0.594, 0.4]]};
  for(const [id,layouts] of Object.entries(villageCameras)){
    cameraSets[id]={};
    for(const [index,layout] of ["wide","portrait"].entries()){
      const [x,y,horizon]=layouts[index],height=index?.18:.23;
      const cam=camera("watercolor/"+id+"-"+layout,"sit",[x,y],height,[.5,.36],[.73,.76],[[0,y],[.45,y]],y+.42*height,[.5,.5]);
      cam.village=true;cam.measuredHorizon=horizon;cameraSets[id][layout]=cam;
    }
  }
  for(const [id,set] of Object.entries(cameraSets))for(const cam of Object.values(set)){
    cam.world=id;cam.night=id==="fjord";cam.autumn=id==="maple";cam.rainforest=id==="amazon";
  }
  Object.assign(cameraSets.bay.wide,{horizon:.40,pile:[.331,.756]});
  Object.assign(cameraSets.bay.portrait,{horizon:.48,pile:[.345,.626]});
  for(const [world,set] of Object.entries(cameraSets))if(world!=="bay")for(const [layout,cam] of Object.entries(set)){
    cam.horizon=cam.measuredHorizon??(world==="maple"?.49:world==="fjord"?.43:.42);
    cam.pile=cam.seat||[.35,cam.waterline];cam.lampWater=layout==="wide"?[.37,.708]:[.384,.635];
  }
  // The near gunwale and water contact were measured on the two crops of the same skiff.
  const skiff={
    wide:camera("watercolor/skiff-wide","sit",[.24,.684],.27,[.5,.36],[.69,.79],[[0,.777],[.48,.591]],.847,[.15,.55]),
    portrait:camera("watercolor/skiff-portrait","sit",[.29,.687],.22,[.54,.38],[.78,.79],[[0,.726],[.68,.634]],.807,[.18,.57])
  };
  for(const cam of Object.values(skiff))Object.assign(cam,{world:"maple",autumn:true,horizon:cam===skiff.wide?.14:.38,pile:cam.seat});
  // Keep ripples on the lake side of the masonry and below the near gunwale.
  Object.assign(cameraSets.maple.wide,{pile:[.404,.756]});
  Object.assign(cameraSets.maple.portrait,{pile:[.46,.795]});
  // The shore has open water beyond the stone steps; the skiff is a separate camera.
  Object.assign(cameraSets.maple.portrait,{castMargin:28,castWater:{hand:[.77,.71],lure:[.94,.65]},
    castTiming:{hand:{windup:.30,release:.380,flight:.76,back:-.63,angle:-.55,drop:.119},
      lure:{windup:.29,release:.384,flight:.69,back:-.90,angle:.56,drop:.092}}});
  Object.assign(skiff.wide,{pile:[.47,.794],skiff:true});
  Object.assign(skiff.portrait,{pile:[.52,.814],skiff:true,castMargin:28,castWater:{hand:[.82,.714],lure:[.94,.677]},
    castTiming:{hand:{windup:.30,release:.380,flight:.76,back:-.63,angle:-.55,drop:.119},
      lure:{windup:.29,release:.384,flight:.69,back:-.90,angle:.56,drop:.092}}});
  Object.assign(cameraSets.huizhou.wide,{stoneInset:32,bankX:.374,pile:[.42,.76]});
  Object.assign(cameraSets.huizhou.portrait,{stoneInset:0,stoneSeat:[180/791,694/1500],bankX:.422,haulHeight:.30,pile:[.51,.69]});
  cameraSets.huizhou.portrait.castWater={hand:[.90,.435],lure:[.93,.41]};
  cameraSets.lijiang.portrait.castWater={hand:[.90,.62],lure:[.93,.55]};
  cameraSets.lijiang.portrait.lureCarryScale=1.35;
  cameraSets.coral.wide.standingOffset=.063;
  // Anchor the children and the suspended catch on opposite sides of each ledge.
  Object.assign(cameraSets.fjord.wide,{standingOffset:.022,bankX:.408,pile:[.52,.765],lampWater:[.345,.675],horizon:.415});
  Object.assign(cameraSets.fjord.portrait,{standingOffset:.02,bankX:.428,pile:[.54,.755],lampWater:[.425,.59],horizon:.408});
  Object.assign(cameraSets.amazon.wide,{standingOffset:.084,bankX:.435,pile:[.52,.79],horizon:.46});
  Object.assign(cameraSets.amazon.portrait,{standingOffset:.045,bankX:.515,pile:[.63,.78],horizon:.43});
  function camerasFor(world,scenery){
    return world==="maple"&&scenery==="skiff"?skiff:cameraSets[world]||cameraSets.bay;
  }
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
    const onStone=camera.stoneInset!==undefined&&SeatedCast.supports({camera,role,skinId});
    const bench=onStone&&camera.stoneSeat;
    const seat=point(bench||camera.seat||camera.foot);
    if(onStone){
      // Pin the painted underside of the lap just inland of the surveyed stone lip.
      const unit=h*camera.bodyHeight/316;

      // The rear sitting crease in the girl atlas is at (80,235); the skirt hangs past it.
      const contactX=bench&&role==="girl"?80:90,contactY=role==="girl"?(bench?235:270):244;
      seat[0]+=(90-contactX-(bench?0:32))*unit;
      seat[1]+=(250-contactY)*unit;
    }
    // Keep tackle dimensions in the accepted body-relative units across costumes.
    const bounds=[0,0,0,h*camera.bodyHeight*794/710];
    return {photo:image,camera,point,dx,dy,width,height,screenWidth:w,screenHeight:h,role,skinId,seat,bounds,
      tip:point(camera.tip),landing:[Math.min(w*.92,point(camera.landing)[0]),point(camera.landing)[1]]};
  }
  function placeCast(view,method){
    const {camera,screenWidth:w}=view;
    const x=Math.min(w*.95,view.point(camera.landing)[0])-(method==="hand"?w*.075:0);
    view.method=method;
    view.landing[0]=x;
    // For a calibrated portrait cast, keep the approved rod reach while casting into deeper water.
    view.forwardCast=!!camera.castWater&&SeatedCast.supports(view);
    if(view.forwardCast){
      view.rodLandingX=x;
      view.launchMotion=null;
      const [waterX,waterY]=view.point(camera.castWater[method]);
      // Leave the flight visible to the left of the portrait toolbar.
      view.landing=[Math.min(w-(camera.castMargin??56),waterX),waterY];
    }
  }
  function boatSeat(view,time){
    // On the bow planks, just inside the near edge of the 916 × 319 boat painting.
    const {left,top,width,height}=BayWatercolor.sampanBounds(view,time);
    const scale=view.screenHeight*view.camera.bodyHeight/316;
    const contactY=view.role==="girl"?263:244;
    return [left+width*741/916,top+height*147/319+(250-contactY)*scale];
  }
  function placeBoat(view,time){view.boatTime=time;view.seat=boatSeat(view,time);}
  const casts={
    hand:{windup:.38,stop:.68,release:.535,flight:.68,backswing:.30,payout:.10},
    lure:{windup:.235,stop:.58,release:.455,flight:.82,backswing:.83,payout:.27}
  };
  // Integrate the tangent of an inextensible, tip-action blank in 24 equal arc-length steps.
  // Under load its outer third turns progressively into the leader. Lift rotates the entire
  // curve around the hand, preserving arc length, taper and a continuous tangent.
  function shaft(view,grip,state,time,reduced,finish,lipY){
    const unit=view.bounds[3]/100,lure=state.method==="lure",stage=state.stage;
    const action=casts[lure?"lure":"hand"];
    const swing=smooth((time-action.windup)/(action.release-.012-action.windup));
    const recover=smooth((time-action.stop)/.49);
    const cast=stage==="casting"&&!reduced?action.backswing*(smooth(time/action.windup)-swing):0;
    const stopLift=stage==="casting"&&!reduced?(lure?.215:-.075)*swing*(1-recover):0;
    const load=stage==="haul"||stage==="quiz"?(reduced||stage==="quiz"?1:smooth(time/.23)):0;
    const trophy=(state.hookTier||0)*.38+(state.hookSize==="XL_CROWN"?.36:0)+Math.max(0,(state.encounterScale||1)-1);
    const shake=reduced?0:.022*Math.sin(time*(23+trophy*6))*load;
    const flex=stage==="casting"&&!reduced?.30*action.backswing*Math.sin(Math.PI*swing)**2:0;
    // Residual load relaxes through the tip after the hand has stopped.
    const settle=stage==="casting"&&!reduced?smooth((time-action.release)/.10)*(1-smooth((time-action.release-.10)/.24)):0;
    const bend=.095*action.backswing*settle-flex+load*(.70+trophy*.83+shake)+.35*cast+(stage==="bite"?.25:0);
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
    let angle=-Math.PI/6-stopLift-cast*.66*finish.spring-load*.55-back*.96;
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
  const minnowEye=[7,-.6],rearTreble=[-5,1],barb=[-2.2,1.7],seatedBarb=[-5.3,.55];
  function rigSize(view){return Math.min(1.15,view.bounds[3]/100*.67);}
  // Locate the knot from the embedded barb using the same projection as the painted minnow.
  function projectMinnow(dx,dy,size,yaw){
    const cs=Math.cos(yaw),sn=Math.sin(yaw);
    dy*=1-.17*Math.abs(sn);
    return [size*(dx*cs-dy*sn),size*(dx*sn+dy*cs)];
  }
  function knotOffset(spinning,size,yaw,facing,loaded){
    if(!spinning)return [4*size*Math.cos(yaw),4*size*Math.sin(yaw)];
    const [x,y]=loaded?seatedBarb:[rearTreble[0]+barb[0],rearTreble[1]+barb[1]];
    return projectMinnow((minnowEye[0]-x)*facing,minnowEye[1]-y,size,yaw);
  }
  // The specimen is chosen on the hook input. Start its lip exactly where the bite was shown.
  function biteMouth(view,state,reduced){
    const spinning=state.method==="lure",size=rigSize(view),age=(state.bayAge||0)/1000;
    const x=view.landing[0]+(reduced?0:view.screenWidth*.009*Math.sin(age*8));
    if(spinning){
      const portrait=view.screenHeight>view.screenWidth,facing=portrait?-1:1;
      const [dx,dy]=knotOffset(true,size,0,facing,portrait);
      const [eyeX,eyeY]=view.forwardCast?[0,0]:minnowEye;
      return [x-view.screenWidth*.09*(state.retrieveMs||0)/6500+facing*eyeX*size-dx,
        view.landing[1]+size*((state.lure==="sinking"?16:9)+eyeY)-dy];
    }
    const {dip}=SeaTackle.floatPose(0,-1,true,age,reduced);
    return [x+1.5*size,view.landing[1]+(10+dip)*size];
  }
  function lure(c,x,y,s,yaw=0,deep=false,atEye=false,facing=1,loaded=false){
    c.save();c.translate(x,y);c.rotate(yaw);c.scale(s*facing,s*(1-.17*Math.abs(Math.sin(yaw))));
    if(atEye)c.translate(-minnowEye[0],-minnowEye[1]);
    const foil=c.createLinearGradient(0,-2.8,0,3.6);
    foil.addColorStop(0,deep?"#475d79":"#385e5d");foil.addColorStop(.4,"#86a6a2");
    foil.addColorStop(.53,"#f5e7bd");foil.addColorStop(.81,"#ad9374");foil.addColorStop(1,"#d6d6bd");
    c.beginPath();c.moveTo(-7,0);c.bezierCurveTo(-3,deep?-2.0:-4,4,deep?-2.4:-4,7,-.9);
    c.bezierCurveTo(5,2.9,0,4,-7,0);c.fillStyle=foil;c.fill();
    line(c,-4,-.6,3,-1.3,"rgba(255,245,211,.88)",.65);
    for(let i=0;i<4;i++)line(c,-3+i*1.45,-1.6,-3.8+i*1.45,-.4,"rgba(46,94,91,.59)",.48);
    if(!deep)path(c,[[5,.5],[9.3,2.4],[8.3,3.1],[4.7,1.5]],"rgba(202,229,224,.55)","#b9d1c9",.45);
    c.strokeStyle="#78847b";c.lineWidth=.42;c.beginPath();c.ellipse(...minnowEye,.61,.48,0,0,tau);c.stroke();
    oval(c,4.4,-1,1.05,1.05,"#dac589");oval(c,4.5,-1,.53,.53,"#273937");
    c.strokeStyle="#526564";c.lineWidth=.65;
    for(const [hx,hy] of [rearTreble,[1.2,2.7]]){
      const [px,py]=loaded&&hx===rearTreble[0]?seatedBarb:[hx+barb[0],hy+barb[1]];
      c.beginPath();c.moveTo(hx,hy);c.lineTo(hx-.35,hy+2.5);c.quadraticCurveTo(hx-1.8,hy+3.9,px,py);c.moveTo(hx-.35,hy+2.5);c.quadraticCurveTo(hx+1.5,hy+3.8,hx+1.8,hy+1.8);c.stroke();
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
    const [startX,startY]=biteMouth(view,state,reduced),waterY=view.landing[1];
    const endX=Math.max(length*.30,Math.min(w-length*.58,view.tip[0]-w*.025));
    // Keep a visible leader on the shorter projected rod in the narrow Moon Pond crop.
    const liftHeight=view.camera.haulHeight??(view.camera.stance==="sit" ? .60 : 1.12);
    const endY=Math.max(8,Math.min(h-length-8,waterY-length-5,Math.max(h*.31,view.tip[1]+Math.min(86,h*.23),view.seat[1]-h*view.camera.bodyHeight*liftHeight)));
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
    const fishBite=WordHarborData.fish[state.candidate]?.category==="鱼类";
    const size=rigSize(view);
    const turn=isLure&&lifting?smooth(elapsed/.18):1;
    // The swivel can pivot at the eye. Keep the exposed bait out in front of the lips,
    // even when the tip swings behind the specimen in this camera projection.
    const head=angle-Math.PI,pull=Math.atan2(tip[1]-mouthY,tip[0]-mouthX)-head;
    const bearing=head+Math.atan2(.90*Math.sin(pull),.68+.50*Math.max(0,Math.cos(pull)));
    const portrait=h>w,facing=isLure&&portrait?-1:1;
    const yaw=portrait?(isLure?(bearing+Math.PI)*turn:bearing):Math.atan2(tip[1]-mouthY,tip[0]-mouthX)*turn;
    const [dx,dy]=fishBite?knotOffset(isLure,size,yaw,facing,portrait):[0,0];
    const knotX=mouthX+dx,knotY=mouthY+dy;
    if(knotY>waterY){
      const fraction=Math.max(0,Math.min(1,(waterY-tip[1])/(knotY-tip[1]||1)));
      const wetX=tip[0]+fraction*(knotX-tip[0]);
      SeaTackle.thread(c,tip,wetX,waterY,0,isLure,true);
      line(c,wetX,waterY,knotX,knotY,"rgba(196,229,202,.48)",.9);
      SeaTackle.cutting(c,wetX,waterY,t,length/110);
    }else SeaTackle.thread(c,tip,knotX,knotY,0,isLure,true);
    if(fishBite){
      c.save();
      if(knotY>waterY)c.globalAlpha*=.72;
      if(isLure)lure(c,knotX,knotY,size,yaw,state.lure==="sinking",true,facing,portrait);
      else SeaTackle.lipBait(c,state.bait,mouthX,mouthY,knotX,knotY);
      c.restore();
    }
    if(lifting&&fish.tailY>=waterY&&mouthY<=waterY){
      const contact=(waterY-mouthY)/(fish.tailY-mouthY||1);
      const x=mouthX+(fish.tailX-mouthX)*contact;
      SeaTackle.cutting(c,x,waterY,t,length/102);rings(c,x,waterY,elapsed,.72,.95);
    }
    if(lifting&&fish.tailY<waterY){
      // Find the one tail exit on the same trajectory used to paint the specimen.
      if(!view.breakout){
        let lo=0,hi=1;
        for(let i=0;i<14;i++){
          const mid=(lo+hi)/2,p=position(smooth(mid),wagAt(mid*duration*.72));
          if(p.tailY>=(p.waterY??waterY))lo=mid;else hi=mid;
        }
        const at=hi*duration*.72;
        const exit=position(smooth(hi),wagAt(at));
        view.breakout={at,x:exit.tailX,y:exit.waterY??waterY};
      }
      const age=elapsed-view.breakout.at;
      if(age>=0&&!view.breakout.sounded){view.breakout.sounded=true;if(age<.24&&typeof FishingAudio!=="undefined")FishingAudio.fx("breach",state);}
      // On the lake the foam stays where the tail left the water as the fish swings in.
      const exitX=["maple","lijiang"].includes(view.camera.world)?view.breakout.x:fish.tailX;
      SeaTackle.burst(c,exitX,view.breakout.y,age,.74+scale*.52,budget,state.hookTier===2||state.hookSize==="XL_CROWN",true);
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
    if(isLure&&!fishBite)lure(c,mouthX-2,mouthY-1,.68,.14,state.lure==="sinking");
    if(!isLure){
      const lead=Math.min(.65,(track.seated?22:25)/Math.max(1,Math.hypot(tip[0]-mouthX,tip[1]-mouthY)));
      SeaTackle.float(c,mouthX+(tip[0]-mouthX)*lead,mouthY+(tip[1]-mouthY)*lead,view.bounds[3]/100*.43,track.seated?Math.atan2(tip[0]-mouthX,mouthY-tip[1]):0,0,false,state.floatStyle==="night",false);
    }
  }
  // A short hanging rig follows the moving tip before release. Its attachment and
  // launch do not depend on the destination. Sample the same swing at any frame rate.
  function leaderDrop(view){return Math.min(view.screenHeight*.12,view.screenWidth*.065,56);}
  // The rod is momentarily still at its forward stop. Release the fixed leader
  // tangent to its swing, with exactly the velocity of the free projectile.
  function levelSeat(view){
    return view.camera.world==="lijiang"?{...view,seat:boatSeat(view,0)}:view;
  }
  function restingHand(view){return view.handReady??=SeatedCast.sample(levelSeat(view),"hand",0);}
  function handLineLength(view){
    const [x,y]=restingHand(view).tip;
    return Math.hypot(view.landing[0]-x,view.landing[1]-y,view.screenWidth*.18);
  }
  function handSwingRadius(view){
    if(view.forwardCast&&view.camera.castTiming?.hand.drop)return view.screenHeight*view.camera.castTiming.hand.drop;
    const ready=(view.standing||WordHarborData.seatedCycle(view.camera.world))&&SeatedCast.supports(view)?restingHand(view):null;
    const rest=ready?ready.world(ready.front):BayWatercolor.geometry(levelSeat(view),"ready",0,0).grip;
    return Math.min(view.screenHeight*.20,view.screenWidth*.20,Math.max(34,(view.landing[0]-rest[0])*(ready ? .128 : .25)));
  }
  // The same pose drives the sprite, rod and terminal rig. No baked cel underneath.
  // Haul and hold always target the same lip, including at the quiz boundary.
  function seatedEncounter(v,w,h,state,elapsed,reduced){
    const isLure=state.method==="lure",lifting=state.stage==="haul"&&!reduced;
    const duration=Math.max(.001,(state.when-state.started)/1000||1.75);
    const time=lifting?Math.min(1,elapsed/duration):1;
    const castWaterY=v.landing[1],[startX,startY]=biteMouth(v,state,reduced);
    const end=SeatedCast.retrieve(v,{...state,stage:"quiz"},0,true).tip;
    const scale=state.encounterScale||1,length=Math.min(123*scale,w*.29,h*.35);
    // Reel from the distant splash into the surveyed near water, with room for the whole fish.
    const nearWaterY=isLure&&v.forwardCast&&h>w?Math.max(castWaterY,v.point(v.camera.landing)[1]):castWaterY;
    const leaderGap=h*.050;
    const requiredWaterY=end[1]+leaderGap+length+16;
    const waterY=Math.max(castWaterY,Math.min(requiredWaterY,nearWaterY));
    const endY=Math.min(waterY-length-16,Math.max(end[1]+leaderGap,waterY-length-h*(isLure?.131:.135)));
    let clearance=v.camera.bankX?v.point([v.camera.bankX,0])[0]+length*.35:0;
    if(v.camera.world==="lijiang"){
      const boat=BayWatercolor.sampanBounds(v);
      clearance=boat.left+boat.width+length*.35;
    }
    const endX=Math.min(w-length*.52,Math.max(clearance,end[0]+Math.min(w*.047,(endY-end[1])*.32)));
    const organic=!["compass","bottle","mussel"].includes(state.candidate);
    const wagAt=s=>lifting&&organic?.066*Math.sin(s*14.3)*smooth(s/.10)*(1-smooth((s/duration-.69)/.31)):0;
    function position(u,wag=0){
      const drift=Math.sin(u*Math.PI)*Math.sin(u*7.8)*Math.min(24,w*.027);
      // Lift clear of the stone edge or gunwale before drawing the catch in.
      const reach=v.camera.world==="maple"||v.camera.world==="lijiang"||v.camera.stoneInset!==undefined||v.camera.rainforest?u*u*(2-u):u;
      const x=startX+(endX-startX)*reach+drift;
      const surface=castWaterY+(waterY-castWaterY)*reach;
      const y=startY+(endY-startY)*u**1.29;
      const pitch=.13+1.29*u+.14*Math.sin(u*9)*Math.sin(Math.PI*u);
      return {x,y,pitch,waterY:surface,...WordHookFish.waterContact(state.candidate,x,y,length,pitch,wag)};
    }
    const wag=wagAt(elapsed),fish=position(smooth(time/.72),wag);
    // A short, damped swing after the tail clears. Settle before the quiz takes over.
    const phase=Math.max(0,(time-.57)/.43);
    if(phase>0&&phase<1){
      const swing=Math.sin(phase*Math.PI)**2*Math.sin(phase*2.5*Math.PI);
      const sway=swing*Math.min(17,w*.025);
      fish.x+=sway;fish.y-=Math.abs(sway)*.12;fish.pitch-=swing*.12;
      Object.assign(fish,WordHookFish.waterContact(state.candidate,fish.x,fish.y,length,fish.pitch,wag));
    }
    return {seated:true,lifting,duration,isLure,scale,length,waterY:fish.waterY,position,wagAt,wag,fish,angle:fish.pitch,
      mouthX:fish.x,mouthY:fish.y};
  }
  // Empty retrieval has its own path. It finishes at the exact ready tackle position.
  function emptyReturn(c,v,state,pose,elapsed,reduced){
    const pole=state.method==="hand",w=v.screenWidth,h=v.screenHeight;
    const age=(state.bayAge||0)/1000;
    const u=reduced?1:Math.min(1,elapsed/((state.when-state.started)/1000||1.05));
    const {tip}=pose,drop=pole?handSwingRadius(v):lureDrop(v);
    const startX=v.landing[0]-(pole?0:w*.09*(state.retrieveMs||0)/6500)+
      (state.bayFrom==="bite"?w*.009*Math.sin(age*8):0);
    const startY=v.landing[1]+(state.bayFrom==="swim"?Math.sin(age*6)*h*.008:0);
    const fromHigh=state.bayFrom==="quiz"||state.stage==="catch";
    const take=smooth(u/.82),rise=smooth((u-.12)/.66),swing=Math.sin(u*Math.PI*3)*Math.sin(u*Math.PI);
    const x=tip[0]+(fromHigh?drop*.28:startX-tip[0])*(1-take)+
      drop*((pole?Math.sin(-.095):0)*take+.18*swing);
    const y=tip[1]+(fromHigh?drop*1.3:startY-tip[1])*(1-rise)+drop*(pole?Math.cos(.095):1)*rise;
    const size=Math.min(1.15,v.bounds[3]/100*.67);
    const length=pole?(v.camera.world==="lijiang"?handLineLength(v):Math.hypot(x-tip[0],y-tip[1],w*.18)):0;
    SeaTackle.thread(c,tip,x,y,2,!pole,false,null,pole?{length}:null);
    if(pole)SeaTackle.float(c,x,y,size,Math.atan2(tip[0]-x,y-tip[1])*smooth(u/.45),0,false,state.floatStyle==="night",false);
    else lure(c,x,y,.85,1.30*take+.4*swing,state.lure==="sinking",v.forwardCast);
    if(!fromHigh&&u<.6)BayWatercolor.ripples(c,startX,startY,38,u/.6,.64);
    return {x,y,wet:false};
  }
  function seatedFrame(c,view,image,state,t,elapsed,reduced,profile){
    const {screenWidth:w,screenHeight:h}=view;
    const casting=state.stage==="casting",ready=state.stage==="ready";
    const time=reduced?(ready?0:1.4):casting?Math.min(1.4,elapsed):ready?-elapsed:1.4+elapsed;
    const cycle=(view.standing||WordHarborData.seatedCycle(view.camera.world));
    const basePose=cycle&&!casting&&!ready?SeatedCast.retrieve(view,state,elapsed,reduced):
      SeatedCast.sample(view,state.method,time);
    const pose=SeatedCast.act(view,state,elapsed,basePose,reduced);
    const D=ServiceAdapter.catalog;
    const finish=D.rods[state.method==="lure"?"carbon":D.gear[state.rod]?.finish]||D.rods.bamboo;
    SeatedCast.draw(c,view,image,pose,finish);
    const returning=cycle&&["recover","escape","catch"].includes(state.stage);
    const terminal=returning?emptyReturn(c,view,state,pose,elapsed,reduced):
      tackle(c,view,pose.world(pose.front),w,h,state,t,elapsed,reduced,profile,pose);
    return {pose,terminal};
  }
  function seatedAction(method){
    return {...casts[method],...SeatedCast.timing[method]};
  }
  // Release during the forward stroke. The line eye inherits the velocity of the
  // swinging leader, then follows one arc all the way to the surveyed water point.
  const portraitTiming={
    hand:{windup:.30,release:.392,flight:.76,back:-.49,angle:-.035},
    lure:{windup:.37,release:.425,flight:.69,back:-.55,angle:.92}
  };
  function lureDrop(view){
    const drop=view.camera.castTiming?.lure.drop;
    return drop?view.screenHeight*drop:23*view.screenHeight/820;
  }
  function portraitFlight(view,method,tip,time,travel,clock){
    const a=(view.camera.castTiming||portraitTiming)[method],spinning=method==="lure";
    const drop=spinning?lureDrop(view):handSwingRadius(view);
    function leader(t,point){
      const start=spinning?0:-.095;
      const u=Math.max(0,(t-a.windup)/(a.release-a.windup));
      const swing=t<a.windup?start+(a.back-start)*smooth(t/a.windup):a.back+(a.angle-a.back)*u*u;
      return [point[0]+drop*Math.sin(swing),point[1]+drop*Math.cos(swing)];
    }
    const launchTime=view.camera.world==="lijiang"?clock-time+a.release:null;
    if(!view.launchMotion||view.launchMotion.launchTime!==launchTime){
      // Include the hull velocity at release. Later heave moves only the rod and its line.
      const sample=t=>{
        const source=launchTime===null?view:{...view,seat:boatSeat(view,launchTime+(t-a.release))};
        return leader(t,SeatedCast.sample(source,method,t).tip);
      };
      const [x,y]=sample(a.release),dt=.0001,[prevX,prevY]=sample(a.release-dt);
      const vx=(x-prevX)/dt,vy=(y-prevY)/dt,dx=view.landing[0]-x,dy=view.landing[1]-y;
      const slope=vy/vx;
      // Let the minnow clear the sweeping tip before its projected speed tapers.
      const carry=spinning?Math.min(.045,dx/vx*.39)*(view.camera.lureCarryScale??1):0;
      const mean=(dx-vx*carry)/(a.flight-carry);
      // The rapid tip stroke tapers into forward travel. Integrating this speed
      // preserves the release tangent and the landing position on every frame.
      const decay=Math.max(2,(vx/mean-1)/.52);
      const coast=mean-(vx-mean)/decay;
      view.launchMotion={launchTime,x,y,dx,dy,slope,vx,carry,decay,coast};
    }
    const arc=view.launchMotion;
    if(time<a.release){
      const [x,y]=leader(time,tip);
      const pitch=1.30+(Math.atan(arc.slope)-1.30)*smooth((time-a.windup)/(a.release-a.windup));
      return {x,y,pitch};
    }
    const elapsed=travel*a.flight,tail=a.flight-arc.carry;
    const uTail=Math.max(0,(elapsed-arc.carry)/tail);
    const distance=arc.vx*Math.min(elapsed,arc.carry)+tail*(arc.coast*uTail+
      (arc.vx-arc.coast)*(1-(1-uTail)**(arc.decay+1))/(arc.decay+1));
    const u=distance/arc.dx,curve=arc.dy-arc.slope*arc.dx;
    return {x:arc.x+distance,y:arc.y+arc.slope*distance+curve*u*u,
      pitch:Math.atan(arc.slope+2*curve*u/arc.dx)};
  }
  function launchArc(view,state,finish,drop,target,surface,seated){
    const action=seated?seatedAction(state.method):casts[state.method],spinning=state.method==="lure";
    const tip=seated?SeatedCast.sample(view,state.method,action.release).tip:
      shaft(view,BayWatercolor.geometry(view,"casting",action.release,0).grip,state,action.release,false,finish).at(-1);
    const lift=Math.min(view.screenHeight*(seated?(spinning?.77:.19):spinning?.80:.32),Math.max(6,tip[1]-9)*2.5);
    const angle=Math.atan2(lift,Math.max(1,target-tip[0]));
    const x=tip[0]+drop*Math.sin(angle),y=tip[1]+drop*Math.cos(angle);
    const dx=target-x,vy=-dx*Math.tan(angle),back=spinning?-.85:seated?-.49:-1.32;
    const speed=Math.hypot(dx,vy)/action.flight;
    const power=speed*(action.release-action.windup)/(drop*(angle-back));
    return {x,y,dx,vy,gravity:surface-y-vy,angle,back,power};
  }
  function tackle(c,view,grip,w,h,state,t,elapsed,reduced,profile,pose=null){
    const stage=state.stage,isLure=state.method==="lure",bite=stage==="bite",casting=stage==="casting";
    const D=ServiceAdapter.catalog,finish=D.rods[isLure?"carbon":D.gear[state.rod]?.finish]||D.rods.bamboo;
    const night=state.floatStyle==="night",budget=profile.motes?profile.motes+5:0;
    const seatedHaul=pose&&(view.standing||WordHarborData.seatedCycle(view.camera.world));
    const track=["haul","quiz"].includes(stage)?(seatedHaul?seatedEncounter:encounter)(view,w,h,state,elapsed,reduced):null;
    const tip=pose?.tip||rod(c,view,grip,state,elapsed,reduced,finish,track?.mouthY);
    if(stage==="haul"||stage==="quiz"){
      c.save();
      hookedRig(c,view,tip,w,h,state,t,elapsed,reduced,budget,track);
      c.restore();return {x:track.mouthX,y:track.mouthY,wet:track.mouthY>track.waterY,waterY:track.waterY,tailY:track.fish.tailY};
    }
    // The settled position includes the cast distance away from the camera.
    function fixed(){
      if(isLure||bite||stage==="escape")return null;
      if(pose)return {length:handLineLength(view)};
      const still=levelSeat(view);
      const point=shaft(still,BayWatercolor.geometry(still,"wait",0,0).grip,{...state,stage:"wait"},0,false,finish).at(-1);
      const length=Math.hypot(view.landing[0]-point[0],view.landing[1]-point[1],view.screenWidth*.18);
      return {length};
    }
    if(!["casting","wait","lure","swim","bite","escape"].includes(stage)){
      // Between casts the terminal rig hangs from the rod; it has not touched the sea yet.
      if(pose&&isLure){
        const {x,y,pitch}=view.forwardCast?{x:tip[0],y:tip[1]+lureDrop(view),pitch:1.30}:SeatedCast.lureFlight(view,pose);
        SeaTackle.thread(c,tip,x,y,2,true,false);
        lure(c,x,y,.85,pitch,state.lure==="sinking",view.forwardCast);
        return {x,y,wet:false};
      }
      const reach=isLure?leaderDrop(view):handSwingRadius(view);
      const start=isLure?0:pose?-.095:-1.12;
      const x=tip[0]+reach*Math.sin(start)+(pose?Math.sin(pose.t*.93):Math.sin(t*.93))*1.3,y=tip[1]+reach*Math.cos(start);
      SeaTackle.thread(c,tip,x,y,2,isLure,false,null,fixed());
      if(isLure)lure(c,x,y,.85,.07*Math.sin(t),state.lure==="sinking");else SeaTackle.float(c,x,y,Math.min(1.15,view.bounds[3]/100*.67),-start,0,false,night,false);
      return {x,y,wet:false};
    }
    const {release:releaseAt,flight:flightTime,payout}=view.forwardCast?(view.camera.castTiming||portraitTiming)[state.method]:pose?seatedAction(state.method):casts[state.method];
    // Once airborne, the terminal keeps its launch position as the boat heaves underneath.
    const launchView=!view.forwardCast&&pose&&casting&&elapsed>=releaseAt&&view.camera.world==="lijiang"
      ?{...view,seat:boatSeat(view,t-elapsed+releaseAt)}:view;
    const travel=casting&&!reduced?Math.min(1,Math.max(0,(elapsed-releaseAt)/flightTime)):1;
    let [targetX,surface]=view.landing;
    const retrieve=stage==="swim"?Math.min(6.5,elapsed):(state.retrieveMs||0)/1000;
    if(isLure&&!casting){
      targetX-=w*.09*retrieve/6.5;
      if(!reduced)surface+=Math.sin(retrieve*6)*h*.008*(stage==="wait"?1-smooth(elapsed/.45):stage==="swim"?1:0);
    }
    if(bite&&!reduced)targetX+=w*.009*Math.sin(elapsed*8);
    let fx=targetX,waterY=surface,slack=bite?1:8,pitch=0;
    if(casting&&!reduced&&view.forwardCast){
      ({x:fx,y:waterY,pitch}=portraitFlight(view,state.method,tip,elapsed,travel,t));
      slack=2+6*smooth(travel)+5*Math.sin(Math.PI*travel);
    }else if(casting&&!reduced&&pose&&isLure){
      ({x:fx,y:waterY,pitch}=SeatedCast.lureFlight(launchView,pose));
      slack=2+Math.sin(Math.PI*travel)*25+6*smooth((elapsed-1.12)/.28);
    }else if(casting&&!reduced){
      const drop=isLure?leaderDrop(view):handSwingRadius(view);
      const arc=launchArc(launchView,state,finish,drop,targetX,surface,pose);
      if(elapsed<releaseAt){
        const action=pose?seatedAction(state.method):casts[state.method],s=Math.max(0,(elapsed-action.windup)/(releaseAt-action.windup));
        // Blend a smooth start with the required positive terminal derivative.
        const exponent=Math.max(2,arc.power),r=arc.power/exponent;
        const initial=isLure?0:pose?-.095:-1.12;
        const swing=elapsed<action.windup?initial+(arc.back-initial)*smooth(elapsed/action.windup):
          arc.back+(arc.angle-arc.back)*((1-r)*smooth(s)+r*s**exponent);
        fx=tip[0]+drop*Math.sin(swing);waterY=tip[1]+drop*Math.cos(swing);pitch=-swing;
      }else{
        const u=travel;
        fx=arc.x+arc.dx*u;waterY=arc.y+arc.vy*u+arc.gravity*u*u;
        pitch=Math.atan2(arc.vy+2*arc.gravity*u,arc.dx);
      }
      slack=2+Math.sin(Math.PI*travel)*drop*payout+6*travel;
    }
    const size=rigSize(view);
    const wet=!casting||travel===1,taut=bite||stage==="escape";
    const age=casting?elapsed-releaseAt-flightTime:stage==="bite"||stage==="escape"?1+elapsed:elapsed+(pose?1.4-releaseAt-flightTime:.14);
    const left=stage==="wait"?(state.when-state.started)/1000-elapsed:-1;
    const floatState=SeaTackle.floatPose(Math.max(age,0),left,bite,elapsed,reduced);
    const immersion=casting?smooth(age/.12):1;
    const depth=isLure&&wet?immersion*size*((state.lure==="sinking"?10:3)+(stage==="wait"?6*smooth(elapsed/Math.max(.001,(state.when-state.started)/1000)):bite?6:0)):0;
    if(view.camera.horizon&&!isLure&&wet&&!reduced&&!bite){
      const phase=age/.85;
      floatState.dip+=1.9*Math.sin(phase*tau);
      BayWatercolor.ripples(c,fx,waterY,24*size,((phase+.25)*2)%1,.65);
    }
    const fy=waterY+depth;
    // Interpolate the actual entry point; refracted leader begins at this exact water contact.
    const coast=stage==="swim"?1:stage==="wait"?1-smooth(elapsed/.55):0;
    const phase=stage==="swim"?elapsed:retrieve+Math.min(elapsed,.55);
    const entryPitch=view.forwardCast&&casting?pitch*(1-smooth(Math.max(0,age)/.12)):0;
    const yaw=!wet?pitch:reduced?0:entryPitch+.47*coast*Math.sin(phase*6);
    // Turn toward the retrieve before the pursuing fish closes on the tail hook.
    const facing=h<=w?1:bite?-1:stage==="wait"?1-2*smooth(1-left/.45):1;
    const [eyeDX,eyeDY]=isLure&&!casting&&!view.forwardCast?projectMinnow(minnowEye[0]*facing,minnowEye[1],size,yaw):[0,0];
    const eyeX=fx+eyeDX,eyeY=fy+eyeDY;
    const hit=depth&&!casting?Math.max(0,Math.min(1,(surface-tip[1])/(eyeY-tip[1]||1))):1;
    const entryX=tip[0]+(eyeX-tip[0])*hit;
    SeaTackle.thread(c,tip,entryX,waterY,taut?0:slack,isLure,taut,casting&&isLure?travel:null,fixed());
    if(wet){
      const submergedX=eyeX+(isLure&&(!casting||view.forwardCast)?0:1.5)*size*immersion,submergedY=eyeY+(isLure?0:(10+floatState.dip)*size);
      line(c,entryX,waterY,submergedX,submergedY,isLure?"rgba(178,228,155,.46)":"rgba(218,233,210,.37)",.85);
      if(!isLure){
        if(bite&&budget)SeaTackle.pursuer(c,submergedX,submergedY,elapsed,1,size);
        SeaTackle.bait(c,state.bait,submergedX,submergedY,t,size,budget);
        oval(c,submergedX,submergedY,1.65*size,1.1*size,state.bait==="shrimp"?"#d39474":"#c4ad83");}
      if(taut){SeaTackle.cutting(c,entryX,waterY,t,size);rings(c,fx,waterY,elapsed,.95,size);}
      else rings(c,fx,waterY+1,t,.39,size);
      if(!reduced&&(casting||stage==="wait"&&!isLure||stage==="lure"))SeaTackle.burst(c,fx,waterY,age,.57*size,budget);
      if(bite&&!reduced)SeaTackle.burst(c,fx,waterY,elapsed,.82*size,budget);
    }
    if(isLure){
      if(wet&&budget&&["swim","wait","bite"].includes(stage)){
        const chase=stage==="swim"?.25+.28*smooth(elapsed/2):bite?1:.53+.47*smooth(elapsed/Math.max(.1,(state.when-state.started)/1000));
        const [dx,dy]=knotOffset(true,size,yaw,facing,h>w);
        SeaTackle.pursuer(c,eyeX-dx,eyeY-dy,stage==="swim"?elapsed:retrieve+elapsed,chase,size);
        if(stage==="swim"){c.beginPath();c.moveTo(fx+4,fy);c.bezierCurveTo(fx+10,fy+4,fx+18,fy-5,fx+26,fy+Math.sin(elapsed*6)*3);c.strokeStyle="rgba(221,240,219,.46)";c.lineWidth=.9;c.stroke();}
      }
      const baitSize=view.forwardCast&&casting?.85+(size-.85)*smooth(elapsed/.14):size;
      lure(c,fx,fy,baitSize,yaw,state.lure==="sinking",view.forwardCast,facing,h>w&&wet&&["swim","wait","bite"].includes(stage));
    }else{
      // The weighted terminal leads the float. The slender antenna trails
      // along the main line until the sinking shot stands the float upright.
      let angle=Math.atan2(waterY-tip[1],fx-tip[0]);
      if(view.forwardCast&&casting&&!reduced)angle+=(pitch-angle)*smooth(travel/.18);
      const airTilt=angle-Math.PI/2;
      const roll=wet?smooth(Math.max(0,age)/.18):0;
      const tilt=airTilt+(floatState.tilt-airTilt)*roll;
      if(!wet){
        const sx=fx+Math.cos(angle)*10*size,sy=waterY+Math.sin(angle)*10*size;
        line(c,fx,waterY,sx,sy,"rgba(218,233,210,.55)",.7);
        oval(c,sx,sy,1.6*size,1.2*size,"#5b605a");
      }
      SeaTackle.float(c,fx,waterY,size,tilt,wet?floatState.dip:0,wet,night,bite&&(reduced||elapsed<.32));
    }
    return {x:fx,y:waterY,wet,age};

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

    if(WordHarborData.worlds[state.world]?.ice){dispose=IceFishing.mount(canvas,state,angler);return;}
    const c=canvas.getContext("2d"),role=angler==="girl"?"girl":"boy";
    const appearance=state.appearance||WordHarborData.appearance(state),skinId=appearance.id;
    const standing=state.stage!=="releasePhoto"&&WordHarborData.standingCycle(state.world,skinId);
    const skin=appearance.field?"sea/watercolor/field/":BayWatercolor.directory(skinId);
    const strokeSkin=appearance.field?"field":skinId,strokePrefix="sea/strokes/"+strokeSkin+"/"+role+"-";
    for(const file of plates.keys())if(/(?:boy|girl)(?:-|\.)/.test(file)&&!file.startsWith(skin+role)&&!file.startsWith(strokePrefix)&&!(standing&&file==="sea/bay/"+role+".webp"))plates.delete(file);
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
      const cameraSet=camerasFor(state.world,scenery);
      const cycle=standing||WordHarborData.seatedCycle(state.world);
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
          if(standing&&sheet){
            StandingCast.place(view);
            view.suit=sheet;
          }
          placeCast(view,state.method);
          view.reduced=reduced;view.strokeSkin=strokeSkin;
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
        if(cam.village){
          if(cam.world==="lijiang")layers.support=asset("sea/watercolor/sampan06b.webp");
          if(cam.world!=="terrace")layers.air=asset("sea/watercolor/"+cam.world+"-air.webp");
          if(cam.world==="lijiang")placeBoat(view,t);
        }
        BayWatercolor.landscape(c,view,t,profile,layers);
        // The support image wakes this canvas after decoding on a cold first visit.
        if(cam.world==="lijiang"&&!layers.support)return;
        // Keep an entire stroke on one set of cels even on a cold, slow connection.
        const cyclePhase=cycle&&["haul","quiz","recover","catch","complete"].includes(state.stage);
        const articulated=cycle&&SeatedCast.supports(view)&&(cyclePhase||["ready","casting","wait","lure","swim","bite","escape"].includes(state.stage));
        if(standing&&!sheet&&!failed.has(paintedFile)){wake();return;}
        if(!articulated&&!reduced&&["ready","casting"].includes(state.stage)&&!view.strokeChoiceMade){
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
        const base=articulated?asset("sea/bay/"+role+".webp"):null;
        if(base)seatedFrame(c,view,base,state,t,elapsed,reduced,profile);
        const grip=!articulated&&painted?BayWatercolor.actor(c,view,painted,state.stage,elapsed,t):null;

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
    if(state.candidate&&["haul","quiz","releasePhoto"].includes(state.stage))WordHookFish.preload(state.candidate).then(wake,wake);
    wake();
  }
  return {mount,stop,seatedFrame,placeBoat,framing,placeCast,cameraSets,camerasFor};
})();
