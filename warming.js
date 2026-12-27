import {scienceWords} from './ocr/science.js';
// The last three rubric slots are interchangeable, not fixed line numbers.
export const reversals=[
 {topic:/해수면|바다높이/,error:/(?:빙하|육지얼음).{0,12}녹.{0,10}(?:해수면|바다높이).{0,6}(?:낮아|하강|내려간)/,
  title:'해수면의 변화',note:'육지의 얼음이 녹아 바닷물이 늘어. 해수면은 높아져!',
  reason:'육지의 빙하가 녹으면 바다로 물이 더 들어갑니다. 해수면이 높아져 낮은 해안이 잠길 수 있습니다.'},
 {topic:/햇빛|태양빛/,error:/(?:얼음|빙하).{0,5}(?:줄|녹).{0,8}바다.{0,8}(?:햇빛|태양빛).{0,5}(?:덜|적게)흡수/,
  title:'햇빛 흡수량의 변화',note:'바다는 얼음보다 햇빛을 더 많이 흡수해!',
  reason:'밝은 얼음은 햇빛을 많이 반사합니다. 얼음이 줄어 어두운 바다가 더 드러나면 햇빛을 더 많이 흡수해 기온이 오릅니다.'}
];
export function warmingLosses(text,criteria){
 const slots=criteria.map((c,i)=>i>=2&&!c.earned?i:-1).filter(i=>i>=0);
 const loss=[];
 for(const row of text.split(/[\n\r.。!;①-⑨]+/u)){
  const key=scienceWords('S4-10',row).text.replace(/\s/g,'');
  if(!slots.length||/않|아니|틀리|취소|[?？]/.test(key))continue;
  const issue=reversals.find(e=>e.error.test(key));
  if(!issue||loss.some(l=>l.title===issue.title)||criteria.some(c=>c.earned&&issue.topic.test(scienceWords('S4-10',c.evidence).text.replace(/\s/g,''))))continue;
  const index=slots.shift();
  loss.push({...issue,index,line:row.trim(),points:criteria[index].max});
 }
 return loss;
}
