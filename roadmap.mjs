import {suggestScience,routes} from './science-paths.mjs?v=8';
import {alignBooks,schoolSequence,volumes,calcBooks,recommendPace,scienceYear,photo,bookLinks,giftedLinks,sources,gradeTags,story} from './books.mjs?v=11';

const range=n=>Array.from({length:n},(_,i)=>i);
const offices={서울:'www.sen.go.kr',부산:'www.pen.go.kr',대구:'www.dge.go.kr',인천:'www.ice.go.kr',광주:'www.gen.go.kr',대전:'www.dje.go.kr',울산:'use.go.kr',세종:'www.sje.go.kr',경기:'www.goe.go.kr',강원:'www.gwe.go.kr',충북:'www.cbe.go.kr',충남:'www.cne.go.kr',전북:'www.jbe.go.kr',전남:'www.jne.go.kr',경북:'www.gbe.kr',경남:'www.gne.go.kr',제주:'www.jje.go.kr'};

const levelBooks=track=>range(8).map(k=>volumes(k,track));
const allBooks=[...levelBooks('1031'),...levelBooks('필즈').slice(4,7)].flat();
const gradeName=n=>n===0?'미취학':n>6?'중'+(n-6):'초'+n;
const termName=n=>(n>=12?'중':'')+(Math.floor(n/2)%6+1)+'-'+(n%2+1);
const num=t=>Math.floor(t/12),mo=t=>t%12+1;
const schoolYear=t=>num(t-2);
export const gradeAt=(first,grade,t)=>grade+schoolYear(t)-schoolYear(first);
const stamp=t=>num(t)+'년 '+mo(t)+'월';
const termCode=value=>value?(Number(value[0])-1)*2+Number(value[2])-1:null;
const current=()=>{const d=new Date(Date.now()+9*3600000);return d.getUTCFullYear()*12+d.getUTCMonth()};
const html=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const calendar=(start,g,t)=>gradeName(gradeAt(start,g,t))+' '+mo(t)+'월';
const candidates=(start,g)=>range(36).map(i=>start+i).filter(t=>[2,3].includes(gradeAt(start,g,t))&&[2,11].includes(mo(t))&&t>=start+2);
const list=values=>values.map((v,i)=>[String(i),v]);
const options=(values,val)=>values.map(([k,v])=>`<option value="${html(k)}"${String(val)===String(k)?' selected':''}>${html(v)}</option>`).join('');
const unknown=['','잘 모르겠어요'];
const completedTerms=range(12).map(i=>[termName(i),'초등 '+termName(i)]);
const select=(p,k,title,values)=>`<label>${title}<select id="${k}" data-plan="${k}">${options(values,p[k])}</select></label>`;
export function backgroundFields(p,editGrade){
 return select(p,'region','거주 지역',[['','지역 선택 안 함'],...Object.keys(offices).map(v=>[v,v])])+
  (editGrade?select(p,'enrolled','현재 학년',list(['미취학 7세','초1','초2','초3','초4','초5','초6'])):'');
}
export function studyFields(p,step,editing){
 if(step===2){
  const terms=[unknown,['none','아직 시작 전'],...completedTerms];
  return select(p,'basic','수학 · 기본 교재를 마친 학기',terms)+
    select(p,'science','과학 · 마지막으로 마친 학기',[unknown,['none','아직 시작 전'],...completedTerms.slice(4)])+
    (editing?`<details ${p.deep?'open':''}><summary>수학 심화 진도가 따로 있어요</summary>${select(p,'deep','현재 병행하는 심화 학기',[['','병행하지 않음'],...completedTerms])}</details>`:'');
 }
 const groups=[...levelBooks('1031'),...levelBooks('필즈').slice(4,7)];
 const books=groups.map(xs=>`<optgroup label="${html(xs[0].series)}">${options(xs.map(v=>[v.id,v.title]),p.volume)}</optgroup>`).join('');
 return select(p,'calc','연산 · 마지막으로 마친 교재',[unknown,['none','아직 시작 전'],...calcBooks.map((v,i)=>[i+1,v])])+
  `<label>사고력 · 마지막으로 마친 교재<select data-plan="volume">${options([unknown,['none','아직 시작 전']],p.volume)}${books}</select></label>`;
}
// Only observations enter this function. Recommendations are recomputed after scoring.
export function planFromStudy(g,study){
 const {basic='',deep='',region='',enrolled=String(g),start=current(),calc='',volume='',science=''}=study;
 const term=termCode(basic==='none'?'':basic);
 const nextScience=science&&science!=='none'?termCode(science)+1:'';
 return {basic:basic==='none'?'1-1':basic,deep,prefs:{start,enrolled,region,
  lead:term===null?'기본+응용':'기본+응용 완료',depth:'최상위S',
  calc:calc==='none'?'1':calc,progress:calc&&calc!=='none'?'50':'0',
  volume:volume==='none'?'kids-1':volume,elapsed:volume&&volume!=='none'?'end':'0',
  target:'auto',bridge:'normal',path:'auto',curie:'standard',advanced:'교과 학습 중',
  science:science==='none'&&+enrolled>=3?4:nextScience,
  scope:nextScience>=12?'done':nextScience>=8?'upper':'all'}};
}
function assess(rows){
 const filled=rows.filter(x=>x.val!=='blank'),review=filled.filter(x=>x.val<x.max),correct=filled.length-review.length;
 return {count:rows.length,filled:filled.length,correct,review,completion:100*filled.length/(rows.length||1),accuracy:100*correct/(filled.length||1),points:filled.reduce((a,b)=>a+b.val,0),possible:filled.reduce((a,b)=>a+b.max,0)};
}
function performanceOf(g,meta,marks){
 const subj=s=>meta[s+g].items.map(([max,,caps,unit,process],i)=>({max,unit,process,val:marks[s][i],n:i+1,grade:gradeTags[g-1][i]}));
 const scope=subj('M').filter(r=>r.grade<=g),word=r=>story[g].includes(r.n);
 const school=assess(scope),reasoning=assess(scope.filter(r=>word(r)||['추론 능력','문제해결력','공간 감각'].includes(r.process))),storyScope=assess(scope.filter(word));
 const science=subj('S');
 return {math:recommendPace({school,reasoning,storyScope}),concepts:assess(science.slice(0,8)),written:assess(science.slice(8))};
}
function schoolPlan(code,p,deep,advice,book){
 const course=schoolSequence(advice,{currentText:p.lead,depthTerm:deep?'초'+deep:'',depthBook:p.depth},termName(code));
 const a=alignBooks(code,{book,done:book?+p.progress||0:0},course.done,36,course.parallel);
 let depth=course.deepTerm,ticks=0;
 const rows={교과:[],심화:[],연산:[]};
 for(let i=0;i<36;i++){
  const t=a.terms[i],tail=' '+termName(t),isSecond=a.phases[i]>=2;
  const lead=t===code&&!course.done?course.leadBook.replace('디딤돌 ',''):'기본+응용';
  const second=isSecond&&!course.parallel;
  rows.교과.push(a.pauses[i]?'교과 복습':t>17?'중등 총정리':t>=12?(second?'에이급':'원리해설')+tail:(second?course.second:lead)+tail);
  if(course.parallel){
   if(depth>t||depth>17)rows.심화.push('심화 복습');
   else{
    rows.심화.push((depth>=12?'에이급':depth===course.deepTerm?course.deepBook:course.second)+' '+termName(depth));
    if(++ticks===(depth>=12?4:2)){ticks=0;depth++}
   }
  }
  rows.연산.push(a.calc[i]?.[1]||'연산 총정리');
 }
 if(!course.parallel)delete rows.심화;
 return {rows,a,course};
}
function thinkingPlan(start,g,p,a,advice){
 const series=/^(fi|fb|fm|basic)-/.test(p.volume)?'필즈':'1031';
 const tracks=levelBooks(p.family||series);
 const currentBook=allBooks.find(v=>v.id===p.volume);
 const initial=tracks.findIndex(xs=>xs[0].series===currentBook?.series);
 // Honour a volume in progress even if the next series was changed.
 let level=initial;
 if(currentBook&&level<0){
  level=levelBooks(series).findIndex(xs=>xs[0].series===currentBook.series);
  tracks[level]=volumes(level,series);
 }
 const threshold=[0,1,3,3,4,6,8,10];
 const next=k=>k===1?(p.family==='필즈'?3:2):k===2?4:k===5&&['direct','parallel'].includes(p.bridge)?7:k+1;
 if(level<0)level=([0,1,2,4,5,6,7].filter(k=>threshold[k]<=a.terms[0]).at(-1)??0);
 if(!currentBook&&level===2&&p.family==='필즈')level=3;
 if(!currentBook&&level===7)level=6;
 const span=2+advice.delta,books=[],mock=Array(36).fill(''),steps=[];
 let end=p.volume==='done'?start-1:null,first=true;
 if(end===null)while(level<=7&&books.length<36){
  if(!first)while(books.length<36&&(a.terms[books.length]<threshold[level]||a.pauses[books.length]))books.push('교과 연결 복습');
  if(books.length>=36)break;
  const volumesHere=tracks[level],pos=first&&currentBook?volumesHere.findIndex(v=>v.id===currentBook.id):0;
  for(let j=pos;j<volumesHere.length;j++){
   const v=volumesHere[j],ongoing=first&&currentBook&&j===pos;
   const duration=ongoing&&p.elapsed==='end'?0:span-(ongoing&&p.elapsed==='1'?1:0);
   if(duration)steps.push({id:v.id,at:books.length,duration});
   books.push(...Array(duration).fill(v.title));
  }
  if(level===7)end=start+books.length-1;
  first=false;level=next(level);
 }
 const months=candidates(start,g);
 const target=p.target||'auto';
 const forced=months.includes(+target)?+target:null;
 const auto=end==null?null:months.find(t=>t>=end+3);
 const chosen=target==='off'?null:forced??auto;
 // Keep the selected exam and the two final mock months fixed.
 const contest=steps.find(s=>s.id==='contest-1');
 let olympiad=null;
 if(chosen&&contest&&end!==null&&!(currentBook&&currentBook.id.startsWith('contest'))){
  let lead=0;
  while(lead<4&&books[contest.at-lead-1]==='교과 연결 복습')lead++;
  const room=Math.max(0,chosen-end-3);
  const duration=Math.min(4,lead+room);
  const at=contest.at-lead;
  const extra=duration-lead;
  const title='3% 올림피아드 1과정'+(duration<4?' · 중요 단원':'');
  if(duration){
   books.splice(at,lead,...Array(duration).fill(title));
   for(const step of steps)if(step.at>=at+lead)step.at+=extra;
   end+=extra;
  }
  olympiad={at:duration?at:Math.max(0,at-1),duration,title};
 }
 while(books.length<36)books.push('경시 오답 복습');
 books.length=36;
 const parallel=p.bridge==='parallel'&&steps.some(v=>v.id.startsWith('contest'));
 const parallelBooks=Array(36).fill('');
 if(parallel&&initial===5){
  const at=steps.find(v=>v.id.startsWith('contest')).at;
  for(let k=at;k<36&&books[k].startsWith('경시사고력');k++)parallelBooks[k]=tracks[6][Math.floor((k-at)/span)]?.title||'중급 유형 복습';
 }
 if(olympiad&&!olympiad.duration)parallelBooks[olympiad.at]=olympiad.title;
 let message='';
 if(chosen){
  const i=chosen-start;
  mock[i-2]='파이널 모의고사 ①';mock[i-1]='파이널 모의고사 ②';mock[i]='황소 도전';
  const overlap=end===null||end>=chosen-2;
  message=(overlap?'희망 시기입니다. 경시사고력이 끝나지 않아 병행이 필요합니다. '+(auto?'여유 있게 준비하려면 '+calendar(start,g,auto)+'을 권합니다.':'진도를 먼저 점검하세요.'): '두 달간 시간 배분과 반복 오답을 점검합니다.');
  if(!overlap)for(let j=i;j<36;j++)if(books[j]==='경시 오답 복습')books[j]=j===i?'오답 점검':'경시 심화 복습';
 }
 return {books,mock,olympiad,parallelBooks,span,end,chosen,message,steps};
}

