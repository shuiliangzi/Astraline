/* Seated L1, e267e75. All joints are in 320 × 400 character coordinates.
 * Sample once per frame. Neither wardrobe images nor frame rate determine the pose. */
const SeatedCast=(()=>{
 "use strict";
 const D=Math.PI/180,clamp=t=>Math.max(0,Math.min(1,t)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
 const standing=typeof module!=="undefined"&&module.exports?require("./standing-cast.js"):StandingCast;
 const span=Math.hypot(49,44),rest=Math.atan2(44,49);
 const profiles={
   boy:{front:[222,159],pivot:[90,246],upper:[[112,142],[106,190]],fore:[[106,190],[173,203]]},
   girl:{front:[211,154],pivot:[110,199],upper:[[129,130],[174,142]],fore:[[175,143],[257,145]]}
 };
 const timing=Object.freeze({
   hand:Object.freeze({windup:.30,release:.535,flight:.68}),
   lure:Object.freeze({windup:.37,release:.52,flight:.60})
 });
 const clothes=new Map();
 function register(id,role,layers){
   if(!profiles[role]||!id||!layers)throw Error("Expected costume id, boy/girl and layers");
   for(const [key,img] of Object.entries(layers)){
     if(!["torso","lower","upper","fore"].includes(key)||img.width!==320||img.height!==400)
       throw Error("Expected a decoded 320 × 400 layer: "+key);
   }
   clothes.set(id+"/"+role,Object.freeze({...layers}));
 }
 function supports(v){
   return !!v.standing||(v.camera.stance==="sit" && (v.skinId==="classic_cyan"||clothes.has(v.skinId+"/"+v.role)));
 }
 function turn(p,a,pivot){
   let x=p[0]-pivot[0],y=p[1]-pivot[1];
   return [pivot[0]+x*Math.cos(a)-y*Math.sin(a),pivot[1]+x*Math.sin(a)+y*Math.cos(a)];
 }
 function armJoint(a,b,l1,l2){
   const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
   const extension=Math.max(1,(d+1)/(l1+l2));l1*=extension;l2*=extension;
   const u=(l1*l1-l2*l2+d*d)/(2*d),k=Math.sqrt(Math.max(0,l1*l1-u*u));
   return [a[0]+(u*dx-k*dy)/d,a[1]+(u*dy+k*dx)/d];
 }
 // Offset the approved waiting pose. Keep the handle rigid and solve elbows only once.
 function retrieve(v,state,elapsed,reduced=false){
   const {stage,method}=state,pole=method==="hand",from=state.bayFrom;
   const seconds=Math.max(0,elapsed);
   const age=(state.bayAge||0)/1000;
   const duration=(state.when-state.started)/1000;
   const ease=smooth,zero=[0,0,0,0,0];
   // Front hand displacement, rod elevation, torso pitch and added tip load.
   function bite(s){
     const pull=ease(s/.13),pulse=Math.sin(17*s)*Math.exp(-2.8*s)*pull;
     return [4*pull+2*pulse,4*pull+2*pulse,-3.5*pull-2*pulse,1.8*pull,.092*pull+.04*pulse];
   }
   function swim(s){
     const r=Math.sin(s*5.6)*ease(s/.28);
     return [-2.4*r,2*r,-2.3*r,.7*r,.018*r];
   }
   function lift(u){
     const strike=ease((u-.025)/.19),give=ease((u-.215)/.17),raise=ease((u-.34)/.38);
     const settle=ease((u-.72)/.28),weight=Math.min(1.5,Math.max(.65,state.encounterScale||1));
     const shake=Math.sin(36*u)*Math.sin(Math.PI*u)**2;
     const tension=.31*strike-.105*give+.095*raise-.095*settle+.045*shake;
     return [-16*strike+10*give-13*raise+4*settle,
       -43*strike+13*give-(pole?39:36)*raise+7*settle+1.6*shake,
       (pole?27:24)*strike-12*give+19*raise-4*settle+1.4*shake,
       -6*strike+3.5*give-6*raise+2.5*settle,tension*weight];
   }
   const scaled=(a,m)=>a.map(n=>n*m),add=(a,b)=>a.map((n,i)=>n+b[i]);
   let delta=zero,clock=1.4+seconds;
   if(stage==="swim")delta=swim(seconds);
   if(stage==="wait"&&!pole)delta=scaled(swim((state.retrieveMs||0)/1000),1-ease(seconds/.45));
   if(stage==="bite")delta=bite(seconds);
   if(stage==="haul"||stage==="quiz"){
     const u=stage==="quiz"||reduced?1:clamp(seconds/(duration||1.75));
     delta=add(lift(u),scaled(bite(age),1-ease(u/.19)));
     clock=1.4+1.75*u;
   }
   if(["recover","escape","catch"].includes(stage)){
     const u=reduced?1:clamp(seconds/(stage==="catch"?.90:duration||1.05));
     const high=from==="quiz"||stage==="catch";
     const start=high?lift(1):from==="bite"?bite(age):from==="swim"?swim(age):
       from==="wait"&&!pole?scaled(swim((state.retrieveMs||0)/1000),1-ease(age/.45)):zero;
     const draw=high?0:ease(u/.38)-ease((u-.38)/.62);
     delta=add(scaled(start,1-ease(u)),scaled([-12,-35,pole?20:17,-4,.085],draw));
     clock=1.4+(high?1.75:0)*(1-ease(u));
   }
   return sample(v,method,clock,delta);
 }
 function sample(v,method,t,motion){
   const {role,seat}=v,scale=v.screenHeight*v.camera.bodyHeight/316;
   const girl=role==="girl",rig=profiles[role],pole=method==="hand";
   const [x,y]=rig.front,{windup,release,flight}=timing[method];
   let load,sweep,f,close,angle,front,bend,lean;
   const breathe=Math.sin(t*2.65)*.92;
   if(pole){
     // Draw low towards the lap, then lift and send the float out under the tip.
     const drive=clamp((t-windup)/(release-.012-windup));
     load=smooth(t/windup);sweep=smooth(drive);
     f=clamp((t-release)/flight);close=smooth((t-.80)/.60);
     const through=smooth((t-.55)/.25),hold=1-load+close;
     angle=-rest+D*(14*load-24*sweep+22*through-12*close);
     front=[x-11*load+38*sweep+5*through-32*close,
            y+12*load-32*sweep+26*through-6*close+breathe*hold];
     lean=(-1.6*load+5.8*sweep-4.2*close)*D;
     bend=.064+.047*load-.102*sweep+.055*through
       +.13*Math.sin(Math.PI*drive)**2
       -.055*Math.sin(Math.PI*clamp((t-release)/.18))**2;
   }else{
     // The two approved spinning casts, including their individual reaches.
     load=smooth(t/windup);const s=clamp((t-windup)/(release-windup));sweep=smooth(s);
     f=clamp((t-release)/flight);close=smooth((t-1.12)/.28);
     const reach=smooth(f/.28);
     angle=-(rest+(115*D-rest)*load-70*D*sweep-25*D*smooth(f/.23)+(rest-20*D)*close);
     lean=(-3.5*load+6.5*sweep-3*close)*D;
     front=[x-(girl?15:18)*load+(girl?55:57)*sweep+1.5*reach-(girl?41.5:40.5)*close+5*Math.sin(Math.PI*load),
       y-(girl?77:76)*load+58*sweep+23*reach-(girl?4:5)*close+breathe*(1-load+close)];
   bend=-.39*load*(1-smooth((s-.52)/.45))-.105*Math.sin(Math.PI*s)+.095*smooth((s-.78)/.22)*(1-smooth(f/.17))-.025*Math.sin(Math.PI*2*clamp(f/.42))*(1-clamp(f/.42))+.111*(1-load+close);
   }
   const posture=girl?(Math.atan2(25.5,62)-15*D)*(1-.63*load-.25*sweep+.88*close):0;
   if(motion){
     const [dx,dy,up,pitch,flex]=motion;
     front[0]+=dx;front[1]+=dy;angle-=up*D;lean+=pitch*D;bend+=flex;
   }
   if(v.standing)({front,angle}=standing.grip(girl,pole,front,angle,load,sweep,motion));
   else lean-=posture;
   const spacing=v.standing?standing.span:span;
   const rear=[front[0]-Math.cos(angle)*spacing,front[1]-Math.sin(angle)*spacing];
   const restWeight=1-load+close;
   let nearS,farS,nearE,farE;
   if(!v.standing){
     nearS=turn(girl?[105+7*(load-close)+2*restWeight,135+2*restWeight]:[112+5*(pole?load-close:load),142],lean,rig.pivot);
     farS=turn(girl?[164,135+2*restWeight]:[165,141],lean,rig.pivot);
     nearE=girl?armJoint(nearS,rear,51,68-3*restWeight):armJoint(nearS,rear,49,68);
     farE=girl?armJoint(farS,front,47,63-2*restWeight):armJoint(farS,front,46,63);
     if(!girl){farE[0]+=4*restWeight;farE[1]-=2.5*restWeight;}
   }
   const frontTwist=(angle+rest)*(girl?.84:.85),rearTwist=(angle+rest)*.45;
   // Choose the blank once per camera. Avoid driving the tip through the float in portrait.
   const room=((v.rodLandingX??v.landing[0])-seat[0])/scale-(x-90);
   const length=pole?Math.max(105,Math.min(364,Math.floor(room*.78))):234;
   const shaft=[[43,0,0]];
   for(let j=1;j<=length-43;j++){
     const u=(j-.5)/(length-43),theta=Math.atan(3.8*bend*u*u),[px,py]=shaft[j-1];
     shaft.push([px+Math.cos(theta),py+Math.sin(theta),theta]);
   }
   const onRod=(x,y=0)=>[front[0]+x*Math.cos(angle)-y*Math.sin(angle),front[1]+x*Math.sin(angle)+y*Math.cos(angle)];
   const world=([x,y])=>[seat[0]+(x-90)*scale,seat[1]+(y-250)*scale];
   const eye=(i,n)=>{let [x,y,a]=shaft[i-43],r=[8,6,4.2,3,2.1][n];return [x-r*Math.sin(a),y+r*Math.cos(a)]};
   const tip=world(onRod(...(pole?shaft.at(-1):eye(234,4))));
   const shared={t,angle,lean,front,rear,shaft,eye,world,tip,load,sweep,f,close,posture,frontTwist,rearTwist,pole,scale};
   if(v.standing)return {...shared,...standing.joints(girl,shared,v.skinId),inclination:0};
   return {...shared,
     nearS,farS,nearE,farE,
     inclination:Math.atan2((nearS[0]+farS[0])/2-rig.pivot[0],rig.pivot[1]-(nearS[1]+farS[1])/2)/D};
 }
 // Wardrobe layers use the same source-space joints as the original painted sleeves.
 const {seatedCycle}=typeof module!=="undefined"&&module.exports?require("./english-data.js"):WordHarborData;
 // Seated acting pass. It never advances the clock or changes the approved casting path.
 // Only one painted head is exposed per frame. No cross-fade between pairs of eyes.
 function act(v,state,seconds,pose,reduced=false){
   if((!v.standing&&!seatedCycle(v.camera.world))||reduced)return pose;
   const {stage,method}=state,pole=method==="hand",girl=v.role==="girl";
   const beat=(s,a,b)=>smooth((s-a)/(b-a));
   const windowed=(s,a,b,c,d)=>beat(s,a,b)-beat(s,c,d);
   const age=(state.bayAge||0)/1000;
   // Pitch is measured from the seated torso. Gaze is a world-space angle.
   // Sample the two independently so the eyes can keep following the line through a lift.
   const resting=girl?15*D-Math.atan2(25.5,62):0;
   let face=3,pitch=0,gaze=0,follow=0,kick=0,pull=0;
   const startle=s=>{
     const flinch=beat(s,0,.19),bounce=windowed(s,.02,.18,.18,.41);
     face=s>.035?4:3;
     pitch=-2.2*flinch-1.75*bounce;
     gaze=1.25*beat(s,.045,.27)-1.3*windowed(s,0,.12,.12,.34);
     follow=4*bounce;kick=3*bounce;
   };
   if(stage==="casting"){
     const s=seconds;
     const wind=windowed(s,0,pole?.25:.31,pole?.25:.31,pole?.64:.705);
     const push=windowed(s,pole?.25:.31,pole?.64:.705,.75,1.4);
     pitch=-(pole?3.7:10.8)*wind+(pole?7.6:9.6)*push;
     gaze=-(pole?1.3:4.1)*windowed(s,.045,.36,.36,.82)
        +(pole?2.1:2.7)*windowed(s,.52,.85,.87,1.4);
     follow=4*wind-7*push+1.7*windowed(s,.72,.90,.92,1.31);
     kick=(pole?3:6)*windowed(s,.15,.40,.42,.7)-3*windowed(s,.53,.68,.72,1.19);
     face=s<.07?3:s<(pole?.42:.44)?0:s<1.06?2:3;
   }else if(stage==="bite"){
     startle(seconds);
   }else if(stage==="haul"){
     const u=clamp(seconds/((state.when-state.started)/1000||1.75));
     startle(age);
     // The hands yield to the fish, but the upper back stays braced between the two pulls.
     const brace=windowed(u,.02,.202,.212,.392);
     const heave=windowed(u,.31,.615,.69,1);
     const first=beat(u,0,.215),give=beat(u,.215,.385);
     const raise=beat(u,.385,.65),rest=beat(u,.65,1);
     pitch=mix(pitch,-21,first)+8*give-18*raise+25*rest;
     gaze=mix(gaze,-4,beat(u,.035,.26))+1.9*beat(u,.26,.425)
       -5.5*beat(u,.425,.71)+1.6*beat(u,.71,1);
     follow=follow*(1-first)+7*brace-3*give+10*raise-7*rest;
     kick=kick*(1-first)+9*windowed(u,.075,.253,.255,.416)+12*windowed(u,.41,.665,.7,1);
     pull=brace*.82+heave;
     if(u>.078)face=u<.794?5:u<.9?2:3;
   }else if(stage==="recover"||stage==="escape"){
     if(state.bayFrom==="quiz")return pose;
     const u=clamp(seconds/((state.when-state.started)/1000||1.05));
     if(state.bayFrom==="bite")startle(age);
     const release=1-beat(u,0,.28),tug=windowed(u,.05,.40,.40,1);
     pitch=pitch*release-8*tug;gaze=gaze*release-2*windowed(u,.1,.5,.5,1);
     kick=kick*release+4*tug;follow=follow*release+4*tug;
     if(u>.14||state.bayFrom!=="bite")face=u<.63?0:3;
   }else return pose;
   if(v.standing){
     const tilt=pitch*D*.40;
     return {...pose,face,look:gaze*D,braid:follow*D,...standing.joints(girl,{...pose,tilt},v.skinId)};
   }
   const rig=profiles[v.role],pivot=girl?rig.pivot:[111,209];
   const a=resting+pitch*D-pose.lean;
   const pivotNow=turn(pivot,pose.lean,rig.pivot);
   const shift=turn(rig.pivot,a,pivotNow).map((z,i)=>z-rig.pivot[i]);
   const nearS=turn(pose.nearS,a,pivotNow),farS=turn(pose.farS,a,pivotNow);
   const dx=-(girl?48:56)*pull,dy=-3.5*pull;
   const front=[pose.front[0]+dx,pose.front[1]+dy],rear=[pose.rear[0]+dx,pose.rear[1]+dy];
   const tip=[pose.tip[0]+dx*pose.scale,pose.tip[1]+dy*pose.scale];
   const rw=1-pose.load+pose.close;
   const nearE=girl?armJoint(nearS,rear,51,68-3*rw):armJoint(nearS,rear,49,68);
   const farE=girl?armJoint(farS,front,47,63-2*rw):armJoint(farS,front,46,63);
   if(!girl){farE[0]+=4*rw;farE[1]-=2.5*rw;}
   return {...pose,lean:pose.lean+a,shift,nearS,farS,nearE,farE,front,rear,tip,
     face,headAngle:gaze*D-(pose.lean+a+pose.posture),braid:follow*D,kick:-kick*D};
 }
 function draw(c,v,image,pose,finish){
 const {role,seat,screenHeight:h}=v,rig=profiles[role];
 const {angle,lean,front,rear,shaft,eye,load,sweep,f,close,posture,nearS,nearE,farS,farE,frontTwist,rearTwist,pole,scale}=pose;
 const outfit=clothes.get(v.skinId+"/"+role)||{};
 const layer=key=>c.drawImage(outfit[key],0,0,320,400);
 const path=(d,fill,stroke,lw=1)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(p)}};
 const ell=(x,y,rx,ry,fill,stroke,lw=1)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
 const grad=(x,y,ex,ey,...colors)=>{let g=c.createLinearGradient(x,y,ex,ey);colors.forEach((co,i)=>g.addColorStop(i/(colors.length-1),co));return g};
 const cell=(i,clip)=>{c.save();if(clip)c.clip(new Path2D(clip));c.drawImage(image,i%3*320,Math.floor(i/3)*400,320,400,0,0,320,400);c.restore()};
 // Register each painted bone by its own two endpoints.
 function bone(a,b,p,q,thick,fn){
   const angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
   const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
   c.save();c.translate(...a);c.rotate(angle(a,b));c.scale(dist(a,b)/dist(p,q),thick);c.rotate(-angle(p,q));c.translate(-p[0],-p[1]);fn();c.restore();
 }
 // Register hairline and ear to the resting head (cell 3), independently of the painted expression.
 // Each entry is source x/y, rotation in degrees, uniform scale, and silhouette.
 const heads={
   boy:{
     0:[119.375,105,-.625,1.04,"M70 18H180V111L139 117 124 111 112 107 80 104Z"],
     2:[157,113.25,1.375,.97625,"M107 31H211V121L178 123 155 115 142 107 109 104Z"],
     3:[153,112,0,1,"M103 22H211V124L175 123 151 114 140 108 103 104Z"],
     4:[116,98.625,3.875,1.025,"M71 20H167V109L132 112 113 106 103 99 70 95Z"],
     5:[40,108.5,7.75,1.005,"M0 28H89V105L75 105Q72 119 56 114L38 112 30 110 0 104Z"]
   },
   girl:{
     0:[111.75,99.875,1.5,1.04125,"M74 22H160V99L132 99 120 100 110 101 107 100 106 106 83 106Z"],
     2:[145.875,109,4.25,1.00125,"M96 24H193V106L169 107 151 111 143 107 143 115 117 116Z"],
     3:[143,105,0,1,"M72 20H210V100L160 101 146 109 123 108 118 101 96 100Z"],
     4:[113,99.125,4.25,1.01875,"M70 22H159V101L135 102Q127 102 123 100L111 104 106 102 106 108 84 108Z"],
     5:[39,104.75,5.75,1.00875,"M1 22H86V100L71 100Q68 102 63 101L50 100Q42 100 40 104L40 111Q26 116 13 110L2 102Z"]
   }
 };
 function paintedHead(){
   const face=pose.face??3,[sx,sy,correction,size,mask]=heads[role][face];
   const [x,y]=heads[role][3];
   c.save();c.translate(x,y);
   c.rotate((role==="girl"?posture:0)+(pose.headAngle||0)+correction*D);
   c.scale(size,size);
   c.translate(-sx,-sy);cell(face,mask);c.restore();
 }
 function waist(){
   if(!pose.shift||outfit.torso)return;
   const girl=role==="girl",hip=girl?[110,199]:[90,246];
   const end=turn(girl?[155,173]:[162,174],lean,hip);
   const ax=end[0]+pose.shift[0],ay=end[1]+pose.shift[1];
   const bottom=girl?215:228;
   c.save();c.beginPath();c.moveTo(87,180);c.lineTo(ax,ay);
   c.quadraticCurveTo(ax+1,bottom-12,girl?146:156,bottom);
   c.lineTo(76,bottom);c.closePath();c.clip();
   c.drawImage(image,girl?96:110,girl?526:540,girl?20:47,18,72,125,130,108);
   c.restore();
 }
 // Rotate the lower legs from the knees. The lap and seat stay pinned to the pier.
 function lap(paint){
   if(!pose.kick){paint();return;}
   const prev=c,tmp=document.createElement("canvas");tmp.width=640;tmp.height=800;
   c=tmp.getContext("2d");c.scale(2,2);paint();c=prev;
   const skirt=role==="girl";
   // The two shoes overlap in the atlas. Move them as one pair below the hem.
   const x=skirt?169:167,y=skirt?253:239;
   c.save();c.translate(x,y);c.rotate(pose.kick);c.translate(-x,-y);
   c.beginPath();c.rect(skirt?136:119,skirt?246:230,166,160);c.rect(98,287,182,108);c.clip();
   c.drawImage(tmp,0,0,320,400);c.restore();
   c.save();c.clip(new Path2D(skirt?
     "M0 0H320V249H205L200 249L174 259L169 260L169 250Q149 251 138 273L135 277H0Z":
     "M0 0H320V249H216L209 253L171 250L166 249L121 254L119 264H0Z"));
   c.drawImage(tmp,0,0,320,400);c.restore();
 }
 function palm(p,source,twist,fn){c.save();c.translate(...p);c.rotate(twist);c.translate(-source[0],-source[1]);fn();c.restore()}

 const girlOnStone=!!v.camera.stoneSeat&&role==="girl";
 const onDeck=v.camera.world==="lijiang";
 if(onDeck)BayWatercolor.deckShadow(c,v,scale);
 c.save();c.translate(...seat);c.scale(scale,scale);c.translate(-90,-250);
 if(v.standing){
   c.lineCap=c.lineJoin="round";standing.paint(c,v,pose);
 }else{
 if(!onDeck){
 const onStone=v.camera.stoneInset!==undefined;
 c.save();c.translate(girlOnStone?85:100,girlOnStone?236:onStone?(role==="girl"?268:245):242);c.rotate(onStone?0:-.23);c.scale(onStone?48:68,onStone?7:11);
 const shade=c.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,"#30281db3");shade.addColorStop(1,"#30281d00");ell(0,0,1,1,shade);c.restore();
 }
 const water=250+(v.camera.waterline*h-seat[1])/scale;
 c.lineJoin=c.lineCap="round";
 c.save();c.translate(0,water+(water-360)*.25);c.scale(1,-.32);c.globalAlpha=.16;
 if(outfit.lower)c.drawImage(outfit.lower,0,248,320,152,0,-152,320,152);
 else c.drawImage(image,0,648,320,152,0,-152,320,152);c.restore();
 if(role==="boy"){
 function sleevePiece(clip,grad){
    const layer=document.createElement('canvas');layer.width=216;layer.height=216;
    const prior=c;c=layer.getContext('2d');c.scale(2,2);c.translate(-75,-113);
    cell(3,clip);c.globalCompositeOperation="destination-in";c.fillStyle=grad();c.fillRect(75,113,108,108);
    c=prior;c.drawImage(layer,75,113,108,108);
 }
 function upper(a,b,far){
   if(outfit.upper)return bone(a,b,...rig.upper,far?.93:1,()=>layer("upper"));
   bone(a,b,[112,142],[106,190],far?.91:1,()=>{
     sleevePiece("M96 147 Q98 129 110 126 Q126 123 128 145 Q128 158 125 169 Q124 176 127 183 L118 198 Q109 204 97 197 Q87 192 90 179 L93 163Z",()=>grad(113,124,113,144,"#0000","#000c","#000"));
     path("M96 169 Q109 163 122 169 Q105 167 96 173", "#4547312a");
   });
 }
 function fore(a,b,far){
   if(outfit.fore)return bone(a,b,...rig.fore,far?.93:1,()=>layer("fore"));
   bone(a,b,[106,190],[173,203],far?.95:1,()=>{
     sleevePiece("M91 181 Q97 170 110 173 Q127 176 138 189 Q150 195 161 195.8 L169 196 170 211 Q151 205 126 202.6 Q117 206 113 207 Q102 203 94 196 Q89 189 91 181Z",()=>grad(91,183,far?114:103,188,"#0000","#000c","#000"));
     path("M102 178 Q111 171 122 176 Q110 173 102 178","#5e5d4845");
   });
 }
 // Far sleeve sits behind the chest. The lower body remains planted.
 upper(farS,farE,true);waist();
 c.save();
 if(pose.shift&&!outfit.torso){c.beginPath();c.rect(-40,-60,400,282);c.clip();}
 c.translate(...(pose.shift||[0,0]));c.translate(90,246);c.rotate(lean);c.translate(-90,-246);
 const splitHead=pose.face!==undefined&&(pose.face!==3||pose.headAngle);
 if(outfit.torso){
   if(!splitHead)cell(3,"M8 0H250V104L168 107L151 119L133 121L111 111H8Z");
   layer("torso");
 }else{
 if(splitHead)cell(3,"M8 109H136L145 104L164 108L177 117L176 121Q178 131 173 150L163 174L155 180L113 174L91 195L89 231L83 244L40 241Z");
 else cell(3,"M8 0H250 V121 L176 121 Q178 131 173 150 L163 174 L155 180 L113 174 L91 195 L89 231 L83 244 L40 241Z");
 // Extend the embroidered lapels below the original elbows without including their painted fingers.
 c.save();c.clip(new Path2D("M80 154 L172 154 Q168 181 165 207 L104 218 Q94 219 83 222 L71 185Z"));
 c.translate(0,154);c.scale(1,2.42);c.translate(0,-154);cell(3);c.restore();
 }
 if(splitHead)paintedHead();
 c.restore();
 lap(()=>{
 if(outfit.lower)layer("lower");else{
 cell(3,"M25 213 L73 211 100 219 Q129 218 149 217 L177 221 201 204 H252 V400 H22Z");
 // Restore a connected tunic hem and the folded fabric above both knees.
 const knee=document.createElement("canvas");knee.width=320;knee.height=400;
 const k=knee.getContext("2d");
 k.drawImage(image,320,400,320,400,0,1,320,400);
 k.globalCompositeOperation="destination-in";const fade=k.createLinearGradient(0,218,0,247);fade.addColorStop(0,"#000");fade.addColorStop(1,"#0000");
 k.fillStyle=fade;k.fillRect(0,0,320,400);
 c.save();c.clip(new Path2D("M76 231 L95 205 Q107 195 126 196 L150 195 Q164 199 175 199 Q198 200 209 209 L215 228 203 255 L96 255Z"));c.drawImage(knee,0,0);c.restore();
 }
 });
 fore(farE,front,true);
 // Fold at the far elbow.
 if(!outfit.upper&&!outfit.fore)bone(farS,farE,[112,142],[106,190],.91,()=>{
   c.save();c.globalAlpha=.58;
   sleevePiece("M98 165 Q110 159 121 168 L122 178 Q104 192 94 183Z",()=>{
     const g=c.createRadialGradient(108,174,0,108,174,13);g.addColorStop(0,"#000");g.addColorStop(1,"#0000");return g;
   });c.restore()
 });
 upper(nearS,nearE,false);fore(nearE,rear,false);
 }else{
 // Both sleeve segments are taken from the same outstretched blouse. The elbow overlaps under the cuff.
 function patch(i,clip,fade){
   const prev=c,layer=document.createElement("canvas");layer.width=346;layer.height=220;
   c=layer.getContext("2d");c.scale(2,2);c.translate(-99,-80);cell(i,clip);
   c.globalCompositeOperation="destination-in";c.fillStyle=fade();c.fillRect(99,80,173,110);
   c=prev;c.drawImage(layer,99,80,173,110);
 }
 function upper(a,b,far){
   if(outfit.upper)return bone(a,b,...rig.upper,far?.93:1,()=>layer("upper"));
   bone(a,b,[129,130],[174,142],far?.94:1,()=>{
     patch(2,"M118 135 Q124 120 141 122 Q154 124 178 133 C188 138 189 149 180 155 Q160 156 137 149 Q117 146 118 135Z",()=>grad(120,130,143,130,"#0000","#000d","#000"));
     path("M142 142 Q159 144 178 139 Q155 151 142 142","#a37d541c");
     c.save();c.filter="blur(1.55px)";
     path("M129 145 Q151 154 173 153",null,grad(129,145,174,154,"#65452800","#805b464b","#825f4100"),2.1);c.restore();
   });
 }
 function fore(a,b,far){
   if(outfit.fore)return bone(a,b,...rig.fore,far?.93:1,()=>layer("fore"));
   bone(a,b,[175,143],[257,145],far?.89:.98,()=>{
     patch(2,"M158 136 Q169 128 189 132 L202 134 Q221 139 244 139 Q248 139 252 138 L254 152 Q248 154 241 153 L199 154 Q195 162 190 163 Q168 161 162 154 Q154 145 158 136Z",()=>grad(160,139,183,144,"#0000","#0007","#000"));
     c.save();c.filter="blur(2px)";path("M194 155 Q195 139 203 134",null,"#825f444f",1.1);
     path("M191 155 Q192 139 199 134",null,"#fff1d995",.94);c.restore();
   });
 }
 upper(farS,farE,true);waist();
 // Center the blouse over the same seat. Keep the braid attached above the collar.
 c.save();c.translate(110,199);c.rotate(lean);c.translate(-110,-199);
 if(outfit.torso)layer("torso");else{
 cell(3,"M92 110 L114 101 L121 90 L155 94 L165 105 Q180 114 182 130 Q184 141 169 157 L155 181 136 191 114 185 87 182 75 195 58 188 75 148 82 117Z");
 }
 paintedHead();
 if(!outfit.torso){
 c.save();c.clip(new Path2D("M82 150 L167 150 Q164 175 159 200 L111 207 L76 189Z"));
 c.translate(0,150);c.scale(1,1.69);c.translate(0,-150);cell(3);c.restore();
 // The original ribbon moves as a separate part. Continue the unadorned cotton to the hem.
 c.save();c.clip(new Path2D(pose.braid?
   "M99 121 Q119 124 141 127 L145 198 124 206 110 205 91 181Z":
   "M94 148 Q116 150 143 151 L145 196 101 200 91 181Z"));
 const cotton=document.createElement('canvas');cotton.width=154;cotton.height=124;const cg=cotton.getContext("2d");
 cg.drawImage(image,93,525,pose.braid?23:30,26,0,0,154,124);
 cg.globalCompositeOperation="destination-in";
 const edge=cg.createLinearGradient(0,9,0,40);edge.addColorStop(0,"#0000");edge.addColorStop(1,"#000");cg.fillStyle=edge;cg.fillRect(0,0,154,124);
 if(pose.braid)c.drawImage(cotton,89,113,64,95);
 else c.drawImage(cotton,89,142,64,58);
 c.restore();
 c.save();c.filter="blur(3px)";
 path("M90 149 Q99 174 97 193 Q108 191 120 185 Q101 175 103 146Z",grad(95,177,110,174,"#917f6920","#79593950","#f4d8af08"));
 path("M97 193 Q115 188 122 179 Q116 188 135 184 L147 174 L150 191 106 199Z",grad(116,181,119,196,"#e9decf12","#70593f44","#f4efe4c0"));
 path("M100 178 Q112 179 119 174 L108 184Z","#fff6e6aa");
 path("M133 153 Q140 168 134 189 Q138 187 143 178 L143 152Z","#8d694427");
 c.restore();
 }
 c.restore();
 lap(()=>{
 c.save();
 if(girlOnStone){
   // Cloth under the pelvis rests flat. Keep the free hem and shins beyond the thigh.
   c.clip(new Path2D("M0 0H320V400H145V273C135 275 126 262 120 250C114 239 106 237 94 237Q64 237 53 233Q46 231 43 224H0Z"));
 }
 if(outfit.lower)layer("lower");else{
 // Single skirt silhouette. Patch the part of the pleats formerly hidden by clasped fingers.
 cell(3,"M26 198 L80 184 95 198 105 207 Q126 201 149 206 Q163 218 185 205 L196 205 H225 V384 H25Z");
 c.save();c.clip(new Path2D("M78 204 Q84 192 103 193 Q125 190 150 190 Q172 192 188 205 L194 216 180 238 76 237Z"));
 const hem=document.createElement("canvas");hem.width=320;hem.height=400;
 const ctx=hem.getContext("2d");ctx.drawImage(image,320,400,320,400,0,1,320,400);
 ctx.globalCompositeOperation="destination-in";const fade=ctx.createLinearGradient(0,211,0,235);fade.addColorStop(0,"#000");fade.addColorStop(1,"#0000");
 ctx.fillStyle=fade;ctx.fillRect(0,0,320,400);c.drawImage(hem,0,0);c.restore();
 }
 c.restore();
 });
 fore(farE,front,true);
 c.save();c.filter="blur(3.6px)";
 path("M"+nearS.join(" ")+"L"+nearE.join(" "),null,"#81543827",20);c.restore();
 upper(nearS,nearE,false);
 // Contact shadows from the braid and bow fall on the near sleeve.
 c.save();c.filter="blur(4px)";
 c.translate(110,199);c.rotate(lean);c.translate(-110,-199);
 path("M119 120 L136 122 138 167 134 185 116 188 119 149Z",grad(115,165,139,165,"#53402e00","#482c1475","#54402209"));
 c.restore();
 c.save();c.translate(110,199);c.rotate(lean);c.translate(-110,-199);
 // A small delayed swing around the shoulder for the braid and ribbon.
 c.translate(130,111);c.rotate((pose.braid||0)+(.057*load-.128*sweep+.071*close+.045*Math.sin(12*f)*Math.exp(-4*f)));c.translate(-130,-111);
 c.filter="blur(1.52px)";cell(3,"M118 105 L138 105 140 137 Q138 149 135 157 Q143 160 143 167 Q139 169 133 166 L132 185 128 181 123 184 126 166 Q119 173 110 170 Q115 161 120 159 Q122 154 118 106Z");
 path("M126 166 Q120 175 116 181 L121 180 123 183 129 164Z",grad(122,164,125,182,"#913e25","#db8346","#af512c"));
 path("M130 165 Q130 176 131 183",null,"#ecaf7380",.8);c.restore();
 fore(nearE,rear,false);
 }
 }
 const gripSpan=v.standing?standing.span:span;
 if(pole){
   // Bamboo or coastal telescopic pole. No guide rings or spinning hardware.
   c.save();c.translate(...front);c.rotate(angle);
   const butt=-gripSpan-24,colors=finish.colors;
   const handle=grad(0,-4,0,4,colors[0],colors[2],colors[1],colors[0]);
   const collar=grad(0,-4,0,4,"#513c2e","#e0b976","#956039","#433527");
   c.fillStyle=handle;c.fillRect(butt,-3.8,43-butt,7.6);
   ell(butt,0,1.8,4.2,finish.wrap);
   for(const x of [butt+3,-47,-20,17,40]){
     c.fillStyle=finish.wrap;c.fillRect(x-2,-3.9,4,7.8);
     c.fillStyle=collar;c.fillRect(x,-4,1.3,8);
   }
   const n=shaft.length-1;
   for(let i=1;i<=n;i++){
     const [x,y]=shaft[i-1],[a,b]=shaft[i],r=3.35-2.72*i/n;
     path("M"+x+" "+y+"L"+a+" "+b,null,colors[0],2*r);
     path("M"+x+" "+(y-r*.22)+"L"+a+" "+(b-r*.22),null,colors[1],1.53*r);
   }
   path("M"+shaft.map(([x,y],i)=>[x,y-1.75*(1-i/n)].join(" ")).join(" L"),null,colors[2],.69);
   for(const u of [.16,.41,.63,.81,.94,1]){
     const [x,y,a]=shaft[Math.round(n*u)],r=3.8-2.8*u;
     c.save();c.translate(x,y);c.rotate(a);
     c.fillStyle=u===1?"#af4731":finish.wrap;c.fillRect(-5,-r,5,2*r);
     c.fillStyle=collar;c.fillRect(-4,-r,1.3,2*r);c.restore();
   }
   c.restore();
 }else{
 // Rigid rear grip, spinning reel seat and a flexing blank share one tangent.
 c.save();c.translate(...front);c.rotate(angle);
 const ink=c,gear=document.createElement("canvas");gear.width=1200;gear.height=pose.shaft.at(-1)[1]>66?850:620;
 const gc=gear.getContext("2d");gc.scale(3.2,3.2);gc.translate(101,121);gc.lineCap=gc.lineJoin="round";
 c=gc;
 const brass=grad(0,-4,0,4,"#775234","#d5a969","#f7d391","#a37b47","#634b34");
 const cork=grad(0,-4,0,4,"#7c4c33","#d7a670","#b67d46","#86502f","#51382d");
 const carbon=grad(0,-3,0,3,"#173e3c","#779085","#485d52","#223d3e","#1c3333");
 const seg=(a,b,r,fill,edge="#36291f98")=>{path("M"+a+" "+(-r)+"H"+b+"V"+r+"H"+a+"Z",fill,edge,.5)};
 const butt=-gripSpan-24;
 seg(butt,40,3.4,cork);ell(butt-1,0,1.65,4.3,"#293933");seg(butt-1,butt+6,4.3,carbon);seg(butt+6,butt+8,4,brass);
 seg(-48,-44,3.65,brass);seg(-44,-22,3.45,carbon);seg(-22,-19.8,3.65,brass);
 seg(12,43,3.3,carbon);seg(15,18,3.75,brass);seg(36,39,3.85,brass);
 for(let i=0;i<46;i++){let x=butt+9+(i*37%89);if(x<-48||x>-20)path("M"+x+" "+(Math.sin(i*72)*2.8)+"l.2 1",null,"#552c1a66",.46)}
 for(let i=1;i<shaft.length;i++){
   const [x,y]=shaft[i-1],[x1,y1]=shaft[i],r=2.35-1.66*i/191;
   path("M"+x+" "+y+"L"+x1+" "+y1,null,"#344a44",2*r)
 }
 path("M"+shaft.map(([x,y],i)=>[x,y-1.3*(1-i/191)].join(" ")).join(" L"),null,"#c1a2688c",.61);
 const guides=[77,129,174,209,234];
 guides.forEach((p,i)=>{
   const [x,y,a]=shaft[p-43];c.save();c.translate(x,y);c.rotate(a);const r=2.4-i*.39;
   seg(-3.6,1.4,r,"#85562e");seg(-1,0,r+.1,brass);const d=[8,6,4.2,3,2.1][i];
   path("M-3 0L0 "+d+"L2 0",null,"#3d4941",.9);
   ell(0,d,2.3-i*.31,1.5-i*.15,null,"#42463e",.9);c.restore();
 });
 // Spinning reel. The foot clamps directly onto the rigid foregrip.
 c.save();c.translate(28,0);
 const shell=grad(-9,17,7,38,"#636558","#a99878","#5d685e","#324746","#212f2d");
 const gold=grad(0,13,0,39,"#423e31","#dcb677","#ffe3a9","#ab783d","#63452e");
 const drum=grad(0,13,0,37,"#63432e","#c4a06d","#f7deaf","#e7be80","#936445","#624734");
 path("M-10 2.2H9L8 5 3 5Q-1 10 2 16L-5 20Q-2 12-4 6L-10 5Z",shell,"#413b30",1.1);
 path("M-2 6Q-3 10 -1 14",null,"#f9d597",1.05);
 path("M2 13 Q-4 12 -11 22 L-16 29 Q-18 34 -11 36 Q-4 39 5 34 L12 32 12 17Z",shell,"#393931",1.1);
 path("M-13 28 Q-6 15 1 16 L8 18",null,"#e3c795",1.3);
 ell(4,25,5.7,11.9,gold,"#57432d",1);path("M5 14H13V36H5Q0 26 5 14",shell,"#414c41",1);
 path("M10 12Q5 24 10 37L25 36 25 13Z",drum,"#60432f",.9);
 for(let x=11;x<25;x+=1.6)path("M"+x+" 14q-3 11 0 21",null,"#815b343d",.7);
 ell(24.5,24.5,4.7,12.7,gold,"#695338",1);ell(25.7,24.5,3.1,10.8,"#7b6044","#edcc88",.8);
 ell(27,24.5,2,4,"#483e32","#b59364",.7);
 path("M6 18C8 3 37 5 33 26Q32 36 12 38",null,"#575644",1.65);
 path("M8 13Q19 4 29 12",null,"#f5dfa7",.75);ell(7,17,2.4,2.7,gold,"#5e4328",.7);
 ell(-4,26,7.6,7.7,shell,"#b69157",1.3);ell(-4,26,4.3,4.5,gold,"#534c3e",.9);
 path("M-4 26L-5 32 -19 46 -23 45",null,"#3b3930",3.2);path("M-4 26L-6 32 -19 45",null,"#c1a16d",1.7);
 ell(-4,26,2.3,2.3,"#6f5836","#fbe4b2",.7);
 path("M-29 41Q-33 44 -28 48L-21 50Q-17 48 -19 44Z",grad(-25,41,-26,50,"#c49667","#74503b","#342c27"),"#503d2c",.8);
 c.restore();
 let line="M56 23";guides.forEach((x,i)=>line+=" L"+eye(x,i).join(' '));path(line,null,"#526a61c0",.76);
 c=ink;
 const grain=gc.getImageData(0,0,gear.width,gear.height);
 let seed=46;for(let n=0;n<grain.data.length;n+=4){
    if(!grain.data[n+3])continue;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const value=(seed/4294967296-.5)*23;
    for(let j=0;j<3;j++)grain.data[n+j]+=value;
 }
 gc.putImageData(grain,0,0);
 c.filter="blur(.95px)";c.drawImage(gear,-101,-121,gear.width/3.2,gear.height/3.2);c.restore();
 }
 c.save();c.filter="blur(1.4px)";
 for (const [x,y] of [rear,front]){
   c.save();c.translate(x,y);c.rotate(angle);
   path("M-15 -3 H12 V3.2 H-15Z",grad(-15,0,12,0,"#3b1f1000","#3b1f108f","#3b1f1000"));
   c.restore();
 }
 c.restore();
 // The wrist follows the forearm behind the shaft. Curl the digits in handle
 // coordinates so they keep contact even with the blank upright.
 function winterGrip(pos,far){
   c.save();c.translate(...pos);
   const elbow=far?farE:nearE;
   c.rotate(Math.atan2(pos[1]-elbow[1],pos[0]-elbow[0]));
   path("M-11 -5.6 Q-6-7 0-8L1 7Q-5 8-11 5.6Z",grad(-10,-6,-9,7,"#f1c39e","#e8ae8a","#ba7655"));
   c.restore();
   c.save();c.translate(...pos);c.rotate(angle+Math.PI/2);
   if(role==="boy")c.scale(1.04,1.05);
   c.lineCap="round";c.lineJoin="round";
   const palmShape=far?"M-9 5Q-11 0-8-6Q-4-11 3-9Q10-7 9 2Q9 8 2 10Q-6 12-9 5Z":
     "M-10 4Q-11-2-7-7Q-4-10 3-9Q9-8 9-3L8 5Q6 10 0 10Q-7 10-10 4Z";
   // Preserve the painted palm and knuckles underneath the finger shading.
   path(palmShape,grad(0,-10,1,10,"#f8cfac","#edb58e","#bb7557"),"#88473416",.48);
   c.save();c.clip(new Path2D(palmShape));c.globalAlpha=.6;
   c.rotate(far?.82:-.40);
   const anchor=role==="boy"?(far?[158,130]:[173,203]):(far?[156,122]:[160,198]);
   c.translate(-anchor[0],-anchor[1]);cell(far?4:3);c.restore();
   // Little, ring, middle and index fingers. The far hand shows the curled
   // pads while the rear hand shows the back of the knuckles.
   for(const [i,y] of [6.3,2.3,-1.95,-6.1].entries()){
     const w=[6.5,8.6,9.4,8.45][i],left=far?[-2.5,-4.2,-4.7,-3.6][i]:[1.65,1.4,.85,-.1][i];
     c.save();c.translate(0,y);c.rotate((far?.22:-.18)+(i-1.5)*.038);
     const d="M"+left+" -1.7 Q2 -2.95 "+(w-2.5)+" -2.25 C"+(w+.7)+" -2.2 "+(w+.7)+" 1.4 "+(w-1.4)+" 2 Q"+(w-4)+" 2.9 "+(left+.4)+" 1.9 Q"+(left-1.8)+" 1.2 "+left+" -1.7Z";
     const color=grad(0,-2.55,0,2.6,"#e4ab86","#f8d0ab","#edbc99","#df9f7c","#ba7557");
     c.globalAlpha=far?.86:.78;path(d,color,"#9a513830",.35);
     path("M"+(left+.3)+" 1.65 Q3 2.9 "+(w-.75)+" 1.35",null,"#873f29a8",.72);
     path("M1 -1.35 Q4 -2 6 -1.15",null,"#fff2d267",.7);
     if(far)path("M"+(left+2.7)+" -1.6q1.1 1.3.2 2.8",null,"#a660444f",.48);
     c.restore();
   }
   const thumb=far?"M-9 2Q-10-6-5-9Q-1-11 4-8.2Q6.8-6.2 4.8-4.3Q3.8-3.4.4-4.3L-2-4.4Q-4 .3-8 2Z":
     "M-9-2Q-8-8-3-10Q2-12 6-9.2Q8.6-6.5 5.8-5.4Q4.3-5 1-6L-2-5Q-5-1-9-2Z";
   c.globalAlpha=.77;path(thumb,grad(-4,-10,-1,0,"#ffe0bf","#f4bd94","#cc805e"),"#9a533b87",.58);
   path(far?"M-6-6Q-3-10 2-8":"M-6-6Q-2-10 3-9",null,"#fff1ce98",.78);
   // Carry the watercolor texture across the knuckles without blurring the creases.
   c.clip(new Path2D(palmShape));c.globalAlpha=.17;
   c.rotate(far?.82:-.40);c.translate(-anchor[0],-anchor[1]);cell(far?4:3);
   c.restore();
 }
 if(v.standing&&v.skinId==="arctic_warm"){
   winterGrip(front,true);winterGrip(rear,false);
 }else if(role==="boy"){
 // The opaque painted fingers pass over the grip. The grip is only visible outside the fists.
 palm(rear,[173,203],rearTwist,()=>{ell(161,202.7,6.9,7.2,grad(161,196,161,209,"#e5b089","#e8ae89","#c38a66"))});
 palm(rear,[173,203],rearTwist,()=>cell(3,v.standing?"M156 196 Q162 197 169 193 Q176 191 181 198 Q186 201 183 205 Q182 208 179 209 Q178 213 174 214 Q164 214 159 210 Q156 207 156 196Z":"M160 195 Q171 190 179 194 Q184 196 183 199 Q186 201 183 205 Q183 209 180 209 Q179 213 176 213 Q174 215 168 214 Q163 213 160 210 Q159 202 160 195Z"));
 c.save();c.translate(...front);c.rotate(1.23+frontTwist);c.scale(1.03,1.04);c.translate(-158,-130);
 cell(4,"M149 124Q152 117 159 118Q168 118 168 129L166 139Q162 141 157 141Q151 140 150 138Q146 131 149 124Z");c.restore();
 // Contours across the curled fingers, with a separate thumb over the index.
 function thumb(d,light,crease,base){
   c.save();c.globalAlpha=.48;c.filter="blur(1.2px)";path(d,base,"#93533466",.46);path(light,null,"#fff1d4a8",.7);path(crease,null,"#924e3599",.55);c.restore()
 }
 palm(rear,[173,203],rearTwist,()=>{thumb("M163 196 Q168 191 174 192 Q180 192 181 195 Q182 198 178 198 L172 196 Q169 197 166 198","M169 194 Q174 192 178 194","M173 196 Q176 197 179 198",grad(170,192,169,199,"#bd774f","#f8ca9d","#da936d"));
 path("M176 201Q181 203 183 202 M175 206Q178 208 181 207 M172 210Q175 212 178 211",null,"#9d553955",.65);
 });palm(front,[222,159],frontTwist,()=>{thumb("M210 157 Q210 152 215 149 Q218 146 224 148 Q226 150 223 152 L217 155 Q215 159 211 160","M214 151 Q218 148 222 149","M216 156 Q219 153 222 153",grad(214,148,218,156,"#a4623d","#f0b68e","#be714c"));
 });
 }else{
 // The palm stays behind the handle. Curled fingers and thumb pass in front.
 function knuckles(pos,turn,far){
   c.save();c.translate(...pos);c.rotate(turn);
   c.filter="blur(1.14px)";ell(-1,0,10.1,9.5,grad(-1,-9,-1,9,"#f4c99d","#e5b08b","#b0795c"));
   if(far){
     c.rotate(1.22);c.scale(1.10,1.04);c.translate(-156,-122);
     cell(4,"M150 114 Q156 111 161 115 Q165 119 163 125 L161 131 Q156 134 149 130 Q147 120 150 114Z");
   }else{
     c.translate(-160,-198);
     cell(3,"M148 192 Q154 191 158 188 Q166 186 169 192 Q172 195 169 198 Q169 203 166 204 Q163 208 157 207 Q148 205 147 201Z");
   }
   c.restore();
   c.save();c.translate(...pos);c.rotate(turn);c.filter="blur(1.3px)";
   path("M-10 -3 Q-8 -10 -2 -10 Q4 -11 6 -8 Q6 -6 3 -6 L-2 -6 Q-6 -3 -9 -1",grad(0,-10,0,-1,"#bc7957aa","#f3c198cf","#d2977540"),"#af694847",.55);
   path("M-6 -7 Q-2 -10 3 -8",null,"#fff1cd9e",.8);
   if(!far){
     path("M-17 -5 Q-10 -8 -5 -7 L-7 6 Q-10 6 -18 4Z",grad(-17,-1,-6,0,"#ebba9100","#e4af89ac","#e3af8d00"));
   }else c.rotate(.74);
   path("M3 -3 Q7 -1 9 -2 M3 1 Q7 3 8 2 M2 5 Q5 7 6 6",null,"#87482e55",.8);
   c.restore();
 }
 knuckles(front,frontTwist,true);knuckles(rear,rearTwist,false);
 }
 c.restore();
 }
 // Preserve the approved lure swing and ballistic arc, using each camera's landing.
 function lureFlight(v,pose){
   const {t,load,f,tip}=pose,k=v.screenHeight/820,drop=23*k;
   const swing=clamp((t-.05)/.47),wave=Math.sin(swing*Math.PI);
   if(t<timing.lure.release)return {
     x:tip[0]+k*(-17*Math.sin(swing*Math.PI*1.7)*wave+1.7*Math.sin(5*t)*(1-load)),
     y:tip[1]+drop-4*k*wave**2,pitch:1.30-wave*.36
   };
   const [x,y]=sample(v,"lure",timing.lure.release).tip,[dx,dy]=v.landing;
   return {x:mix(x,dx,f),y:mix(y+drop,dy,f)-4*123*k*f*(1-f),
     pitch:Math.atan2(dy-y-drop-448*k*(1-2*f),dx-x)};
 }
 return Object.freeze({sample,retrieve,act,draw,register,supports,timing,lureFlight});
})();
if(typeof module!=="undefined")module.exports=SeatedCast;
