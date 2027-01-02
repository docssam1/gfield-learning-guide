// Planning helpers from the student edition. No original questions or answer keys.

export const gradeTags=[[1,1,1,1,1,1,2,1,1,1,1,1,2,1,1,1,1,1,1,1],[2,2,2,2,2,2,2,2,2,2,2,1,2,1,2,2,2,2,2,2],[2,3,3,2,3,4,3,4,3,3,3,3,2,1,2,2,4,2,2,3],[2,2,2,1,6,4,4,5,5,5,3,2,2,4,4,4,4,4,4,5],[5,2,4,4,5,4,6,3,4,2,5,4,4,4,5,4,3,4,4,6],[5,5,5,6,4,5,6,4,5,6,5,6,4,2,5,4,5,4,3,3]];

export const story={
 1:[2,14,17,20],2:[3,11,13,19],3:[3,10,11,20],4:[11,13,16,17,20],
 5:[1,14,15,17],6:[2,10,12,13,15,17,18,20]
};

// Counseling estimates. Use only the tested grade and earlier material.
export function recommendPace(perf){
 const s=perf?.school,r=perf?.reasoning,w=perf?.storyScope;
 const enough=a=>a?.filled>=5&&a.completion>=60;
 const schoolReady=enough(s),thinkingReady=enough(r)&&w?.filled>=2&&w.completion>=50;
 const repeated=s?.review.find(q=>s.review.some(x=>x!==q&&x.grade===q.grade&&x.unit===q.unit));
 const consolidate=!schoolReady||!!repeated||s.accuracy<85||s.completion<85||w?.review.length>=2;
 const follow=consolidate?'활용':'심화';
 const term=4;
 const delta=thinkingReady&&(w.review.length>=2||r.accuracy<75)?1:0;
 const stats=(a,label)=>a?`${label} ${a.count}문항 중 ${a.correct}문항 정답${a.count>a.filled?' · 빈칸 '+(a.count-a.filled)+'개':''}`:'수학 진단 전';
 const schoolAction=!schoolReady?'답을 쓰지 않은 문제를 먼저 풀어 본 뒤 심화 교재를 정하세요.':repeated?'「'+repeated.unit+'」에서 틀린 문제를 다시 풀고, 숫자를 바꿔 한 번 더 풀어 보세요.':
   w?.review.length>=2?'문장제에서 수와 단위의 관계를 먼저 찾습니다.':consolidate?'배운 유형을 새 문제에 적용합니다.':'왜 그렇게 풀었는지 설명할 수 있으면 심화 문제를 시작하세요.';
 const thinkingAction=!thinkingReady?'아이가 어디서 막혔는지 풀이를 함께 살펴보세요.':w.review.length>=2?'문장제의 조건을 식으로 옮기는 연습을 늘립니다.':
   delta>0?'그림으로 조건을 정리하고 풀이를 설명합니다.':
   w.completion<100?'답을 쓰지 않은 문장제는 어떤 식을 세울지부터 이야기해 보세요.':'문제의 조건을 하나 바꾸고 답이 어떻게 달라질지 물어보세요.';
 return {term,follow,first:'디딤돌 기본+응용',delta,schoolReady,thinkingReady,
   schoolReason:stats(s,'교과')+'. '+schoolAction,
   thinkingReason:stats(r,'사고력')+(w?' (문장제 '+w.count+'개 중 '+w.correct+'개 정답)':'')+'. '+thinkingAction};
}

export function bookMonths(base,advice){
 return Math.min(4,Math.max(1,base+(advice?.delta||0)));
}


