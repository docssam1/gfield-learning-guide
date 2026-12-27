import {alignBooks,schoolSequence,volumes,calcBooks,recommendPace,scienceYear,photo,bookLinks,giftedLinks,sources,gradeTags,story} from './books.mjs';

const range=n=>Array.from({length:n},(_,i)=>i);
const offices={서울:'www.sen.go.kr',부산:'www.pen.go.kr',대구:'www.dge.go.kr',인천:'www.ice.go.kr',광주:'www.gen.go.kr',대전:'www.dje.go.kr',울산:'use.go.kr',세종:'www.sje.go.kr',경기:'www.goe.go.kr',강원:'www.gwe.go.kr',충북:'www.cbe.go.kr',충남:'www.cne.go.kr',전북:'www.jbe.go.kr',전남:'www.jne.go.kr',경북:'www.gbe.kr',경남:'www.gne.go.kr',제주:'www.jje.go.kr'};
const trackList=['1031','필즈'];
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
const examOptions=(start,g)=>[['auto','경시사고력 종료 후 자동 추천'],['off','황소 대비 제외'],...candidates(start,g).map(t=>[t,calendar(start,g,t)+' · '+num(t)+'년'])];
export function preferences(g,p){
 const start=p.start??current(),grade=Number(p.enrolled??g);
 const select=(k,label,values)=>`<label>${label}<select data-plan="${k}">${options(values,p[k])}</select></label>`;
 const names=arr=>arr.map(v=>[v,v]);
 return `<div class="planEntry"><h3>3년 로드맵의 시작점</h3>
 <div class="planFields"><input type="hidden" data-plan="start" value="${start}">
 ${select('enrolled',stamp(start)+' 재학 학년',list(['미취학 7세','초1','초2','초3','초4','초5','초6']).map(([k,n])=>[k,n+(+k===g?' · 응시 학년':'')]).sort((a,b)=>Number(+b[0]===g)-Number(+a[0]===g)))}
 ${select('region','거주 시·도 (선택)',[['','미선택 · 준비 시기만 보기'],...names(Object.keys(offices))])}
 ${select('lead','현재 교과 교재',names(['기본+응용','기본+응용 완료','쎈수학']))}
 ${select('depth','병행 중인 심화 교재',names(['최상위S','최상위수학','쎈 C단계']))}
 ${select('calc','연산 진도',[['','교과에 맞춰 추천'],...calcBooks.map((v,i)=>[i+1,v])])}
 ${select('progress','현재 연산 교재 진도',[[0,'시작'],[25,'절반 진행'],[50,'완료']])}
 ${select('volume','지금 푸는 사고력 교재',[['','교과와 답안에 맞춰 추천'],...allBooks.map(v=>[v.id,v.title]),['done','경시사고력 3권 완료']])}
 ${select('elapsed','현재 사고력 교재 진도',[[0,'시작'],[1,'한 달 진행'],['end','현재 권 완료']])}
 ${select('family','입문 이후 교재 계열',[['','현재 교재에 맞춤'],...names(trackList)])}
 ${select('bridge','초급을 마친 뒤',[['normal','중급 → 경시사고력'],['direct','경시사고력 바로 시작'],['parallel','중급과 경시사고력 병행']])}
 ${select('target','생각하는 황소 목표 시기',examOptions(start,grade))}
 ${select('science','과학 교과 진도',[['','학년에 맞춰 추천'],...range(8).map(i=>[i+4,'줄기과학 '+termName(i+4)])])}
 ${select('advanced','마친 과학 심화 분야',names(['교과 학습 중','물리','화학','물리·화학']))}
 </div><p class="planHint">2월은 진급 전 학년입니다. 심화 학기를 고르면 교과와 별도로 배치합니다. 지역과 진도는 이 창에서만 사용합니다.</p></div>`;
}
export function changePreference(el){
 if(el.dataset.plan!=='enrolled')return;
 const parent=el.closest('.planEntry');
 parent.querySelector('[data-plan=target]').innerHTML=options(examOptions(+parent.querySelector('[data-plan=start]').value,+el.value),'auto');
}
export const readPreferences=root=>Object.fromEntries(Array.from(root.querySelectorAll('[data-plan]'),el=>[el.dataset.plan,el.value]));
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
 while(books.length<36)books.push('경시 오답 복습');
 books.length=36;
 const parallel=p.bridge==='parallel'&&steps.some(v=>v.id.startsWith('contest'));
 const parallelBooks=Array(36).fill('');
 if(parallel&&initial===5){
  const at=steps.find(v=>v.id.startsWith('contest')).at;
  for(let k=at;k<36&&books[k].startsWith('경시사고력');k++)parallelBooks[k]=tracks[6][Math.floor((k-at)/span)]?.title||'중급 유형 복습';
 }
 let message='';
 if(chosen){
  const i=chosen-start;
  mock[i-2]='파이널 모의고사 ①';mock[i-1]='파이널 모의고사 ②';mock[i]='황소 도전';
  const overlap=end===null||end>=chosen-2;
  message=(overlap?'희망 시기입니다. 경시사고력이 끝나지 않아 병행이 필요합니다. '+(auto?'여유 있게 준비하려면 '+calendar(start,g,auto)+'을 권합니다.':'진도를 먼저 점검하세요.'): '두 달간 시간 배분과 반복 오답을 점검합니다.');
  if(!overlap)for(let j=i;j<36;j++)if(books[j]==='경시 오답 복습')books[j]=j===i?'오답 점검':'경시 심화 복습';
 }
 return {books,mock,parallelBooks,span,end,chosen,message,steps};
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
 if(t.end!==null&&t.end>=start)add(t.end-start,'contest','경시사고력 마무리','대수·기하와 조합·문제해결력에서 반복된 오답을 점검합니다.');
 if(t.chosen){
  add(t.chosen-start-2,'contest','파이널 모의고사 · 2개월','첫 달은 실전 시간에 맞춰 풀고, 둘째 달은 오답 유형을 다시 풉니다.',null,t.chosen-start-1);
  add(t.chosen-start,'contest','생각하는 황소 도전',t.message);
 }
 return events.sort((a,b)=>a.index-b.index);
}
export function buildRoadmap(g,meta,marks,p,basic='',deep=''){
 const start=+p.start,grade=Number(p.enrolled??g),months=range(36).map(i=>start+i);
 const grades=months.map(t=>gradeAt(start,grade,t));
 const defaultTerm=Math.max(0,(grade-1)*2+Number(grade>0&&(mo(start)<3||mo(start)>=9)));
 const code=termCode(basic)??defaultTerm;
 const perf=performanceOf(g,meta,marks);
 const school=schoolPlan(code,p,deep,perf.math,Number(p.calc)||(grade===0?2:code+1));
 const t=thinkingPlan(start,grade,p,school.a,perf.math);
 const sciTerm=p.science===''||p.science==null?null:Number(p.science);
 const sciGrade=sciTerm===null?Math.max(1,grade):Math.floor(sciTerm/2)+1;
 const sci=grades.map(n=>Math.max(1,Math.min(6,n)));
 const science=scienceYear({grade:sciGrade,sciencePerf:perf,inquiry:{study:sciTerm%2===1?'1학기 완료':'',middle:'중등 과정도 비교'}},{ready:false},sciTerm===null?sci:sci.map(n=>Math.max(n,sciGrade)));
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
 rows.과학=science.books.map((title,i)=>!grades[i]&&sciTerm===null?'키즈올 사이언스':title);
 rows.실험=science.labsByGrade.map((title,i)=>!grades[i]&&sciTerm===null?'관찰 놀이':title);
 const region=Object.hasOwn(offices,p.region)?p.region:'';
 const events=opportunities(start,grade,p.advanced,t,region);
 const prep=t.end==null?'36개월 안에 경시사고력 세 권을 마치기 어려워 도전 시기를 정하지 않았습니다.':
  t.end<start?'경시사고력 완료':calendar(start,grade,t.end)+' 경시사고력 마무리';
 const final=t.chosen?stamp(t.chosen-2)+'~'+(num(t.chosen-2)===num(t.chosen-1)?mo(t.chosen-1)+'월':stamp(t.chosen-1))+' 파이널 모의고사':'';
 const goal=t.chosen?(t.end===null||t.end>=t.chosen-2?calendar(start,grade,t.chosen)+' 희망 · '+final+' 기간에 경시사고력 병행 필요':prep+' → '+final+' → '+calendar(start,grade,t.chosen)+' 황소 도전'):
  prep+(t.end!=null&&p.target!=='off'&&grade<=3?' · 초2·3 도전 전 두 달을 확보하기 어렵습니다.':'');
 return {rows,months,events,grades,t,goal,school,perf,science,region};
}

