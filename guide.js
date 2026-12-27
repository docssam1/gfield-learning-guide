import {avatarPicker,traitFields,traitResult} from './traits.js';
import {identify} from './identify.js';
import {familyFAQ} from './family-faq.js';
import {backgroundFields,studyFields,planFromStudy,renderRoadmap} from './roadmap.mjs?v=7';
const $=s=>document.querySelector(s),root=$('#content');
let prefs={},adjusting=false;

const rows=arr=>arr.map(([name,n,d])=>`<div class="chart"><span>${name}</span><i style="--s:${100*n/d}%"></i><strong>${n} / ${d}</strong></div>`).join('');
let data,idx=0,age='',guess='',answers=[],g=0,subject='M',marks={M:[],S:[]},mathStep='',deep='';
const titles={M:'수학',S:'과학'},categories=['기획자형','평화주의자형','아이디어뱅크형','철학자형'],traits=['기획력','사회성','창의성','탐구력'],habits=['순서를 정하고 꼼꼼히 마칩니다','다른 사람과 의논합니다','새로운 방법부터 시도합니다','원리와 이유를 깊이 파고듭니다'];
const ask=['“어디부터 시작할지 순서를 정해 볼까?”','“각자 생각한 방법을 번갈아 말해 볼까?”','“처음과 다른 방법으로도 풀 수 있을까?”','“그 방법이 되는 이유를 알아볼까?”'];
const options=(list,val)=>list.map(([v,t])=>`<option value="${v}" ${String(val)===String(v)?'selected':''}>${t}</option>`).join('');
const btn=(k,t,cl='')=>`<button type="button" data-act="${k}" class="${cl}">${t}</button>`;
function show(html){root.innerHTML='<div class="panel">'+html+'</div>';scrollTo(0,0);if(location.hash==='#traits'&&!root.querySelector('#screen-result'))root.querySelector('.panel').classList.add('guideShell','lsp','askPaper');const h=root.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function intro(){
 show(`<small>보호자용 · 무료</small><h2>학습 성향 분석</h2><p>최근 집이나 학교에서 보인 행동을 떠올리며 열 가지 질문에 답합니다.</p>
 <label>평소 예상한 모습<select id="guess"><option value="">선택하지 않음</option>${options(habits.map((h,i)=>[i,h]),guess)}</select></label>
 ${avatarPicker(prefTrait)}${traitFields(prefTrait).replace(/<label>평소.*?<\/label>/,"").replace("검사 전 예상과 수학 진도","수학 진도")}<h3>자녀의 나이</h3>${[['young','7~9세'],['middle','10~12세'],['high','13~15세']].map(([k,v])=>btn('age:'+k,v,'full')).join('')}${age&&answers.length?btn('resume',answers.length===10?'분석 결과 다시 보기':'이어서 답하기','full go'):''}`)
}
function question(){
 const [q,...opts]=data.observation[age][idx];
 show(`<small>학습 성향 분석　${idx+1} / 10</small><progress value="${idx+1}" max="10"></progress><h2>${q}</h2>
 ${opts.map(([a],j)=>`<button class="option choice" data-act="pick:${j}" aria-pressed="${answers[idx]===j}">${a}</button>`).join('')}<br>${btn('prev','← 이전')}`)
}
function profile(){
 const p={...prefTrait,group:age,picks:answers,prediction:'ABCD'[guess===''?-1:+guess]||''},r=identify.score(age,answers);
 const labels=['총평','성향 그래프','강점과 성장','학습 전략',...(p.level&&p.advance?['수학']:[]),'예상과 차이','이런 아이들은요?'];
 const menu=`<div class="lspNav noPaper" role="navigation" aria-label="결과 목차">${labels.map((v,i)=>`<button data-act="part:${i}">${v}</button>`).join('')}<progress max="100" value="0" aria-label="읽은 위치"></progress></div>`;
 const actions=`<div class="row noPaper">${btn('revise','응답 수정')} ${btn('print','결과 인쇄','go')} ${btn('resetP','처음부터')}</div>`;
 show(menu+traitResult(p,r,actions)+familyFAQ(r)+avatarPicker(p));
 const panel=root.querySelector('.panel');
 panel.classList.add('guideShell','lsp','traitView');
 panel.querySelector('.report-title-txt').tabIndex=-1;
 panel.querySelector('.report-title-txt').focus({preventScroll:true});
 panel.querySelector('[data-guide="printFaq"]').dataset.act='faqPrint';
 updateScroll();
}
const prefTrait={avatar:'boy'};
const sections=()=>[...root.querySelectorAll('.rpt-section,#familyFAQ')];
function updateScroll(){
 const el=root.querySelector('.lspNav');if(!el)return;
 const current=scrollY<60?0:Math.max(0,sections().findLastIndex(v=>v.getBoundingClientRect().top<innerHeight*.4));
 el.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-current',i===current));
 el.querySelector('progress').value=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
}
window.addEventListener('scroll',updateScroll,{passive:true});
root.addEventListener('change',e=>{
 const key=e.target.dataset.trait;
 if(!key)return;
 prefTrait[key]=e.target.value;
 if(key==='avatar'&&root.querySelector('#screen-result')){
  profile();root.querySelector('.chart-card').scrollIntoView({block:'center'});
 }
});
let study={},pending={},stage=1;
const items=s=>data.assessment[s+g].items;
const meter=(n,label)=>`<div class="intakeHead"><small>${label}</small><span>${n} / 3</span></div><div class="intakeLine" aria-hidden="true"><i style="width:${n*100/3}%"></i></div>`;
function choose(saved=study){
 adjusting=false;
 pending={...saved};
 show(`<div class="intake">${meter(1,'수학·과학 학습 진단')}<h2>어떤 시험지를 풀었나요?</h2>
 ${backgroundFields(pending,false)}
 <div class="gradeLabel">시험지 학년</div>
 <div class="examGrades">${[1,2,3,4,5,6].map(n=>btn('grade:'+n,'초'+n+'학년')).join('')}</div>
 ${g&&prefs.start?btn('continue','초'+g+' 답안 입력 이어서 하기','full go'):''}
 <p class="intakeHint">지역을 고르면 해당 교육청의 영재교육 정보를 함께 안내합니다.</p></div>`);
}
function prior(replan=false){
 adjusting=replan;pending={...study,enrolled:study.enrolled??String(g)};intake(1);
}
function intake(n){
 stage=n;
 const first=n===1,last=n===3;
 const title=first?'지역과 학년을 확인해 주세요':last?'연산과 사고력은 어디까지 했나요?':'수학과 과학은 어디까지 마쳤나요?';
 const note=first?'시험지 학년과 달라도 현재 다니는 학년을 고르세요.':last?'지금 풀고 있는 책은 빼고 골라 주세요.':'모르는 항목은 그대로 두세요. 채점 후 교재와 공부 기간을 추천합니다.';
 const paper=['M','S'].map(s=>titles[s]+' '+items(s).length+'문항 · '+data.assessment[s+g].version).join('　');
 show(`<div class="intake">${meter(n,'초'+g+' 시험지 · '+(first?'기본 정보':'학습 진도'))}<h2>${title}</h2>
 <p class="intakeHint">${note}</p>
 ${first?backgroundFields(pending,true):studyFields(pending,n,!!prefs.start)}
 <div class="intakeNav">${first?'':btn('studyBack','이전')}${last?btn('begin',adjusting?'로드맵 다시 보기':'답안 입력하기','go'):btn('studyNext','다음　→','go')}</div>
 ${adjusting?btn('unchanged','변경 취소','skipStudy'):last?'':btn('begin','바로 답안 입력하기','skipStudy')}
 ${n===2?`<p class="paperInfo">${paper}<br>시험지의 판과 문항별 배점이 같은지 확인해 주세요.</p>`:''}</div>`);
}
function remember(){
 for(const field of root.querySelectorAll('[data-plan]'))pending[field.dataset.plan]=field.value;
}
let forms,revision,graded,submission,attempt=0;
let draft={M:[],S:[]};
const photos=new Map();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const spec=(s,i)=>forms[s+g][i];
function resetExam(){
 prefs={};study={};pending={};adjusting=false;
 ++attempt;
 for(const photo of photos.values())photo.dispose?.();
 photos.clear();draft={M:[],S:[]};graded=null;marks={M:[],S:[]};g=0;subject='M';mathStep=deep='';
}
function answerState(q,a){
 if(a.blank)return '빈칸';
 if(q.choices)return a.picks?.length?'완료':'미입력';
 if(q.kind==='essay')return a.text?.trim()?'완료':'미입력';
 const vs=q.labels.map((l,k)=>a.values?.[k]?.normalize('NFKC').trim()||'');
 if(!vs.some(Boolean))return '미입력';
 if(vs.some((v,k)=>v&&!q.words&&(q.kind==='list'?!/^\d+(?:[\s,、]+\d+)*$/.test(v):
   !/^\d+$/.test(v.replace(/\s/g,''))||(['M2-09','M3-11'].includes(q.id)&&Number(v)>(k%2?59:24)))))return '형식 확인';
 return vs.every(Boolean)?'완료':'일부 입력';
}
function answerRow(q,i){
 const a=draft[subject][i],type=q.kind==='essay'?'서술형':q.kind==='many'||q.kind==='list'?'복수 선택':q.kind==='one'?'한 개 선택':'단답형';
 const control=q.choices?'<div class="bubble">'+q.choices.map((label,k)=>`<button type="button" data-pickno="${k+1}" aria-label="${i+1}번 보기 ${esc(label)}" aria-pressed="${!!a.picks?.includes(k+1)}">${esc(label)}</button>`).join('')+'</div>':
 q.kind==='essay'?`<textarea data-writing maxlength="1600" rows="3" aria-label="${i+1}번 서술형 답안" placeholder="시험지에 쓴 답을 그대로 입력하세요.">${esc(a.text)}</textarea>
 <details class="photo" data-photo="${q.id}"><summary>손글씨 사진으로 입력</summary><div></div></details>`:
 '<div class="shorts">'+q.labels.map((l,k)=>`<label>${esc(l)}<input data-field="${k}" autocomplete="off" maxlength="80" aria-label="${i+1}번 ${esc(l)}" value="${esc(a.values?.[k])}" inputmode="${q.words||q.kind==='list'?'text':'numeric'}" placeholder="${q.kind==='list'?'예시　1, 3':q.words?'글자 입력':'숫자 입력'}"></label>`).join('')+'</div>';
 return `<section class="answer" data-idx="${i}" tabindex="-1"><header><strong>${i+1}번</strong><span>${type} · ${q.max}점</span><em></em><button type="button" data-blank aria-pressed="${!!a.blank}">빈칸</button></header>${control}</section>`;
}
function update(row){
 const s=subject;
 const states=draft[s].map((a,i)=>answerState(spec(s,i),a));
 for(const el of row?[row]:root.querySelectorAll('.answer')){
  const i=+el.dataset.idx,a=draft[s][i],flag=states[i];
  el.querySelector('em').textContent=flag;
  el.dataset.state=flag;
  el.querySelector('[data-blank]').setAttribute('aria-pressed',!!a.blank);
  el.querySelectorAll('[data-pickno]').forEach(b=>b.setAttribute('aria-pressed',!a.blank&&!!a.picks?.includes(+b.dataset.pickno)));
 }
 $('#done').textContent=titles[s]+'　'+states.filter(x=>x==='완료').length+'개 입력　·　빈칸 '+states.filter(x=>x==='빈칸').length+'개　·　총 '+states.length+'문항';
 $('#notice').textContent='';
}
function entry(){
 const s=subject;
 for(const s of ['M','S'])if(!draft[s].length)draft[s]=forms[s+g].map(q=>({id:q.id}));
 show(`<small>초등 ${g}학년　·　${data.assessment[s+g].version}</small><h2>시험지 답안 입력</h2>
 <p>${s==='M'?'푼 답을 번호 순서대로 옮겨 적으세요.':'보기에 표시한 번호를 모두 선택하고 서술형 답안을 입력하세요.'} 풀지 않은 문항은 ‘빈칸’을 누릅니다.</p>
 <div class="stick"><div class="tabs">${['M','S'].map(code=>`<button data-act="tab:${code}" aria-pressed="${code===s}">${titles[code]}</button>`).join('')}</div><p id="done"></p></div>
 <div id="points">${forms[s+g].map(answerRow).join('')}</div>
 ${btn('skip','남은 미입력 문항만 빈칸 처리','full')}<p role="alert" class="alert" id="notice"></p>
 ${s==='S'?privacy():''}
 ${btn('finish',s==='M'?'과학 답안 입력 →':'자동 채점하고 진단지 보기','go full')}${btn('prior','학습 진도 수정','full')}`);
 for(const el of root.querySelectorAll('[data-photo]')){
  const id=el.dataset.photo,p=photos.get(id),i=+el.closest('.answer').dataset.idx;
  if(p){el.lastElementChild.append(p.host);p.dispose?.paint('')}
  el.ontoggle=async()=>{
   if(!el.open||photos.has(id))return;
   const host=document.createElement('div'),photo={host};photos.set(id,photo);el.lastElementChild.append(host);
   host.textContent='사진 입력 준비 중…';
   try{
    const {mount}=await import('./ocr/mount.js');
    if(photos.get(id)!==photo)return;
    photo.dispose=mount(host,id,text=>{
     const row=host.closest('.answer');
     if(!row||!row.isConnected)return false;
     const input=row.querySelector('[data-writing]');
     if(text.length>1600){alert('답안 부분만 선택해 주세요. 최대 1,600자까지 입력할 수 있습니다.');return false}
     if(input.value.trim()&&!confirm('현재 답을 사진에서 읽은 글로 바꿀까요?'))return false;
     photo.transcript=text;input.value=text;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
    },{autoRead:true});
   }catch{host.textContent='사진 기능을 불러오지 못했습니다. 직접 입력하거나 다시 열어 주세요.';photos.delete(id)}
  };
 }
 update();
}
root.oninput=e=>{
 const node=e.target,row=node.closest('.answer');
 if(!row||!node.matches('[data-writing],[data-field]'))return;
 const a=draft[subject][+row.dataset.idx];delete a.blank;
 if(node.matches('[data-writing]'))a.text=node.value;
 else (a.values??=[])[+node.dataset.field]=node.value;
 update(row);
};
function pick(b){
 const row=b.closest('.answer'),i=+row.dataset.idx,q=spec(subject,i),a=draft[subject][i];
 if(b.hasAttribute('data-blank'))a.blank=!a.blank;
 else{
  delete a.blank;const n=+b.dataset.pickno,old=a.picks||[];
  a.picks=old.includes(n)?old.filter(k=>k!==n):q.kind==='one'?[n]:[...old,n].sort((x,y)=>x-y);
 }
 update(row);
}
function response(s,i){
 const q=spec(s,i),a=draft[s][i];
 if(a.blank)return {id:q.id,blank:true};
 if(q.choices)return {id:q.id,picks:a.picks};
 if(q.kind==='essay')return {id:q.id,text:a.text.trim()};
 return {id:q.id,values:q.labels.map((l,k)=>a.values?.[k]?.trim()||'')};
}
async function finish(){
 if(submission)return;
 const partial=[];
 if(subject==='S')for(const [id,photo] of photos){
  const box=photo.host.querySelector('.oc-review:not([hidden]) textarea');
  if(photo.dispose?.isReading()||box?.value.trim()){
   const el=root.querySelector('[data-photo="'+id+'"]');
   el.open=true;el.scrollIntoView({block:'center'});
   if(photo.dispose?.isReading()){alert(id.split('-')[1]+'번 사진을 읽고 있습니다. 결과를 확인한 뒤 제출해 주세요.');return}
   if(!confirm(id.split('-')[1]+'번 사진에서 읽은 글을 아직 답안에 넣지 않았습니다. 이 글을 제외하고 입력란에 있는 답으로 채점할까요?'))return;
  }
 }
 for(const s of subject==='M'?['M']:['M','S']){
  for(const [i,a] of draft[s].entries()){
   const flag=answerState(spec(s,i),a);
   if(flag==='일부 입력')partial.push(titles[s]+' '+(i+1)+'번');
   if(!['형식 확인','미입력'].includes(flag))continue;
   if(subject!==s){subject=s;entry()}
   const row=$('[data-idx="'+i+'"]');
   row.querySelector('em').textContent=flag==='미입력'?'답 또는 빈칸 선택':'숫자·시간 확인';
   row.focus();row.scrollIntoView({block:'center'});return;
  }
 }
 if(subject==='M'){subject='S';entry();return}
 if(partial.length&&!confirm(partial.join(', ')+'에 비어 있는 칸이 있습니다. 작성한 부분만 제출할까요?'))return;
 const job={grade:g,revision};
 for(const s of ['M','S'])job[s]=draft[s].map((_,i)=>response(s,i));
 if([...job.M,...job.S].every(a=>a.blank)){$('#notice').textContent='답안을 한 문항 이상 입력해야 분석할 수 있습니다.';return}
 const token=++attempt,panel=$('.panel'),label=$('#notice');
 submission=token;panel.inert=true;label.textContent='답안을 채점하고 서술형 근거를 확인하고 있습니다…';
 try{
  const out=await evaluateAnswers(job);
  if(token!==attempt||!panel.isConnected||location.hash!=='#exam')return;
  for(const s of ['M','S']){
   if(out.revision!==revision||out.grade!==g||out[s]?.length!==items(s).length||
   out[s].some((r,i)=>!Number.isFinite(r.score)||r.score<0||r.score>spec(s,i).max||!!r.blank!==!!job[s][i].blank))throw Error();
  }
  graded=out;
  for(const s of ['M','S'])marks[s]=out[s].map(r=>r.blank?'blank':r.score);
  result();
 }catch{label.textContent='채점하지 못했습니다. 입력한 답안은 그대로 있습니다. 연결을 확인한 뒤 다시 제출하세요.'}
 finally{panel.inert=false;if(submission===token)submission=null}
}
function privacy(){
 return `<p class="notice">이름은 적지 마세요. 채점할 때 학년과 답안만 안쌤 영재교육 채점 서버로 보내며 저장하지 않습니다. 사진과 학습 진도는 보내지 않습니다.</p>`;
}
async function evaluateAnswers(job){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);
 try{
  // Preserve the written response. The scorer expects dictionary forms for these inflections.
  const excerpts=new Map();
  const payload={...job,S:job.S.map(item=>{
   if(!item.text||!['S1-09','S1-10'].includes(item.id))return item;
   const text=item.text.replace(/[^.\n。;]+/g,raw=>{
    const normal=item.id==='S1-09'?raw.replace(/(중간중간|틈틈이|가끔|분마다)(\s*(?:잠깐|잠시)?\s*)쉰다(?=\s*$)/,'$1$2쉬기'):
     raw.replace(/(버스|지하철|대중교통)를(\s*탄다)(?=\s*$)/,'$1$2');
    if(normal!==raw)excerpts.set(item.id+normal.trim(),raw.trim());
    return normal;
   });
   return {...item,text};
  })};
  const res=await fetch('https://185-238-241-138.nip.io/diagnosis-score',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:ctrl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
  if(!res.ok)throw Error('grading');
  const result=await res.json();
  result.S?.forEach((r,i)=>r.criteria?.forEach(c=>{c.evidence=excerpts.get(job.S[i].id+c.evidence)??c.evidence}));
  return result;
 }finally{clearTimeout(timer)}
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
 <div class="call">${strong.length?'<b>입력한 답을 모두 맞힌 영역　'+strong.map(x=>x[0]).join(' · ')+'</b>':''}<p>${first?first.i+'번 · '+first.unit+'부터 다시 풉니다. '+hint:skipped.length?'답하지 않은 문항의 조건부터 다시 읽습니다.':'조건을 하나 바꾸고 같은 풀이가 성립하는지 설명합니다.'}</p>
 ${skipped.length?'<p>빈칸　'+skipped.map(q=>q.i+'번').join(' · ')+'</p>':''}</div>
 ${breakdown(s)}</article>`
}
function annotate(text,r){
 const bits=[];
 function add(line,cls){
  const i=line?text.indexOf(line):-1;
  if(i>=0)bits.push([i,i+line.length,cls]);
 }
 for(const c of r.criteria)if(c.earned)add(c.evidence,'credit');
 for(const c of r.corrections||[])add(c.line,'loss');
 let html='',at=0;
 for(const [i,j,cls] of bits.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){
  if(i<at)continue;
  html+=esc(text.slice(at,i))+'<mark class="'+cls+'">'+esc(text.slice(i,j))+'</mark>';at=j;
 }
 return html+esc(text.slice(at));
}
function submitted(s,i){
 const q=spec(s,i),a=draft[s][i];
 return a.blank?'빈칸':q.choices?a.picks.map(n=>q.choices[n-1]).join(', '):q.kind==='essay'?a.text:a.values?.length?q.labels.map((_,k)=>a.values[k]||'—').join(' · '):'';
}
function essays(){
 if(!graded.S.some((r,i)=>spec('S',i).kind==='essay'&&!r.blank)){
  const empty=graded.S.flatMap((r,i)=>spec('S',i).kind==='essay'?[i+1+'번']:[]);
  if(empty.length)return `<article class="essays"><h3>과학 서술형 첨삭</h3><p>${empty.join(' · ')}에 입력한 답안이 없어 각 문항을 0점으로 채점했습니다.</p></article>`;
 }
 const list=graded.S.map((r,i)=>{
  const q=spec('S',i);
  if(q.kind!=='essay')return '';
  if(r.blank)return `<p>${i+1}번　빈칸 · 0 / ${q.max}점</p>`;
  const text=submitted('S',i).trim();
  return `<div class="review"><header><strong>${i+1}번　${esc(items('S')[i][3])}</strong><b>${r.score} / ${q.max}점</b></header>
  <blockquote>${annotate(text,r)}</blockquote><div data-ink="${q.id}"></div>
  ${r.criteria.map((c,k)=>{
   const fix=r.corrections?.find(f=>f.index===k);
   return `<div class="rubric ${c.earned?'yes':'no'}"><strong>${c.earned?'+'+c.earned+'점':c.pending?'확인':'−'+c.max+'점'}</strong><div>${esc(fix?.reason||c.label)}
   ${c.pending?'<br>세부 기준이 없는 '+c.max+'점은 선생님 확인이 필요합니다.':!c.earned&&!fix?'<br><span>이 내용을 뒷받침하는 표현을 찾지 못했습니다.</span>':''}</div></div>`;
  }).join('')}</div>`;
 }).join('');
 return `<article class="essays"><h3>과학 서술형 첨삭</h3>
 <p>초록색은 인정된 근거, 빨간 밑줄은 바로잡을 표현입니다. 표시가 없는 내용도 항목별 점수를 확인하세요.</p>
 ${list}</article>`;
}
function attachInk(){
 for(const [i,r] of graded.S.entries()){
  if(!r.criteria)continue;
  const q=spec('S',i),photo=photos.get(q.id);
  if(!photo?.dispose||photo.transcript==null)continue;
  const el=root.querySelector('[data-ink="'+q.id+'"]');
  if(photo.transcript.trim()!==submitted('S',i).trim())continue;
  el.append(photo.host);photo.dispose.paint(submitted('S',i).trim(),r.criteria);
  if(!photo.host.querySelector('.oc-tools:not([hidden])'))el.hidden=true;
 }
}
function breakdown(s){
 return `<details class="breakdown"><summary>문항별 답안과 배점</summary>${items(s).map(([max,area,cap,unit,proc],i)=>{
  const r=graded[s][i],a=submitted(s,i);
  return `<div><header><strong>${i+1}번 · ${esc(unit)}</strong><b>${r.score} / ${max}점</b></header>
  <span>${esc(area)}　·　${esc(proc)}</span>
  <p>내 답　${esc(r.criteria?'아래 서술형 첨삭 참조':a)}</p>
  ${(r.notes||[]).map(n=>'<p>'+esc(n)+'</p>').join('')}</div>`;
 }).join('')}</details>`;
}
function result(){
 const warnings=['M','S'].flatMap(s=>graded[s].flatMap((r,i)=>r.warning?[titles[s]+' '+(i+1)+'번 · '+esc(r.warning)]:[]));
 const totals=['M','S'].map(s=>graded[s].reduce((t,r)=>t+r.score,0));
 show(`<small>안쌤 영재교육 수학 과학 온라인 학습 진단　·　초등 ${g}학년</small><h2>수학·과학 학습 진단지</h2>
 <div class="pair report">${['M','S'].map((s,i)=>`<div>${titles[s]}<b>${totals[i]} / 100점</b>${graded[s].filter(r=>r.blank).length}문항 빈칸</div>`).join('')}</div>
 <p>과학 점수에는 서술형 자동 채점이 포함됩니다. 같은 뜻의 다른 표현과 그림은 선생님과 다시 확인하세요.</p>
 ${warnings.map(n=>'<p class="alert">'+n+'</p>').join('')}
 <div class="reportNav">${btn('map','3년 로드맵 · 준비 일정','go')}${btn('jump','서술형 첨삭 보기')}${btn('print','인쇄 · PDF 저장')}</div>
 <p>빈칸은 총점에서 0점으로 처리하고 영역·역량 분석에서 제외합니다. 같은 문항이 여러 역량에 포함될 수 있습니다.</p>
 ${detail('M')}${detail('S')}${essays()}
 ${renderRoadmap(g,data.assessment,marks,prefs,mathStep,deep)}
 ${btn('continue','답안 수정')} ${btn('print','진단지 인쇄','go')} ${btn('clear','입력 지우기')}`);
 attachInk();
}
let opened=[];
window.addEventListener('beforeprint',()=>{opened=[...root.querySelectorAll('details.breakdown:not([open])')];opened.forEach(el=>el.open=true)});
window.addEventListener('afterprint',()=>{opened.forEach(el=>el.open=false);opened=[]});
root.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.closest('.c2m-ocr'))return;
 if(b.matches('[data-pickno],[data-blank]')){pick(b);return}
 if(!b.dataset.act)return;

 const [op,arg]=b.dataset.act.split(':');
 if(op==='part')sections()[+arg]?.scrollIntoView({block:'start',behavior:'smooth'});
 if(op==='faqPrint'){document.body.classList.add('printFamilyOnly');window.print();document.body.classList.remove('printFamilyOnly')}
 if(op==='age'){guess=$('#guess').value;if(age!==arg)answers=[];age=arg;idx=0;question()}
 if(op==='prev')idx?(idx--,question()):intro();
 if(op==='pick'){answers[idx]=+arg;if(++idx===10)profile();else question()}
 if(op==='resume'){guess=$('#guess').value;if(answers.length===10)profile();else question()}
 if(op==='revise'){idx=0;question()}
 if(op==='resetP'){Object.assign(prefTrait,{avatar:'boy',level:'',advance:''});age='';guess='';answers=[];idx=0;intro()}
 if(op==='grade'){
  if(g&&g!==+arg&&draft.M.length&&!confirm('학년을 바꾸면 이전 답안이 지워집니다. 계속할까요?'))return;
  remember();const region=pending.region,priorStudy=g===+arg?pending:{};
  if(g!==+arg)resetExam();
  g=+arg;pending={...priorStudy,region,enrolled:priorStudy.enrolled??String(g)};intake(2)
 }
 if(op==='prior')prior();
 if(op==='studyNext'){remember();intake(stage+1)}
 if(op==='studyBack'){remember();if(stage===2&&!adjusting&&!prefs.start)choose(pending);else intake(stage-1)}
 if(op==='begin'){
  remember();study={...pending};
  ({basic:mathStep,deep,prefs}=planFromStudy(g,study));
  study.start=prefs.start;
  if(adjusting){adjusting=false;result();$('#personalMap').scrollIntoView()}else entry()
 }
 if(op==='map')$('#personalMap').scrollIntoView();
 if(op==='adjust')prior(true);
 if(op==='unchanged'){adjusting=false;result();$('#personalMap').scrollIntoView()}
 if(op==='year'){
  root.querySelectorAll('.planYear').forEach(el=>el.hidden=el.id!=='year'+arg);
  root.querySelectorAll('[data-act^="year:"]').forEach(el=>el.setAttribute('aria-pressed',el===b));
 }
 if(op==='tab'){subject=arg;entry()}
 if(op==='continue')entry();
 if(op==='skip'){
  draft[subject].forEach((a,i)=>{if(answerState(spec(subject,i),a)==='미입력')a.blank=true});update()
 }
 if(op==='back')choose();
 if(op==='finish')finish();
 if(op==='jump')$('.essays').scrollIntoView();
 if(op==='clear'&&confirm('답안과 사진을 모두 지울까요?')){resetExam();choose()}
 if(op==='print')window.print()
};
async function route(){
 const key=location.hash.slice(1),isTest=['traits','exam'].includes(key);
 $('#home').hidden=isTest;$('#flow').hidden=!isTest;
 if(!isTest){
  if(['film','faq','scores','math','science','essay','roadmap'].includes(key))location.replace('intro.html#'+key);
  else scrollTo(0,0);
  return;
 }
 root.textContent='불러오는 중…';scrollTo(0,0);
 try{
  data??=await fetch('metrics.json').then(r=>r.json());
  if(key==='exam'&&!forms){
   const input=await fetch('forms.json?v=ea4bc879').then(r=>r.json());
   forms=input.forms;revision=input.revision;
   for(const [k,{items}] of Object.entries(data.assessment))
    if(forms[k].length!==items.length||items.some((q,i)=>q[0]!==forms[k][i].max)){forms=null;throw Error()}
  }
 }catch{root.textContent='자료를 불러오지 못했습니다. 연결을 확인한 뒤 새로고침해 주세요.';return}
 if(location.hash!=='#'+key)return;key==='traits'?intro():choose()
}
window.onhashchange=route;route();
