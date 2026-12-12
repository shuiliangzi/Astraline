/* Ice landmarks are normalized to the authored plate, including its cover crop. */
const IceFishing=(()=>{
  const survey={
    chagan:{wide:{seat:[.303,.579],floor:.768,hole:[0.53250000,0.75250000],radius:[.067,.033],lamp:[.088,.660]},portrait:{seat:[.342,.608],floor:.715,hole:[0.57857143,0.75714286],radius:[.111,.020],lamp:[.092,.663]}},
    baikal:{wide:{seat:[.305,.550],floor:.707,hole:[0.49916667,0.74625000],radius:[.066,.032],lamp:[.111,.627]},portrait:{seat:[.330,.572],floor:.674,hole:[0.61571429,0.72000000],radius:[.09,.017],lamp:[.075,.628]}}
  };
  const grips={boy:[[.675,.505],[.787,.535],[.715,.46],[.684,.50],[.685,.43],[.708,.27]],girl:[[.667,.507],[.782,.523],[.700,.380],[.667,.502],[.643,.390],[.746,.215]]};
  const cache=new Map();
  function image(file){if(!cache.has(file)){const im=new Image();im.src="art/sea/watercolor/"+file+".webp";cache.set(file,im);}return cache.get(file);}
  const costumes=new Map();
  function litCostume(source,world){
    const key=source.src+world;if(costumes.has(key))return costumes.get(key);
    const atlas=document.createElement("canvas");atlas.width=source.width;atlas.height=source.height;
    const c=atlas.getContext("2d");c.drawImage(source,0,0);c.globalCompositeOperation="source-atop";
    for(let col=0;col<3;col++){
      const x=col*320,g=c.createLinearGradient(x,0,x+320,0);
      g.addColorStop(0,"rgba(245,170,83,.22)");g.addColorStop(.48,"rgba(250,202,146,.03)");
      g.addColorStop(1,world==="baikal"?"rgba(121,187,224,.15)":"rgba(154,184,210,.09)");c.fillStyle=g;c.fillRect(x,0,320,800);
    }
    costumes.set(key,atlas);return atlas;
  }
  function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,Math.max(.2,rx),Math.max(.2,ry),0,0,Math.PI*2);c.fillStyle=color;c.fill();}
  function drawIceRod(c,gx,gy,hx,tipY,bodyHeight,lifting,turn){
    const dx=hx-gx,dy=tipY-gy,controlY=Math.min(gy,tipY)-bodyHeight*(lifting?.18:.025);
    const angle=Math.atan2(2*(controlY-gy),dx);
    const size=Math.max(5.4,Math.min(10.5,bodyHeight*.022));
    const cos=Math.cos(angle),sin=Math.sin(angle);
    c.lineCap="round";c.strokeStyle="#314c55";c.lineWidth=Math.max(1.2,bodyHeight*.0055);
    c.beginPath();c.moveTo(gx,gy);c.quadraticCurveTo(gx+dx/2,controlY,hx,tipY);c.stroke();
    // Cork foregrip projects just beyond the mitten. The reel foot sits underneath it.
    const footX=gx+cos*size*.92,footY=gy+sin*size*.92;
    c.strokeStyle="#70523a";c.lineWidth=size*.48;c.beginPath();c.moveTo(gx,gy);c.lineTo(footX+cos*size*.65,footY+sin*size*.65);c.stroke();
    SeaTackle.reel(c,footX,footY,angle,size,turn,1.45);
    const rollerX=footX+size*(1.39*cos-1.47*sin),rollerY=footY+size*(1.39*sin+1.47*cos);
    const guides=[];
    for(const t of [.40,.72,.91]){
      const y=(1-t)**2*gy+2*t*(1-t)*controlY+t*t*tipY,x=gx+dx*t;
      const radius=Math.max(.8,size*(1-t)*.46);
      c.strokeStyle="#65736e";c.lineWidth=Math.max(.7,size*.12);
      c.beginPath();c.ellipse(x,y+radius,radius*.59,radius,angle,0,Math.PI*2);c.stroke();
      guides.push([x,y+radius]);
    }
    c.strokeStyle="rgba(82,90,81,.65)";c.lineWidth=.8;c.beginPath();c.moveTo(rollerX,rollerY);
    for(const point of guides)c.lineTo(...point);
    c.lineTo(hx,tipY);c.stroke();
  }
  function mount(canvas,state,angler){
    const role=angler==="girl"?"girl":"boy",ctx=canvas.getContext("2d"),sheet=image("ice/"+role);
    const snow=image("ice/snow"),light=image("ice/glow"),blue=state.world==="baikal"?image("ice/ice-glow"):null;
    let raf=0,closed=false,last=0;
    const onframe=t=>{if(closed||!canvas.isConnected)return;raf=requestAnimationFrame(onframe);
      if(t-last<32||document.hidden)return;last=t;
      const w=canvas.clientWidth,h=canvas.clientHeight,layout=matchMedia("(orientation:portrait)").matches?"portrait":"wide";
      const file=state.world+"-"+layout,plate=image(file),m=survey[state.world][layout];
      const dpr=Math.min(devicePixelRatio,2);
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
      if(canvas.dataset.plate!==file){canvas.dataset.plate=file;canvas.style.backgroundImage='url("'+plate.src+'")';canvas.style.backgroundSize="cover";canvas.style.backgroundPosition="50% 50%";canvas.dataset.stance="sit";canvas.dataset.skin="arctic_warm";}
      if(!plate.naturalWidth||!sheet.naturalWidth||!w||!h)return;
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      const scale=Math.max(w/plate.width,h/plate.height),pw=plate.width*scale,ph=plate.height*scale;
      const point=([x,y])=>[(w-pw)/2+x*pw,(h-ph)/2+y*ph];
      const [sx,sy]=point(m.seat),[hx,hy]=point(m.hole),[lx,ly]=point(m.lamp),rx=m.radius[0]*pw,ry=m.radius[1]*ph;
      const now=Date.now(),elapsed=Math.max(0,(now-state.started)/1000),reduced=SeaQuality.level()==="reduced",clock=reduced?0:t/1000;
      const stage=state.stage,jig=stage==="wait"&&state.jigAt&&now-state.jigAt<800;
      const cell=({casting:1,wait:jig?2:3,bite:4,haul:5,quiz:5,catch:5,releasePhoto:5})[stage]||0;
      const floor=point([0,m.floor])[1],ah=(floor-sy)/.29,aw=ah*.8,ax=sx-aw*.40,ay=floor-ah*.985;
      const [u,v]=grips[role][cell],gx=ax+aw*u,gy=ay+ah*v;
      const plunge=Math.min(1,elapsed/1.1),lift=stage==="catch"?Math.min(1,elapsed/.85):0;
      const tipY=gy-(stage==="haul"||stage==="quiz"||stage==="catch"?ah*.18:ah*.045)+(jig?Math.sin(elapsed*30)*3:0);
      const lineY=stage==="ready"?tipY+ah*.1:stage==="casting"?tipY+ah*.1+(hy-tipY-ah*.1)*plunge:hy;
      canvas.parentElement.style.setProperty("--hook-x",hx+"px");canvas.parentElement.style.setProperty("--hook-y",(hy-32)+"px");
      if(light.naturalWidth){ctx.save();ctx.globalAlpha=.48+.10*Math.sin(clock*1.7);const g=ah*.62;ctx.drawImage(light,lx-g/2,ly-g/2,g,g);ctx.restore();}
      if(blue?.naturalWidth){ctx.save();ctx.globalAlpha=.18+.12*Math.sin(clock*.88);
        ctx.drawImage(blue,hx-rx*2.3,hy-ry*2.8,rx*4.6,ry*5.6);ctx.restore();}
      ctx.save();ctx.beginPath();ctx.ellipse(hx,hy,rx,ry,0,0,Math.PI*2);ctx.clip();
      const shadowX=hx+(jig?.12:.53)*rx*Math.sin(clock*.8);
      const shadowY=hy+ry*.24,swim=Math.cos(clock*.8)>0?1:-1;
      ctx.save();ctx.translate(shadowX,shadowY);ctx.scale(swim,1);ctx.fillStyle="rgba(14,53,68,.40)";
      ctx.beginPath();ctx.moveTo(rx*.30,0);ctx.quadraticCurveTo(rx*.12,-ry*.34,-rx*.22,-ry*.04);
      ctx.lineTo(-rx*.36,-ry*.23);ctx.lineTo(-rx*.34,ry*.24);ctx.lineTo(-rx*.22,ry*.05);
      ctx.quadraticCurveTo(rx*.14,ry*.27,rx*.30,0);ctx.fill();ctx.restore();
      ctx.strokeStyle="rgba(210,245,252,.55)";ctx.lineWidth=1;ctx.beginPath();const wave=.16+.78*((clock*.42)%1);ctx.ellipse(hx,hy,rx*wave,ry*wave,0,0,Math.PI*2);ctx.stroke();ctx.restore();
      const bootX=ax+aw*.57;ctx.save();ctx.filter="blur(2px)";oval(ctx,bootX+aw*.06,floor-ah*.008,aw*.22,ah*.012,"rgba(37,49,68,.39)");ctx.restore();
      ctx.save();ctx.filter=state.world==="baikal"?"saturate(.90) brightness(.95)":"sepia(.08) saturate(.95)";
      ctx.drawImage(litCostume(sheet,state.world),cell%3*320,Math.floor(cell/3)*400,320,400,ax,ay,aw,ah);ctx.restore();
      const turn=2.4+(stage==="haul"?Math.min(1,elapsed/.95)*Math.PI*2:stage==="catch"?Math.PI*2:0);
      drawIceRod(ctx,gx,gy,hx,tipY,ah,cell===5,turn);
      const companion=state.pending?.fish==="nerpa";
      const endY=hy-lift*ah*.39;
      ctx.strokeStyle="rgba(53,75,83,.77)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(hx,tipY);ctx.lineTo(hx,stage==="catch"&&!companion?endY:lineY);ctx.stroke();
      if(!["catch","quiz","haul"].includes(stage)){
        const fy=lineY+(stage==="bite"?ry*.45:0);oval(ctx,hx,fy-2,2,4,"#f2dfba");oval(ctx,hx,fy-5,1.8,2.8,"#c84534");
        if(stage==="casting"&&plunge<.92)oval(ctx,hx,Math.min(hy,fy+7),1.7,2.5,"#536670");
      }
      if(stage==="bite"||stage==="catch"){const p=Math.min(1,elapsed/.65);for(let i=0;i<10;i++){const a=Math.PI*(i+.5)/10;oval(ctx,hx+Math.cos(a)*rx*.9*p,hy-Math.sin(a)*ry*3*Math.sin(Math.PI*p),1.6,1.3,"rgba(219,249,255,"+(1-p)+")");}}
      if(stage==="catch"&&state.pending?.fish){
        ctx.save();ctx.beginPath();ctx.rect(0,0,w,hy);ctx.ellipse(hx,hy,rx,ry,0,0,Math.PI*2);ctx.clip();
        if(companion)WordHookFish.draw(ctx,"nerpa",hx-rx*.35*lift,hy-ry*.45*lift,rx*lift,0);
        else{
          const length=Math.min(ah*.33,rx*1.75)*Math.min(1,.12+lift);
          const baitSpan=WordHarborData.fish[state.pending.fish]?.category==="鱼类"?Math.min(4,length*.12):0;
          if(baitSpan)SeaTackle.lipBait(ctx,state.bait,hx,endY+baitSpan,hx,endY);
          WordHookFish.draw(ctx,state.pending.fish,hx,endY+baitSpan,length,1.16,0);
        }
        ctx.restore();
      }
      if(stage==="releasePhoto"&&state.candidate)WordHookFish.draw(ctx,state.candidate,hx-rx*.32,hy-ry*.23,rx,0,0);
      if(snow.naturalWidth){ctx.save();ctx.globalAlpha=.51;ctx.drawImage(snow,-w*.03+Math.sin(clock*.34)*w*.022,-h*.035+(clock*.025% .055)*h,w*1.07,h*1.08);ctx.restore();}
    };
    if(state.pending?.fish||state.candidate)WordHookFish.preload(state.pending?.fish||state.candidate);
    raf=requestAnimationFrame(onframe);return ()=>{closed=true;cancelAnimationFrame(raf);};
  }
  return {mount};
})();