function opportunities(start,grade,advanced,t,region){
 const prefix=region?region+' · ':'';
 const links={...sources,office:region?'https://'+offices[region]+'/':null};
 const events=[];
 function add(index,type,title,desc,key,until=index){
  if(index<0||index>=36)return;
  const m=start+index,when=calendar(start,grade,m)+(until>index?'~'+mo(start+until)+'월':'');
  events.push({index,when,type,title,desc,href:key?links[key]:null});
 }
 // Planning reminders, not guaranteed eligibility or published future dates.
 const seen=new Set();
 for(let i=0;i<36;i++){
  const m=start+i,g=gradeAt(start,grade,m),month=mo(m);
  if(!g)continue;
  const window=(from,to,type,title,note,key)=>{
   const once=g+key;
   if(month<from||month>to||seen.has(once))return;
   seen.add(once);add(i,type,title,note,key,Math.min(35,i+to-month));
  };
  if(g<=6){
   if(month===3||month===9)add(i,'gift','학교 영재학급',prefix+'학교 공지에서 개설 학년과 추천 일정을 확인합니다.',region?'office':null);
   if(g===4||g===5)window(8,10,'gift','교육지원청 영재교육원',region?'선발 공고에서 '+region+' 지역과 내년 '+gradeName(g+1)+'을 선택해 통학권과 추천 요건을 확인합니다.':'관할 교육지원청의 모집 학년과 추천 기간을 확인합니다.',region?'ged':null);
   if(g===5)window(8,10,'gift','대학부설 과학영재교육원',region?'기관알리미에서 '+region+' 지역을 선택하고 대학별 모집 권역과 전형을 확인합니다.':'대학별 모집 권역과 지원 학년을 확인합니다.',region?'uni':null);
   if(g>=5)window(4,8,'field','자연관찰캠프','초5·6 팀과 지도교사를 정하고 지역 예선을 확인합니다.','nature');
  }
  if(g>=4)window(3,5,'field','청소년과학탐구대회',prefix+(g<=6?'초등부 참가 학년과 교내 선발을 확인합니다.':'중등부 과학토론·융합과학 교내 선발을 확인합니다.'),'office');
  if(g<=9)window(3,4,'field','대한민국학생발명전시회','생활 속 불편을 찾아 개선 과정을 기록합니다.','invention');
  if(advanced?.includes('물리')&&[2,9].includes(month))add(i,'field','물리대회','심화한 영역의 기출로 준비도를 점검합니다.','physics');
  if(advanced?.includes('화학')&&g>=6&&g<=9&&[2,8].includes(month))add(i,'field','한국중학생화학대회','회차별 응시 자격과 일정을 확인합니다.','chemistry');
 }
 if(t.olympiad){
  const {at,duration,title}=t.olympiad;
  add(at,'contest',title,duration===4?'4개월 동안 수와 연산, 도형, 규칙, 추리 문제를 순서대로 풉니다.':(duration?duration+'개월간 ':'직전 교재와 병행해 ')+'도형 세기와 논리 추리 등 오답과 연결된 단원을 골라 풉니다.',null,at+Math.max(0,duration-1));
 }
 if(t.end!==null&&t.end>=start)add(t.end-start,'contest','경시사고력 마무리','대수·기하와 조합·문제해결력에서 반복된 오답을 점검합니다.');
 if(t.chosen){
  add(t.chosen-start-2,'contest','파이널 모의고사 · 2개월','첫 달은 실전 시간에 맞춰 풀고, 둘째 달은 오답 유형을 다시 풉니다.',null,t.chosen-start-1);
  add(t.chosen-start,'contest','생각하는 황소 도전',t.message);
 }
 return events.sort((a,b)=>a.index-b.index);
}
const labPairs={3:['AR 해부특강','과학 방탈출'],4:['퀴리 4호','퀴리 10호'],5:['아인슈타인 1호','아인슈타인 3호'],6:['아인슈타인 7호','아인슈타인 8호']};
function labCover(title){
 for(const [grade,pair] of Object.entries(labPairs)){
  const second=pair.indexOf(title);
  if(second<0)continue;
  const x=second?151:454,y=second?662:268;
  return `<span class="bookPhoto" aria-hidden="true" style="background:url('covers/standard-${grade}.png') ${100*x/894}% ${100*y/855}% / ${108000/186}% ${111500/260}% no-repeat"></span>`;
 }
 return '';
}
function scienceLanes(rows,months,grades,school,science,p,term){
 const gifted=['gift','both'].includes(p.path), high=['high','both'].includes(p.path);
 const basic=[],labs=[],extra=[];
 // January–February are preparation for the coming curriculum. Eligibility still changes in March.
 const shift=term===null?0:Math.floor(term/2)+1-(grades[0]+Number(mo(months[0])<3));
 const later=p.curie==='later';
 let deferred=later&&grades[0]===4&&mo(months[0])>=7&&term===null;
 months.forEach((t,i)=>{
  let m=mo(t),n=grades[i]+Number(m<3)+shift;
  if(term!==null){
   const phase=i+(term%2===1?3:0);
   n=Math.floor(term/2)+1+Math.floor(phase/12);m=phase%12+1;
  }
  let text='',lab='',book='';
  if(n<3){
   text=n===0?'생활 속 관찰':n===1?'초1 통합 · 계절과 생활':'초2 통합 · 생물과 환경';
   lab=['키즈올 사이언스','샤를','에디슨'][n];
   if(n>0)book='과학 100제 '+n;
  }else if(n<=6){
   if(m<3||m===4||m===5)text='줄기과학 '+n+'-'+(m<3?1:2);
   if(m===3||m===6){
    lab=labPairs[n][m===3?0:1];
    if(later&&lab==='퀴리 10호'){deferred=true;lab='탐구 기록 정리'}
   }
   if(m>=7&&m<=9)book='과학 100제 '+n;
   if(m===10||m===11)book='맛있는 영재과학 '+n;
   if(m===12)text=science.span===3?'개념 보완':'연간 복습';
   if(!gifted&&book)text=m<=9?'탐구 자료 읽기':'단원 응용';
  }else{
   text=n<=9?'중등 과학 '+(n-6)+'-'+(m<7?'1':'2'):'과학 진도 확인';lab='탐구 설계';
  }
  if(later&&deferred&&!lab&&((grades[i]===4&&[12,1,2].includes(mo(t)))||grades[i]===5)){lab='퀴리 10호';deferred=false}
  basic.push(text);labs.push(lab);extra.push(book);
 });
 rows['교과 과학']=basic;rows['실험 과학']=labs;
 if(gifted)rows['영재원 대비']=extra;
 const note=term!==null?'입력한 과학 학기부터 교재 순서를 맞췄습니다.':'1~2월에는 새 학년 교재를 미리 시작합니다. 지원 학년은 3월에 바뀝니다.';
 science.reason=note+(science.span===3?' 복습 기간에는 앞 단원 개념과 근거 쓰기를 보완합니다.':'');
 if(!high)return;
 const scope=p.scope||'all';
 const standard=p.route==='standard';
 const seq=scope==='upper'?['5-1','5-1','5-2','6-1','6-1','6-2']:['3-1','3-2','4-1','4-2','5-1','5-2','6-1','6-2'];
 const elem=scope==='done'?[]:seq.filter(x=>term===null||termCode(x)>=term);
 const duration=elem.length;
 const anchor=school.a.terms.findIndex((n,i)=>p.route==='fast'?n>14||(n===14&&school.a.phases[i]===3&&!school.a.pauses[i]):n>=14);
 const deadline=months.findIndex((m,i)=>grades[i]>6||grades[i]===6&&mo(m)===10);
 const middle2=grades.findIndex(g=>g>=8);
 const late=middle2>=0&&(anchor<0||anchor>middle2);
 const limit=deadline<0?Infinity:deadline+1;
 const base=standard?Math.max(0,limit-duration):scope==='done'||grades[0]>=5?0:Math.max(0,Math.min(anchor<0?Infinity:anchor,limit)-duration);
 const start=standard?Math.max(base+duration,limit):Math.max(base+duration,scope==='done'&&!p.route?0:late?middle2:anchor<0?Infinity:anchor+(p.route==='fast'&&school.a.terms[anchor]===14?1:0));
 const middle=standard||late?['생명과학','지구과학','물리학','화학']:['물리학','화학','생명과학','지구과학'];
 const track=middle.flatMap(name=>Array(name==='물리학'?4:3).fill('중등 줄기과학 '+name));

 rows['과학고 준비']=months.map((t,i)=>{
  if(i<base)return standard&&grades[i]>=5?'초등 개념과 서술형':grades[i]<2?'관찰과 질문':grades[i]===2?'비교 실험과 기록':'탐구 설계와 자료 해석';
  if(i<base+duration)return '줄기과학 '+elem[i-base];
  if(i<start)return '초등 탐구 복습';
  return track[i-start]||(i-start<19?'하이탑 · 중등 심화':'융합과학 · 탐구 설계');
 });
 science.reason+=' 영재학교·과학고 행은 별도 경로입니다. 같은 범위는 한 번만 공부합니다.';
}
export function buildRoadmap(g,meta,marks,p,basic='',deep=''){
 const start=+p.start,grade=Number(p.enrolled??g),months=range(36).map(i=>start+i);
 const grades=months.map(t=>gradeAt(start,grade,t));
 const defaultTerm=Math.max(0,(grade-1)*2+Number(grade>0&&(mo(start)<3||mo(start)>=9)));
 const code=termCode(basic)??defaultTerm;
 const perf=performanceOf(g,meta,marks),automatic=p.path==='auto';
 const suggestion=suggestScience({...perf,written:{...perf.written,pending:g===6&&marks.S[10]!=='blank'}},code,defaultTerm,p,grade);
 const route=Object.hasOwn(routes,p.route)?p.route:suggestion.key;
 if(automatic)p={...p,route,path:({steady:'gift',school:'basic',fast:'both',standard:'high'})[route]};
 const school=schoolPlan(code,p,deep,perf.math,Number(p.calc)||(grade===0?2:code+1));
 const t=thinkingPlan(start,grade,p,school.a,perf.math);
 const sciTerm=p.science===''||p.science==null?null:Number(p.science);
 const sciGrade=sciTerm===null?Math.max(1,grade):Math.min(6,Math.floor(sciTerm/2)+1);
 const sci=grades.map(n=>Math.max(1,Math.min(6,n)));
 const science=scienceYear({grade:sciGrade,sciencePerf:perf,inquiry:{study:sciTerm===12?'두 학기 완료':sciTerm%2===1?'1학기 완료':'',middle:'중등 과정도 비교'}},{ready:false},sciTerm===null?sci:sci.map(n=>Math.max(n,sciGrade)));
 const rows={...school.rows,사고력:t.books.map((book,i)=>{
  if(!['경시 심화 복습','경시 오답 복습'].includes(book)||t.chosen&&months[i]<=t.chosen||t.end!=null&&months[i]<=t.end+1)return book;
  const n=grades[i],m=mo(months[i]);
  if(!n)return '조건 정리';
  if(n>6)return m<3?'풀이 설명':m<=6?'대수 심화':m<=9?'기하 심화':'조합과 추론';
  if(m===1||m===2)return '융합문제 복습';
  return n>=3&&m>=8?'맛있는 영재수학 '+n:'수학 100제 '+n;
 })};
 if(t.parallelBooks.some(Boolean))rows['병행']=t.parallelBooks;
 if(t.chosen)rows['파이널']=t.mock;
 scienceLanes(rows,months,grades,school,science,p,sciTerm);
 if(automatic){
  if(route==='steady')grades.forEach((n,i)=>{
   if(n>6&&sciTerm===null){
    const m=mo(months[i]);
    rows['교과 과학'][i]='오투 중'+(n-6)+'-'+(m<3||m>=9?2:1);
    rows['실험 과학'][i]='탐구 보고서';
   }
  });
  science.reason=routes[route].base+' '+(route===suggestion.key?suggestion.why:'선택한 비교 과정입니다.');
  if(route==='school'){
   months.forEach((t,i)=>{
    const n=grades[i],m=mo(t),sem=m<3||m>=9?2:1;
    if(sciTerm!==null){
     const phase=i%6,level=sciTerm+Math.floor(i/6);
     rows['교과 과학'][i]=level>=18?'중등 교과 복습':level>=12?'오투 '+termName(level):phase<2?'줄기과학 '+termName(level):phase<4?'교과서·실험관찰 '+termName(level):'단원 오답과 복습';
     rows['실험 과학'][i]=phase<2?'관찰과 예상':phase<4?'실험 보고서':'서술형 다시 쓰기';
     return;
    }
    if(n<3){rows['교과 과학'][i]=n<1?'생활 속 관찰':'초'+n+' 통합교과';rows['실험 과학'][i]='관찰 일지';return}
    const end=[1,2,7,8].includes(m),intro=[3,4,9,10].includes(m);
    rows['교과 과학'][i]=n<=6?(intro?'줄기과학 '+n+'-'+sem:end?'단원 오답과 복습':'교과서·실험관찰'):('오투 중'+(n-6)+'-'+sem);
    rows['실험 과학'][i]=end?'서술형 다시 쓰기':intro?'관찰과 예상':'실험 보고서';
   });
  }
 }
 const region=Object.hasOwn(offices,p.region)?p.region:'';
 const events=opportunities(start,grade,p.advanced,t,region);
 const prep=t.end==null?'36개월 안에 경시사고력 세 권을 마치기 어려워 도전 시기를 정하지 않았습니다.':
  t.end<start?'경시사고력 완료':calendar(start,grade,t.end)+' 경시사고력 마무리';
 const final=t.chosen?stamp(t.chosen-2)+'~'+(num(t.chosen-2)===num(t.chosen-1)?mo(t.chosen-1)+'월':stamp(t.chosen-1))+' 파이널 모의고사':'';
 const goal=t.chosen?(t.end===null||t.end>=t.chosen-2?calendar(start,grade,t.chosen)+' 희망 · '+final+' 기간에 경시사고력 병행 필요':prep+' → '+final+' → '+calendar(start,grade,t.chosen)+' 황소 도전'):
  prep+(t.end!=null&&p.target!=='off'&&grade<=3?' · 초2·3 도전 전 두 달을 확보하기 어렵습니다.':'');
 return {rows,months,events,grades,t,goal,school,perf,science,region,suggestion,route};
}

