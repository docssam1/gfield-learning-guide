import {pitfalls} from './checks.mjs?v=8';
import guides from './item-guides.mjs?v=8';
import {corrections} from './corrections.mjs?v=11';
import {buildRoadmap,renderRoadmap,art} from './roadmap.mjs?v=11';
import {routes,routeTable} from './science-paths.mjs?v=8';
const e=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const brand='안쌤 영재교육 수학 과학 온라인 학습 진단';
const title={M:'수학',S:'과학'};
const total=(a,k)=>a.reduce((n,v)=>n+v[k],0);
const box=(t,body,c='')=>`<div class="adviceBox ${c}"><strong>${t}</strong><p>${body}</p></div>`;
const two=(...v)=>'<div class="columns">'+v.join('')+'</div>';
const table=(heads,rows,cl='')=>`<div class="tableScroll"><table class="${cl}"><thead><tr>${heads.map(v=>'<th>'+v+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
function graph(a,s){
 const x=i=>35+580*i/(a.length-1),y=v=>101-v*.8;
 const pts=a.map((q,i)=>[x(i),y(q.score*100/q.max)]);
 return `<div class="trace"><strong>${title[s]}　문항별 득점률</strong><svg viewBox="0 0 640 132" role="img" aria-label="${title[s]} 문항별 득점률. 아래 문항표에서 각 점수를 확인하세요.">
 ${[0,50,100].map(v=>`<path d="M35 ${y(v)}H615" stroke="#d7e4fa"/><text x="0" y="${y(v)+4}">${v}</text>`).join('')}
 <polyline points="${pts.join(' ')}" fill="none" stroke="${s==='M'?'#245eea':'#008576'}" stroke-width="2.5"/>
 ${a.map((q,i)=>`<circle cx="${x(i)}" cy="${pts[i][1]}" r="4.6" fill="${q.blank?'#8896aa':lostPoints(q)>0?'#e24438':q.pending?'#a06b00':'#0b437c'}"><title>${q.n}번 · ${q.blank?'빈칸':q.score+'/'+q.max+'점'}</title></circle><text x="${x(i)}" y="123" text-anchor="middle">${q.n}</text>`).join('')}</svg></div>`;
}
function group(a,k){
 const sums=new Map();
 for(const q of a)if(!q.blank)for(const name of [q[k]].flat()){
  const v=sums.get(name)||{name,score:0,max:0,loss:[]};
  v.score+=q.score;v.max+=q.max;if(q.score<q.max)v.loss.push(q.n);sums.set(name,v);
 }
 return [...sums.values()];
}
function bars(a,k){
 return '<div class="stats">'+(group(a,k).map(({name,score,max})=>`<div><span>${e(name)}</span><i style="--w:${100*score/max}%"></i><b>${score} / ${max}</b></div>`).join('')||'입력된 답이 없습니다.')+'</div>';
}
const panel=a=>two('<div><h3>내용 영역</h3>'+bars(a,'area')+'</div>','<div><h3>행동 발달 · 역량</h3>'+bars(a,'caps')+'</div>');
const ordered=(a,k)=>group(a,k).sort((u,v)=>u.score/u.max-v.score/v.max||v.max-u.max);
const lostPoints=q=>q.max-q.score-total((q.r.criteria||[]).filter(c=>c.pending),'max');
const errors=a=>a.filter(q=>!q.blank&&lostPoints(q)>0);
const numbers=qs=>qs.map(q=>q.n).join('·')+'번';
const question=q=>title[q.id[0]]+' '+q.n+'번';
function insight(a){
 const correct=a.filter(q=>!q.blank&&!q.pending&&q.score===q.max);
 const strong=ordered(a,'area').reverse().find(v=>correct.some(q=>q.area===v.name));
 const solved=correct.find(q=>q.area===strong?.name);
 const high=solved?e(strong.name)+' '+strong.score+'/'+strong.max+'점<br>'+solved.n+'번 ‘'+e(solved.type)+'’ 문제를 맞혔습니다.':
  a.some(q=>q.score>0)?'부분 점수를 받은 답은 서술형 첨삭에서 확인할 수 있습니다.':'아직 이 과목에서 정답으로 확인된 문항이 없습니다.';
 const wrong=errors(a),empty=a.filter(q=>q.blank),wait=a.filter(q=>q.pending);
 const low=wrong.length?numbers(wrong)+'에서 총 '+wrong.reduce((n,q)=>n+lostPoints(q),0)+'점이 깎였습니다.':
  empty.length?numbers(empty)+'에 답을 쓰지 않았습니다.':wait.length?numbers(wait)+'의 배점을 선생님과 확인해 주세요.':'모든 문제를 맞혔습니다.';
 return [high,low];
}
function reviewPrompt(q){
 if(!q)return ['아이에게 물어보세요','“제일 오래 생각한 문제는 몇 번이야? 어떻게 풀었는지 보여 줄래?”'];
 if(q.blank)return [question(q)+'에 답을 쓰지 않았습니다','“이 문제에서 무엇을 구하라고 했어?” 아이가 읽어 본 뒤, 풀다가 막힌 곳이 있었는지 물어보세요.'];
 if(lostPoints(q)<=0)return [question(q)+' 채점 확인','채점 기준을 더 확인해야 하는 부분이 있습니다. 아직 감점으로 계산하지 않았습니다.'];
 if(q.id==='M1-14')return ['과녁 그림을 보며 물어보세요',q.answer.includes('6')?'“첫 번째 화살이 1점에 맞았어. 두 번째 점수에 따라 합은 어떻게 달라질까?”':'“첫 번째 화살이 3점에 맞았어. 두 번째도 3점에 맞으면 모두 몇 점일까?” 처음에 고른 점수와 비교해 보세요.'];
 if(q.id==='M1-15')return ['지도에서 길을 짚어 보세요','“진우를 만난 뒤 해라에게 가는 길이 또 있을까?” 한 번 지난 곳은 다시 지날 수 없어요.'];
 if(q.kind==='essay')return [question(q)+' 서술형','점수를 받지 못한 부분을 아래 첨삭에서 찾아보세요. 고쳐 쓴 답에는 문제에서 요구한 내용이 모두 들어 있나요?'];
 return [question(q)+' 다시 풀기',e(q.action)];
}
function matrix(a){
 return table(['번호','학년 · 단원','문제 유형','평가 역량','득점'],a.map(q=>[q.n,'초'+q.grade+' '+e(q.unit),e(q.type),e(q.proc),q.blank?'빈칸':q.score===q.max?q.score+' / '+q.max:'<em>'+q.score+' / '+q.max+(q.pending?'*':'')+'</em>']),'items');
}
function explain(q){
 if(q.id==='M1-14'){
  const picked=q.answer.match(/\d+/g)?.map(Number)||[];
  const outside=picked.filter(n=>n<2||n>6);
  if(outside.length)return outside.join('점, ')+'점은 두 번 쏴서 얻을 수 없습니다. 두 번 다 1점에 맞힐 때와 두 번 다 3점에 맞힐 때의 합을 비교해 보세요.';
  if(!picked.includes(6))return '고른 점수에 6점이 빠졌습니다. 두 번 모두 3점에 맞히면 3 + 3 = 6점입니다.';
  if(!picked.includes(2))return '고른 점수에 2점이 빠졌습니다. 두 번 모두 1점에 맞힐 수 있습니다.';
 }
 if(q.id==='M1-15')return '종아가 진우를 만나러 가는 길을 하나 정한 뒤, 진우가 있는 곳에서 해라에게 가는 길을 모두 찾아보세요.';
 if(q.id==='S1-07')return (/[③3]/.test(q.answer)?'③에서는 태양이 움직여서 낮과 밤이 생긴다고 했습니다. 실제로는 지구가 자전하면서 ':'지구가 자전하면서 ')+'우리가 사는 곳이 태양을 향하면 낮이 되고 반대쪽으로 돌아가면 밤이 됩니다. 지구가 더 빨리 돌면 낮과 밤은 모두 짧아집니다.';
 const [key,n]=q.id.split('-');
 return pitfalls[key][Number(n)-1];
}
function errorCard(q){
 const reasons=q.r.notes||[];
 const notes=reasons.length&&reasons.every(n=>n.includes('해당 영역에서 맞힌 보기 없음'))
  ?'고른 보기 중 정답이 없어 이 문제에서 점수를 받지 못했습니다.'
  :reasons.map(n=>e(n.replace(/^등록 정답\s*/,'정답　').replace(/해당 영역에서 맞힌 보기 없음.*$/,'이 영역에서 맞힌 보기가 없습니다.'))).join('<br>');
 const loss=lostPoints(q);
 return `<div class="mistake"><h3>${q.n}번　${e(q.type)}<em>${q.score} / ${q.max}점</em></h3>
 <div class="mistakeLine"><b>내 답　${e(q.answer)}</b>　${e(q.area)} · ${e(q.proc)}　−${loss}점</div>
 ${notes?'<p>'+notes+'</p>':''}<p>${explain(q)}</p><p class="retry"><b>다시 풀 때　</b>${e(q.action)}</p></div>`;
}
function highlighted(text,r,fixes){
 const bits=[];
 const add=(s,cls,last=false)=>{
  const i=!s?-1:last?text.lastIndexOf(s):text.indexOf(s);
  if(i>=0)bits.push([i,i+s.length,cls]);
 };
 for(const c of r.criteria)if(c.earned)add(c.evidence,'credit');
 for(const f of fixes)add(f.line,'loss',true);
 let out='',at=0;
 for(const [i,j,cls] of bits.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){
  if(i<at)continue;out+=e(text.slice(at,i))+'<mark class="'+cls+'">'+e(text.slice(i,j))+'</mark>';at=j;
 }
 return out+e(text.slice(at));
}
function essay(q){
 const {r,id}=q,text=q.answer.trim(),fixes=corrections(id,text,r);
 const pending=r.criteria.filter(c=>c.pending);
 const normalize=s=>e(s.replace(/^임시안 · /,''));
 const rubric=r.criteria.map(c=>`<div class="criterion ${c.pending?'wait':c.earned===c.max?'yes':'no'}"><b>${c.pending?'확인':c.earned===c.max?'+'+c.earned+'점':'−'+(c.max-c.earned)+'점'}</b><span>${normalize(c.label)}</span></div>`).join('');
 return `<div class="review ${r.criteria.length>=8||fixes.length>=4?'dense':''}">
 <header><strong>내 답안　·　${e(q.unit)}</strong><b>${q.score} / ${q.max}점</b></header>
 <div data-ink="${id}"></div><blockquote>${highlighted(text,r,fixes)}</blockquote>
 <div class="criteria">${rubric}</div>
 ${pending.length?box('선생님 확인 필요','세부 기준이 없는 '+total(pending,'max')+'점은 자동 점수에 포함하지 않았습니다. 아래 감점과 구분해 주세요.'):''}
 ${fixes.map(f=>`<div class="feedback"><strong>${f.line?'“'+e(f.line)+'”':normalize(r.criteria[f.index].label).replace(/[①-⑩]$/,'')}${f.ids.length>1?' · 관련 '+f.ids.length+'항목 합계':''}　−${f.loss}점</strong><p>${e(f.reason)}</p>${f.example?'<p class="replacement"><b>고쳐 쓰는 예　</b>'+e(f.example)+'</p>':''}</div>`).join('')}
 ${!fixes.length?box(pending.length?'채점한 부분은 모두 맞았습니다':'모두 맞혔습니다',e(q.action),'mint'):''}
 ${(id==='S6-09'||id==='S1-10'||r.criteria.some(c=>c.label.startsWith('임시안')))?'<p class="fine">세부 배점은 잠정 기준입니다. 표현이 달라도 같은 뜻이라면 선생님과 확인하세요.</p>':''}
 </div>`;
}
export function report({g,meta,marks,prefs,basic,deep,graded,spec,submitted,btn}){
 const input=[g,meta,marks,prefs,basic,deep],plan=buildRoadmap(...input),{route,suggestion}=plan;
 const rows=s=>meta[s+g].items.map(([max,area,caps,unit,proc],i)=>{
  const {id,kind}=spec(s,i),[grade,topic,action]=guides[id],r=graded[s][i];
  const type=({'M1-14':'과녁에 두 번 맞혀 얻을 수 있는 점수 찾기','M1-15':'진우를 거쳐 해라에게 가는 길 세기','S1-07':'낮과 밤이 바뀌는 이유와 하루의 길이','S1-09':'건강하게 스마트폰을 사용하는 방법','S1-10':'에너지를 아끼는 방법과 얻는 방법'})[id]||topic;
  return {n:i+1,grade,id,kind,max,area,caps,unit,proc,type,action,score:r.score,blank:r.blank,pending:r.criteria?.some(c=>c.pending),r,answer:submitted(s,i)};
 });
 const M=rows('M'),S=rows('S'),all=M.concat(S),sw=S.slice(8),answers=sw.filter(q=>!q.blank);
 const overview=a=>{
  const lost=errors(a),counts=[['정답',a.filter(q=>!q.blank&&!q.pending&&q.score===q.max)],['오답',lost.filter(q=>q.score===0)],['부분 점수',lost.filter(q=>q.score>0)],['빈칸',a.filter(q=>q.blank)]];
  return counts.filter(([,qs])=>qs.length).map(([name,qs])=>name+' '+qs.length+'문항').join(' · ');
 };
 const missed=all.filter(q=>q.blank);
 const alerts=all.filter(q=>q.r.warning||q.pending).map(q=>title[q.id[0]]+' '+q.n+'번　'+(q.pending?'배점 중 '+total(q.r.criteria.filter(c=>c.pending),'max')+'점은 확인이 필요합니다.':e(q.r.warning)));
 const subject=s=>s==='M'?M:S;
 const summary=s=>`<div class="adviceBox ${s==='M'?'':'mint'}"><strong>${title[s]}　<b>${total(subject(s),'score')} / 100점</b></strong><p>${s==='M'?overview(M):'선택형 '+total(S.slice(0,8),'score')+' / '+total(S.slice(0,8),'max')+'점 · 서술형 '+total(sw,'score')+' / '+total(sw,'max')+'점'}</p></div>`;
 const wrong=errors(all),focus=wrong[0]||missed[0]||all.find(q=>q.pending);
 const label='수학 '+total(M,'score')+'점　·　과학 '+total(S,'score')+'점'+(all.some(q=>q.pending)?' (일부 배점 확인 필요)':'');
 const sub=focus?.id==='M1-14'&&!focus.blank?'수학 14번 과녁 문제　'+explain(focus):
  wrong.length?question(focus)+'부터 살펴보세요.　'+e(focus.type):
  missed.length?'답을 쓰지 않은 문제는 '+missed.length+'개입니다.':focus?'서술형 일부는 선생님의 확인이 필요합니다.':'수학과 과학의 모든 문항을 맞혔습니다.';
 const date=t=>Math.floor(t/12)+'. '+String(t%12+1).padStart(2,'0');
 const stamp=date(plan.months[0]);
 const info=(plan.region||'')+'　초'+g+' 시험지';
 const pages=[];
 function add(label,heading,sub,body,cl=''){pages.push({label,heading,sub,body,cl})}
 add('한 장 요약','수학·과학 채점 결과',sub,
 `<div class="columns report">${summary('M')}${summary('S')}</div>${alerts.length?'<p class="notice8">'+alerts.join(' · ')+'</p>':''}`+
 graph(M,'M')+graph(S,'S')+'<h3>과목별로 살펴보기</h3>'+
 table(['과목','잘 푼 문제','채점 결과'],[['수학',...insight(M)],['과학',...insight(S)]],'findings')+
 box(...reviewPrompt(focus),'mint')+
 '<p class="fine">가로축은 문항 번호, 세로축은 배점 대비 득점률(%)입니다. 빨간 점은 감점, 회색 점은 빈칸입니다.'+(all.some(q=>q.pending)?' 황토색은 채점이 끝나지 않은 문항입니다.':'')+' 빈칸은 총점에서 0점이며 영역·역량별 집계에서는 제외됩니다. 한 문항이 여러 역량에 포함될 수 있습니다.</p>','summary8');
 function mistakes(s){
  const a=subject(s),lost=errors(a).filter(q=>q.kind!=='essay'),empty=a.filter(q=>q.blank);
  const first=lost[0],weak=ordered(a.filter(q=>!q.pending),'caps')[0];
  const body=panel(a)+(weak?.loss.length?'<p class="under">'+e(weak.name)+' 평가 문항 중 '+weak.loss.join('·')+'번에서 감점됐습니다.</p>':'');
  const note=[empty.length?'답을 쓰지 않은 문제　'+numbers(empty):'',a.some(q=>Array.isArray(q.caps)&&q.caps.length>1&&lostPoints(q)>0&&!q.blank)?'한 문제가 여러 역량에 포함되더라도 총점에서는 한 번만 감점합니다.':''].filter(Boolean).join('　');
  add(title[s]+' · 영역과 역량',title[s]+' 영역별 결과와 풀이',overview(a)+(a.some(q=>q.pending)?' · 확인 필요 '+a.filter(q=>q.pending).length+'문항':''),body+
   (first?lost.slice(0,2).map(errorCard).join(''):box(empty.length?'빈칸부터 확인합니다':errors(a).length?'서술형에서 보완할 점':'마지막 문제를 다시 살펴보세요',e((empty[0]||errors(a)[0]||a.at(-1)).action),'mint'))+
   (note?'<p class="fine">'+note+'</p>':''),'analysis8');
  for(let i=2;i<lost.length;i+=3)add(title[s]+' · 오답 분석','오답과 풀이 방법',lost.slice(i,i+3).map(q=>q.n+'번').join(' · '),lost.slice(i,i+3).map(errorCard).join(''),'mistakes8');
  const repeated=ordered(a.filter(q=>!q.pending),'area').find(v=>v.loss.length>1);
  const example=a.find(q=>q.area===repeated?.name&&!q.blank&&q.score<q.max);
  add(title[s]+' · 문항별 분석',title[s]+' '+a.length+'문항 한눈에 보기','빨간색은 부분점수 또는 오답입니다. 별표는 세부 배점 확인이 필요한 문항입니다.',
   matrix(a)+box(repeated?e(repeated.name)+'　'+repeated.loss.join('·')+'번 다시 풀기':'다음에 확인할 것',e((example||first||empty[0]||a.at(-1)).action),'mint')+
   (s==='S'?'<p class="fine">서술형은 입력한 문장에서 확인한 근거를 기준으로 채점합니다. 같은 뜻의 다른 표현이나 그림은 선생님과 확인하세요.</p>':''),'matrix8');
 }
 mistakes('M');mistakes('S');
 if(answers.length)answers.forEach(q=>add('과학 서술형 '+q.n+'번',q.type,'초록색은 점수를 받은 부분입니다.'+(lostPoints(q)>0?' 아래에 감점 이유와 고쳐 쓴 예를 정리했습니다.':''),essay(q),'essay8'));
 else add('과학 서술형','서술형 답안을 입력하지 않았습니다.','빈칸은 0점으로 계산하며 오답 원인을 추정하지 않습니다.',sw.map(q=>box(q.n+'번　'+q.type,e(q.action))).join(''),'essay8');
 const targets=['교과','연산','사고력',plan.grades[0]<3?'실험 과학':'교과 과학'];
 const shelf=targets.map(k=>[k,plan.rows[k].find(t=>t&&!/복습|총정리|보완/.test(t))||plan.rows[k].find(Boolean)]);
 const scienceTip=plan.grades[0]<3?'실험하기 전에 결과를 예상해 보세요. 실험이 끝나면 예상과 달랐던 점을 아이가 직접 말해 보도록 해 주세요.':plan.science.reason;
 const actions=[plan.perf.math.schoolReason,plan.school.a.note,plan.perf.math.thinkingReason,scienceTip];
 add('학습 설계','다음 교재와 시작 시기','입력하신 교재 진도와 이번 시험 결과를 바탕으로 다음에 공부할 책을 골랐습니다.',
 '<div class="shelf">'+shelf.map(([k,t])=>`<div><b>${k}</b>${t?art(t):'학기 확인'}</div>`).join('')+'</div>'+
 table(['과정','시작 시기','교재와 학습 방법'],shelf.map(([k,t],i)=>[k,t?date(plan.months[plan.rows[k].indexOf(t)]):'확인',e(actions[i])]),'findings bookStart')+
 box('사고력 학습과 도전 시기',e(plan.goal))+
 box('과학　'+routes[route].title,routes[route].gate,'mint'),'books8');
 const path=routes[route];
 add('과학 · 목표별 로드맵',path.title,path.base,
 `<div class="routeChoices">${Object.entries(routes).map(([key,r])=>`<button type="button" data-act="route:${key}" aria-pressed="${key===route}">${r.title}${key===suggestion.key?' · 추천':''}</button>`).join('')}</div>`+
 box('진단 추천　'+routes[suggestion.key].title,suggestion.why+(route===suggestion.key?'':' 현재는 비교용으로 선택한 과정입니다.'))+routeTable(path)+
 box('다음 과정으로 넘어갈 때',path.gate,'mint')+box('과학 문제를 다시 풀 때',e((errors(S)[0]||S.find(q=>q.blank)||S.at(-1)).action))+
 '<p class="fine">안쌤 교재와 로드맵을 바탕으로 구성한 상담용 권장안입니다. 학교 수업과 겹치는 범위는 한 번만 공부합니다. 지원 학년과 모집 일정은 지역별 공고를 확인하세요.</p><a class="pathsFile" href="science-paths.pdf" target="_blank" rel="noopener">과학 네 과정 비교표 PDF ↗</a> <a class="pathsFile" href="grade4-science-36.pdf" target="_blank" rel="noopener">초4 월별 3년 예시 PDF ↗</a>','path8');
 const cover=`<div class="rpage cover8"><div class="rhead"><b>안쌤 영재교육</b><span>${info}</span></div><div class="eyebrow">${stamp}　학부모 상담용</div><h1>안쌤 영재교육<br>수학 과학<br><span>온라인 학습 진단</span></h1><img src="images/teacher.png" alt=""><div class="headline8">${label}</div><div class="coverList"><div>01　 수학·과학 한 장 요약과 문항별 분석</div><div>02　 과학 서술형 첨삭과 교정 예시</div><div>03　 과학 과정과 3년 교재 로드맵</div></div><p>${stamp}　—　${date(plan.months.at(-1))}</p></div>`;
 const content=pages.map(({label,heading,sub,body,cl},i)=>{
  const page=(!i?'':'상세 진단　'+String(i).padStart(2,'0')+' / '+String(pages.length-1).padStart(2,'0')+'　　')+label;
  return `<div class="rpage ${cl}"><div class="rhead"><b>${brand}</b><span>${info}</span></div><div class="eyebrow">${page}</div><h2>${heading}</h2><p class="subtitle">${sub}</p>${body}<div class="rfoot"><span>${stamp}　　안쌤 영재교육</span><b>${label}</b></div></div>`;
 }).join('');
 return `<div class="reportNav">${btn('map','3년 교재 로드맵','go')}${btn('jump','서술형 첨삭')}${btn('science','과학 과정 비교')}${btn('print','인쇄 · PDF 저장')}</div>
 <div class="studyReport">${cover}${content}</div>${renderRoadmap(...input)}
 ${btn('continue','답안 수정')} ${btn('print','진단지 인쇄','go')} ${btn('clear','입력 지우기')}`;
}