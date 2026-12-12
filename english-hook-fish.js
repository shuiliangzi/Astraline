/* Render the hooked specimen from the same local fish portrait shown on its catch card. */
const WordHookFish=(()=>{
  "use strict";
  // Outlines, lip attachment and tail extent are in a 627px-wide copy of each portrait.
  // The mouth is the origin for both the embedded hook point and the fish's swing.
  const shapes={
    mullet:{lip:[54,92],tail:579,path:"M54 88 Q57 81 82 74 Q141 48 255 51 Q272 38 306 26 L298 36 308 32 302 43 309 41 306 49 314 47 310 59 L359 62 Q385 43 406 37 L404 49 410 60 418 71 Q453 78 486 74 C517 63 547 39 579 34 Q560 53 550 94 Q548 119 579 157 Q549 153 522 134 L482 111 Q452 109 427 118 Q415 140 413 158 Q390 158 366 132 Q320 130 259 137 Q260 155 255 171 Q224 159 210 138 Q123 134 78 112 Q53 103 54 95 L70 99 Z"},
    bream:{lip:[112,132],tail:525,path:"M112 129 Q134 95 166 67 Q185 50 215 40 L223 23 223 34 240 10 235 28 255 5 249 24 276 2 267 23 292 4 284 23 307 7 300 24 323 13 317 28 338 18 333 31 350 24 347 34 Q391 36 412 58 Q425 70 424 90 Q437 99 455 85 Q494 55 525 50 Q514 81 502 104 Q494 126 515 181 Q491 169 453 139 Q435 128 407 139 L419 142 Q409 167 399 196 Q378 194 352 173 Q322 184 287 184 L291 221 Q257 213 236 180 Q190 179 152 162 Q121 153 114 144 L118 138 134 141 Z"},
    bass:{lip:[60,119],tail:583,path:"M64 102 Q113 66 170 50 Q198 45 224 41 L240 25 235 39 260 15 251 35 277 10 266 37 293 12 282 37 309 19 298 39 320 27 311 43 334 36 328 47 343 45 Q352 53 359 42 Q386 22 405 24 Q427 25 441 69 Q460 84 486 77 Q530 52 580 37 Q585 66 574 108 Q576 137 582 165 Q552 168 492 130 Q465 122 430 131 L446 137 436 174 Q414 174 385 150 Q332 161 285 156 Q291 170 293 198 Q267 191 246 169 L247 186 Q230 175 221 155 Q147 154 109 143 Q73 136 58 126 L58 117 68 114 84 119 Z"},
    seabream:{lip:[119,126],tail:551,path:"M119 119 Q141 76 180 51 Q202 36 237 28 L248 13 246 26 273 2 260 25 291 1 276 25 310 5 291 27 322 11 308 29 336 15 322 31 347 21 336 34 361 26 349 39 Q384 38 407 57 Q418 70 422 85 Q440 98 457 86 C486 64 520 46 551 44 Q527 66 508 93 Q496 115 505 135 L533 180 Q506 173 457 135 Q446 127 414 132 Q408 152 390 174 L379 176 367 172 373 181 359 176 350 181 338 164 Q312 167 290 166 L301 205 Q269 197 244 166 Q188 163 152 145 Q122 138 119 132 L120 128 136 130 Z"},
    greenling:{lip:[58,90],tail:575,path:"M58 86 Q72 71 113 56 Q146 47 176 44 Q195 25 218 23 Q263 13 306 28 Q322 32 327 46 Q347 26 363 25 Q390 24 421 41 Q465 55 476 69 L468 73 Q484 81 499 68 Q540 43 562 43 Q575 41 575 54 Q570 88 574 120 Q578 144 558 151 Q538 148 499 126 Q478 118 462 123 L472 129 Q452 147 411 151 Q378 162 344 154 L326 145 Q299 149 265 150 Q244 165 220 176 Q197 170 182 149 Q139 144 102 126 Q68 112 58 98 L59 93 77 99 Z"},
    amberjack:{lip:[53,104],tail:582,path:"M53 99 Q80 74 115 60 Q161 44 208 42 L278 35 Q294 20 317 11 Q321 8 323 15 Q327 32 350 45 Q406 56 467 84 Q482 93 497 81 C522 61 552 29 582 21 Q558 46 539 75 Q528 94 537 111 Q550 140 579 177 Q552 169 501 118 Q492 107 472 109 Q429 131 402 140 Q389 151 389 167 L358 151 Q304 156 251 155 L260 188 Q233 178 208 153 Q151 153 108 140 Q72 129 53 116 L52 111 61 110 80 114 Z"}
  };
  const museum=typeof module!=="undefined"&&module.exports?require("./species-outlines.js"):MuseumOutlines;
  // Alpha envelopes of the fourteen original plates, in the shared 627 px reference frame.
  const nativeHulls={
    mullet:[[54,88],[58,84],[66,79],[102,66],[123,60],[305,26],[578,34],[578,156],[254,170],[86,116],[70,108],[58,102],[54,97]],
    bream:[[112,128],[119,118],[136,96],[146,85],[166,66],[240,10],[254,6],[275,2],[292,4],[524,50],[514,180],[290,220],[278,216],[122,150],[114,144]],
    bass:[[58,117],[64,102],[90,84],[122,68],[143,58],[259,16],[276,10],[580,37],[581,46],[582,164],[292,198],[246,186],[75,134],[59,126],[58,126]],
    seabream:[[550,44],[532,180],[300,204],[289,201],[126,137],[119,132],[119,118],[126,105],[143,82],[160,66],[172,56],[189,45],[248,14],[272,2],[290,2]],
    greenling:[[58,86],[68,78],[78,71],[91,64],[112,56],[208,24],[238,20],[263,19],[374,25],[566,42],[572,44],[574,50],[574,132],[572,139],[570,143],[564,148],[558,150],[219,176],[112,130],[80,116],[67,107],[58,98]],
    amberjack:[[53,98],[66,88],[82,76],[98,68],[114,60],[148,50],[318,10],[582,21],[578,176],[259,188],[100,138],[76,128],[63,122],[53,116],[52,112]],
    mackerel:[[54,136],[57,120],[60,116],[64,114],[264,15],[570,61],[572,62],[568,186],[250,213],[74,148],[59,142],[54,138]],
    sardine:[[34,124],[38,116],[42,112],[53,106],[81,96],[310,30],[590,66],[593,66],[592,177],[590,178],[289,200],[102,163],[83,158],[68,152],[52,144],[40,134],[35,130],[34,127]],
    hairtail:[[593,148],[590,159],[586,166],[580,172],[567,179],[554,183],[535,186],[500,187],[400,184],[42,140],[35,138],[34,136],[40,112],[46,106],[158,54],[202,47],[318,40],[394,40],[435,44],[466,48],[494,56],[510,62],[541,77],[557,88],[570,99],[578,108],[588,124],[592,137]],
    gurnard:[[98,128],[110,115],[146,80],[152,76],[272,16],[286,16],[528,68],[526,160],[320,212],[309,214],[294,212],[219,200],[107,146],[104,143],[98,131]],
    flounder:[[514,113],[511,130],[506,146],[494,168],[340,210],[322,213],[308,214],[286,211],[266,206],[210,191],[114,142],[112,139],[112,134],[116,120],[123,112],[141,94],[198,54],[213,46],[234,37],[274,23],[294,18],[314,15],[326,16],[344,20],[498,65],[500,68],[506,83],[511,98]],
    filefish:[[484,116],[484,126],[481,140],[476,150],[472,159],[466,166],[348,210],[340,212],[326,214],[256,206],[234,198],[212,187],[190,174],[146,134],[142,128],[143,118],[145,116],[246,24],[254,18],[334,16],[464,69],[472,78],[478,90],[482,103]],
    spanish:[[593,24],[585,207],[204,190],[54,141],[36,134],[34,130],[36,111],[38,108],[206,32],[592,22]],
    anchovy:[[592,72],[592,170],[294,190],[86,148],[61,138],[42,128],[34,122],[38,111],[40,108],[58,100],[80,93],[98,88],[335,40]]
  };
  const loaded=new Map();
  // New specimen plates have alpha; coordinates use the same 627px drawing scale.
  const cutouts={
    mackerel:[55,132,574],sardine:[34,124,594],hairtail:[39,134,594],gurnard:[99,138,528],
    flounder:[112,136,515],filefish:[142,124,485],spanish:[36,118,594],anchovy:[37,117,594]
  };
  // Alpha contours at the drawing scale retain a recognizable silhouette on a cold load.
  const silhouettes={
    mackerel:"M54 134 L62 143 L101 158 L147 168 L214 175 L232 199 L250 213 L254 186 L249 178 L303 177 L374 168 L400 182 L401 173 L407 164 L424 151 L433 153 L439 146 L448 148 L454 141 L463 142 L468 135 L476 138 L482 131 L488 133 L491 130 L503 134 L548 178 L567 186 L564 172 L538 120 L560 88 L572 62 L552 67 L504 106 L492 111 L488 107 L470 105 L465 99 L457 100 L452 94 L444 95 L438 88 L429 90 L421 82 L409 83 L390 64 L389 52 L378 55 L356 70 L299 66 L279 44 L264 15 L251 28 L224 67 L159 78 L105 95 L60 116 L57 124 L68 131 Z",
    sardine:"M34 123 L35 130 L47 140 L83 158 L185 175 L258 176 L274 193 L290 199 L290 179 L284 175 L384 159 L418 172 L428 158 L448 143 L476 138 L490 138 L506 143 L568 173 L588 178 L591 175 L583 162 L543 120 L564 101 L592 66 L562 72 L496 101 L471 101 L329 80 L327 78 L330 75 L320 58 L314 32 L308 30 L259 74 L167 78 L114 87 L55 105 L41 112 L39 120 Z",
    hairtail:"M34 135 L40 139 L139 140 L261 134 L443 119 L500 118 L529 121 L557 129 L575 139 L586 153 L585 161 L574 172 L545 183 L400 184 L434 182 L504 187 L538 186 L571 177 L586 166 L592 151 L588 124 L579 109 L541 77 L493 55 L458 47 L403 41 L306 41 L257 49 L202 47 L199 50 L196 48 L157 55 L95 86 L46 105 L41 109 L40 117 L44 114 L47 118 L48 114 L61 122 L49 128 L40 128 Z",
    gurnard:"M98 128 L106 136 L104 143 L110 147 L144 153 L187 153 L185 168 L190 179 L193 157 L200 154 L209 169 L210 187 L218 199 L215 191 L217 158 L223 190 L232 201 L224 175 L224 159 L241 177 L236 169 L237 163 L255 189 L273 204 L292 212 L317 212 L337 204 L350 193 L358 178 L354 159 L335 141 L355 137 L383 154 L384 151 L400 149 L422 137 L412 130 L441 126 L498 153 L526 160 L517 136 L513 112 L527 67 L505 70 L443 101 L424 99 L410 94 L418 90 L403 77 L355 48 L326 70 L318 70 L318 60 L313 60 L316 49 L310 50 L308 47 L311 38 L303 38 L306 27 L299 27 L297 20 L292 23 L286 21 L285 16 L273 20 L272 15 L231 59 L152 76 L127 104 L109 115 Z",
    flounder:"M514 113 L498 65 L476 71 L436 94 L423 97 L426 92 L423 85 L365 31 L344 20 L313 15 L283 20 L234 37 L191 59 L150 93 L141 94 L134 105 L123 111 L115 122 L127 132 L114 131 L111 138 L154 161 L185 170 L192 180 L210 190 L214 185 L261 205 L315 213 L340 209 L365 197 L420 151 L426 143 L423 134 L434 136 L478 164 L493 168 L504 148 Z",
    filefish:"M483 109 L477 88 L464 69 L451 70 L435 78 L405 105 L390 104 L388 101 L395 93 L396 83 L385 58 L359 28 L335 16 L325 16 L314 22 L297 44 L290 48 L240 55 L235 51 L236 42 L254 17 L232 37 L214 64 L175 98 L146 115 L142 129 L162 143 L191 174 L234 198 L263 206 L271 196 L294 188 L310 210 L330 213 L356 206 L383 183 L399 156 L399 145 L391 139 L407 136 L439 160 L455 166 L466 166 L482 135 Z",
    spanish:"M592 23 L577 26 L561 36 L500 101 L493 101 L488 96 L479 97 L473 91 L463 92 L456 85 L445 86 L438 79 L430 81 L420 74 L410 75 L403 68 L392 69 L374 56 L373 48 L379 37 L365 38 L328 58 L319 59 L268 51 L246 51 L243 47 L236 48 L234 44 L227 45 L225 40 L215 43 L215 35 L206 39 L206 32 L174 66 L111 82 L38 108 L35 111 L59 125 L36 127 L34 132 L60 143 L86 149 L177 160 L189 178 L205 189 L207 166 L202 160 L305 156 L345 158 L372 180 L386 184 L382 164 L397 151 L397 147 L406 149 L412 143 L421 145 L429 138 L438 141 L446 134 L457 136 L463 130 L473 132 L478 127 L488 129 L492 125 L499 125 L536 174 L553 191 L575 205 L584 206 L556 160 L544 127 L544 112 L554 84 Z",
    anchovy:"M592 72 L577 73 L523 96 L500 102 L340 84 L342 78 L337 67 L336 39 L322 46 L280 79 L182 78 L109 86 L41 107 L37 113 L45 121 L34 122 L66 140 L108 152 L182 160 L263 159 L278 178 L293 189 L294 165 L285 158 L368 151 L399 170 L410 158 L445 140 L442 138 L476 133 L505 135 L573 167 L592 170 L576 146 L549 120 L579 91 Z"
  };
  // Version only the two repainted plates; gallery and hooked fish must use the same cached bytes.
  function photoUrl(key){
    if(typeof key!=="string"||!/^[a-z][a-z0-9_]*$/.test(key))return "";
    return "art/fish/"+key+".webp"+(["clownfish","blue_tang"].includes(key)?"?v=astraline":"");
  }
  function get(key){
    if(!loaded.has(key)){
      const image=new Image();image.src=photoUrl(key);
      if(loaded.size>=2)loaded.delete(loaded.keys().next().value);
      loaded.set(key,{image,outline:new Path2D(shapes[key]?.path??silhouettes[key]??museum[key].path)});
    }
    return loaded.get(key);
  }
  /** Decode only the selected specimen, including a restored static quiz on a cold device. */
  const known=key=>Object.hasOwn(shapes,key)||Object.hasOwn(cutouts,key)||Object.hasOwn(museum,key);
  function preload(key){return known(key)?get(key).image.decode():Promise.resolve();}
  /** Draw one specimen of the supplied mouth-to-tail length in CSS pixels, rotating about its lip. */
  function draw(c,key,x,y,length,angle,wag=0){
    if(!known(key))return;
    const shape=shapes[key],{image,outline}=get(key);
    const exhibit=museum[key];
    const [mx,my,tail]=exhibit?exhibit.lip:shape?[...shape.lip,shape.tail]:cutouts[key];
    const scale=length/(exhibit?.span??(tail-mx));
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.translate(-mx,-my);
    // All photos have baked alpha; outlines also supply the cold-load silhouette.
    if(image.complete&&image.naturalWidth){
      const h=627*image.naturalHeight/image.naturalWidth;
      if(!wag)c.drawImage(image,0,0,627,h);
      else{
        const span=exhibit?.span??(tail-mx),start=mx+span*.38;
        const cut=(a,b,offset,slope)=>{
          c.save();c.transform(1,slope,0,1,0,offset-slope*a);
          const width=b-a;c.drawImage(image,a*image.naturalWidth/627,0,width*image.naturalWidth/627,image.naturalHeight,a,0,width,h);c.restore();
        };
        cut(0,start,0,0);
        for(let i=0;i<6;i++){
          const a=start+(627-start)*i/6,b=start+(627-start)*(i+1)/6;
          const off=tailOffset(a,mx,span,wag);cut(a,b,off,(tailOffset(b,mx,span,wag)-off)/(b-a));
        }
      }
    }else{
      // A cold or missing texture still gives immediate feedback using that specimen's silhouette.
      c.fillStyle=WordHarborData.fish[key].color;c.fill(outline);
    }
    c.restore();
  }
  // Last submerged point varies with pitch, especially for tentacles and fins below the anchor.
  function tailOffset(u,mouth,span,wag){return wag*span*Math.max(0,((u-mouth)/span-.38)/.62)**2;}
  function waterContact(key,x,y,length,angle,wag=0){
    const exhibit=geometry(key);
    const cos=Math.cos(angle),sin=Math.sin(angle);
    if(!exhibit)return {tailX:x+length*cos,tailY:y+length*sin};
    const scale=length/exhibit.span,[mx,my]=exhibit.lip;
    let tailX=x,tailY=-Infinity;
    for(const [u,v] of exhibit.hull){
      const dx=(u-mx)*scale,dy=(v-my+tailOffset(u,mx,exhibit.span,wag))*scale,screenY=y+dx*sin+dy*cos;
      if(screenY>tailY){tailX=x+dx*cos-dy*sin;tailY=screenY;}
    }
    return {tailX,tailY};
  }
  // Share the same reference-space geometry with the offline content gate.
  function geometry(key){
    if(!known(key))return null;
    if(museum[key])return museum[key];
    const shape=shapes[key],[x,y,tail]=shape?[...shape.lip,shape.tail]:cutouts[key];
    return {lip:[x,y],span:tail-x,path:shape?.path??silhouettes[key],hull:nativeHulls[key]};
  }
  return {preload,draw,waterContact,geometry,photoUrl};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WordHookFish;