export function schoolSequence(advice,p={},stage){
 const manual=['활용','심화'].includes(p.follow);
 const follow=manual?p.follow:advice.follow;
 const second=follow==='활용'?'최상위S':'최상위수학';
 const done=p.currentText==='기본+응용 완료';
 const first='디딤돌 기본+응용';
 const label=first+(done?' 완료':' 2개월')+' → '+second+' 2개월';
 const depth=/^초([1-6])-([12])$/.exec(p.depthTerm||'');
 const start=stage==='완료'?'6-1':stage==='초기'?'1-1':stage==='2-1완료'?'2-2':stage;
 const parallel=!!depth&&!['이전 학기 완료','기본+응용 후 시작'].includes(p.depthMode);
 const deepBook=({'최상위수학':'최상위수학','최상위S':'최상위S','쎈 C단계':'쎈 C단계','최고수준':'최고수준','점프왕수학':'점프왕수학'})[p.depthBook]||second;
 const leadBook=({'기본·개념':'기본·개념','쎈수학':'쎈수학','최상위S':'최상위S','최상위수학':'최상위수학'})[p.currentText]||first;
 const parallelLabel=leadBook+(/^[1-6]-[12]$/.test(start)&&!done?' '+start:'')+' · '+deepBook+' '+(p.depthTerm||'').slice(1)+' 병행';
 return {manual,follow,first,second,done,parallel,leadBook,deepBook,deepTerm:depth?(Number(depth[1])-1)*2+Number(depth[2])-1:null,label:parallel?parallelLabel:label};
}

// Durations are editable planning estimates in months, not publisher requirements.
const catalog={
 kids:['키즈팩토',['기본 A','기본 B','기본 C','응용 A','응용 B','응용 C'],2],
 facto:['초등팩토 1',['기본 A','기본 B','기본 C','응용 A','응용 B','응용 C'],2],
 pre:['PRE 1031',[...'ABCD'],2],
 basic:['필즈 베이직',[...'상중하'],2],
 intro:['1031 입문',[...'ABCD'],2],
 entry:['1031 초급',[...'ABCD'],2],
 middle:['1031 중급',[...'ABCD'],2],
 fi:['필즈 입문',[...'상중하'],2],
 fb:['필즈 초급',[...'상하'],2],
 fm:['필즈 중급',[...'상하'],2],
 contest:['경시사고력',['대수','기하+조합','문제해결력'],2]
};
export function volumes(k,track){
 const tag=['kids','facto','pre','basic',...(track==='필즈'?['fi','fb','fm']:['intro','entry','middle']),'contest'][k];
 if(!tag)return [];
 const [series,titles,months]=catalog[tag];
 return titles.map((part,i)=>({id:tag+'-'+(tag==='pre'?part:i+1),title:series+' '+part,part,months,series}));
}
export function volumePlan(k,track,p={},advice){
 const list=volumes(k,track);
 const pos=list.findIndex(v=>v.id===p.volume);
 const i=Math.max(0,pos);
 const recommended=bookMonths(list[i].months,advice);
 const manual=pos>=0&&[1,2,3,4].includes(Number(p.paceBook));
 const pace=manual?Number(p.paceBook):recommended;
 const elapsed=pos>=0?Math.min(3,Math.max(0,Math.floor(Number(p.elapsed)||0))):0;
 const remaining=Math.max(1,pace-elapsed);
 return {list:list.slice(i),recommended,manual,pace,elapsed,remaining,total:(list.length-i-1)*pace+remaining};
}

export const calcBooks=[...Array.from({length:12},(_,k)=>'기적의 계산법 '+(k+1)+'권'),
 ...[1,2,3].flatMap(i=>['기적의 중학연산 '+i+'AB','기적의 중학도형 '+i+'권'])];
export function cleanCalc(raw){
 const book=Number(raw?.book||0),done=Number(raw?.done||0),days=Number(raw?.days??5);
 if(!Number.isInteger(book)||book<0||book>18||!Number.isInteger(done)||done<0||done>50||![3,5].includes(days))throw Error('연산 진도를 다시 확인하세요.');
 return {book,done:book?done:0,days};
}