const known=new Map(allBooks.map(v=>[v.title,v.id]));
const schoolCovers={'기본+응용':'didimdol-combined','쎈수학':'ssen-elementary','쎈 C단계':'ssen-elementary','최상위S':'top-s','최상위수학':'top-elementary','원리해설':'principle','에이급':'aclass'};
export function art(title){
 let key=known.get(title),url,atlas;
 const school=title.match(/^(.+) 중?(\d-\d)$/);
 if(school&&schoolCovers[school[1]]){
  const type=schoolCovers[school[1]],code=school[2];
  if(!(type==='aclass'&&code[0]==='3'||type==='principle'&&code==='3-2'))key=type+'-'+code;
 }
 const calc=title.match(/^계산법 (\d+)권$/),middle=title.match(/^중학(연산|도형) (\d)(A|B|권)$/);
 if(calc)key='calc-'+calc[1];
 if(middle)key='mc-'+((Number(middle[2])-1)*3+['','A','B','권'].indexOf(middle[3]));
 if(title.startsWith('중등 줄기과학 '))atlas=({'물리학':'phys','화학':'chem','생명과학':'life','지구과학':'earth'})[title.split(' ').at(-1)];
 if(title.startsWith('수학 100제 ')){key='m'+title.at(-1);url=giftedLinks(+title.at(-1))[0]?.url}
 if(title.startsWith('맛있는 영재수학 ')){key='t'+title.at(-1);url=bookLinks(title,+title.at(-1))[0]?.url}
 const stem=title.match(/^줄기과학 (\d)-(\d)$/);
 if(stem){atlas='j'+stem[1]+stem[2];url=bookLinks(title,+stem[1])[+stem[2]-1]?.url}
 if(/^과학 100제 |^맛있는 영재과학 /.test(title)){
  atlas=(title.startsWith('과학')?'s':'v')+title.at(-1);url=bookLinks(title,+title.at(-1))[0]?.url;
 }
 const lab=title.split(' ')[0];
 const series=({샤를:'charles',에디슨:'edison',퀴리:'curie',아인슈타인:'einstein',파브르:'fabre',키즈올:'kids'})[lab];
 if(series){atlas=series;url=bookLinks('팩토사이언스+ '+lab,1)[0]?.url}
 if(known.has(title)||title.includes('모의고사')){
  const links=bookLinks(title,1);
  const opt=title.startsWith('1031 입문')?links.find(x=>x.title.endsWith(title)):title.startsWith('초등팩토')?links.at(-1):links[0];
  url=opt?.url;
 }
 const picture=labCover(title)|| (title.startsWith('3% 올림피아드')?'<img src="covers/olympiad1.png" alt="" width="38" height="51">':atlas?photo(atlas,html(title)):key?`<img src="covers/${key}.jpg" alt="" width="38" height="51">`:'');
 const txt=picture+'<span>'+html(title)+(url?' ↗':'')+'</span>';
 return url?`<a href="${html(url)}" target="_blank" rel="noopener noreferrer" title="관련 강의 보기">${txt}</a>`:txt;
}
function merge(values,fn){
 let result='';
 for(let i=0;i<values.length;){
  let j=i+1;while(j<values.length&&values[j]===values[i])j++;
  result+=fn(values[i],i,j-i);i=j;
 }
 return result;
}
function sheet(plan,idx){
 const from=idx*12,end=from+12,months=plan.months.slice(from,end);
 const calendarRow=merge(plan.grades.slice(from,end),(v,i,n)=>`<th colspan="${n}">${gradeName(v)}${n>3?' · '+schoolYear(months[i])+'학년도':''}</th>`);
 const table=Object.entries(plan.rows).map(([name,v])=>{
  const cells=v.slice(from,end);if(!cells.some(Boolean))return '';
  return `<tr data-lane="${name}"><th scope="row">${name==='과학고 준비'?'영재학교<br>과학고 준비':name.replace(' ','<br>')}</th>${merge(cells,(text,i,n)=>`<td colspan="${n}" class="${text?'':'empty'}" title="${mo(months[i])}월 · ${n}개월">${text?art(text):''}</td>`)}</tr>`;
 }).join('');
 const events=plan.events.filter(e=>e.index>=from&&e.index<end);
 const notices=events.map(e=>{
  const content=`<b>${e.when}　·　${e.title}${e.href?' ↗':''}</b><span>${e.desc}</span>`;
  return e.href?`<a class="speech ${e.type}" target="_blank" rel="noopener noreferrer" href="${html(e.href)}">${content}</a>`:`<div class="speech ${e.type}">${content}</div>`;
 }).join('');
 return `<div class="planYear" id="year${idx}" ${idx?'hidden':''}>
 <header><b>${idx+1}년 차　교재와 준비 시기</b><span>${stamp(months[0])} — ${stamp(months.at(-1))}</span></header>
 <div class="scrollPlan" tabindex="0" role="region" aria-label="${idx+1}년 차 교재표, 가로로 이동">
 <table><thead><tr><th rowspan="2">영역</th>${calendarRow}</tr><tr>${months.map(t=>`<th>${mo(t)}월</th>`).join('')}</tr></thead><tbody>${table}</tbody></table></div>
 <div class="speechList">${notices}</div>
 <div class="planNote">${plan.region?`<a target="_blank" rel="noopener noreferrer" href="https://${offices[plan.region]}/">${plan.region} 교육청 ↗</a> `:'지역 미선택 · '}말풍선은 준비·공고 확인 시기입니다. 지원 학년과 일정은 지역·기관·연도에 따라 다릅니다. ↗ 표시를 누르면 관련 강의나 공고가 열립니다.</div>
 </div>`;
}
export function renderRoadmap(g,meta,marks,p,basic,deep){
 const plan=buildRoadmap(g,meta,marks,p,basic,deep);
 const {t,perf,school,science}=plan;
 return `<div id="personalMap"><small>안쌤 영재교육　·　학습 설계</small><h2>나의 3년 교재 로드맵</h2>
 <div class="planGoal">${html(plan.goal)}</div>
 <div class="planWhy"><p><b>교과</b> ${html(perf.math.schoolReason.replace(/^교과 /,''))} ${school.course.parallel?'교과와 심화를 따로 진행합니다.':'기본+응용 다음에는 '+school.course.second+' 교재를 권합니다.'}</p>
 <p><b>사고력</b> ${html(perf.math.thinkingReason.replace(/^사고력 /,''))} ${p.volume==='done'?'경시사고력은 완료한 것으로 반영했습니다.':'한 권에 '+t.span+'개월을 권합니다.'}</p>
 <p><b>연산</b> ${p.calc?'':'시작 권은 교과에 맞춰 추천했습니다. '}${html(school.a.note.replace(/^연산을 /,''))}</p>
 <p><b>과학</b> ${html(science.reason)}${plan.rows['과학고 준비']?' 과학고 준비 행은 탐구 습관을 쌓는 장기 계획입니다.':''}</p></div>
 <div class="planTabs">${[0,1,2].map(i=>`<button data-act="year:${i}" aria-controls="year${i}" aria-pressed="${!i}">${i+1}년 차</button>`).join('')}<button data-act="adjust">진도 수정</button></div>
 ${[0,1,2].map(i=>sheet(plan,i)).join('')}</div>`;
}
