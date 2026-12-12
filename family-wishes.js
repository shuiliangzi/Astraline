/* Offline family coupon ledger. Each accepted command debits, refunds or archives in one snapshot. */
const FamilyWishes=(()=>{
  "use strict";
  const examples=[["周末一起去水族馆",100],["选一本喜欢的绘本",60],["指定一道周末拿手菜",40],["睡前多听一个故事",20]];
  const costOk=n=>Number.isSafeInteger(n)&&n>0&&n<=999999;
  const titleOk=s=>typeof s==="string"&&s.length>0&&s.length<=50&&s===s.trim();
  const pinOk=s=>typeof s==="string"&&/^[0-9]{4}$/.test(s);
  function fresh(){return {offers:examples.map(([title,cost],i)=>({id:i+1,title,cost})),tickets:[],credential:null};}
  function valid(w){
    if(!w||!Array.isArray(w.offers)||!Array.isArray(w.tickets)||!w.offers.length)return false;
    if(w.credential!==null&&!(w.credential&&typeof w.credential.salt==="string"&&typeof w.credential.hash==="string"&&/^[a-f0-9]{32}$/.test(w.credential.salt)&&/^[a-f0-9]{64}$/.test(w.credential.hash)))return false;
    const pending=new Set();
    return w.offers.every((o,i)=>o&&o.id===i+1&&titleOk(o.title)&&costOk(o.cost))&&w.tickets.every((t,i)=>{
      if(!t||t.id!==i+1||!Number.isInteger(t.offer)||!w.offers[t.offer-1]||!titleOk(t.title)||!costOk(t.cost)||!["pending","fulfilled","refunded"].includes(t.status))return false;
      if(t.status==="pending"){if(pending.has(t.offer))return false;pending.add(t.offer);}return true;
    });
  }
  function publicView(w){return {offers:w.offers,tickets:w.tickets,defaultPin:w.credential===null};}
  const hex=buffer=>Array.from(new Uint8Array(buffer),v=>v.toString(16).padStart(2,"0")).join("");
  async function derive(pin,salt){
    const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",iterations:100000,salt:Uint8Array.from(salt.match(/../g),v=>parseInt(v,16))},key,256));
  }
  // The PIN gates local parental controls. Only its salted verifier enters the private save.
  async function command(state,action,input,makeWords){
    if(!input||typeof input!=="object"||!["harbor","words"].includes(state.phase))return state;
    const source=state.words?.wishes||fresh();
    if(action!=="w-wish-claim"){
      if(!pinOk(input.pin)||(source.credential?await derive(input.pin,source.credential.salt)!==source.credential.hash:input.pin!=="1234")){
        throw Object.assign(new Error("家长 PIN 不正确，请重新输入。"),{code:"WISH_INPUT"});
      }
    }
    const s=structuredClone(state);s.words??=makeWords();const w=s.words.wishes;
    if(action==="w-wish-claim"){
      const offer=w.offers.find(o=>o.id===input.offer);
      // The displayed next receipt number rejects retries, even after the first ticket is settled.
      if(!offer||input.next!==w.tickets.length+1||s.coins<offer.cost||w.tickets.some(t=>t.offer===offer.id&&t.status==="pending"))return state;
      s.coins-=offer.cost;w.tickets.push({id:input.next,offer:offer.id,title:offer.title,cost:offer.cost,status:"pending"});
    }else if(action==="w-wish-settle"){
      const t=w.tickets.find(t=>t.id===input.id);
      if(!t||t.status!=="pending"||!["fulfilled","refunded"].includes(input.status))return state;
      if(input.status==="refunded"){if(!Number.isSafeInteger(s.coins+t.cost))return state;s.coins+=t.cost;}
      t.status=input.status;
    }else if(action==="w-wish-offer"){
      const {id,title,cost}=input;
      if(!Number.isInteger(id)||id<1||id>w.offers.length+1||!titleOk(title)||!costOk(cost))return state;
      w.offers[id-1]={id,title,cost};
    }else if(action==="w-wish-pin"){
      if(!pinOk(input.newPin))return state;
      const salt=hex(crypto.getRandomValues(new Uint8Array(16)));w.credential={salt,hash:await derive(input.newPin,salt)};
    }else return state;
    s.rev++;return s;
  }
  return {fresh,valid,publicView,command};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FamilyWishes;
