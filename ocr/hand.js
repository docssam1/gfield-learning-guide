import { combine } from './vote.js';
// Local adaptation of the creative science advisor's line recognizer.
// No requests to an OCR service. Model inputs are cropped rows of the current canvas.
import {ort,wasm,model,dictionary} from './hand-data.js';

async function unpack(b64){
 const stream=new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))]).stream();
 return new Uint8Array(await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
function lines(input,gain){
 const W=input.width,H=input.height,src=input.getContext('2d').getImageData(0,0,W,H).data;
 const g=new Uint8ClampedArray(W*H),stride=W+1,sums=new Uint32Array(stride*(H+1));
 for(let y=0;y<H;y++){
  let acc=0;
  for(let x=0;x<W;x++){
   const i=y*W+x;
   g[i]=.299*src[4*i]+.587*src[4*i+1]+.114*src[4*i+2];
   acc+=g[i];sums[(y+1)*stride+x+1]=sums[y*stride+x+1]+acc;
  }
 }
 const r=Math.max(9,Math.round(W/45)),rows=[],gap=Math.max(2,Math.min(5,Math.floor(W/200))),edge=Math.max(2,Math.round(W*.012)),density=[];
 for(let y=0;y<H;y++){
  let a=W,b=0,n=0;
  for(let x=0;x<W;x++){
   const l=Math.max(0,x-r),t=Math.max(0,y-r),u=Math.min(W,x+r+1),v=Math.min(H,y+r+1);
   const bg=(sums[v*stride+u]-sums[t*stride+u]-sums[v*stride+l]+sums[t*stride+l])/((u-l)*(v-t));
   const j=y*W+x;g[j]=(250*g[j]/Math.max(bg,45)-128)*gain/100+128;
   if(g[j]<194&&x>=edge&&x<W-edge){a=Math.min(x,a);b=x+1;n++}
  }
  density.push(n);
  if(n<Math.max(5,Math.floor(W/90))||n>.86*W)continue;
  const prev=rows.at(-1);
  if(prev&&y-prev.end<=gap){prev.end=y+1;prev.x=Math.min(a,prev.x);prev.b=Math.max(b,prev.b)}
  else rows.push({x:a,y,b,end:y+1});
 }
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const ctx=cv.getContext('2d'),im=ctx.createImageData(W,H);
 for(let i=0;i<g.length;i++){im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=g[i];im.data[i*4+3]=255}
 ctx.putImageData(im,0,0);
 let spans=rows.filter(row=>row.end-row.y>=5&&row.b-row.x>=6);
 if(!spans.length)spans=[{x:0,y:0,b:W,end:H}];
 // An uneven baseline can join adjacent lines. Split only across a clear valley.
 function separate(row){
  const h=row.end-row.y;
  if(h<38||h<.053*W)return [row];
  const min=Math.max(15,Math.floor(h*.24));
  let best=-1,bestRatio=.19;
  for(let y=row.y+min;y<row.end-min;y++){
   const top=Math.max(...density.slice(row.y,y-2)),bottom=Math.max(...density.slice(y+2,row.end));
   const ratio=(density[y-1]+2*density[y]+density[y+1])/(4*Math.min(top,bottom));
   if(ratio<bestRatio){bestRatio=ratio;best=y}
  }
  if(best<0)return [row];
  return [...separate({...row,end:best}),...separate({...row,y:best})];
 }
 spans=spans.flatMap(separate);
 if(spans.length===1&&W/H>2.3&&W/H<6&&spans[0].end-spans[0].y>.8*H){
  // A boxed short answer often has an outer frame on all four sides.
  const vertical=x=>{let n=0;for(let y=0;y<H;y++)if(g[y*W+x]<170)n++;return n};
  const margins=Array.from({length:W},(_,i)=>i).filter(x=>vertical(x)>H*.35);
  const left=margins.filter(x=>x<W*.17).at(-1),right=margins.find(x=>x>W*.8);
  if(left!=null&&right!=null)spans=[{x:left+4,b:right-4,y:Math.round(H*.14),end:Math.round(H*.83)}];
 }
 if(spans.length>16)throw Error('crop');
 return spans.map(row=>{
  const w=row.b-row.x,h=row.end-row.y;
  const profiles=[[1,1/9,1],[1.30,.11,1],[1.35,.17,2],[1.28,.11,2.4],[1.60,.11,2.4]];
  const views=profiles.map(([scale,margin,contrast])=>{
   const pad=Math.max(2,Math.round(h*margin));
   const width=Math.max(16,Math.min(1800,Math.round((w+2*pad)*scale*48/(h+2*pad))));
   const line=document.createElement('canvas');line.width=width;line.height=48;
   const c=line.getContext('2d');c.fillStyle='white';c.fillRect(0,0,width,48);
   c.imageSmoothingQuality='high';const dx=pad*width/(w+2*pad),dy=pad*48/(h+2*pad);
   c.drawImage(cv,row.x,row.y,w,h,dx,dy,width-2*dx,48-2*dy);
   const pixels=c.getImageData(0,0,width,48).data;
   const data=Uint8Array.from({length:width*48},(_,i)=>Math.max(0,255-(255-pixels[i*4])*contrast));
   return {width,data};
  });
  return {views,x:row.x/W,y:row.y/H,w:w/W,h:h/H};
 });
}
function recognize(){
 self.onmessage=async({data:{weights,wasm,rows,dict}})=>{
  try{
   self.fetch=async path=>{
    if(!String(path).endsWith('ort-wasm-simd.wasm'))throw Error('offline');
    return new Response(wasm,{headers:{'Content-Type':'application/wasm'}});
   };
   self.ort.env.wasm.numThreads=1;self.ort.env.wasm.simd=true;
   self.ort.env.wasm.wasmPaths='offline/';
   const session=await self.ort.InferenceSession.create(weights,{executionProviders:['wasm'],logSeverityLevel:3});
   let text='';const boxes=[],flags=[];
   for(const [k,row] of rows.entries()){
    const readings=[];
    for(const {data,width} of row.views){
    const w=Math.max(320,width),n=48*w,values=new Float32Array(n*3);
    for(let y=0;y<48;y++)for(let x=0;x<width;x++){
     const j=y*w+x;values[j]=values[n+j]=values[2*n+j]=data[y*width+x]/127.5-1;
    }
    const tensor=new self.ort.Tensor('float32',values,[1,3,48,w]);
    const res=(await session.run({[session.inputNames[0]]:tensor}))[session.outputNames[0]];
    const N=res.dims[2],tokens=[];let prev=-1;
    if(N!==dict.length)throw Error('alphabet');
    for(let a=0;a<res.data.length;a+=N){
     let top=0;
     for(let b=1;b<N;b++)if(res.data[a+b]>res.data[a+top])top=b;
     const prob=res.data[a+top];
     if(top&&(top!==prev||prob>tokens.at(-1).prob)){
      const alt=[];
      if(prob<.97)for(let b=1;b<N;b++)if(b!==top&&res.data[a+b]>.02)alt.push([dict[b],res.data[a+b]]);
      if(top===prev)tokens.pop();
      tokens.push({char:dict[top],prob,alt});
     }
     prev=top;
    }
    readings.push(tokens);
    postMessage({pct:Math.max(1,Math.round(100*(k+readings.length/row.views.length)/rows.length))});
    }
    const combined=combine(readings);
    if(combined.text){
     if(text)text+='\n';
     const {x,y,w,h}=row;
     boxes.push({row:true,x,y,w,h,start:text.length,end:text.length+combined.text.length});
     for(const f of combined.flags)flags.push({...f,start:f.start+text.length,end:f.end+text.length});
     text+=combined.text;
    }
   }
   // Only measured ink bands, never infer individual letter positions from CTC.
   postMessage({text,boxes,flags});
  }catch(e){postMessage({error:String(e.message).slice(0,130)})}
 };
}
export async function handwriting(canvas,gain,progress,signal){
 const rows=lines(canvas,gain);
 const [script,wasmBytes,weights]=await Promise.all([unpack(ort),unpack(wasm),unpack(model)]);
 if(signal.aborted)throw Error('aborted');
 const url=URL.createObjectURL(new Blob([script,'\n;const combine=',combine.toString(),';(',recognize.toString(),')();'],{type:'text/javascript'}));
 let worker,timer;
 try{
  worker=new Worker(url);
  return await new Promise((resolve,reject)=>{
   signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true});
   timer=setTimeout(()=>reject(Error('timeout')),60000);
   worker.onerror=e=>reject(Error(e.message));
   worker.onmessage=({data})=>data.error?reject(Error(data.error)):data.pct?progress(data.pct):resolve(data);
   worker.postMessage({weights,wasm:wasmBytes,dict:dictionary,rows},[weights.buffer,wasmBytes.buffer]);
  });
 }finally{worker?.terminate();clearTimeout(timer);URL.revokeObjectURL(url)}
}