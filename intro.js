'use strict';
const $=s=>document.querySelector(s), video=$('video');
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

function showPreview(){
 const index=['math','science','essay','roadmap'].indexOf(location.hash.slice(1));
 if(index>=0){preview(index);$('#scores').scrollIntoView()}
}
window.addEventListener('hashchange',showPreview);showPreview();