export function calcSequence(raw,limit=12){
 const c=cleanCalc(raw);
 if(!c.book)return [];
 const books=calcBooks.slice(0,12).map((v,i)=>['calc-'+(i+1),v.replace('기적의 ','')]);
 for(let n=1;n<=3;n++)books.push(['mc-'+(n*3-2),'중학연산 '+n+'A'],['mc-'+(n*3-1),'중학연산 '+n+'B'],['mc-'+n*3,'중학도형 '+n+'권']);
 const first=c.book<=12?c.book-1+(c.done===50?1:0):12+Math.floor((c.book-13)/2)*3+(c.book%2===0?2+(c.done===50?1:0):Math.floor(c.done/25));
 const out=[];
 for(let i=first;i<books.length&&out.length<limit;i++){
  const span=first===i&&c.done>=25&&c.done<50&&!(c.book>12&&c.book%2===1)?1:2;
  for(let j=0;j<span&&out.length<limit;j++)out.push(books[i]);
 }
 return out;
}
// 0 = 1-1. Each elementary arithmetic book covers one semester.
// In middle school A/B cover the year and geometry consolidates B.
export function alignBooks(code,raw,done=false,size=12,parallel=false){
 const queue=calcSequence(raw,size),terms=[],calc=[],phases=[],pauses=[],gaps=[];
 let cursor=done?2:0,j=0;
 for(let i=0;i<size;i++){
  const beforeMiddle=Math.max(0,12-code)*2;
  const term=parallel?(cursor<beforeMiddle?code+Math.floor(cursor/2):12+Math.floor((cursor-beforeMiddle)/4)):code+Math.floor(cursor/4);
  const entry=queue[j],id=entry?.[0],n=Number(id?.split('-')[1])-1;
  const level=!entry?null:id.startsWith('calc-')?n:12+2*Math.floor(n/3)+Math.min(1,n%3);
  const gap=level==null?null:level-term;
  const wait=gap!=null&&gap<0;
  if(gap!=null&&gap>=3){
    calc.push(['','연산 복습']);
  }else if(entry){
    calc.push(entry);j++;
  }
  terms.push(term);phases.push(cursor%4);
  gaps.push(gap);pauses.push(wait);
  if(!wait)cursor++;
 }
 const delay=pauses.filter(Boolean).length,review=calc.filter(c=>!c[0]).length;
 const note=!raw?.book?'연산 진도를 입력하면 교과와의 간격을 확인합니다.':
  (delay?`연산이 뒤처지는 ${delay}개월은 교과를 복습합니다. `:'')+
  (review?`교과보다 세 학기 이상 앞서지 않도록 3년 중 총 ${review}개월을 연산 복습에 배정했습니다.`:delay?'':'연산을 교과와 같은 학기부터 두 학기 앞까지로 맞췄습니다.');
 return {terms,calc,phases,pauses,gaps,note};
}

const coords={
 s1:[550,641,199,268],s2:[939,641,190,270],
 j31:[1322,637],j32:[1549,640],s3:[1919,636],v3:[2270,636],
 j41:[2108,1174],j42:[2339,1174],s4:[1746,1174],v4:[1376,1174],
 j51:[792,1174],j52:[1019,1174],s5:[416,1174],v5:[79,1433],
 j61:[325,1684],j62:[552,1689,201,266],s6:[886,1688],v6:[1226,1688],
 phys:[1568,1689],chem:[1782,1689],life:[2005,1689],earth:[2209,1689],kids:[669,2426,260,359],
 charles:[1808,3077,259,360],edison:[2079,3077,259,360],
 fabre:[1300,3077,259,360],curie:[1029,3077,259,360],einstein:[539,3077,259,360],
 m1:[128,377,36,46],m2:[167,377,37,46],m3:[252,377,37,46],m4:[273,465,37,47],m5:[110,465,37,47],m6:[105,550,37,46],
 t3:[332,377,36,46],t4:[354,465,36,47],t5:[192,465,36,47],t6:[186,550,36,46]
};

