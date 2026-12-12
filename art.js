/* Draw the three navigable waters with deterministic ink washes and scene landmarks. */
const RiverArt = (() => {
  function draw(canvas, kind, opts={}) {
    const box=canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(box.width*dpr);canvas.height=Math.round(box.height*dpr);
    const c=canvas.getContext("2d"), W=800,H=270;
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    let seed=3471;
    function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
    function path(points,color,stroke,width=1){
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      if(color){c.closePath();c.fillStyle=color;c.fill();}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
    }
    function oval(x,y,rx,ry,col,angle=0){
      c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*Math.PI);c.fillStyle=col;c.fill();
    }
    function bg(a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H);}
    function hill(y,amp,stretch,offset,color){
      const pts=[];for(let x=-4;x<=804;x+=4){
        const ridge=Math.abs(Math.sin(x/stretch+offset)*.63+Math.cos(x/(stretch*.39)+offset)*.27+Math.sin(x/16+offset)*.09);
        pts.push([x,y-amp*ridge-rnd()*2.6]);
      }path([...pts,[804,H],[-4,H]],color);
      for(let i=0;i<pts.length-4;i+=3){
        const [x,top]=pts[i];path([[x,top+1],[x+4,top+5],[x+6+rnd()*9,top+9+rnd()*10]],null,"#31544d18",1.1);
      }
    }
    function water(top,a,b){const g=c.createLinearGradient(0,top,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,top,W,H-top);
      for(let i=0;i<210;i++){const x=rnd()*W,y=top+rnd()*(H-top);path([[x,y],[x+3+rnd()*28,y-.65]],null,i%3?"#fffbea70":"#3e6c602d",.6+rnd());}
    }
    function boat(x,y,k){
      c.save();c.translate(x,y);c.scale(k,k);
      oval(-3,4,57,3,"#40635c55");path([[-64,-10],[-43,-5],[48,-6],[66,-15],[52,-1],[36,3],[-42,2]],"#513f32");
      path([[-49,-7],[48,-8],[42,-4],[-44,-4]],"#c19458");
      c.beginPath();c.moveTo(-30,-8);c.quadraticCurveTo(-24,-46,11,-34);c.quadraticCurveTo(26,-32,29,-9);c.closePath();c.fillStyle="#b89261";c.fill();
      for(let i=-16;i<18;i+=7){c.beginPath();c.moveTo(i-8,-9);c.quadraticCurveTo(i-4,-38,i+8,-34);c.strokeStyle="#796444";c.stroke();}
      oval(40,-26,4.5,5,"#70543d");path([[34,-23],[43,-23],[48,-8],[30,-8]],"#315448");
      if(opts.angler==="girl"){
        oval(36,-25,2.6,3.6,"#383831");oval(34,-21,2.2,3,"#383831");oval(32,-17,1.8,2.7,"#383831");
        path([[30,-16],[33,-16],[32,-10],[29,-9]],"#c26442");
      }
      path([[30,-28],[40,-35],[49,-28]],"#aa8152");path([[43,-18],[70,-55],[99,-66]],null,"#403f30",1.5);path([[99,-66],[101,-5]],null,"#657259",.6);c.restore();
    }
    function tree(x,y,k){
      c.save();c.translate(x,y);c.scale(k,k);
      path([[0,18],[7,-26],[-8,-54],[-27,-74],[-9,-65],[8,-47],[20,-66],[41,-80],[28,-64],[16,-39],[12,18]],"#514d3b");
      for(let i=0;i<135;i++){const dx=rnd()*104-44,dy=-60-rnd()*30+Math.abs(dx)/6;
        oval(dx,dy,1.6+rnd()*4,1+rnd()*2.3,["#b46e61","#d7a19a","#f2c5b6","#c4897c"][i%4]);}c.restore();
    }
    function reeds(x){for(let j=0;j<53;j++){const xx=x+(rnd()-.5)*137,yy=179+rnd()*17,h=8+rnd()*28;path([[xx,yy],[xx-2,yy-h*.6],[xx-5,yy-h]],null,"#6e7854",1);if(j%3===0)oval(xx-5,yy-h,2,4,"#a38d62",-.25);}}
    function bird(x,y,k){path([[x-10*k,y-2*k],[x-4*k,y-4*k],[x,y],[x+6*k,y-5*k],[x+12*k,y-6*k]],null,"#4b6258",1.65*k);}
    function shark(x,y,k){
      c.save();c.translate(x,y);c.scale(k,k);oval(0,0,47,9,"#527981");path([[-43,-2],[-61,-16],[-57,0],[-61,9],[-41,4]],"#577d83");
      path([[-10,-7],[3,-25],[9,-7]],"#41636c");path([[5,5],[-6,17],[21,7]],"#688b8a");oval(32,-2,1.8,1.8,"#233e44");c.restore();
    }
    function fish(x,y,k,col="#788944"){
      c.save();c.translate(x,y);c.scale(k,k);
      path([[-36,0],[-59,-20],[-57,17]],col);path([[-27,-12],[-23,-26],[-17,-22],[-13,-30],[-7,-23],[-1,-30],[9,-23],[22,-18]],col);
      oval(0,0,42,18,col);for(let i=0;i<12;i++){const xx=-26+(i%6)*9;oval(xx,Math.floor(i/6)*9-8,2.3,3.7,"#404d31",-.5);}
      oval(27,-4,4,4,"#e8dab0");oval(28,-4,2.2,2.2,"#29382d");c.restore();
    }
    if(kind==="english"){
      bg("#c5dddc","#e9efdb");oval(641,40,18,18,"#f4db9c");hill(122,29,90,.7,"#a6bfaf");water(119,"#a5d1c7","#5c9b9a");
      const rx=opts.flip?606:197,bx=800-rx;
      path([[rx-66,148],[rx-44,122],[rx-18,127],[rx+5,91],[rx+29,95],[rx+53,139],[rx+68,151]],"#697866");
      path([[rx-18,127],[rx+5,91],[rx+12,115],[rx+4,139],[rx-48,147]],"#879785");boat(bx,146,.8);shark(rx,193,1.05);shark(bx,193,1.05);
      if(opts.subject){c.strokeStyle="#fff6da";c.lineWidth=6;c.strokeRect((opts.subject==="boat"?bx:rx)-79,111,158,107);}
    }else if(kind==="math"){
      bg("#edd9af","#f1e6c8");hill(115,44,114,1,"#a8b195");water(113,"#c4ccaa","#99ae91");
      const boats=[195,607];
      boats.forEach((x,i)=>{c.save();c.translate(x,180);path([[-115,-16],[-90,-5],[94,-5],[117,-19],[94,9],[-78,13]],"#825638");
        path([[-98,-13],[-73,-35],[71,-36],[95,-15]],"#b69259");
        for(let j=0;j<(i?opts.right:opts.left);j++)fish(-72+(j%4)*44,-31-Math.floor(j/4)*16,.30,"#977347");c.restore();});
      for(let i=0;i<(opts.bank??8);i++)fish(245+(i%8)*42,235,.32,"#946d45");
    }else{
      bg("#e9e7ce","#f6ecce");oval(615,53,22,22,"#d89a71");
      hill(136,64,147,.7,"#c0cec0");hill(166,100,190,2.05,"#9cb5a1");hill(175,60,95,.75,"#809d84");
      water(163,"#d3ddbf","#a9c3a9");
      const tx=opts.flip?630:160,rx=800-tx;
      path([[tx-150,169],[tx-86,156],[tx-36,142],[tx-12,147],[tx+36,160],[tx+88,166]],"#788b67");
      tree(tx,151,.77);reeds(rx);
      for(let i=0;i<37;i++)oval(tx+(rnd()-.5)*126,177+rnd()*42,1.5+rnd()*2,1+rnd(),i%2?"#cc8987":"#e0a899",rnd());
      bird(477,69,.85);bird(501,61,.6);bird(527,73,.56);
      if(kind==="catch")fish(408,210,opts.fishScale||1.6);
      else boat(kind==="home"?574:411,kind==="home"?210:205,kind==="home"?1.14:.68);
    }
    for(let i=0;i<3700;i++){c.fillStyle=i%2?"#5d65500b":"#fff9e512";const x=rnd()*W,y=rnd()*H;c.fillRect(x,y,.5+rnd()*1.8,.8);}
  }
  return {draw};
})();
