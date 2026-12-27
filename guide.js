'use strict';
const $=s=>document.querySelector(s), root=$('#content'), video=$('video');
if(matchMedia('(max-width:660px)').matches)video.poster='images/mobile.jpg';
const rows=arr=>arr.map(([name,n,d])=>`<div class="chart"><span>${name}</span><i style="--s:${100*n/d}%"></i><strong>${n} / ${d}</strong></div>`).join('');
function preview(n){
 const labels=['수학 세부 진단표','과학 세부 진단표','서술형 첨삭 · 6점 / 10점','3년 로드맵 중 첫 두 달'];
 const content=[
 rows([['수와 연산',20,25],['의사소통 능력',20,30]])+'<p>3번과 13번에서 식에 쓴 수가 무엇을 뜻하는지 말해 봅니다.</p>',
 rows([['과학과 사회',21,25],['탐구력',16,20]])+'<p>10번에서 관찰한 변화와 그 이유를 구분해 씁니다.</p>',
 '<b>“해수면이 낮아진다”　−2점</b><p>육지의 빙하가 녹으면 물이 바다로 들어가 해수면이 높아집니다.</p><b>“햇빛을 덜 흡수한다”　−2점</b><p>밝은 얼음이 줄면 드러난 바다가 햇빛을 더 많이 흡수합니다.</p>',
 '<p>최상위S 4-2와 필즈 입문 중, 기적의 계산법 8권을 함께 공부하는 예시입니다. 다음 교재는 진도와 이해도를 확인한 뒤 정합니다.</p>'];
 $('#preview').innerHTML=`${n>1?'<img src="images/'+(n===2?'essay.png':'months.jpg')+'" alt="'+labels[n]+'">':''}<div><h3>${labels[n]}</h3>${content[n]}</div>`;
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tab===n))
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>preview(+b.dataset.tab));preview(0);
let data,idx=0,age='',guess='',answers=[],g=0,subject='M',marks={M:[],S:[]},mathStep='',deep='';
const titles={M:'수학',S:'과학'},categories=['기획자형','평화주의자형','아이디어뱅크형','철학자형'],traits=['기획력','사회성','창의성','탐구력'],habits=['순서를 정하고 꼼꼼히 마칩니다','다른 사람과 의논합니다','새로운 방법부터 시도합니다','원리와 이유를 깊이 파고듭니다'];
const ask=['“어디부터 시작할지 순서를 정해 볼까?”','“각자 생각한 방법을 번갈아 말해 볼까?”','“처음과 다른 방법으로도 풀 수 있을까?”','“그 방법이 되는 이유를 알아볼까?”'];
const options=(list,val)=>list.map(([v,t])=>`<option value="${v}" ${String(val)===String(v)?'selected':''}>${t}</option>`).join('');
const btn=(k,t,cl='')=>`<button type="button" data-act="${k}" class="${cl}">${t}</button>`;
function show(html){root.innerHTML='<div class="panel">'+html+'</div>';scrollTo(0,0);const h=root.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function intro(){
 show(`<small>보호자용 · 무료</small><h2>학습 성향 분석</h2><p>최근 집이나 학교에서 보인 행동을 떠올리며 열 가지 질문에 답합니다.</p>
 <label>평소 예상한 모습<select id="guess"><option value="">선택하지 않음</option>${options(habits.map((h,i)=>[i,h]),guess)}</select></label>
 <h3>자녀의 나이</h3>${[['young','7~9세'],['middle','10~12세'],['high','13~15세']].map(([k,v])=>btn('age:'+k,v,'full')).join('')}${age&&answers.length?btn('resume',answers.length===10?'분석 결과 다시 보기':'이어서 답하기','full go'):''}`)
}
function question(){
 const [q,...opts]=data.observation[age][idx];
 show(`<small>학습 성향 분석　${idx+1} / 10</small><progress value="${idx+1}" max="10"></progress><h2>${q}</h2>
 ${opts.map(([a],j)=>`<button class="option" data-act="pick:${j}" aria-pressed="${answers[idx]===j}">${a}</button>`).join('')}<br>${btn('prev','← 이전')}`)
}
function profile(){
 let selected=data.observation[age].map((q,j)=>q[answers[j]+1]);
 const raw=traits.map((_,i)=>selected.reduce((s,o)=>s+o[i+1],0)),total=raw.reduce((a,b)=>a+b,0)||1;
 const pct=raw.map(x=>Math.max(5,Math.min(100,Math.round(150*x/total))));
 let sorted=[0,1,2,3].sort((a,b)=>pct[b]-pct[a]),lead=sorted[0],group=sorted.filter(i=>pct[i]===pct[lead]);
 if(group.length===1&&pct[sorted[1]]>=pct[lead]*.7)group.push(sorted[1]);
 const focus=group.find(i=>String(i)!==guess)??lead;
 let index=selected.map(x=>x[focus+1]);index=index.indexOf(Math.max(...index));
 const finding=guess===''?'부모님의 사전 예상은 선택하지 않았습니다.':group.includes(+guess)?(group.length===1?'예상과 같은 모습이 두드러졌습니다.':'예상한 모습과 다른 성향이 함께 나타났습니다.'):'평소 예상과 다른 모습이 두드러졌습니다. 익숙할 때와 새 과제를 만났을 때를 비교해 주세요.';
 show(`<small>보호자 관찰 10문항 · 결과</small><h2>우리 아이의 학습 성향</h2><div class="pair"><div>부모님의 예상<b>${guess===''?'선택 안 함':categories[+guess]}</b></div><div>응답에 나타난 모습<b>${group.map(i=>categories[i]).join(' · ')}</b></div></div><p>${finding}</p>
 ${traits.map((v,i)=>`<div class="chart">${v}<i style="--s:${pct[i]}%"></i><strong>${pct[i]}%</strong></div>`).join('')}
 <p>각 수치는 보호자 응답을 환산한 지표로, 또래 순위나 성취도를 뜻하지 않습니다.</p>
 <div class="call"><b>관찰 ${index+1}번에서 선택한 모습</b><p>${selected[index][0]}</p><b>${ask[focus]}</b></div>
 <h3>이번 주에 실천할 방법</h3>${group.map(i=>'<p>'+['첫 식을 쓴 뒤 지우지 말고, 바꾼 부분에만 표시합니다.','설명하기 전에 자기 답과 단서를 한 줄씩 적습니다.','첫 번째 방법을 그림이나 식으로 남긴 뒤 두 번째 방법을 찾습니다.','궁금한 점을 하나 고르고 작은 수나 실물로 확인합니다.'][i]+'</p>').join('')}
 ${btn('revise','응답 수정')} ${btn('print','결과 인쇄','go')} ${btn('resetP','처음부터')}`)
}
const terms=[['','미선택'],...Array.from({length:12},(_,i)=>[Math.floor(i/2+1)+'-'+(i%2+1),'초등 '+Math.floor(i/2+1)+'-'+(i%2+1)])];
function choose(){
 show(`<small>시험 후 · 안쌤 수학·과학 통합 진단</small><h2>응시한 학년을 선택하세요</h2><p>채점한 안쌤 진단 검사지를 준비하세요. 수학과 과학의 문항별 점수를 함께 입력합니다.</p>
 <div class="tabs">${[1,2,3,4,5,6].map(n=>btn('grade:'+n,'초'+n)).join('')}</div>
 ${g?btn('continue','초'+g+' 입력 이어서 보기','full go'):''}<p>입력값은 이 창에서만 유지됩니다.</p>`)
}
const items=s=>data.assessment[s+g].items;
function prior(){
 show(`<small>초${g} · 시험지 확인</small><h2>학습 진도와 시험지</h2>
 ${['M','S'].map(s=>'<p>'+titles[s]+'　'+data.assessment[s+g].version+' · '+items(s).length+'문항</p>').join('')}<p>판과 문항별 배점이 같은 시험지에만 적용할 수 있습니다.</p>
 <label>현재 공부하는 수학 교과<select id="basic">${options(terms,mathStep)}</select></label>
 <label>따로 공부하는 수학 심화<select id="deep">${options(terms,deep)}</select></label>
 ${btn('begin','채점 결과 입력하기','go full')}${btn('back','학년 다시 선택','full')}`)
}
function pointRow(q,i){
 const max=q[0],v=marks[subject][i];
 return `<div class="row" role="group" aria-label="${i+1}번 · ${max}점"><b>${i+1}번</b>${[[max,'O'],[0,'X'],['blank','빈칸']].map(([p,t])=>`<button data-index="${i}" data-point="${p}" aria-pressed="${v===p}" title="${p===max?max+'점':t}">${t}</button>`).join('')}
 <select class="part" data-id="${i}" aria-label="${i+1}번 점수"><option value="">${v==='blank'?'빈칸':'/'+max+'점'}</option>${options(Array.from({length:max+1},(_,j)=>[j,j+'점']),v)}</select></div>`
}
function update(){
 const a=items(subject).filter((_,i)=>marks[subject][i]!=null).length;
 $('#done').textContent=titles[subject]+'　'+a+' / '+items(subject).length+'문항 입력';
 $('#notice').textContent=''
}
function entry(){
 show(`<small>초${g}학년 · 채점 결과</small><h2>문항별 점수 입력</h2>
 <p>O는 만점, X는 0점입니다. 답을 쓰지 않은 문항은 빈칸을 누르고 부분점수는 오른쪽에서 선택하세요.</p>
 <div class="stick"><div class="tabs">${['M','S'].map(s=>`<button data-act="tab:${s}" aria-pressed="${s===subject}">${titles[s]}</button>`).join('')}</div><p id="done"></p></div>
 ${btn('rest','미입력 문항만 모두 O')}<div id="points">${items(subject).map(pointRow).join('')}</div>
 <p role="alert" class="alert" id="notice"></p>${btn('finish',subject==='M'?'과학 점수 입력 →':'통합 진단 결과 보기','go full')}${btn('prior','진도 수정','full')}`);update()
}
function aggregate(s,col){
 const group=new Map();
 items(s).forEach((q,i)=>{const n=marks[s][i];if(n==='blank')return;for(const l of [q[col]].flat()){if(!group.has(l))group.set(l,[l,0,0]);const a=group.get(l);a[1]+=n;a[2]+=q[0]}});
 return [...group.values()]
}
function detail(s){
 const set=items(s),values=marks[s],score=values.reduce((a,v)=>a+(Number(v)||0),0);
 const lost=set.map(([max,area,cap,unit,proc],i)=>({i:i+1,max,unit,proc,area,v:values[i]})).filter(q=>q.v!==q.max);
 const skipped=lost.filter(q=>q.v==='blank'),wrong=lost.filter(q=>q.v!=='blank').sort((a,b)=>b.max-b.v-(a.max-a.v));
 const units=aggregate(s,1),ability=aggregate(s,2),strong=units.filter(x=>x[1]===x[2]);
 let first=wrong[0],hint=s==='M'?'조건을 그림과 식으로 옮긴 뒤, 각 수가 무엇을 뜻하는지 말합니다.':'관찰한 사실과 그 이유를 나누어 쓰고 두 문장을 연결합니다.';
 if(first)hint=({'수와 연산':'어림한 값과 계산 결과를 비교하고 자릿값을 확인합니다.','자료와 가능성':'자료를 두 무리로 나누고 모르는 값을 표에 표시합니다.','도형과 측정':'그림에 길이와 단위를 표시하고 구할 부분을 색으로 구분합니다.','변화와 관계':'처음 세 경우를 직접 적고 변하는 양과 일정한 양을 비교합니다.','생명':'두 생물의 공통점과 다른 점을 표로 정리합니다.','물질':'성질을 비교할 기준을 먼저 정하고 관찰 결과를 한 줄씩 적습니다.','지구와 우주':'시간에 따른 변화를 그림으로 순서대로 나타냅니다.','운동과 에너지':'바꿀 조건 하나를 정하고 나머지 조건이 같은지 확인합니다.'})[first.area]||hint;
 return `<article><h3>${titles[s]}　${score} / 100점</h3><p>${set.length}문항　·　오답과 부분점수 ${wrong.length}개　·　빈칸 ${skipped.length}개</p>
 ${units.length?`<b>내용 영역별 득점</b>${rows(units)}<h3>행동 발달 · 역량별 득점</h3>${rows(ability)}`:'<p>빈칸만 있어 영역별 강점과 약점을 판단할 수 없습니다.</p>'}
 <div class="call">${strong.length?'<b>모두 맞힌 영역　'+strong.map(x=>x[0]).join(' · ')+'</b>':''}<p>${first?first.i+'번 · '+first.unit+'부터 다시 풉니다. '+hint:skipped.length?'답하지 않은 문항의 조건부터 다시 읽습니다.':'조건을 하나 바꾸고 같은 풀이가 성립하는지 설명합니다.'}</p>
 ${skipped.length?'<p>빈칸　'+skipped.map(q=>q.i+'번').join(' · ')+'</p>':''}</div>
 <details><summary>문항별 점수와 사고 과정</summary>${set.map(([max,area,cap,unit,proc],i)=>`<p>${i+1}번　${unit} · ${proc}　${values[i]==='blank'?'빈칸':values[i]+' / '+max+'점'}</p>`).join('')}</details></article>`
}
function result(){
 show(`<small>초등 ${g}학년 · 채점 결과 기반</small><h2>수학·과학 세부 진단표</h2><p>빈칸은 총점에서 0점으로 처리하고 영역·역량 집계에서는 제외합니다. 한 문항이 여러 역량에 포함될 수 있습니다.</p>
 ${detail('M')}${detail('S')}
 ${mathStep||deep?`<div class="call"><b>입력한 진도에 맞춰</b><p>${mathStep?'교과 '+mathStep+'에서 같은 유형을 다시 풉니다. ':''}${deep?'심화 '+deep+'에서는 조건을 하나 바꿔 풀이 이유를 설명합니다.':''}</p></div>`:''}
 ${btn('continue','점수 수정')} ${btn('print','결과 인쇄','go')} ${btn('clear','입력 지우기')}`)
}
root.onchange=e=>{
 if(e.target.dataset.id==null)return;
 const i=+e.target.dataset.id;marks[subject][i]=e.target.value===''?undefined:Number(e.target.value);
 e.target.closest('.row').outerHTML=pointRow(items(subject)[i],i);update()
};
root.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.point!=null){
 const i=+b.dataset.index,v=b.dataset.point==='blank'?'blank':Number(b.dataset.point);
 marks[subject][i]=marks[subject][i]===v?undefined:v;
 const r=b.closest('.row');r.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b&&marks[subject][i]!=null));r.querySelector('select').value=marks[subject][i]??'';r.querySelector('option').textContent=marks[subject][i]==='blank'?'빈칸':'/'+items(subject)[i][0]+'점';update();return}
 const [op,arg]=b.dataset.act.split(':');
 if(op==='age'){guess=$('#guess').value;if(age!==arg)answers=[];age=arg;idx=0;question()}
 if(op==='prev')idx?(idx--,question()):intro();
 if(op==='pick'){answers[idx]=+arg;if(++idx===10)profile();else question()}
 if(op==='resume'){guess=$('#guess').value;if(answers.length===10)profile();else question()}
 if(op==='revise'){idx=0;question()}
 if(op==='resetP'){age='';guess='';answers=[];idx=0;intro()}
 if(op==='grade'){if(g&&g!==+arg&&(marks.M.length||marks.S.length)&&!confirm('학년을 바꾸면 이전 점수가 지워집니다. 계속할까요?'))return;if(g!==+arg){marks={M:[],S:[]};mathStep=deep='';subject='M'}g=+arg;prior()}
 if(op==='prior')prior();
 if(op==='begin'){mathStep=$('#basic').value;deep=$('#deep').value;entry()}
 if(op==='tab'){subject=arg;entry()}
 if(op==='continue')entry();
 if(op==='rest'){marks[subject]=items(subject).map(([max],i)=>marks[subject][i]??max);entry()}
 if(op==='back')choose();
 if(op==='finish'){
 const missing=['M','S'].find(s=>items(s).some((_,i)=>marks[s][i]==null));
 if(subject==='M'&&missing!=='M'){subject='S';entry();return}
 if(missing){subject=missing;entry();$('#notice').textContent='미입력 문항을 확인하세요. 답하지 않은 문항은 빈칸을 선택합니다.';const i=items(subject).findIndex((_,k)=>marks[subject][k]==null);$('[data-index="'+i+'"]').focus();$('#done').textContent=titles[subject]+' '+(i+1)+'번부터 미입력 문항을 확인하세요.';return}
 result()}
 if(op==='clear'&&confirm('수학과 과학 점수를 지울까요?')){g=0;marks={M:[],S:[]};mathStep=deep='';choose()}
 if(op==='print')window.print()
};
async function route(){
 const key=location.hash.slice(1),isTest=['traits','exam'].includes(key);
 $('#home').hidden=isTest;$('#flow').hidden=!isTest;
 if(!isTest){if(['math','science','essay','roadmap'].includes(key)){preview(['math','science','essay','roadmap'].indexOf(key));$('#scores').scrollIntoView()}else if(key==='profile'||key==='home'||!key)scrollTo(0,0);return}
 video.pause();root.textContent='불러오는 중…';scrollTo(0,0);
 try{data??=await fetch('metrics.json').then(r=>r.json())}catch{root.textContent='자료를 불러오지 못했습니다. 연결을 확인한 뒤 새로고침해 주세요.';return}
 if(location.hash!=='#'+key)return;key==='traits'?intro():choose()
}
window.onhashchange=route;route();