export function photo(id,title){
 if(/^(ms|tv)[1-6]$/.test(id))return `<span class="pairedBooks">${photo(id[0]+id[2],'수학')}${photo(id[1]+id[2],'과학')}</span>`;
 if(!Object.hasOwn(coords,id))return '';
 const math=/^[mt]\d$/.test(id);
 const [W,H]=math?[486,640]:[2844,3552];
 const [x,y,w=201,h=271]=coords[id];
 const pct=n=>(100*n).toFixed(5)+'%';
 return `<span role="img" aria-label="${title} 시리즈 대표 표지" class="bookPhoto ${math?'math':'science'}Book" style="background-size:${pct(W/w)} ${pct(H/h)};background-position:${pct(x/(W-w))} ${pct(y/(H-h))}"></span>`;
}
const labs={
 charles:'팝콘실험실 샤를',edison:'팩토사이언스+ 에디슨',fabre:'팝콘실험실 파브르',curie:'팩토사이언스+ 퀴리',einstein:'팩토사이언스+ 아인슈타인'
};
export function scienceCalendar(grade,inquiry={}){
 const yearGrade=Number(inquiry.yearGrade?.match(/^초([1-6])$/)?.[1])||grade;
 const g=yearGrade, special=grade>=5&&g>=5&&inquiry.middle==='중등 과정도 비교';
 const h={3:'목 19:00~19:50',4:'금 19:00~19:50',5:'금 20:00~20:50',6:'금 21:00~21:50'};
 const lab=g===3?'fabre':g===4?'curie':'einstein';
 const issue={4:[4,10],5:[1,3],6:[7,8]}[g];
 const experiment=(period,i)=>[period,lab,labs[lab].split(' ')[1]+' '+i+'호'];
 const slots=g<3?[]:g===3?Array.from({length:6},(_,i)=>experiment((i+1)+'월',i+1)):[
 ['1~2월','j'+g+1,'줄기과학 '+g+'-1'],experiment('3월',issue[0]),
 ['4~5월','j'+g+2,'줄기과학 '+g+'-2'],experiment('6월',issue[1])
 ];
 if(g===5)slots.push(['7~9월','s5','과학 100제 5'],['10~11월','v5','맛있는 영재과학 5']);
 const middle=special?[['1~2월','life','생명과학'],['3~6월','earth','지구과학'],['7~12월','','물리학 · 출간 예정']]:[];
 return {g,slots,middle,hours:h[g]||'',lab:g<3?'':labs[lab]};
}

export function scienceYear(o,plan,grades){
 const g=Number(o.grade),p=o.inquiry||{},c=o.sciencePerf?.concepts,w=o.sciencePerf?.written;
 const enough=c?.filled>=4&&c.completion>=60&&w?.filled>=2&&w.completion>=50&&w.possible>0;
 const slow=enough&&(c.accuracy<70||w.points/w.possible<0.6);
 const span=slow?3:2;
 const books=[],labsByGrade=[];
 const names=['','샤를','에디슨','파브르','퀴리','아인슈타인','아인슈타인'];
 const labName=n=>n===g&&plan.lab?plan.lab[1].split(' ').at(-1):names[n];
 const put=(count,book,lab)=>{
   for(let j=0;j<count&&books.length<grades.length;j++){
     books.push(book);labsByGrade.push(lab);
   }
 };
 const startSecond=p.study==='1학기 완료';
 const completed=plan.ready||['두 학기 완료','개념과 서술 모두 익숙함'].includes(p.study);
 const label=g<3?'관찰과 설명':completed?(!plan.ready||slow?'한 달 보완 후 융합':'융합사고와 실전'):`한 학기 ${span}개월${enough?'':' (잠정)'}`;
 const reason=g<3?'실험에서 달라진 점을 말하고 과학 100제로 연결합니다.':
   !enough?'선택형과 서술형 답안을 더 확인한 뒤 조정합니다.':
   `선택형 ${c.filled}개 중 ${c.correct}개 정답 · 서술형 ${w.possible}점 중 ${w.points}점. `+
   (completed&&!plan.ready?'어려웠던 단원만 복습합니다.':slow?(c.accuracy<70?'교과 개념을 한 달 더 다집니다.':'근거 쓰기를 한 달 더 연습합니다.'):
    completed?'새 조건으로 바꾼 문제를 풉니다.':'실험으로 개념을 확인합니다.');
 while(books.length<grades.length&&grades[books.length]<3){
   const n=grades[books.length];
   put(1,'과학 100제 '+n,labName(n));
 }
 let n=Math.max(3,g);
 while(books.length<grades.length){
   const first=books.length;
   const done=n===g&&completed;
   const lab=labName(n);
   const slots=scienceCalendar(n).slots;
   const issue=idx=>slots[idx]?.[2]?.startsWith(lab+' ')?slots[idx][2]:lab;
   if(done&&(!plan.ready||slow))put(1,'취약 단원 복습','근거 쓰기');
   if(!done){
     for(let t=n===g&&startSecond?2:1;t<=2;t++){
       put(n===g?span:2,'줄기과학 '+n+'-'+t,t===1?'결과 예상':'조건 비교');
       put(1,'실험으로 확인',n===3?lab:issue(t===1?1:3));
     }
   }
   const used=n===g&&o.goal==='영재원'&&['과학','수학·과학 융합'].includes(p.field)&&p.progress==='완료';
   put(used?1:3,used?'100제 오답 복습':'과학 100제 '+n,'관찰 기록');
   put(2,'맛있는 영재과학 '+n,'근거 설명');
   put(1,'종합 점검','탐구 발표');
   if(n===3&&lab==='파브르'&&!done){
     for(let i=first;i<Math.min(first+6,books.length);i++)labsByGrade[i]=issue(i-first);
   }
   if(n===6){
     if(p.middle==='중등 과정도 비교'){
       for(const area of ['물리학','화학','생명과학','지구과학'])put(3,'중등 줄기과학 '+area,'관찰과 해석');
     }
     put(3,'초등 과학 총정리','탐구 설계');
     put(3,'자료 해석','그래프 읽기');
     put(3,'서술형 점검','결론 쓰기');
     while(books.length<grades.length)put(3,'다음 과정 상담','탐구 주제 선정');
   }else{
     n++;
     if(books.length<grades.length&&grades[books.length]<n)put(1,'다음 학년 준비','탐구 설계');
   }
 }
 return {books,labsByGrade,label,reason,span,completed,enough};
}

