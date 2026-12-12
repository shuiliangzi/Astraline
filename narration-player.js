/* Exclusive word/line playback. Sprite offsets are decoded-audio seconds. */
const NarrationPlayer=(()=>{
  const decoded=new Map(),files=new Map();
  let generation=0,source,context;
  function stop(audio){
    ++generation;
    if(source){source.onended=null;try{source.stop();}catch{}source.disconnect();source=null;}
    audio.pause();delete audio.dataset.reading;window.speechSynthesis?.cancel();
  }
  function unlock(){
    try{context??=new (window.AudioContext||window.webkitAudioContext)();if(context.state!=="running")context.resume().catch(()=>{});}catch{}
  }
  function localBytes(url){
    return new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.src=url.replace(/\.mp3$/,".sprite.js");
      script.onload=()=>{script.remove();const b=files.get(url);files.delete(url);
        if(b)resolve(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);else reject(Error("Missing sprite"));};
      script.onerror=()=>{script.remove();reject(Error("Missing local audio"));};document.head.append(script);
    });
  }
  function buffer(url){
    if(!decoded.has(url)){
      decoded.clear();
      const bytes=location.protocol==="file:"?localBytes(url):fetch(url).then(r=>{if(!r.ok)throw Error("Missing audio");return r.arrayBuffer();});
      const pending=bytes.then(b=>context.decodeAudioData(b));decoded.set(url,pending);
      pending.catch(()=>{if(decoded.get(url)===pending)decoded.delete(url);});
    }
    return decoded.get(url);
  }
  async function play(audio,item,id,onFail){
    stop(audio);const mine=generation;
    if(!item)return;
    const active=()=>mine===generation&&!document.hidden;
    try{
      if(!item.recording)throw Error("No recording");
      if(item.clip){
        context??=new (window.AudioContext||window.webkitAudioContext)();
        await context.resume();if(!active())return;
        const data=await buffer(item.recording);if(!active())return;
        const [start,end]=item.clip;
        if(start<0||end<=start||end>data.duration+.05)throw Error("Invalid recording interval");
        const node=context.createBufferSource();node.buffer=data;node.connect(context.destination);source=node;
        node.onended=()=>{node.disconnect();if(source===node){source=null;delete audio.dataset.reading;}};
        node.start(0,start,end-start);
      }else{audio.src=item.recording;await audio.play();if(!active())return;}
      audio.dataset.reading=id;
    }catch{
      if(!active())return;
      if(item.recording){onFail();return;}
      const synth=window.speechSynthesis;
      if(!synth||!window.SpeechSynthesisUtterance){onFail();return;}
      const utterance=new SpeechSynthesisUtterance(item.text);utterance.lang="en-US";utterance.rate=.88;
      const voices=synth.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
      const voice=voices.find(v=>/natural|online|neural/i.test(v.name)&&/^en-US$/i.test(v.lang))||voices.find(v=>/natural|online|neural/i.test(v.name))||voices.find(v=>/^en-US$/i.test(v.lang))||voices[0];
      if(voice)utterance.voice=voice;
      utterance.onerror=e=>{if(active()&&!["canceled","interrupted"].includes(e.error))onFail();};
      synth.speak(utterance);
    }
  }
  return {stop,play,unlock,file:(url,base64)=>files.set(url,base64)};
})();
