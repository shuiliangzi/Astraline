/* Offline fishing foley. Noise excitation, resonant bubbles, ratchet teeth and struck wood are rendered at the device sample rate. */
const FishingAudio=(()=>{
  "use strict";
  const durations={cast:.48,entry:.58,bite:.48,reel:.56,breach:.78,land:1.08,escape:.68,sea:5,wind:5};
  const events={casting:"cast",wait:"entry",lure:"entry",bite:"bite",swim:"reel",haul:"reel",catch:"land",escape:"escape"};
  const tau=2*Math.PI;
  /** A local generator keeps the audio independent of catch probabilities. */
  function samples(kind,rate,seed=1){
    const n=Math.ceil(durations[kind]*rate),out=new Float32Array(n);
    let rng=seed>>>0,low=0,mid=0;
    const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
    const env=(t,a,d)=>(1-Math.exp(-t/a))*Math.exp(-t/d);
    for(let i=0;i<n;i++){
      const t=i/rate,u=i/n,white=random()*2-1;
      low+=(white-low)*(1-Math.exp(-tau*(kind==="cast"?220+1000*Math.sin(Math.PI*u)**2:290)/rate));
      mid+=(white-mid)*(1-Math.exp(-tau*(kind==="cast"?1500+4800*Math.sin(Math.PI*u)**2:3200)/rate));
      const hiss=mid-low;
      if(kind==="cast")out[i]=hiss*Math.sin(Math.PI*u)**2.6*(.7+.3*u);
      else if(kind==="sea"||kind==="wind"){
        const breath=.65+.19*Math.cos(tau*u)+.1*Math.sin(2*tau*u);
        out[i]=(low*1.25+hiss*(kind==="sea"?.1:.045))*breath;
      }else if(["entry","bite","breach","escape"].includes(kind)){
        const rise=kind==="escape"?.074:.009,decay=kind==="breach"?.20:kind==="bite"?.073:.13;
        out[i]=(low*2.2+hiss*(kind==="bite"?1.3:.64))*env(t,rise,decay);
      }
    }
    // Damped, slightly rising bubble resonances merge with the splash, with staggered smaller droplets.
    function grain(at,f,decay,strength,noiseMix=0,glide=0){
      const start=Math.floor(at*rate),end=Math.min(n,start+Math.ceil(7*decay*rate));let angle=0;
      for(let i=start;i<end;i++){const t=(i-start)/rate;angle+=tau*f*(1+glide*(1-Math.exp(-t/.012)))/rate;
        out[i]+=strength*env(t,.0008,decay)*((1-noiseMix)*Math.sin(angle)+noiseMix*(2*random()-1));}
    }
    if(["entry","bite","breach","escape"].includes(kind)){
      const count={entry:13,bite:19,breach:36,escape:10}[kind],soft=kind==="escape"?.6:1;
      grain(.006,kind==="bite"?164:104,.041,.37*soft,.14,.37);
      for(let j=0;j<count;j++){const t=random()**1.5*(durations[kind]-.09);grain(.012+t,420+2100*random(),.006+random()*.013,.14*soft*(1-t/durations[kind]),.45,.35);}
    }else if(kind==="reel"){
      let at=.012;for(let j=0;j<15;j++){grain(at,1500+220*random(),.005,.17,.64);grain(at+.002,580,.009,.08,.22);at+=.031+random()*.006;}
    }else if(kind==="land"){
      for(const [j,base] of [349.23,440,523.25].entries())for(const [mult,amp,decay] of [[1,.24,.23],[3.96,.085,.068],[9.1,.03,.027]])
        grain(.012+j*.079,base*mult,decay,amp,j===0?.04:.012);
    }
    // A short seam taper prevents clicks at both ends, including when ambience loops.
    const fade=Math.min(rate*.012,n/2);
    for(let i=0;i<n;i++)out[i]=Math.tanh(out[i])*Math.min(1,i/fade,(n-1-i)/fade);
    return out;
  }
  let ctx,master,background,active=false,ambience="",playing=new Set(),serial=0,lastBreach="";
  const cache=new Map();
  function buffer(kind,variant=0){
    const key=kind+variant;if(!cache.has(key)){
      const data=samples(kind,ctx.sampleRate,variant+7),b=ctx.createBuffer(1,data.length,ctx.sampleRate);
      b.copyToChannel(data,0);cache.set(key,b);
    }return cache.get(key);
  }
  function stopEffects(){for(const src of playing)src.stop();playing.clear();}
  function stopBed(immediate){
    if(!background)return;const {source,gain}=background;background=null;
    const now=ctx.currentTime;gain.gain.cancelScheduledValues(now);
    if(immediate){gain.gain.value=0;source.stop();}else{gain.gain.setTargetAtTime(0,now,.12);source.stop(now+.6);}
  }
  function mix(){
    if(!ctx)return;const audible=active&&!document.hidden&&ctx.state==="running";
    master.gain.value=audible?.68:0;
    if(!audible){stopEffects();stopBed(true);return;}
    if(background?.kind===ambience)return;
    stopBed(false);if(!ambience)return;
    const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer(ambience);source.loop=true;
    gain.gain.value=0;source.connect(gain).connect(master);gain.gain.setTargetAtTime(.13,ctx.currentTime,.45);
    source.onended=()=>{source.disconnect();gain.disconnect();};source.start();background={source,gain,kind:ambience};
  }
  function unlock(){try{
    if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);ctx.onstatechange=mix;}
    if(ctx.state==="suspended")ctx.resume().then(mix).catch(()=>{});else mix();
  }catch{/* Sound is optional on browsers without WebAudio. */}}
  function configure(x){active=Boolean(x?.sound);ambience=x?.ambient?(x.world==="fjord"?"wind":"sea"):"";mix();}
  function fx(stage,encounter){
    // Rotation and watchdog downgrades recreate the camera, but the same fish breaks water once.
    if(stage==="breach"&&encounter){
      const key=encounter.started+"/"+encounter.candidate;if(lastBreach===key)return;lastBreach=key;
    }
    const kind=events[stage]||(stage==="breach"?"breach":null);
    if(!kind||!ctx||ctx.state!=="running"||!active||document.hidden)return;
    const src=ctx.createBufferSource();src.buffer=buffer(kind,++serial%3);src.connect(master);playing.add(src);
    src.onended=()=>{playing.delete(src);src.disconnect();};src.start();
  }
  if(typeof document!=="undefined")document.addEventListener("visibilitychange",mix);
  return {unlock,configure,fx,samples,durations};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FishingAudio;
