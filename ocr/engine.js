import { workerSource, korean, english } from './local-data.js';
/* Tesseract.js 7 browser worker. The local worker includes the WASM engine.
   Pass the gzipped Korean model as bytes, never as a URL or language name. */
function unbase64(data){
  const s=atob(data), a=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++) a[i]=s.charCodeAt(i);
  return a;
}
function blobOf(canvas, type='image/jpeg'){
  return new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(new Error('image')),type,.94));
}
function makeCanvas(w,h){
  const cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(w));cv.height=Math.max(1,Math.round(h));
  return cv;
}
// Work only on the OCR copy. Suppress long, thin worksheet rules without
// deleting crosses where the student's strokes continue past the line.
function removeRules(pixels,w,h){
  function pass(along,across,step,stride){
    if(along<230||across<64)return;
    const peak=Math.floor(along*(along>430 ? .43 : .62));
    for(let j=0;j<across;j++){
      const row=j*stride;
      let run=0,start=0,end=0;
      for(let k=0;k<along;k++){
        if(pixels[row+k*step]<183){
          if(++run>=peak){start=k-run+1;end=k+1}
        }else run=0;
      }
      if(!end)continue;
      const gap=Math.max(3,Math.round(along*.004));
      for(let k=start;k<end;k++){
        const i=row+k*step;
        if((j>=gap&&pixels[i-gap*stride]<155)||(j+gap<across&&pixels[i+gap*stride]<155))continue;
        pixels[i]=pixels[i+1]=pixels[i+2]=255;
      }
    }
  }
  pass(w,h,4,w*4);
  pass(h,w,w*4,4);
}
// A second pass is limited to clearly separated horizontal bands. An
// ambiguous split, a dense scene or an incomplete reading keeps the full page.
function lineBands(pixels,w,h){
  const groups=[],minInk=Math.max(3,Math.round(w*.0035)),gap=Math.max(4,Math.round(h*.008));
  for(let y=0;y<h;y++){
    let count=0,left=w,right=0;
    for(let x=0;x<w;x++)if(pixels[(y*w+x)*4]<155){
      count++;left=Math.min(x,left);right=x+1;
    }
    if(count<minInk)continue;
    const last=groups.at(-1);
    if(last&&y-last.b<=gap){
      last.b=y+1;last.x=Math.min(last.x,left);last.r=Math.max(last.r,right);
    }else groups.push({x:left,r:right,y,b:y+1});
  }
  if(!groups.length||groups.length>9||groups.some(a=>a.b-a.y<13||a.r-a.x<(a.b-a.y)*1.45))return [];
  return groups.map(a=>{
    const x=Math.max(a.x-5,0),y=Math.max(a.y-3,0);
    return {x,y,w:Math.min(a.r+5,w)-x,h:Math.min(a.b+3,h)-y};
  });
}
async function readBands(run,frame,signal){
  const result={text:'',boxes:[],flags:[],quality:100};
  await run('setParameters',{params:{tessedit_pageseg_mode:'7'}});
  for(const band of frame.bands){
    const scale=Math.min(2,52/band.h,1800/band.w),w=Math.round(band.w*scale),h=Math.round(band.h*scale);
    const cv=makeCanvas(w+48,h+48),ctx=cv.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,cv.width,cv.height);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(frame.cv,band.x+24,band.y+24,band.w,band.h,24,24,w,h);
    const image=new Uint8Array(await (await blobOf(cv,'image/png')).arrayBuffer());
    if(signal.aborted)throw new Error('stop');
    const out=await run('recognize',{image,options:{},output:{text:true,blocks:true}});
    const geom=photoGeometry(out,{w,h,pad:24});
    if(!/[가-힣A-Za-z0-9]/.test(geom.text)||out.confidence<38)return null;
    if(result.text)result.text+='\n';
    const base=result.text.length;
    result.text+=geom.text;
    result.quality=Math.min(result.quality,geom.quality);
    for(const f of geom.flags)result.flags.push({...f,start:f.start+base,end:f.end+base});
    for(const b of geom.boxes)result.boxes.push({
      start:base+b.start,end:base+b.end,x:(band.x+b.x*band.w)/frame.w,y:(band.y+b.y*band.h)/frame.h,
      w:b.w*band.w/frame.w,h:b.h*band.h/frame.h
    });
  }
  return result;
}
// Estimate the common text baseline from horizontal projection peaks. Do not
// rotate if evidence is weak, or if most of the photo is dark background.
function tiltAngle(source){
  const ratio=Math.min(1,1050/Math.max(source.width,source.height));
  const small=makeCanvas(source.width*ratio,source.height*ratio);
  const W=small.width,H=small.height,ctx=small.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(source,0,0,W,H);
  const data=ctx.getImageData(0,0,W,H).data,hist=new Uint32Array(256);
  for(let p=0;p<data.length;p+=4){
    const v=(data[p]+2*data[p+1]+data[p+2])>>2;
    data[p]=v;hist[v]++;
  }
  let lo=0,hi=255,n=0;
  while(lo<255&&(n+=hist[lo])<W*H*.003)lo++;
  n=0;while(hi>0&&(n+=hist[hi])<W*H*.10)hi--;
  if(hi-lo<24||W<90)return 0;
  const threshold=lo+(hi-lo)*.62,xx=[],yy=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(data[(y*W+x)*4]<threshold){xx.push(x);yy.push(y)}
  }
  if(xx.length<110||xx.length>W*H*.32)return 0;
  const bins=new Uint32Array(H+W+4),stride=Math.ceil(xx.length/36000);
  const score=ang=>{
    bins.fill(0);
    const slope=Math.tan(ang*Math.PI/180);
    let sum=0;
    for(let i=0;i<xx.length;i+=stride){
      const r=Math.round(yy[i]-slope*xx[i]+W/2);
      sum+=2*bins[r]+1;
      bins[r]++;
    }
    return sum;
  };
  const level=score(0);
  let peak=level,best=0;
  for(let a=-10;a<=10;a+=.5){
    const value=score(a);
    if(value>peak){peak=value;best=a}
  }
  if(best===0||peak<level*1.036)return 0;
  const center=best;
  for(let i=-5;i<=5;i++){
    const a=center+i*.08,value=score(a);
    if(value>peak){peak=value;best=a}
  }
  return Math.abs(best)<.4?0:best*Math.PI/180;
}
function unrotate(result,frame){
  // Discard detached boxes whose corresponding pixels have no visible ink.
  const context=frame.cv.getContext('2d');
  result.boxes=result.boxes.filter(b=>{
    const w=Math.max(1,Math.floor(b.w*frame.w)),h=Math.max(1,Math.floor(b.h*frame.h));
    const a=context.getImageData(Math.floor(24+b.x*frame.w),Math.floor(24+b.y*frame.h),w,h).data;
    const minDark=Math.max(1,Math.floor(w*h*.033));
    let count=0;
    for(let i=0;i<a.length;i+=4)if(a[i]<160&&++count>=minDark)return true;
    return false;
  });

  const {angle,originalW:W,originalH:H,rotW,rotH}=frame;
  if(!angle)return result;
  const cos=Math.cos(angle),sin=Math.sin(angle);
  result.boxes=result.boxes.flatMap(b=>{
    const u=(b.x+b.w/2-.5)*rotW,v=(b.y+b.h/2-.5)*rotH;
    const x=.5+(cos*u-sin*v)/W,y=.5+(sin*u+cos*v)/H;
    const halfW=(cos*b.w*rotW+Math.abs(sin)*b.h*rotH)/(W*2);
    const halfH=(Math.abs(sin)*b.w*rotW+cos*b.h*rotH)/(H*2);
    const left=Math.max(0,x-halfW),top=Math.max(0,y-halfH);
    const w=Math.min(1,x+halfW)-left,h=Math.min(1,y+halfH)-top;
    return w>=halfW&&h>=halfH?[{...b,x:left,y:top,w,h}]:[];
  });
  return result;
}
async function preparePixels(source,gain){
  const factor=Math.min(source.width<500?3:2,1850/Math.max(source.width,source.height));
  const originalW=Math.round(source.width*factor),originalH=Math.round(source.height*factor);
  const angle=tiltAngle(source),c0=Math.cos(angle),s0=Math.abs(Math.sin(angle));
  const w=Math.ceil(originalW*c0+originalH*s0),h=Math.ceil(originalH*c0+originalW*s0);
  if(originalW<40||originalH<18)throw new Error('small');
  const cv=makeCanvas(w+48,h+48), ctx=cv.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.imageSmoothingQuality='high';ctx.save();
  ctx.translate(w/2+24,h/2+24);ctx.rotate(-angle);
  ctx.drawImage(source,-originalW/2,-originalH/2,originalW,originalH);ctx.restore();
  const pix=ctx.getImageData(24,24,w,h), arr=pix.data,hist=new Uint32Array(256);
  for(let i=0;i<arr.length;i+=4){
    const y=(77*arr[i]+150*arr[i+1]+29*arr[i+2])>>8;
    hist[y]++;arr[i]=y;
  }
  let lo=0,hi=255,c=0;
  while(lo<255&&(c+=hist[lo])<w*h*.002)lo++;
  c=0;
  while(hi>0&&(c+=hist[hi])<w*h*.055)hi--;
  if(hi-lo<12)throw new Error('blank');
  const scale=255/(hi-lo);
  // Grey printed rules are often lighter than handwriting. Only suppress
  // midtones when there is evidence of a long form line in a light image.
  let ruled=false;
  for(let y=0;y<h&&!ruled;y++){
    let run=0;
    for(let x=0;x<w;x++){
      const value=(arr[(y*w+x)*4]-lo)*scale;
      if(value<198){
        if(++run>Math.min(w*.3,180)){ruled=true;break}
      }else run=0;
    }
  }
  for(let i=0;i<arr.length;i+=4){
    const y=((arr[i]-lo)*scale-127.5)*gain/100+127.5;
    arr[i]=arr[i+1]=arr[i+2]=ruled&&hi-lo>=145&&hi>230?Math.min(255,y*2.4):y;
  }
  removeRules(arr,w,h);
  ctx.putImageData(pix,24,24);
  const bands=lineBands(arr,w,h),rotation={angle,originalW,originalH,rotW:w,rotH:h};
  let scaled=cv,W=w,H=h;
  if(bands.length){
    const sizes=bands.map(b=>b.h).sort((a,b)=>a-b);
    const median=sizes[Math.floor(sizes.length/2)];
    // Avoid shrinking ordinary handwriting. Normalize oversized lettering,
    // which otherwise breaks a single syllable into multiple components.
    const scale=median>85?Math.max(.45,48/median):1;
    if(Math.abs(1-scale)>.07){
      W=Math.round(w*scale);H=Math.round(h*scale);
      scaled=makeCanvas(W+48,H+48);
      const out=scaled.getContext('2d');out.imageSmoothingQuality='high';
      out.fillStyle='white';out.fillRect(0,0,W+48,H+48);
      out.drawImage(cv,24,24,w,h,24,24,W,H);
    }
  }
  const png=await blobOf(scaled,'image/png');
  return {image:new Uint8Array(await png.arrayBuffer()),w,h,pad:24,cv,bands,full:{w:W,h:H,pad:24},...rotation};
}
// Match Tesseract's word stream to the exact returned string. Never guess a
// position by the word's first occurrence, character count or line spacing.
function photoGeometry(output,{w,h,pad}){
  const text=(output.text||'').trim(),boxes=[],flags=[],quality=Number(output.confidence)||0;
  const lines=(output.blocks||[]).flatMap(b=>b.paragraphs||[]).flatMap(p=>p.lines||[]);
  const rows=Array.from(text.matchAll(/[^\r\n]+/g)).filter(r=>r[0].trim());
  if(rows.length!==lines.length)return {text,boxes,flags,quality};
  lines.forEach((line,i)=>{
    const row=rows[i],words=line.words||[],bounds=line.bbox;
    if(!bounds||line.confidence<25||!words.length)return;
    const compact=s=>s.replace(/\s/g,'');
    if(compact(row[0])!==words.map(word=>compact(word.text||'')).join(''))return;
    let offset=row.index;
    const tokens=[];
    for(const word of words){
      const parts=word.symbols?.length&&word.symbols.map(s=>s.text).join('')===word.text?word.symbols:[word];
      for(const part of parts){
        const value=part.text.trim();
        if(!value)continue;
        while(/\s/.test(text[offset]))offset++;
        if(!text.startsWith(value,offset))return;
        const start=offset,end=start+value.length,b=part.bbox;
        if(part.confidence<78&&/^[가-힣a-zA-Z0-9]$/.test(value))flags.push({start,end,alts:[]});
        offset=end;
        if(!b||![b.x0,b.y0,b.x1,b.y1].every(Number.isFinite))continue;
        const x0=Math.max(0,b.x0-pad),x1=Math.min(w,b.x1-pad);
        const y0=Math.max(0,b.y0-pad,bounds.y0-pad),y1=Math.min(h,b.y1-pad,bounds.y1-pad);
        if(x1-x0<2||y1-y0<3||x1-x0<.75*(b.x1-b.x0)||y1-y0<.45*(b.y1-b.y0))continue;
        const valid=word.confidence>=35&&part.confidence>=40;
        const prev=tokens.at(-1);
        if(prev&&prev.x1>x0+2){
          if(prev.end!==start||x0<prev.x0){prev.valid=false;continue}
          // Overlapping Korean syllable boxes are a single inseparable region.
          prev.x1=Math.max(prev.x1,x1);prev.end=end;prev.valid&&=valid;
          prev.y0=Math.min(prev.y0,y0);prev.y1=Math.max(prev.y1,y1);
        }else tokens.push({start,end,x0,x1,y0,y1,valid});
      }
    }
    for(const {start,end,x0,x1,y0,y1,valid} of tokens){
      if(!valid||(x1-x0)>(y1-y0)*2.4*(end-start))continue;
      boxes.push({start,end,x:x0/w,y:y0/h,w:(x1-x0)/w,h:(y1-y0)/h});
    }
  });
  return {text,boxes,flags,quality};
}
export async function readPhoto(source,gain,progress,signal){
  const frame=await preparePixels(source,gain),image=frame.image;
  if(signal.aborted)throw new Error('stop');
  const url=URL.createObjectURL(new Blob([unbase64(workerSource)],{type:'application/javascript'}));
  let worker,fail,timer;
  const stop=()=>{worker?.terminate();fail?.(new Error('stop'))};
  try{
    worker=new Worker(url);
    signal.addEventListener('abort',stop,{once:true});
    let id=0,completed=0,shown=0;
    function run(action,payload){
      const jobId=String(++id);
      return new Promise((resolve,reject)=>{
        fail=reject;
        worker.onerror=e=>reject(new Error(e.message));
        worker.onmessageerror=()=>reject(new Error('worker'));
        worker.onmessage=({data:r})=>{
          if(r.jobId!==jobId)return;
          if(r.status==='progress'){
            if(action==='recognize'){
              const base=completed?70+29*(completed-1)/Math.max(1,frame.bands.length):0;
              const part=completed?29/Math.max(1,frame.bands.length):frame.bands.length?70:99;
              shown=Math.max(shown,Math.min(99,Math.round(base+(r.data.progress||0)*part)));progress(shown);
            }
          }else if(r.status==='resolve'){
            if(action==='recognize')completed++;
            resolve(r.data);
          }
          else reject(new Error(String(r.data)));
        };
        worker.postMessage({action,payload,jobId,workerId:'science-ocr'});
      });
    }
    timer=setTimeout(()=>{worker.terminate();fail?.(new Error('timeout'))},90000);
    await run('load',{options:{lstmOnly:true,logging:false,corePath:'offline.js'}});
    await run('loadLanguage',{langs:[{code:'kor',data:unbase64(korean)}],options:{cacheMethod:'none',lstmOnly:true,gzip:true}});
    await run('initialize',{langs:'kor',oem:1,config:{}});
    await run('setParameters',{params:{tessedit_pageseg_mode:'6',user_defined_dpi:'300'}});
    const output=await run('recognize',{image,options:{},output:{text:true,blocks:true}});
    const full=photoGeometry(output,frame.full);
    if(frame.bands.length&&(output.confidence<82||frame.bands.length!==full.text.split('\n').length)){
      const bands=await readBands(run,frame,signal);
      if(bands)return await readUnits35(unrotate(bands,frame),run,frame,signal);
    }
    return await readUnits35(unrotate(full,frame),run,frame,signal);
  }finally{
    frame.cv.width=frame.cv.height=1;
    clearTimeout(timer);signal.removeEventListener('abort',stop);worker?.terminate();URL.revokeObjectURL(url);
  }
}