const root='https://anssamedu.com/';
const pages={
 120:'https://www.anssamedu.com/detail.php?category=1116&number=120',
 121:'https://anssamedu.com/detail.php?category=1117&number=121',
 122:'https://anssamedu.com/detail.php?category=1117&number=122',
 130:'https://anssamedu.com/detail.php?category=1118&number=130',
 135:'https://www.anssamedu.com/detail.php?category=1119&number=135',
 157:'https://anssamedu.com/detail.php?category=1104&number=157',
 372:'https://anssamedu.com/detail.php?category=1117&number=372',
 439:'https://www.anssamedu.com/detail.php?category=1116&number=439',
 687:'https://anssamedu.com/detail.php?category=1126&number=687',
 688:'https://anssamedu.com/detail.php?category=1128&number=688',
 689:'https://www.anssamedu.com/detail.php?category=1127&number=689',
 690:'https://www.anssamedu.com/detail.php?category=1127&number=690',
 761:'https://anssamedu.com/detail.php?category=1117&number=761',
 819:'https://anssamedu.com/detail.php?category=1117&number=819',
 845:'https://anssamedu.com/detail.php?number=845',
 1270:'https://www.anssamedu.com/detail.php?category=1118&number=1270',
 1346:'https://www.anssamedu.com/detail.php?category=1097&number=1346',
 1347:'https://www.anssamedu.com/detail.php?category=1097&number=1347',
 1348:'https://www.anssamedu.com/detail.php?category=1097&number=1348',
 1349:'https://www.anssamedu.com/detail.php?category=1097&number=1349',
 1350:'https://www.anssamedu.com/detail.php?category=1098&number=1350',
 1351:'https://anssamedu.com/detail.php?category=1098&number=1351',
 1352:'https://anssamedu.com/detail.php?category=1098&number=1352',
 1353:'https://anssamedu.com/detail.php?category=1098&number=1353',
 1370:'https://anssamedu.com/detail.php?category=1113&number=1370',
 1372:'https://www.anssamedu.com/detail.php?category=1113&number=1372',
 1567:'https://www.anssamedu.com/detail.php?category=1101&number=1567',
 1568:'https://www.anssamedu.com/detail.php?category=1101&number=1568',
 1569:'https://www.anssamedu.com/detail.php?category=1102&number=1569',
 1570:'https://www.anssamedu.com/detail.php?category=1102&number=1570',
 1571:'https://www.anssamedu.com/detail.php?category=1102&number=1571',
 1572:'https://www.anssamedu.com/detail.php?category=1102&number=1572'
};
function detail(number,title,label,kind='class'){
 return {title,label,kind,url:pages[number]};
}
function search(term,label='강의 검색'){
 return {title:term+' 강의 검색',label,kind:'search',url:root+'price_search.php?search_word='+encodeURIComponent(term)};
}
const thinking={
 '키즈팩토':[detail(439,'키즈팩토 원리·탐구 ABC 패키지','키즈팩토 강의')],
 '초등팩토 1':[detail(372,'초등팩토 Lv.1 탐구 C','탐구 C 강의'),search('초등팩토','다른 권 검색')],
 'PRE 1031':[detail(120,'1031 Pre A·B·C·D 패키지','Pre 강의')],
 '필즈 베이직':[search('필즈 베이직','베이직 강의 검색')],
 '1031 입문':[detail(121,'1031 입문 A','입문 A 강의'),detail(122,'1031 입문 B','입문 B 강의')],
 '1031 초급':[detail(130,'1031 초급 A·B·C·D 패키지','초급 강의')],
 '1031 중급':[detail(135,'1031 중급 A·B·C·D 패키지','중급 강의')],
 '필즈 입문':[detail(761,'필즈 수학 입문 상·중·하 패키지','입문 강의')],
 '필즈 초급':[detail(819,'필즈 수학 초급 상·하 패키지','초급 강의')],
 '필즈 중급':[detail(1270,'필즈 수학 중급 상·하 패키지','중급 강의')],
 '경시사고력':[search('경시사고력','경시사고력 강의 검색')],
 '모의고사':[search('황소','황소 대비 강의 검색')]
};
export function thinkingLinks(name){
 const links=Object.entries(thinking).filter(([k])=>name.includes(k)).sort(([a],[b])=>name.indexOf(a)-name.indexOf(b)).flatMap(([,links])=>links);
 return links;
}
const science100=[1567,1568,1569,1570,1571,1572];
const math100=[845,157,687,688,689,690];
const stem=[[1346,1347],[1348,1349],[1350,1351],[1352,1353]];
export function giftedLinks(grade){
 const mathGrade=grade===2?'1·2':String(grade);
 return [detail(math100[grade-1],'STEAM+ 창의사고력 수학 100제 초등 '+mathGrade+'학년','수학 100제 '+mathGrade+'학년'),
 detail(science100[grade-1],'2025 창의사고력 과학 100제 초등 '+grade+'학년','과학 100제 '+grade+'학년')];
}
export function scienceLinks(grade,title){
 if(title.includes('100제'))return giftedLinks(grade).slice(1);
 if(grade<=2){
  return grade===1?[search('팝콘실험실 샤를','샤를 강의 검색')]:[search('에디슨','에디슨 강의 검색')];
 }
 return stem[grade-3].map((id,i)=>detail(id,'2022 개정 최상위 줄기과학 초등 '+grade+'-'+(i+1),grade+'-'+(i+1)+' 강의'));
}
export function bookLinks(title,grade){
 if(/팝콘실험실|팩토사이언스/.test(title)){
  const name=title.split(' ').at(-1);
  return [search(name,name+' 강의 검색')];
 }
 if(/키즈올|맛있는 영재/.test(title))return [search(title,title+' 검색')];

 if(title.includes('쎈 초등'))return [search('쎈 초등수학','쎈 초등수학 강의 검색')];
 if(title.includes('디딤돌'))return [search('디딤돌','디딤돌 강의 검색')];
 if(title.startsWith('기적의 '))return [search(title.split(' ').slice(0,2).join(' '),'연산·도형 강의 검색')];
 if(title.includes('줄기과학')||title.includes('통합교과')||title.includes('과학 100제'))return scienceLinks(grade,title);
 return thinkingLinks(title);
}

export const sources={
 ged:'https://ged.kedi.re.kr/slct/noti/slctNotiStat.do',

 uni:'https://ged.kedi.re.kr/eduIns/eduInsList.do',
 invention:'https://www.moip.go.kr/ko/kpoContentView.do?menuCd=SCD0200374',

 nature:'https://www.kofses.or.kr/compet/student_01_26.htm',
 physics:'https://kphe.kps.or.kr/introduction',
 chemistry:'https://olympiad.kchem.org/board/article/1664'
};