const known=new Map(allBooks.map(v=>[v.title,v.id]));
const schoolCovers={'기본+응용':'didimdol-combined','쎈수학':'ssen-elementary','쎈 C단계':'ssen-elementary','최상위S':'top-s','최상위수학':'top-elementary','원리해설':'principle','에이급':'aclass'};
function art(title){
 let key=known.get(title),url,atlas;
 const school=title.match(/^(.+) 중?(\d-\d)$/);
 if(school&&schoolCovers[school[1]]){
  const type=schoolCovers[school[1]],code=school[2];
  if(!(type==='aclass'&&code[0]==='3'||type==='principle'&&code==='3-2'))key=type+'-'+code;
 }
 const calc=title.match(/^계산법 (\d+)권$/),middle=title.match(/^중학(연산|도형) (\d)(A|B|권)$/);
 if(calc)key='calc-'+calc[1];
 if(middle)key='mc-'+((Number(middle[2])-1)*3+['','A','B','권'].indexOf(middle[3]));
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
 const picture=atlas?photo(atlas,html(title)):key?`<img src="covers/${key}.jpg" alt="" width="38" height="51">`:'';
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
  return `<tr data-lane="${name}"><th scope="row">${name}</th>${merge(cells,(text,i,n)=>`<td colspan="${n}" class="${text?'':'empty'}" title="${mo(months[i])}월 · ${n}개월">${text?art(text):''}</td>`)}</tr>`;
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
 <div class="planWhy"><p><b>교과</b> ${html(perf.math.schoolReason.replace(/^교과 /,''))} ${school.course.parallel?'교과와 심화를 따로 진행합니다.':'기본+응용 다음 교재는 '+school.course.second+'입니다.'}</p>
 <p><b>사고력</b> ${html(perf.math.thinkingReason.replace(/^사고력 /,''))} ${p.volume==='done'?'경시사고력은 완료한 것으로 반영했습니다.':'기본 기간은 한 권에 '+t.span+'개월입니다.'}</p>
 <p><b>연산</b> ${p.calc?'':'시작 권은 교과에 맞춰 추천했습니다. '}${html(school.a.note.replace(/^연산을 /,''))}</p>
 <p><b>과학</b> ${html(science.reason)}</p></div>
 <div class="planTabs">${[0,1,2].map(i=>`<button data-act="year:${i}" aria-controls="year${i}" aria-pressed="${!i}">${i+1}년 차</button>`).join('')}<button data-act="adjust">진도 수정</button></div>
 ${[0,1,2].map(i=>sheet(plan,i)).join('')}</div>`;
}
