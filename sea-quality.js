/* Device-local rendering policy. Gameplay state and remote progress never carry GPU preferences. */
const SeaQuality=(()=>{
  "use strict";
  const labels={auto:"智能自适应",high:"高画质 60帧",balanced:"平衡档",low:"流畅省电 30帧",reduced:"减少动态"};
  const profiles={
    high:{fps:60,dpr:2,bands:18,motes:9},balanced:{fps:45,dpr:1.5,bands:8,motes:3},
    low:{fps:30,dpr:1,bands:0,motes:0},reduced:{fps:0,dpr:1.5,bands:0,motes:0}
  };
  const key="poetry-fishing.graphics.v1";
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  function hardware(){const cpu=navigator.hardwareConcurrency||8,ram=navigator.deviceMemory||8;
    return cpu<=2||ram<=2?"low":cpu<=4||ram<=4?"balanced":"high";}
  let preference="auto",automatic=hardware(),since=null,frames=0;
  try{const stored=localStorage.getItem(key);if(Object.hasOwn(labels,stored))preference=stored;}catch{/* Local storage is optional. */}
  function level(){return preference==="auto"?(media.matches?"reduced":automatic):preference;}
  function reset(){since=null;frames=0;}
  media.addEventListener("change",reset);
  function choose(value){
    if(!Object.hasOwn(labels,value))return false;
    preference=value;automatic=hardware();reset();
    try{localStorage.setItem(key,value);}catch{/* Keep this tab's preference. */}
    return true;
  }
  // Count completed foreground paints, including slow frames; never count time spent off-scene.
  function sample(stamp){
    const tier=level();if(preference!=="auto"||tier==="reduced"||tier==="low")return;
    if(since===null){since=stamp;frames=0;return;}
    frames++;
    const ms=stamp-since;if(ms<3000)return;
    if(frames*1000/ms<24)automatic=tier==="high"?"balanced":"low";
    since=stamp;frames=0;
  }
  return {labels,profiles,level,choose,sample,reset,media,get preference(){return preference;}};
})();
