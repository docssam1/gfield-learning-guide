const $=s=>document.querySelector(s);
const response={
 A:['기획자형','예상했던 꼼꼼함과 함께 의논하는 모습도 보였습니다.','먼저 어떤 순서로 할지 정한 다음, 나한테 알려 줄래?'],
 B:['평화주의자형','함께 의논하는 모습과 스스로 정리하는 모습이 함께 보였습니다.','내 의견을 듣기 전에 네가 정한 순서를 먼저 알려 줄래?'],
 C:['아이디어뱅크형','새로운 시도보다 계획과 대화가 더 자주 나타났습니다.','네 방법을 먼저 그려 볼까, 같이 순서를 정해 볼까?'],
 D:['철학자형','원리를 파고드는 모습보다 정리와 의논이 두드러졌습니다.','이유를 먼저 생각해 볼까, 단서를 하나씩 같이 짚어 볼까?']
};
function compare(){const [t,a,q]=response[$('#guess').value];$('#type').textContent=t;$('#finding').textContent=a;$('#prompt').textContent='집에서 건넬 말　“'+q+'”'}
$('#guess').onchange=compare;compare();
const files=[['profile',2,'학습 성향 분석','부모님의 예상과 차이'],['faq',3,'이런 아이들은요?','학부모 질문 5가지'],['summary',4,'학력 진단 요약','수학·과학 한 장 요약'],['report',5,'상세 진단지 6쪽','단원·역량·문항별 분석'],['report',8,'손글씨 서술형 첨삭','진단지 5쪽 · 6점의 이유'],['roadmap',10,'3년 교재 로드맵','A4 가로 3쪽']];
$('#library').innerHTML=files.map(([id,n,t,s])=>`<article class="item"><a href="#page${n}"><img loading="lazy" src="images/${n}.jpg" alt="${t} 확대"></a><div><small>${s}</small><h3>${t}</h3><a href="#page${n}">크게 보기</a><a href="docs/${id}.pdf${n===8?'#page=5':''}">PDF ↗</a></div></article>`).join('');
const dialog=$('dialog'),pane=$('.pane');let pg=0;
function zoom(big){pane.classList.toggle('big',big);$('#zoom').textContent=big?'축소':'확대';pane.scrollTo(0,0)}
$('#paperZoom').onclick=()=>{location.hash='ink'};
function view(){
 const ink=location.hash==='#ink';
 for(const id of ['#prev','#next'])$(id).style.display=ink?'none':'';
 if(ink){pg=0;$('#sheet').src='images/essay.png';$('#sheet').alt='과학 10번 첨삭 예시';$('#num').textContent='손글씨 첨삭';if(!dialog.open)dialog.showModal();zoom(false);return}
 pg=Number(location.hash.match(/^#page(\d+)$/)?.[1])||0;
 if(pg<1||pg>12){if(dialog.open)dialog.close();return}
 if(!dialog.open)dialog.showModal();
 $('#sheet').src='images/'+pg+'.jpg';$('#sheet').alt='학부모 가이드 '+pg+'쪽';$('#num').textContent=pg+' / 12';$('#prev').disabled=pg===1;$('#next').disabled=pg===12;zoom(false)
}
function step(d){if(!pg||pg+d<1||pg+d>12)return;history.replaceState(null,'','#page'+(pg+d));view()}
$('#zoom').onclick=()=>zoom(!pane.classList.contains('big'));$('#sheet').onclick=$('#zoom').onclick;
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);
$('#close').onclick=()=>dialog.close();dialog.onclose=()=>{if(/^#page|^#ink/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)};
dialog.onkeydown=e=>{if(!pane.classList.contains('big')){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}};
if(matchMedia('(max-width:660px)').matches)$('video').poster='images/mobile.jpg';
window.onhashchange=view;view();