// From the creative science advisor, photo.js. Draw only on a separate transparent layer.
function validPhotoMark(o){
  return !!o&&['ok','miss','warn'].includes(o.tone)&&[o.x,o.y,o.w,o.h].every(Number.isFinite)&&
    o.x>=0&&o.y>=0&&o.w>0&&o.h>0&&o.x+o.w<=1.000011&&o.y+o.h<=1.000011;
}
// Paint from a clean frame every time. The preview is never fed back to the
// storage, rotation, crop, local OCR or opt-in server path.
export function overlayMarks(canvas,marks,source){
  const W=canvas.width,H=canvas.height,ctx=canvas.getContext('2d');
  const colors={miss:['#fc536f4d','#bd1735'],warn:['#ffc53f66','#914800'],ok:['#42c99640','#006445']};
  const list=[],labels=new Set();
  const ordered=marks.filter(validPhotoMark).sort((a,b)=>a.x-b.x);
  for(const m of ordered){
    const x=m.x*W,y=m.y*H,w=m.w*W,h=m.h*H;
    if(w<1||h<2)continue;
    const line=list.findLast(a=>a.tone===m.tone&&a.num===m.num&&
      Math.abs(a.y+a.h/2-y-h/2)<.36*Math.max(a.h,h)&&
      Math.min(a.h,h)>.45*Math.max(a.h,h)&&x<=a.x+a.w+.45*Math.max(a.h,h));
    if(line){
      line.w=Math.max(line.w,x+w-line.x);
      const top=Math.min(line.y,y);
      line.h=Math.max(line.y+line.h,y+h)-top;line.y=top;
    }else list.push({x,y,w,h,tone:m.tone,num:m.num});
  }
  ctx.save();
  ctx.lineCap='round';
  for(const {x,y,w,h,tone} of list){
    const [wash,ink]=colors[tone],pen=Math.min(h*.14,Math.max(1.5,W/360,h*.068));
    ctx.fillStyle=wash;ctx.fillRect(x-pen*.45,y-pen*.4,w+pen*.9,h+pen);
    ctx.lineWidth=pen;ctx.strokeStyle=ink;
    ctx.setLineDash(tone==='warn'?[pen*1.65,pen*1.65]:[]);
    const base=Math.min(H-pen*.6,y+h+pen*.65);
    ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x+w,base);ctx.stroke();
  }
  ctx.setLineDash([]);
  // Put numbers only in empty margins. A crowded line keeps its underline.
  list.sort((a,b)=>Math.abs(a.y-b.y)<Math.min(a.h,b.h)*.33?a.x-b.x:a.y-b.y);
  for(const {x,y,w,h,tone,num} of list){
    if(!Number.isInteger(num)||num<1||num>99||labels.has(num))continue;
    const r=Math.max(6,Math.min(Math.max(h*.38,W/55),h*.62,48));
    const candidates=[[x-1.4*r,y+h/2],[x+r,y-1.4*r],[x+w+1.4*r,y+h/2],[x+r,y+h+1.8*r]];
    for(const [cx,cy] of candidates){
      const px=Math.floor(cx-r),py=Math.floor(cy-r),d=Math.ceil(2*r)+1;
      if(px<0||py<0||px+d>W||py+d>H)continue;
      const img=source.getContext("2d").getImageData(px,py,d,d).data;
      let occupied=0;
      for(let i=0;i<img.length;i+=4)if((img[i]+img[i+1]+img[i+2])<585)occupied++;
      if(occupied>d*d*.017)continue;
      ctx.fillStyle=colors[tone][1];ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='white';ctx.font='bold '+r*(num>9?1.02:1.35)+'px sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(num),cx,cy+r*.05);
      labels.add(num);break;
    }
  }
  ctx.restore();
}