// Korean and English readings must independently locate the same measured
// number. Only reconcile unit glyphs, never insert a value or consult an answer.
function units35(ko,latin){
 const candidates=[],edits=[];
 const digits=v=>v.replace(/[, ]/g,'');
 for(const m of latin.matchAll(/(?<![\d.])(\d[\d,]*(?:\.\d+)?)\s*(kg|mg|g|km|cm|mm|m)(?=[^a-z]|$)/g))
  candidates.push({value:digits(m[1]),unit:m[2],rate:latin[m.index+m[0].length]==='/'});
 const s=ko.text;
 for(const m of s.matchAll(/(?<![\d.])(\d[\d,]*(?:\.\d+)?)\s+(?=[^ \n])/g)){
  const a=m.index+m[0].length,tail=s.slice(a),rate=/^[^\s,가-힣]{0,4}\/(?:분|초|시간)/.test(tail);
  const options=candidates.filter(c=>c.value===digits(m[1])&&c.rate===rate);
  if(new Set(options.map(c=>c.unit)).size!==1)continue;
  const unit=options[0].unit;
  const ambiguous=/^[^a-zA-Z가-힣\s=+×÷,.():％°-]{1,3}(?=\/(?:분|초|시간)|과|와|을|를|이|가|에|로|인|입|만|[,\s.]|$)/.exec(tail)?.[0]||'';
  if(ambiguous&&/[^\dㅁㅠㅜㄴㅇㄱㅈㅊㅋㄹㅅㄲㅆㅡㅏㅗㄷㄸㅂ《『<>|\\%~]/u.test(ambiguous))continue;
  if(!ambiguous&&!rate)continue;
  if(!ambiguous&&!/^\/(?:분|초|시간)/.test(tail))continue;
  if(!rate&&/^\d+$/.test(ambiguous)&&!/(무게|질량|소금|부피|추를|칸에|저울)/.test(s))continue;
  if(!rate&&/^\d+$/.test(ambiguous)&&(!/g$/.test(unit)||!/^[0986]{1,2}$/.test(ambiguous)))continue;
  if(ambiguous===unit)continue;
  edits.push({a,b:a+ambiguous.length,unit});
 }
 for(const {a,b,unit} of edits.reverse()){
  const delta=unit.length-(b-a);
  ko.flags=ko.flags.flatMap(f=>f.end<=a?[f]:f.start>=b?[{...f,start:f.start+delta,end:f.end+delta}]:[]);
  ko.boxes=ko.boxes.flatMap(x=>{
   if(x.end<=a)return [x];
   if(x.start>=b)return [{...x,start:x.start+delta,end:x.end+delta}];
   if(x.start===a&&x.end===b)return [{...x,end:x.end+delta}];
   return []
  });
  ko.text=ko.text.slice(0,a)+unit+ko.text.slice(b);
 }
 return ko
}
async function readUnits35(ko,run,frame,signal){
 if(signal.aborted||!/\d[\d.,]*\s+(?:[^\s,가-힣]{0,4}\/(?:분|초|시간)|[0-9ㅁㅠㅜ《『<|\\%~])/.test(ko.text))return ko;
 try{
  await run('loadLanguage',{langs:[{code:'eng',data:unbase64(english)}],options:{cacheMethod:'none',lstmOnly:true,gzip:true}});
  await run('initialize',{langs:'eng',oem:1,config:{}});
  await run('setParameters',{params:{tessedit_pageseg_mode:'6',user_defined_dpi:'300'}});
  const image=new Uint8Array(await (await blobOf(frame.cv,'image/png')).arrayBuffer());
  if(frame.bands.length===1)await run('setParameters',{params:{tessedit_pageseg_mode:'7'}});
  const other=await run('recognize',{image,options:{},output:{text:true}});
  units35(ko,other.text||'');
  if(!signal.aborted&&/\d[\d.,]*\s+(?:[^a-zA-Z가-힣\s,]{0,4}\/(?:분|초|시간)|[0-9ㅁㅠㅜ《『<|\\%~])/.test(ko.text)){
   // A restricted pass can resolve a Latin unit attached to a Korean suffix.
   // It is never used to replace the Korean text or any number.
   await run('setParameters',{params:{tessedit_char_whitelist:' 0123456789.,/gkcm',tessedit_pageseg_mode:'6'}});
   const extra=await run('recognize',{image,options:{},output:{text:true}});
   units35(ko,extra.text||'');
  }
  return ko
 }catch(e){if(signal.aborted)throw e;return ko}
}