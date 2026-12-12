// Standing anglers. All joint anchors are in the original 320 x 400 character space.
const StandingCast=(()=>{
 "use strict";
 const span=58;
 function place(view){
  const k=view.screenHeight*view.camera.bodyHeight/316;
  const [x,y]=view.seat;
  const shift=view.screenWidth*(view.camera.standingOffset||0);
  view.foot=[x+shift,y];
  view.seat=[view.foot[0]-54*k,view.foot[1]-115*k];
  view.standing=true;
 }
 function joints(g,p,skin){
  const hip=g?[150,191]:[139,211],neck=g?[154,115]:[137,111];
  const tilt=p.tilt||0,turn=(xy)=>rotate(xy,hip,tilt);
  // Protraction follows forward reach. The rotation centre stays under the collar.
  const lift=(h,rest)=>Math.min(1,Math.max(0,(rest-h[1])/53));
  const rise=lift(p.rear,g?196:203),reach=Math.min(1,Math.max(0,(p.rear[0]-(g?199:188))/34));
  const lead=lift(p.front,g?157:164);
  const shoulder=turn([(g?144:124)+3.4*reach+1.2*rise,(g?152:150)-3.6*rise-1.1*reach]);
  // A winter shoulder sits under the outer end of the fur collar. Use the same
  // torso transform during wind-up, acting and return, without moving either fist.
  const far=skin==="arctic_warm"
   ?turn([180+2.1*reach,(g?158:154)-2*lead])
   :turn([(g?178:163)+2.1*reach,147-1.4*lead]);
  // At the far side the upper arm points into the scene. As the cast
  // extends it turns towards the picture plane, retaining its full 3-D length.
  const upper=g?38:41,fore=g?55:57;
  const extension=Math.min(1,Math.max(0,(len(far,p.front)-fore-14)/(upper-16)));
  const depth=skin==="arctic_warm"?27*(1-extension*extension*(3-2*extension)):0;
  const projected=Math.sqrt(upper*upper-depth*depth);
  const jointN=joint(shoulder,p.rear,g?44:47,g?54:58),jointF=joint(far,p.front,projected,fore);
  return {hip,neck,tilt,farDepth:depth,nearS:shoulder,farS:far,nearE:jointN,farE:jointF};
 }

 const rad=Math.PI/180,cache=new WeakMap();
 function grip(g,p,front,angle,load,sweep,motion){
  // The seated path supplies timing and the ballistic release. Fit the reach to standing shoulders.
  const [dx,dy,up]=motion||[0,0,0], w=load-sweep;
  const x=front[0]-(g?211:222)-dx,y=front[1]-(g?154:159)-dy;
  return {front:[(g?242:231)+x*.58+dx*.20+(p?0:-4*w), (g?157:164)+y*(p?.78:.75)+dy*.56],
   angle:angle+rad*((p?0:25*w)+up*.16)};
 }
 const rotate=([x,y],[u,v],a)=>[u+(x-u)*Math.cos(a)-(y-v)*Math.sin(a),v+(x-u)*Math.sin(a)+(y-v)*Math.cos(a)];
 const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
 function joint(s,h,l,m){
  const d=len(s,h),u=(d*d+l*l-m*m)/(2*d),v=Math.sqrt(Math.max(0,l*l-u*u)),x=(h[0]-s[0])/d,y=(h[1]-s[1])/d;
  return [s[0]+u*x-v*y,s[1]+u*y+v*x];
 }
 // The cloak hangs from the shoulder. Only the wool sleeve and its cuff follow the elbow.
 function winterAtlas(im,g,sheet){
  const lower=sheet((c,cell)=>{
   cell(0,g?"M96 255H191L193 274L245 380H54L77 304Z":"M110 239H191L224 368H70Z");
  });
  const torso=sheet((c,cell)=>{
   // Rebuild the strip hidden behind the old joined fists from the coat below it.
   c.save();c.clip(new Path2D(g?"M116 153L175 157Q180 184 199 216L199 230L139 243Z":"M123 154L177 153Q177 184 196 216L192 230L121 232Z"));
   // Keep the front opening vertically aligned with the hem, even in the high backswing.
   if(g)c.drawImage(im,174,221,25,26,132,158,71,79);
   else c.drawImage(im,126,222,71,21,126,155,71,80);
   c.restore();
   cell(0,g?"M73 129L113 123L145 117L158 122L178 128L186 141L187 153L184 171L178 180L164 179L146 185L139 233L70 258L60 222Z":
    "M96 129L125 122L146 119L162 126L190 126L198 150L185 153L178 172L149 177L127 225L87 249L78 197Z");
   const hem=sheet((h,paint)=>{
    paint(0,g?"M65 215L113 215L147 211L177 214L202 214L213 255L198 273L63 275Z":"M83 219L129 210L156 215L186 218L203 215L219 244L200 256L83 258Z");
    const fade=h.createLinearGradient(0,214,0,226);
    fade.addColorStop(0,"transparent");fade.addColorStop(1,"black");
    h.globalCompositeOperation="destination-in";h.fillStyle=fade;h.fillRect(0,0,320,400);
   });
   c.drawImage(hem,0,0,320,400);
  });
  // The far shoulder starts under the collar. A fixed top fold blends into
  // the swinging sleeve, keeping a sloping silhouette beside the braid.
  const yoke=sheet(c=>{
   c.clip(new Path2D(g?"M167 133Q182 133 191 151Q195 160 192 168L177 166L169 158Z":
    "M171 142Q190 144 194 160Q198 170 192 178L174 172Z"));
   c.drawImage(im,g?115:117,150,36,34,165,131,40,48);
   const shade=c.createLinearGradient(168,134,197,153);
   shade.addColorStop(0,g?"#46191b83":"#18172888");shade.addColorStop(.67,g?"#60242635":"#2a263634");shade.addColorStop(1,"#ffce9f2b");
   c.fillStyle=shade;c.fillRect(164,130,42,50);
   c.globalCompositeOperation="destination-in";
   const fade=c.createLinearGradient(0,g?153:158,0,g?170:178);
   fade.addColorStop(0,"black");fade.addColorStop(1,"transparent");
   c.fillStyle=fade;c.fillRect(164,130,42,50);
  });
  const cape=sheet((c,cell)=>{
   cell(0,g?
   "M68 244L107 162Q125 125 151 159Q163 168 179 180Q169 183 165 201Q160 226 145 236L117 244L73 252Z":
   "M90 243L110 182Q107 149 132 151Q149 150 170 179Q157 181 144 205Q129 235 104 246Z");
   // The lower border belongs to the coat. Taper the moving overlap above it.
   c.globalCompositeOperation="destination-in";
   const fade=c.createLinearGradient(0,197,0,226);
   fade.addColorStop(0,"black");fade.addColorStop(1,"transparent");
   c.fillStyle=fade;c.fillRect(0,0,320,400);
  });
  const heads={};
  // All expressions are registered to the resting eyes. Hat, earmuffs and jaw keep their outline.
  const eyes=g?{0:[175,105,1,0],2:[214,113,.96,-.08],4:[133,100,1,.04],5:[71,97,1,.07]}:
   {0:[173,101,1,0],2:[222,119,1,-.10],4:[144,94,1,.03],5:[89,88,.99,.08]};
  for(const id of [3,0,2,4,5]){
   heads[id]=sheet((c,cell)=>{
    cell(0,g?"M76 34H205V130L171 135L148 128L133 133L110 138L77 132Z":
     "M90 38H202V124L184 131L170 134L149 130L121 125L94 126Z");
    if(id===3)return;
    const [sx,sy,k,t]=eyes[id],x=g?172:171,y=100;
    const patch=sheet((h,paint)=>{
     h.save();h.translate(x,y);h.rotate(t);h.scale(k,k);h.translate(-sx,-sy);paint(id===0?3:id);h.restore();
     h.globalCompositeOperation="destination-in";h.translate(x-1,y+6);h.scale(1,1.12);
     const fade=h.createRadialGradient(0,0,12,0,0,23);
     fade.addColorStop(0,"black");fade.addColorStop(.55,"#000e");fade.addColorStop(1,"#0000");
     h.fillStyle=fade;h.fillRect(-26,-26,52,52);
    });
    c.globalCompositeOperation="source-atop";c.drawImage(patch,0,0,320,400);
   });
  }
  // Rotate the fabric with the forearm. A feathered overlap lets the upper
  // sleeve texture continue around the elbow without a visible cut line.
  const cloth=sheet(c=>{
   c.translate(24,24);
   if(g)c.drawImage(im,121,158,27,32,-22,-21,80,42);
   else c.drawImage(im,165,188,18,24,-22,-21,80,42);
   c.globalCompositeOperation="destination-in";
   const fade=c.createLinearGradient(-17,0,6,0);
   fade.addColorStop(0,"transparent");fade.addColorStop(1,"black");
   c.fillStyle=fade;c.fillRect(-24,-24,85,48);
   const side=c.createLinearGradient(0,-21,0,-12);
   side.addColorStop(0,"transparent");side.addColorStop(1,"black");
   c.fillStyle=side;c.fillRect(-24,-24,85,48);
  });
  return {torso,heads,lower,cape,yoke,cloth};
 }
 function atlas(im,g,winter){
  function sheet(draw){
   const a=document.createElement('canvas');a.width=640;a.height=800;let c=a.getContext('2d');c.scale(2,2);
   const cell=(n,d)=>{c.save();if(d)c.clip(new Path2D(d));c.drawImage(im,n%3*320,Math.floor(n/3)*400,320,400,0,0,320,400);c.restore()};
   draw(c,cell);return a;
  }
  if(winter)return winterAtlas(im,g,sheet);
  const torso=sheet((c,cell)=>{
    // Dress the ribcage from the unoccluded side of the raised-arm illustration.
    c.save();c.clip(new Path2D(g?"M126 149Q127 135 144 130L168 135Q187 141 184 167L176 191L180 206L113 212L131 190Z":"M108 146Q116 124 140 129Q169 131 171 158L171 222Q134 227 105 217L113 191Z"));
    if(g)c.drawImage(im,129,200,45,51,115,127,78,74);
    else c.drawImage(im,111,204,40,16,104,128,69,95);
    c.restore();
    cell(0,g?"M115 171Q125 136 141 127L141 109L165 113L166 127Q181 133 185 144L180 153L184 154L183 164L180 165L182 173L175 171L173 164L171 172L163 163L161 155Q133 130 128 152L127 169Z":"M98 156Q110 130 125 121L126 105L150 115L150 128Q165 131 166 142L163 161L163 169L155 169L155 163Q124 126 113 142L109 159Z");
    // Keep the cloth beneath the collar attached to the chest as the arm swings.
    const cap=sheet((h,paint)=>{
     paint(0,g?"M127 158Q126 136 142 137Q155 141 161 151L154 157Q145 162 138 169L129 165Z":
      "M108 154Q108 131 124 134Q140 140 146 161L140 166L119 173L111 165Z");
     h.globalCompositeOperation="destination-in";
     const y=g?144:141,fade=h.createLinearGradient(0,y,0,y+20);
     fade.addColorStop(0,"#000");fade.addColorStop(.47,"#000b");fade.addColorStop(1,"#0000");
     h.fillStyle=fade;h.fillRect(0,0,320,400);
    });
    c.drawImage(cap,0,0,320,400);
    if(!g){
     c.save();c.clip(new Path2D("M155 168L163 168L166 198L161 210L154 198Z"));c.drawImage(im,155,169,9,8,153,168,14,42);c.restore();
    }
    // Blend the original side folds into the clean chest under the moving sleeves.
    for(let j=0;j<11;j++){
     c.save();c.globalAlpha=1/(11-j);c.translate(0,j);
     c.clip(new Path2D(g?"M125 178Q143 181 151 194L179 197L182 213L110 213Z":"M104 176L123 182Q144 204 174 210L174 235L100 235Z"));
     c.translate(0,-j);cell(0);c.restore();
    }
    c.globalCompositeOperation="destination-in";
    const cut=c.createLinearGradient(0,g?197:215,0,g?206:225);cut.addColorStop(0,"#000");cut.addColorStop(1,"#0000");
    c.fillStyle=cut;c.fillRect(0,0,320,400);
  });
  // Facial features are a soft inset. Scalp, ears, jaw, hat and neck never change scale.
  const heads={};
  for(const id of [3,0,2,4,5]){
   const data=g?{0:[188,96,1,0],2:[221,103,.94,-.12],4:[149,97,.95,.02],5:[113,92,1,.09]}:
    {0:[167,92,1,0],2:[197,95,.98,-.08],4:[131,91,1,0],5:[79,89,.96,.05]};
   heads[id]=sheet((c,cell)=>{
    const mask=g?"M96 35H198V116Q186 127 168 126L146 118Q136 118 129 113L120 124L95 126Z":"M91 36H179V113L157 122L141 117L119 108L93 101Z";
    cell(0,mask);
    if(id===3)return;
    const [sx,sy,k,t]=data[id],x=g?170:155,y=g?95:89;
    const patch=sheet((h,paint)=>{
     h.save();h.translate(x,y);h.rotate(t);h.scale(k,k);h.translate(-sx,-sy);paint(id===0?3:id);h.restore();
     h.globalCompositeOperation="destination-in";h.translate(x-1,y+5);h.scale(1,1.18);
     let fade=h.createRadialGradient(0,0,9,0,0,17);fade.addColorStop(0,"black");fade.addColorStop(.64,"#000e");fade.addColorStop(1,"#0000");h.fillStyle=fade;h.fillRect(-24,-24,48,48);
    });
    c.globalCompositeOperation="source-atop";c.drawImage(patch,0,0,320,400);
   });
  }
  const upper=sheet((c,cell)=>{
    cell(3,g?"M132 154Q134 137 148 141Q160 145 160 165L158 182L160 195Q158 204 150 203Q138 201 138 183L130 181Q130 167 132 154Z":
     "M109 148Q110 130 126 135Q141 140 146 176L143 179L145 193Q144 204 133 203Q124 202 121 181L112 181Z");
  });
  const nearSleeve=sheet(c=>{
   c.drawImage(upper,0,0,320,400);
   c.globalCompositeOperation='destination-in';
   const x=g?145:125,y=g?154:151;
   const edge=c.createLinearGradient(x-2,y-15,x+2,y+7);
   edge.addColorStop(0,'#0000');edge.addColorStop(.3,'#0003');edge.addColorStop(.76,'#000e');edge.addColorStop(1,'#000');
   c.fillStyle=edge;c.fillRect(0,0,320,400);
  });
  const fore=sheet((c,cell)=>{
    cell(0,g?"M155 179Q157 171 171 174Q187 178 213 178L215 190Q186 195 166 191Q156 189 155 179Z":
      "M142 184Q145 176 154 179Q171 188 207 194L207 208Q184 206 156 199Q140 196 142 184Z");
  });
  // A feathered overlap at the hinge preserves the contour of the upper arm.
  {
   const h=fore.getContext('2d');h.save();h.globalCompositeOperation='destination-in';
   const fade=h.createLinearGradient(g?154:141,0,g?168:155,0);
   fade.addColorStop(0,'#0000');fade.addColorStop(.8,'#000');h.fillStyle=fade;h.fillRect(0,0,320,400);h.restore();
  }
  const braid=g?sheet((c,cell)=>cell(0,"M122 102L134 109Q129 134 104 157L106 181H84V148L110 140L120 121Z")):null;
  return {torso,heads,upper,nearSleeve,fore,braid};
 }
 // Work in forearm coordinates, with the elbow at (0,0). One fabric contour
 // runs through the hinge so the wrist never sprouts from a round cutout.
 function winterSleeve(c,im,a,g,s,e,h,inside){
  const dir=Math.atan2(h[1]-e[1],h[0]-e[0]);
  const [sx,sy]=rotate(s,e,-dir).map((n,i)=>n-e[i]);
  const length=len(e,h),L=len(s,e),u=-sx/L,v=-sy/L;
  const r=inside?11.8:13.3,end=length-10;
  const at=(d,n)=>[u*d-v*n,v*d+u*n];
  c.save();c.translate(...e);c.rotate(dir);
  const shape=new Path2D();
  const bend=Math.atan2(v,u),corner=Math.min(L-5,r*Math.tan(bend/2));
  shape.moveTo(...at(-L,-r));
  shape.quadraticCurveTo(...at(-(L+corner)*.5,-r*1.34),...at(-corner-4,-r));
  shape.quadraticCurveTo(corner,-r,corner+4,-r);
  shape.quadraticCurveTo((corner+end)*.5,-r,end,-r*.76);
  shape.lineTo(end,r*.72);
  shape.quadraticCurveTo(end*.54,r*1.04,0,r);
  shape.arc(0,0,r,Math.PI/2,Math.PI/2+bend);
  shape.quadraticCurveTo(...at(-L*.54,r*1.13),...at(-L,r*1.06));
  shape.bezierCurveTo(...at(-L-r*1.27,r*.97),...at(-L-r*1.27,-r*.96),...at(-L,-r));
  shape.closePath();c.save();c.clip(shape);
  c.fillStyle=g?"#ac3424":"#685556";c.fillRect(-88,-89,159,167);
  c.save();c.translate(sx,sy);c.rotate(Math.atan2(v,u));
  c.rotate(-Math.PI/2);c.drawImage(im,g?117:118,g?153:155,30,38,-19,-19,38,L+39);
  c.restore();
  // Match the grain across the crook, with a soft fold instead of a second elbow.
  c.drawImage(a.cloth,-24,-24,320,400);
  const shade=c.createLinearGradient(0,-r,0,r);
  shade.addColorStop(0,"#ffe2c210");shade.addColorStop(.38,"#f7c8a10c");
  shade.addColorStop(.72,"#481c2418");shade.addColorStop(1,"#2a162952");
  c.fillStyle=shade;c.fillRect(-84,-94,166,166);
  if(inside){c.fillStyle="#33233524";c.fillRect(-84,-94,166,166)}
  c.lineCap="round";c.globalAlpha=.32;
  for(const [d,color,w] of [
   ["M-7 -12Q1 -5 3 3","#4c1c2348",2.1],
   ["M-6 -11Q0 -5 2 3","#ffd6ae38",1.4],
   ["M9 -14Q6 -8 6 -4","#58212748",1.4],
   ["M8 12Q11 7 18 6","#34162040",1.7],
   ["M8 10Q13 6 17 5","#ffdbb635",1.25]
  ]){c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))}
  c.restore();
  // A tapered cuff faces the palm, leaving enough wrist for the hand to turn.
  c.translate(end,0);c.scale(1,r/13.3);
  c.save();c.clip(new Path2D("M-15-13Q-7-15 1-10Q-1-1 1 10Q-5 14-15 13Q-19 0-15-13Z"));
  c.drawImage(im,g?174:185,g?190:186,18,26,-19,-15,22,30);
  const light=c.createLinearGradient(0,-13,0,13);
  light.addColorStop(0,"#fff5d59d");light.addColorStop(.5,"#ffdfc708");light.addColorStop(1,"#73443872");
  c.fillStyle=light;c.fillRect(-19,-16,23,32);c.restore();
  c.strokeStyle="#68342968";c.lineWidth=1.4;c.beginPath();c.moveTo(1,-9);c.quadraticCurveTo(-2,0,1,10);c.stroke();
  c.restore();
 }
 function paint(c,v,p){
  const g=v.role==='girl',im=v.suit,winter=v.skinId==='arctic_warm';
  if(!cache.has(im))cache.set(im,atlas(im,g,winter));
  const a=cache.get(im),{hip,neck,tilt,nearS:shoulder,farS:far,nearE:jointN,farE:jointF}=p;
  function bone(x,y,u,w,img,width){
   const dir=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
   c.save();c.translate(...x);c.rotate(dir(x,y));c.scale(len(x,y)/len(u,w),width);
   c.rotate(-dir(u,w));c.translate(-u[0],-u[1]);c.drawImage(img,0,0,320,400);c.restore();
  }
  const sleeve=(s,e,r)=>bone(s,e,g?[145,154]:[125,151],g?[150,196]:[135,195],r===1?a.nearSleeve:a.upper,r);
  const arm=(e,h,r)=>bone(e,h,g?[165,182]:[151,188],g?[218,184]:[214,202],a.fore,r);
  c.save();c.filter="blur(3px)";c.fillStyle="#422d2554";c.beginPath();c.ellipse(146,362,76,6,0,0,Math.PI*2);c.fill();c.restore();
  if(winter)c.drawImage(a.lower,0,0,320,400);
  else{c.save();c.beginPath();c.rect(0,g?196:214,320,184);c.clip();c.drawImage(im,0,0,320,400,0,0,320,400);c.restore();}
  if(winter)winterSleeve(c,im,a,g,far,jointF,p.front,true);
  else sleeve(far,jointF,.86);
  c.save();c.translate(...hip);c.rotate(tilt);c.translate(-hip[0],-hip[1]);
  if(winter)c.drawImage(a.yoke,0,0,320,400);
  if(a.braid){c.save();c.translate(128,114);c.rotate((p.braid||0)*.52);c.translate(-128,-114);c.drawImage(a.braid,0,0,320,400);c.restore()}
  c.drawImage(a.torso,0,0,320,400);
  c.save();c.translate(...neck);c.rotate((p.look||0)-tilt);c.translate(-neck[0],-neck[1]);
  c.drawImage(a.heads[p.face??3],0,0,320,400);c.restore();c.restore();
  if(!winter)arm(jointF,p.front,.92);
  // A soft contact shadow at the armpit belongs to the shirt, not the background.
  c.save();c.translate(...hip);c.rotate(tilt);c.translate(-hip[0],-hip[1]);
  c.clip(new Path2D(g?'M129 152L173 156L174 191L132 190Z':'M111 148L163 152L168 203L114 201Z'));
  const [ex,ey]=rotate(jointN,hip,-tilt),[sx,sy]=rotate(shoulder,hip,-tilt);
  c.lineWidth=23;c.lineCap='round';c.strokeStyle='#6b442837';c.filter='blur('+Math.max(1,c.getTransform().a*4)+'px)';
  c.beginPath();c.moveTo(sx+2,sy+8);c.lineTo(sx*.32+ex*.68,sy*.32+ey*.68+3);c.stroke();c.restore();
  if(!winter){
   sleeve(shoulder,jointN,1);arm(jointN,p.rear,1);
  }else{
   // Keep the cap and fur collar on top of the moving upper arm.
   const wristAngle=Math.atan2(p.rear[1]-jointN[1],p.rear[0]-jointN[0]);
   c.save();c.translate(...hip);c.rotate(tilt);c.translate(-hip[0],-hip[1]);
   c.beginPath();c.rect(g?133:120,120,160,150);c.clip();
   c.translate(...hip);c.rotate(-tilt);c.translate(-hip[0],-hip[1]);
   c.translate(...jointN);c.rotate(wristAngle);
   c.beginPath();c.moveTo(-25,-12);c.quadraticCurveTo(-4,-18,15,-11);c.lineTo(60,-18);c.lineTo(60,31);c.lineTo(-25,31);c.closePath();c.clip();
   c.rotate(-wristAngle);c.translate(-jointN[0],-jointN[1]);
   winterSleeve(c,im,a,g,shoulder,jointN,p.rear,false);c.restore();
   c.save();c.translate(...hip);c.rotate(tilt);c.translate(-hip[0],-hip[1]);
   c.clip(new Path2D(g?"M116 136L199 140L190 239H75L105 174Z":"M112 136L195 144L200 236H92L106 190Z"));
   c.translate(sx,sy);
   c.rotate((g?.15:.05)+Math.max(-.20,Math.min(.1,(16-ex+sx)*.008)));
   c.translate(g?-146:-126,g?-152:-150);c.drawImage(a.cape,0,0,320,400);c.restore();
  }
  for(const [e,h] of [[jointN,p.rear],[jointF,p.front]]){
   c.save();c.translate(...h);c.rotate(Math.atan2(h[1]-e[1],h[0]-e[0]));
   const grad=c.createLinearGradient(0,-7,0,7);grad.addColorStop(0,"#efc39e");grad.addColorStop(1,"#c18d68");
   c.fillStyle=grad;c.beginPath();c.ellipse(winter?-6:-4,0,winter?7.4:8,winter?6.1:6,0,0,Math.PI*2);c.fill();c.restore();
  }
 }
 return Object.freeze({place,paint,grip,joints,span});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=StandingCast;
