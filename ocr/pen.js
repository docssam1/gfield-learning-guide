import {warmingLosses} from '../warming.js';
// The recognition pass measures whole lines. A small edit can keep a line
// anchored, but never interpolate individual letter positions after a change.
const compact=s=>s.replace(/[\s.,!?。]/g,'');
function sameLine(a,b){
 a=compact(a);b=compact(b);
 if(a===b)return !!a;
 if(a.length<7||a.length!==b.length)return false;
 let diff=0;
 for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff++;
 return diff<=Math.min(2,Math.floor(a.length/7));
}
function comment(id,text,ok){
 if(id==='S4-10'){
  if(/해수면|바다 높이|침수/.test(text))return ok?'해안이 잠기는 이유를 잘 썼어!':'왜 높아질까? 해안은 어떻게 될까?';
  if(/북극곰|펭귄|서식지/.test(text))return ok?'원인과 결과를 잘 이었어!':'어떤 어려움이 생길까?';
  if(/햇빛|태양빛/.test(text))return ok?'햇빛 흡수와 기온을 연결했어!':'기온은 어떻게 될까?';
  if(/우주|대기|지구의 열/.test(text))return ok?'열이 덜 빠져나가는 게 핵심!':'열은 어디에 머물까?';
  if(/이산화|온실/.test(text))return ok?'양의 변화까지 썼어!':'양은 어떻게 변했을까?';
 }
 return ok?'근거가 분명해!':'이 부분을 다시 확인하자';
}
export function paperRows(id,geometry,text,criteria){
 const orig=[...geometry.text.matchAll(/[^\r\n]+/g)],now=[...text.matchAll(/[^\r\n]+/g)];
 if(orig.length!==now.length||orig.length>80)return [];
 const rows=[],seen=new Set();
 const losses=id==='S4-10'?warmingLosses(text,criteria):[];
 for(const [i,m] of orig.entries()){
  const value=now[i][0];
  if(!sameLine(m[0],value))continue;
  if(m[0]!==value&&orig.some((other,k)=>k!==i&&sameLine(other[0],value)))continue;
  const parts=geometry.boxes.filter(b=>b.start>=m.index&&b.end<=m.index+m[0].length);
  if(!parts.length)continue;
  const hand=parts[0].row;
  if(!hand&&(m[0]!==value||parts.reduce((n,b)=>n+b.end-b.start,0)<.62*compact(value).length))continue;
  const x=Math.min(...parts.map(p=>p.x)),y=Math.min(...parts.map(p=>p.y));
  const w=Math.max(...parts.map(p=>p.x+p.w))-x,h=Math.max(...parts.map(p=>p.y+p.h))-y;
  if(!(w>0&&h>0&&x>=0&&y>=0&&x+w<=1.001&&y+h<=1.001))continue;
  let points=0,rest=value;
  for(const [k,c] of criteria.entries()){
   if(!c.earned||!c.evidence||!value.includes(c.evidence)||seen.has(k))continue;
   if(text.indexOf(c.evidence)!==text.lastIndexOf(c.evidence))continue;
   points+=c.earned;seen.add(k);rest=rest.replace(c.evidence,'');
  }
  const partial=!!points&&/[가-힣a-z0-9]{2,}/i.test(compact(rest));
  const upper=geometry.boxes.reduce((v,p)=>p.end<=m.index?Math.max(v,p.y+p.h):v,0);
  const lower=geometry.boxes.reduce((v,p)=>p.start>=m.index+m[0].length?Math.min(v,p.y):v,1);
  const error=!points&&losses.find(l=>compact(l.line)===compact(value));
  rows.push({x,y,w,h,upper,lower,points,partial,loss:error?.points,comment:error?error.note:partial?'나머지 표현도 확인하자':comment(id,value,!!points)});
 }
 return rows;
}

// Write only our own short feedback, never student-provided markup. Keep the
// pencil strokes visible. If space is tight omit notes before reducing legibility.
export function penLayer(rows,width,height,lines=true){
 if(!rows.length)return '';
 const items=[];
 const focusOnErrors=rows.some(r=>r.loss);
 for(const [i,r] of rows.entries()){
  if(focusOnErrors&&r.points&&!r.partial)continue;
  const x=r.x*width,y=r.y*height,w=r.w*width,h=r.h*height;
  const color=r.loss?'#bd1233':r.points?'#c31e35':'#a84209';
  const prev=rows[i-1],next=rows[i+1],bottom=height*(r.lower??next?.y??1);
  const gap=Math.min(h*1.4,y-height*(r.upper??(prev?prev.y+prev.h:0))),base=y+h,weight=Math.min(width*.003,h*.066);
  if(lines&&bottom-base>weight*2){
   const l=(r.focus?.[0]??r.x)*width,d=(r.focus?.[1]??r.w)*width;
   const by=base+Math.min(weight*1.15,(bottom-base)*.25);
   const path=r.points&&!r.partial?`M${l} ${by} q${d*.46} ${-weight*.85} ${d} 0`:`M${l} ${by} h${d}`;
   items.push(`<path d="${path}" fill="none" stroke="${color}" stroke-width="${weight}" stroke-linecap="round" ${!r.points||r.partial?'stroke-dasharray="'+weight*2+' '+weight*1.8+'"':''}/>`);
   if(r.points&&x>weight*5)items.push(`<path d="M${x-weight*4.7} ${y+h*.48} l${weight*1.8} ${h*.23} l${weight*3.1} ${-h*.55}" fill="none" stroke="${color}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  const size=Math.min(gap*.76,h*.76,width*.037,width*.95/(r.comment.length+6));
  if(size<width*.018||size<5)continue;
  const note=r.comment+(r.points?'   +'+r.points+'점':r.loss?'  −'+r.loss+'점':'');
  const at=r.at??(i%2?.68:.36);
  const mid=Math.max(.5*size*note.length,Math.min(width-.5*size*note.length,at*width));
  if(size*note.length>width*.98)continue;
  const cy=y-gap*.42;
  items.push(`<text x="${mid}" y="${cy}" font-size="${size}" fill="${color}" stroke="${color}" stroke-width="${size*.009}" dominant-baseline="central" text-anchor="middle">${note}</text>`);
 }
 return items.length?`<svg class="oc-pen" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${items.join('')}</svg>`:'';
}


// Manually located ONLY on the fixed example sheet. Never reuse on a learner's photo.
export function workedLayer(losses){
 const sea=losses.find(l=>l.title==='해수면의 변화'),sun=losses.find(l=>l.title==='햇빛 흡수량의 변화');
 if(!sea||!sun)return '';
 return `<svg class="oc-pen" viewBox="0 0 1402 1122" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <g stroke="#c41130" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round">
 <path d="M1020 684 Q1180 675 1370 679 M1030 694 Q1190 686 1312 691"/>
 <path d="M822 500 Q937 491 1038 534 l-13 -22 M1038 534 l-27 1"/>
 <path d="M1058 950 C957 924 956 1101 1032 1097 C1112 1099 1103 956 1054 945 Q1038 939 1016 948"/>
 <path d="M873 913 Q954 898 1000 943 l-7 -23 M1000 943 l-24 -1"/>
 </g>
 <g fill="#c41130" stroke="#c41130" stroke-width="1" font-size="60">
 <text x="76" y="523">녹은 물이 바다로 들어가니 높아져!  −${sea.points}점</text>
 <text x="78" y="929">바다는 얼음보다 햇빛을 더 많이 흡수해!  −${sun.points}점</text>
 </g></svg>`;
}
