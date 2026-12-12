/* Shared authoring rig. Coordinates are fractions of the untrimmed transparent portrait.
   The offline baker and the rod socket use the same shoulder/elbow/waist weights. */
const SeaRig=(()=>{
  "use strict";
  const count=25,columns=5,tileW=270,tileH=274,split=.70;
  // Neutral portrait landmarks measured on each padded transparent plate, in source fractions.
  // Grip and butt define the axis of the small cork handle already painted in the hand.
  const profiles={
    classic_cyan:{
      boy:[461,[.263,.587],[.642,.281],[.605,.315],[.305,.448],[.347,.232],[.411,.150]],
      girl:[407,[.321,.551],[.696,.265],[.632,.302],[.428,.443],[.37,.240],[.445,.151]]},
    blossom:{
      boy:[466,[.28,.563],[.674,.266],[.63,.306],[.373,.44],[.343,.226],[.409,.151]],
      girl:[529,[.30,.598],[.691,.253],[.65,.296],[.39,.453],[.39,.239],[.444,.153]]},
    sailor:{
      boy:[334,[.46,.934],[.837,.250],[.784,.282],[.52,.375],[.444,.201],[.516,.145],[[.238,.943],[.735,.908]]],
      girl:[359,[.47,.925],[.779,.225],[.721,.26],[.52,.370],[.43,.205],[.502,.154],[[.245,.944],[.766,.922]]]},
    arctic_warm:{
      boy:[381,[.48,.939],[.789,.245],[.75,.281],[.522,.359],[.479,.202],[.536,.15],[[.268,.945],[.738,.932]]],
      girl:[395,[.49,.934],[.829,.259],[.778,.30],[.55,.374],[.466,.215],[.540,.148],[[.321,.944],[.72,.926]]]}
  };
  function profile(role,id="classic_cyan"){
    const [width,seat,grip,gripBase,elbow,neck,face,feet]=profiles[id]?.[role]||profiles.classic_cyan[role];
    return {aspect:width/794,seat,grip,gripBase,elbow,neck,face,feet};
  }
  const roles={boy:profile("boy"),girl:profile("girl")};
  function ease(n){n=Math.min(1,Math.max(0,n));return n*n*(3-2*n);}
  const ramp=(a,b,n)=>ease((n-a)/(b-a));
  // Each joint contributes a weighted rotation. Below the pelvis all weights are zero.
  function pose(role,x,y,q,skinId){
    const r=profile(role,skinId),stand=!!r.feet;
    // The hips hinge while the lower legs stay planted. Ramp endpoints stay above the atlas seam.
    const pivot=stand?.55:Math.min(.57,r.seat[1]),torso=1-ramp(.40,.68,y);
    const arm=ramp(r.neck[0]+.03,r.grip[0]-.06,x)*ramp(.12,.25,y)*(1-ramp(.42,.54,y));
    const head=1-ramp(.16,.29,y);
    q*=q>0?.75:1;
    let dx=0,dy=0;
    function rotate(cx,cy,angle,weight){
      const u=(Math.max(.15,Math.min(x,r.grip[0]+.04))-cx)*r.aspect,v=y-cy,cos=Math.cos(angle)-1,sin=Math.sin(angle);
      dx+=weight*(u*cos-v*sin)/r.aspect;dy+=weight*(u*sin+v*cos);
    }
    rotate(r.neck[0],pivot,q*(stand?.19:.135),torso);
    rotate(...r.neck,-q*.055,head);
    rotate(...r.elbow,q*.12,arm);
    return [x+dx+q*.018*arm,y+dy];
  }
  function movement(stage,time,clock,lure){
    const breath=.054*Math.sin(clock*1.42);
    if(stage==="casting")return breath-.90*ease(time/.30)+1.77*ease((time-.30)/.28)-.87*ease((time-.58)/.76);
    if(stage==="haul")return breath-(lure ? .77 : .91)*ease(time/.30)*(1-.72*ease((time-1.08)/.65));
    if(stage==="swim")return breath+.12*Math.sin(time*3.8)*ease(time/.24);
    return breath;
  }
  const data=typeof module!=="undefined"&&module.exports?require("./english-data.js"):WordHarborData;
  // Neutral and baked textures share the same socket registration in every costume.
  function skinDirectory(skinId=data.defaultSkin){
    if(!data.validSkinId(skinId))throw new TypeError("Invalid skinId");
    return skinId===data.defaultSkin?"sea/":"sea/skins/"+skinId+"/";
  }
  const pagedSkin=id=>Object.hasOwn(profiles,id);
  return {pagedSkin,skinDirectory,profile,roles,count,columns,tileW,tileH,split,pose,movement};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SeaRig;
