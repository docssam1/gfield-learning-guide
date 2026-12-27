// Spelling vocabulary only. Never consult answers, points or expected directions.
const topics={
 'S1-09':'스마트폰 사용시간 생활습관',
 'S1-10':'태양광 태양전지 에너지 전기에너지 햇빛',
 'S2-09':'재활용 재사용 이면지 종이컵',
 'S2-10':'층간소음 소음 진동 슬리퍼',
 'S3-09':'용수철 용수철저울 눈금 저울 무게',
 'S3-10':'강낭콩 햇빛 어둠상자 물줄기 떡잎 줄기',
 'S3-11':'물갈퀴 아가미 지느러미 서식지',
 'S3-12':'감염병 바이러스 마스크 예방접종 손씻기',
 'S3-13':'진동 소리 매질 전파 우주공간',
 'S4-09':'막대자석 클립 자석 자기력 나침반',
 'S4-10':'이산화탄소 온실기체 온실가스 지구온난화 해수면 빙하 북극곰 서식지 햇빛 기온 대기 얼음',
 'S4-11':'수증기 물방울 물의순환 증발 응결',
 'S4-12':'재사용 재활용 일회용품 다회용기 장바구니 플라스틱',
 'S4-13':'지진 해일 지진해일 대피소 지각',
 'S5-09':'소금물 설탕물 용해 용액 진하기',
 'S5-10':'맥박수 심장박동 호흡수 혈액 이산화탄소 산소',
 'S5-11':'풍향풍속계 풍속계 풍향계 바람개비 방위판 회전축',
 'S5-12':'볼록렌즈 오목렌즈 굴절 유리컵 햇빛',
 'S5-13':'에너지 처마 온돌 단열재 햇빛',
 'S6-09':'테라리엄 광합성 이산화탄소 수증기 물방울 햇빛 분해자',
 'S6-10':'전자석 전류 전지 철심 에나멜선 전선',
 'S6-11':'소화기 이산화탄소 베이킹소다 연소 산소',
 'S6-12':'태양고도 남중고도 자전축 지구본 계절 햇빛',
 'S6-13':'미세먼지 대기오염 이산화탄소 황산화물 질소산화물 산성비'
};
// Confusable spellings are accepted only for the corresponding subject.
// Keep real alternatives (질소, 산소, 오목/볼록, etc.) distinct.
const spellings=[
 [/이산화[단탄탐]소/g,'이산화탄소'],[/[햋햇햊헷햍][빛빚빗빋]/g,'햇빛'],
 [/북극[공금곰]/g,'북극곰'],[/온실기채/g,'온실기체'],[/해수먼/g,'해수면'],
 [/지구온난와/g,'지구온난화'],[/서식찌/g,'서식지'],
 [/용수[절철]/g,'용수철'],[/강난콩/g,'강낭콩'],[/물갈키/g,'물갈퀴'],
 [/수증끼/g,'수증기'],
 [/태양전찌/g,'태양전지'],[/소금믈/g,'소금물'],
 [/맥박쑤/g,'맥박수'],[/풍향풍속게/g,'풍향풍속계'],[/볼록랜즈/g,'볼록렌즈'],[/오목랜즈/g,'오목렌즈'],
 [/테라리움/g,'테라리엄'],[/광합썽/g,'광합성'],[/에나맬선/g,'에나멜선'],
 [/남중고또/g,'남중고도'],[/미세먼찌/g,'미세먼지']
];
export function scienceWords(id,raw,flags=[]){
 const vocab=topics[id]?.split(' ');
 const edits=[],hints=flags.map(f=>({...f,alts:[...f.alts]}));
 if(!vocab)return {text:raw,edits,flags:hints};
 const output=raw.split('');
 for(const line of raw.matchAll(/[^\n\r.!?。]+/g)){
  const indices=[];
  for(let i=0;i<line[0].length;i++)if(!/\s/.test(line[0][i]))indices.push(line.index+i);
  const s=indices.map(i=>raw[i]).join('');
  const apply=(m,term)=>{
   if(!vocab.includes(term)||m[0]===term||term.length!==m[0].length)return;
   const start=indices[m.index],end=indices[m.index+term.length-1]+1;
   if(edits.some(e=>e.start<end&&e.end>start))return;
   for(let j=0;j<term.length;j++)output[indices[m.index+j]]=term[j];
   edits.push({start,end,before:raw.slice(start,end),after:output.slice(start,end).join('')});
  };
  for(const [pattern,term] of spellings)if(vocab.includes(term))for(const m of s.matchAll(pattern))apply(m,term);
  if(/녹|해수면|얼음|북극/.test(s)&&!/방하쇠/.test(s))for(const m of s.matchAll(/방하(?=가|는|를|의|도|에|와|$)/g))apply(m,'빙하');
  // A verb can change the student's claim. Offer likely spellings for
  // ambiguous inflections for review; never award points based on a hint.
  if(/열|온실|대기/.test(s))for(const m of s.matchAll(/(?:같한|같힌|갇한)(?=다)/g)){
   for(const [k,char] of [...'갇힌'].entries()){
    const start=indices[m.index+k];
    if(raw[start]===char)continue;
    const f=hints.find(h=>h.start===start);
    if(f)f.alts=[char,...f.alts.filter(c=>c!==char)].slice(0,3);
    else hints.push({start,end:start+1,alts:[char]});
   }
  }
  // Model-supported near matches offer a choice, never substitute a guess.
  for(const term of vocab){
   for(let p=0;p<=s.length-term.length;p++){
    let bad=-1;
    for(let j=0;j<term.length;j++)if(term[j]!==s[p+j]){
     if(bad!==-1){bad=-2;break}
     bad=j;
    }
    if(bad<0)continue;
    const f=hints.find(h=>h.start===indices[p+bad]);
    if(f&&f.alts.includes(term[bad]))f.alts=[term[bad],...f.alts.filter(a=>a!==term[bad])];
   }
  }
 }
 const text=output.join('');
 return {text,edits,flags:hints.sort((a,b)=>a.start-b.start).filter(f=>!edits.some(e=>f.start>=e.start&&f.start<e.end))};
}
