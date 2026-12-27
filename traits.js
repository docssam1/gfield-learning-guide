// Local report templates from lete-on/personality, Git blob 5620efc96deadb0df287ae7c92741ba48552f640.
import {observationText} from './observations.js';
import { identify } from './identify.js';
 const mathLevelLabel = {
     '': '', kindergarten:'유치원 수준', elem1:'초1 수준', elem2:'초2 수준',
     elem3:'초3 수준', elem4:'초4 수준', elem5:'초5 수준', elem6:'초6 수준',
     mid1:'중1 수준', mid2:'중2 수준', mid3:'중3 수준', high:'고등 수준'
 };
 const mathAdvanceLabel = {
     '': '', none:'학년 수준', half:'반 학기 선행', one:'1년 선행',
     two:'2년 선행', three:'3년 이상 선행'
 };

 // 성향 × 수학 선행 조합 솔루션 (미리 작성)
 const mathSolutions = {
     A: {
  none: "{name}은 현재 학년 수준에서 공부하고 있습니다. 신중하고 꼼꼼한 성향의 아이는 하나를 완벽하게 이해한 후 다음으로 넘어가려는 경향이 강합니다. 선행보다는 현재 단계의 심화 문제를 다양하게 풀어보며 개념을 단단히 다지는 것이 우선입니다. 서두르지 않아도 됩니다. 기초가 탄탄한 아이는 선행을 시작했을 때 훨씬 빠르게 흡수합니다.",
  half: "{name}은 반 학기 정도 앞서 나가고 있습니다. 이 성향의 아이에게 반 학기 선행은 매우 이상적인 속도입니다. 새로운 개념을 미리 접해두면 학교 수업에서 두 번째로 만나는 개념이 되어 훨씬 안정적으로 이해할 수 있습니다. 다만 선행을 진행할 때도 완벽하게 이해하지 못한 채 진도만 나가는 것은 이 성향에 맞지 않습니다. 70% 이해 후 진도를 나가고 나중에 다시 돌아오는 방식을 연습시켜 주세요.",
  one: "{name}은 1년 선행 중입니다. 신중하고 꼼꼼한 성향의 아이가 1년 선행을 하는 경우, 진도보다 이해의 깊이가 훨씬 중요합니다. 선행 내용을 완벽하게 이해하려는 욕구 때문에 진도가 느려질 수 있습니다. 이 때 무리하게 속도를 올리기보다, 풀이 과정을 간결하게 쓰는 '풀이 다이어트' 훈련을 병행해주세요. 타임어택 연습도 주 1회 정도 추가하면 좋습니다.",
  two: "{name}은 2년 선행을 진행 중입니다. 2년 선행은 이 성향의 아이에게 상당한 부담이 될 수 있습니다. 모르는 부분을 드러내기 싫어하는 특성상, 이해하지 못한 채 진도를 따라가며 내부적으로 스트레스를 쌓는 경우가 많습니다. 현재 커리큘럼에서 완전히 이해하지 못한 단원이 있다면 솔직하게 체크하고, 해당 부분만 집중적으로 보완하는 시간을 반드시 주세요.",
  three: "{name}은 3년 이상 선행 중입니다. 매우 빠른 속도로 진행 중이므로, 이 성향의 아이가 따라가는 과정에서 표면적으로는 잘 하는 것처럼 보여도 내부적으로 이해의 공백이 생겨 있을 가능성이 높습니다. 지금 당장 진도보다 중요한 것은 이미 배운 내용의 완성도입니다. 주요 단원을 하나씩 점검하고, 불안한 부분은 반드시 짚고 넘어가는 시간을 별도로 마련해주세요."
     },
     B: {
  none: "{name}은 현재 학년 수준에서 공부하고 있습니다. 차분하고 사교적인 성향의 아이는 스스로 나서서 선행을 요청하는 경우가 드뭅니다. 하지만 이 성향은 꾸준히 하면 반드시 성과가 나옵니다. 지금 단계에서 가장 중요한 것은 매일 일정한 시간에 수학을 하는 루틴을 만드는 것입니다. 선행은 루틴이 자리 잡힌 후 자연스럽게 시작하면 됩니다.",
  half: "{name}은 반 학기 정도 선행 중입니다. 이 성향의 아이에게 반 학기 선행은 부담 없이 진행할 수 있는 적절한 속도입니다. 다만 학습 의욕이 오르락내리락할 수 있으므로, 부모님이 진도와 이해도를 주기적으로 체크해 주시는 것이 중요합니다. 배운 내용을 핵심 카테고리별로 요약하는 노트 습관을 함께 만들어 주세요.",
  one: "{name}은 1년 선행 중입니다. 선행 속도로는 적절하지만, 이 성향의 아이는 배운 내용을 빠르게 잊는 경향이 있습니다. 선행한 내용을 주기적으로 복습하는 시스템이 없으면 진도만 나가고 실력은 제자리인 경우가 생깁니다. 매주 1회 이전 단원 복습의 날을 만들어주세요.",
  two: "{name}은 2년 선행 중입니다. 2년 선행은 이 성향의 아이에게 꽤 빠른 속도입니다. 승부욕이 강하지 않은 성향이라 선행 중에 어려운 부분이 나오면 흥미를 잃고 손을 놓을 위험이 있습니다. 어려운 개념이 나왔을 때 '잠깐 멈추고 쉬운 단원으로 돌아가는 것'을 허용해주되, 반드시 다시 돌아오는 구조를 만들어주세요.",
  three: "{name}은 3년 이상 선행 중입니다. 빠른 선행 속도를 유지하려면 학습 동기가 매우 중요합니다. 지금 왜 이것을 공부해야 하는지, 이 수학이 어디에 쓰이는지 실생활과 연결된 이야기를 자주 해주세요. 목표가 명확할수록 이 성향의 아이는 더 꾸준하게 나아갑니다."
     },
     C: {
  none: "{name}은 현재 학년 수준에서 공부하고 있습니다. 활동적이고 적극적인 성향의 아이는 수학을 재미있게 느끼면 폭발적으로 흡수하는 능력이 있습니다. 지금 단계에서 선행을 시작하기 전에 꼭 해결해야 할 것이 있습니다. 바로 풀이 과정 쓰는 습관입니다. 암산으로 빠르게 넘기는 패턴을 지금 잡지 않으면 선행 이후 반드시 문제가 생깁니다.",
  half: "{name}은 반 학기 선행 중입니다. 이 성향의 아이에게 잘 맞는 속도입니다. 다만 선행 내용을 빠르게 훑고 지나가기 쉽습니다. 선행 후 2~3주 뒤 같은 내용을 다시 풀어보는 간단한 복습 루틴을 추가해주세요. 귀찮아하겠지만 퀴즈 형식으로 게임처럼 만들면 훨씬 잘 받아들입니다.",
  one: "{name}은 1년 선행 중입니다. 이 성향이 1년 선행을 할 때 가장 주의할 점은 '안다'와 '제대로 안다'의 구분입니다. 빠르게 훑으면 이해한 것 같지만, 실제로 풀어보면 잔실수가 많이 납니다. 선행 단원마다 마무리 테스트를 꼭 추가하고, 80점 이상이 나와야 다음 단원으로 넘어가는 기준을 만들어주세요.",
  two: "{name}은 2년 선행 중입니다. 2년 선행은 이 성향의 아이가 충분히 소화할 수 있는 범위입니다. 단, 선행 속도에 비해 기초 연산 실수가 많다면 지금 당장 속도를 줄이는 것이 맞습니다. 고등 수학에서의 작은 연산 실수는 큰 점수 손실로 이어지기 때문입니다. 주 2회 기초 연산 훈련을 병행해주세요.",
  three: "{name}은 3년 이상 선행 중입니다. 매우 빠른 속도이므로 이 성향의 강점인 빠른 흡수력을 최대한 활용하되, 약점인 복습 회피를 반드시 보완해야 합니다. 3-3-3 복습법(3시간·3일·3주 후)을 선행 커리큘럼에 구조적으로 끼워 넣지 않으면, 배운 내용이 쌓이지 않고 계속 새로 배우는 상황이 반복됩니다."
     },
     D: {
  none: "{name}은 현재 학년 수준에서 공부하고 있습니다. 탐구적이고 독립적인 성향의 아이는 왜 이것을 배워야 하는지 납득이 되어야 수학에 몰입합니다. 선행보다 먼저 '수학을 왜 배우는가'에 대한 깊은 대화를 나눠보세요. 수학이 실생활이나 관심 분야와 연결되는 순간, 스스로 더 나아가고 싶어합니다.",
  half: "{name}은 반 학기 선행 중입니다. 탐구형 아이에게 반 학기 선행은 새로운 개념의 '왜?'를 탐구할 시간이 충분한 속도입니다. 선행 진도를 나갈 때 단순히 풀이법을 익히는 것이 아니라, 개념이 왜 이렇게 정의되었는지, 어디에 쓰이는지를 함께 탐구하는 방식으로 진행해주세요. 그렇게 하면 선행이 훨씬 깊이 있게 쌓입니다.",
  one: "{name}은 1년 선행 중입니다. 이 성향의 아이가 1년 선행을 제대로 하려면 개념의 원리를 먼저 이해하고 넘어가야 합니다. 진도에 쫓겨 이해 없이 풀이법만 외우는 방식은 이 아이에게 가장 맞지 않습니다. 선생님이나 부모가 '왜 이 공식이 성립하는가'를 먼저 설명하고 납득시킨 후 진도를 나가는 순서를 지켜주세요.",
  two: "{name}은 2년 선행 중입니다. 2년 선행을 진행 중이라면 이미 납득이 되어 스스로 파고드는 단계일 가능성이 높습니다. 이 성향의 아이가 2년 선행에서 막히는 경우는 대부분 납득이 안 되는 단원을 만났을 때입니다. 억지로 넘어가게 하지 말고, 그 단원의 원리를 충분히 탐구할 수 있도록 시간을 주세요. 막힌 곳을 해결하면 이후 진도가 훨씬 빠르게 나갑니다.",
  three: "{name}은 3년 이상 선행 중입니다. 탐구적 성향의 아이가 3년 이상 선행을 하고 있다는 것은 수학에 강한 내적 동기가 있다는 의미입니다. 이 경우 KMO나 수학 올림피아드 방향도 고려해볼 수 있습니다. 단, 선행 진도에만 집중하기보다 관심 분야의 탐구 보고서나 심화 탐구 프로젝트를 병행하면 이 아이의 잠재력을 더욱 꽃피울 수 있습니다."
     }
 };

 const typeProfile = {
     A: {
  strengths: ['계획적이고 꼼꼼한 실행력', '높은 책임감과 완성도 추구', '한 번 배운 내용을 오래 기억', '집중력 있는 독립 학습 능력'],
  weaknesses: ['완벽주의로 인한 진도 지연', '질문·실수 노출을 두려워함', '새로운 환경 적응에 시간 필요', '결과에 대한 과도한 자기 비판'],
  studyMethods: ['풀이 과정 다이어트 연습 (불필요한 단계 줄이기)', '오답 후 차분한 원인 분석 루틴 만들기', '일대일 질문이 편한 환경 조성', '결과보다 노력 과정 중심 칭찬'],
  parentTip: '아이가 틀렸을 때 다그치지 마세요. "틀려도 괜찮아, 틀린 덕분에 알게 됐잖아"라는 말이 이 아이에게는 가장 큰 용기가 됩니다. 새로운 학원이나 환경 변화 전에는 충분히 설명해주시고, 스스로 준비할 시간을 주세요.'
     },
     B: {
  strengths: ['폭넓은 지식과 다방면 호기심', '원만한 대인관계와 이타심', '꾸준한 노력으로 묵직한 성과', '스트레스 해소 능력 (대화형)'],
  weaknesses: ['느긋한 시간 관리 습관', '승부욕 부족으로 쉽게 포기', '정적인 산만함 (멍 때리기)', '목표 의식이 추상적'],
  studyMethods: ['생각할 틈 없이 자동으로 시작하는 루틴 만들기', '핵심 카테고리별 필기·요약 노트 습관', '단기 목표를 세분화하여 작은 성취감 쌓기', '그룹 스터디 또는 친구와 함께 공부'],
  parentTip: '초등 4학년~중학 2학년 사이에 생활 루틴을 잡아주는 것이 핵심입니다. 이 시기를 놓치면 습관 형성이 어려워집니다. 아이와 친구처럼 대화하되, 장기 목표와 단계별 계획을 함께 세워주세요.'
     },
     C: {
  strengths: ['뛰어난 순간 집중력과 실행력', '강한 리더십과 친화력', '빠른 학습 속도와 응용력', '에너지 넘치는 도전 정신'],
  weaknesses: ['복습·반복 학습 기피', '풀이 과정 생략으로 인한 잔실수', '감정 기복과 학습 일관성 부족', '마무리가 약한 벼락치기 패턴'],
  studyMethods: ['40분 집중 + 짧은 휴식 반복 루틴', '3-3-3 복습법 (3시간·3일·3주 후 복습)', '소리 내어 말하며 공부하기', '퀴즈·게임 형태로 복습 유도'],
  parentTip: '잔소리보다 칭찬과 인정이 훨씬 효과적입니다. 아이가 관심 가지는 한 분야에서 "깃발을 꽂을" 수 있도록 집중 지원해주세요. 엄마와의 신뢰 관계가 흔들리면 학습 의욕도 함께 떨어지므로, 무조건적인 편이 되어주는 것이 우선입니다.'
     },
     D: {
  strengths: ['특정 분야 탁월한 몰입과 탐구력', '비판적 사고와 원리 이해 능력', '자기 주도적 학습 태도', '독창적 아이디어와 깊이 있는 사고'],
  weaknesses: ['납득 안 되면 완전히 거부', '단순 반복·암기 극도로 기피', '전반적 내신 관리 소홀 가능성', '기존 규칙·틀에 적응 어려움'],
  studyMethods: ['공부의 이유와 의미를 먼저 충분히 설명', '원리와 맥락 중심의 이해형 학습', '관심 분야 심화 탐구 보고서 작성', '큰 그림(로드맵)을 먼저 보여주고 세부 진행'],
  parentTip: '"왜 해야 해?"라는 질문이 반항이 아니라 이 아이의 학습 방식입니다. 충분히 납득시키면 스스로 깊이 파고듭니다. 관심 분야를 존중하면서도 내신 관리의 전략적 의미를 논리적으로 설명해주세요.'
     }
 };

 const diagnosisTemplates = {
     A: "{name} 어린이는 신중하고 꼼꼼한 '기획자형' 성향이 돋보입니다. 계획을 세우고 순서대로 실행할 때 안정감을 느끼며, 맡은 바를 완벽하게 해내려는 책임감이 강합니다. 결과보다는 노력하는 과정을 칭찬해주실 때 더 큰 자신감을 얻을 수 있습니다.",
     B: "{name} 어린이는 따뜻하고 사교적인 '평화주의자형' 성향을 가졌습니다. 친구들과의 관계를 중시하고 주변 사람을 잘 챙기는 이타적인 마음이 큽니다. 다소 행동이 느긋할 수 있으나, 꾸준히 노력하여 묵직한 성과를 내는 잠재력이 있습니다.",
     C: "{name} 어린이는 에너지가 넘치는 '아이디어뱅크형' 성향이 강합니다. 호기심이 많고 새로운 도전을 즐기며, 뛰어난 단기 집중력으로 빠르게 배우는 장점이 있습니다. 다소 산만해 보일 수 있지만, 이는 왕성한 에너지의 표현이므로 긍정적으로 이끌어주시는 것이 중요합니다.",
     D: "{name} 어린이는 자신만의 세계를 탐구하는 '철학자형' 성향을 보입니다. '왜?'라는 질문을 통해 원리를 파고들 때 강한 몰입도를 보이며, 자신이 납득해야 움직이는 주도적인 학습 태도를 가졌습니다. 관심 분야를 깊이 탐구할 수 있도록 지지해주세요.",
     AB: "{name} 어린이는 꼼꼼한 '기획자형'과 따뜻한 '평화주의자형'의 장점을 모두 가진 안정적인 유형입니다. 계획적이면서도 배려심이 깊어 주변과 조화를 이루며 성장합니다. 완벽주의로 인한 스트레스를 주변 사람들과 나누며 해소할 수 있도록 도와주세요.",
     AC: "{name} 어린이는 꼼꼼하게 계획하는 '기획자형'의 면모와, 이를 빠르게 실행하는 '아이디어뱅크형'의 장점을 모두 갖춘 보기 드문 유형입니다. 때로는 완벽주의와 즉흥성이 충돌하여 스트레스를 받을 수 있으니, 유연하게 대처할 수 있도록 격려해주세요.",
     AD: "{name} 어린이는 신중한 '기획자형'과 탐구하는 '철학자형'이 결합된 깊이 있는 유형입니다. 철저히 준비하고 원리를 파고드는 능력이 뛰어나며, 한 번 이해한 것은 오래 기억합니다. 완벽하게 이해하기 전에는 진도 나가기를 어려워할 수 있으니 충분한 시간을 주세요.",
     BA: "{name} 어린이는 사교적인 '평화주의자형'을 바탕으로 신중한 '기획자형'의 면모도 갖췄습니다. 주변과 잘 어울리면서도 맡은 일은 꼼꼼하게 처리합니다. 느긋한 편이나 목표가 생기면 계획적으로 움직이는 잠재력이 있습니다.",
     BC: "{name} 어린이는 따뜻한 '평화주의자형'과 활발한 '아이디어뱅크형'의 장점을 지닌 사교적인 유형입니다. 친구들과 함께할 때 에너지가 넘치고, 다양한 아이디어로 주변을 즐겁게 합니다. 넘치는 에너지를 잘 방향 잡아주는 것이 핵심입니다.",
     BD: "{name} 어린이는 폭넓은 지식을 바탕으로 차분하게 탐구하는 '평화주의자형'과 '철학자형'의 장점을 모두 가졌습니다. 큰 그림을 보면서도 한 분야에 깊이 파고드는 잠재력이 있으니, 구체적인 목표를 함께 세워주시면 좋습니다.",
     CA: "{name} 어린이는 창의적인 '아이디어뱅크형'을 주성향으로, 신중한 '기획자형'의 면모도 갖췄습니다. 빠른 아이디어와 꼼꼼함이 결합되어 실행력이 뛰어납니다. 때로 너무 많은 것을 한꺼번에 하려다 지칠 수 있으니 우선순위를 잡아주세요.",
     CB: "{name} 어린이는 에너지 넘치는 '아이디어뱅크형'에 따뜻한 '평화주의자형'이 더해진 사랑받는 유형입니다. 리더십이 있으면서도 배려심이 깊어 주변에 친구가 많습니다. 관계에서 에너지를 얻으므로 좋은 학습 환경을 만들어주는 것이 중요합니다.",
     CD: "{name} 어린이는 창의적인 '아이디어뱅크형'과 탐구적인 '철학자형'이 결합된 독창적인 유형입니다. 순간 집중력과 깊은 탐구욕이 함께하여 특정 분야에서 놀라운 성과를 낼 수 있습니다. 관심 분야에서 '깃발'을 꽂을 수 있도록 지원해주세요.",
     DA: "{name} 어린이는 탐구적인 '철학자형'을 바탕으로 신중한 '기획자형'의 꼼꼼함도 갖췄습니다. 납득이 되면 철저하게 계획하고 완벽하게 수행하려는 강한 의지가 있습니다. 왜 해야 하는지 충분히 설명해주면 스스로 계획을 세워 실행합니다.",
     DB: "{name} 어린이는 탐구적인 '철학자형'에 사교적인 '평화주의자형'이 더해진 균형 잡힌 유형입니다. 깊이 있는 탐구를 즐기면서도 주변과 조화롭게 지냅니다. 관심 분야를 함께 탐구하는 친구나 멘토가 생기면 더욱 빠르게 성장합니다.",
     DC: "{name} 어린이는 탐구적인 '철학자형'과 활발한 '아이디어뱅크형'이 결합된 독보적인 유형입니다. 깊은 탐구욕과 빠른 실행력이 만나 독창적인 결과물을 만들어냅니다. 납득이 되는 목표가 생기면 강렬하게 몰입하므로, 의미 있는 도전 과제를 제시해주세요."
 };
        function getMathActions(type, advance, age) {
            const ageNum = parseInt(age);
            const isMiddle = ageNum >= 13;
            const isAdvanced = ['two','three'].includes(advance);

            const base = {
                A: [
                    '매일 풀이 과정을 간결하게 쓰는 연습 10분',
                    '오답 후 바로 채점하지 않고 다시 풀어보기',
                    isAdvanced ? '선행 단원별 완성도 체크리스트 만들기' : '현재 단계 심화 문제 주 3회',
                    '모르는 것 발견 즉시 메모해두는 습관',
                ],
                B: [
                    '매일 같은 시간에 수학 시작하는 루틴 고정',
                    isAdvanced ? '주 1회 이전 단원 복습의 날 운영' : '핵심 개념 카테고리별 요약 노트 작성',
                    '배운 내용을 친구에게 설명해보기 (말하기 복습)',
                    isMiddle ? '내신 시험 3주 전부터 해당 단원 서술형 대비' : '문제집 오답을 색깔별로 분류하기',
                ],
                C: [
                    '풀이 과정 생략 금지 → 오답 즉시 두 줄 메모',
                    '40분 집중 타이머 → 10분 휴식 반복',
                    isAdvanced ? '선행 단원 마무리 테스트 80점 통과 후 진도 이동' : '3-3-3 복습법 (3시간·3일·3주 후 같은 문제 재풀이)',
                    '시험 전 마음 가라앉히기 루틴 (심호흡 2분)',
                ],
                D: [
                    '새 단원 시작 전 "왜 이걸 배우는가" 5분 토론',
                    '공식 증명 노트 만들기 (외우지 말고 이해로)',
                    isAdvanced ? '관심 분야와 수학을 연결한 탐구 주제 1개 잡기' : '원리 이해 후 유사 문제 3개만 정확히 풀기',
                    isMiddle ? '내신보다 수학 탐구 보고서 경험 1회 목표' : '수학 퍼즐·패턴 찾기 활동으로 흥미 유지',
                ],
            };
            return base[type] || base['A'];
        }
const studentArt='traits/learners.png';
export function avatarPicker(p){
 return `<div class="lspPicker noPaper" role="group" aria-label="결과지 캐릭터"><b>결과지 캐릭터</b>${['boy','girl'].map((v,i)=>`<label><input type="radio" name="avatar" data-trait="avatar" value="${v}" ${(p.avatar||'boy')===v?'checked':''}>${i?'여학생':'남학생'}</label>`).join('')}</div>`;
}
function learner(code,p){
 return `<div class="lspArt">${[...code].map((t,i)=>`<div><span class="lspCrop"><img ${i?'':'id="char-img-chart"'} src="${studentArt}" alt="${identify.typeNames[t]} ${p.avatar==='girl'?'여학생':'남학생'}" style="left:-${('ABCD'.indexOf(t)*100+10)*1.25}%;top:${p.avatar==='girl'?-100:0}%"></span><small>${i?'보조':'주성향'} · ${labels['ABCD'.indexOf(t)]}</small></div>`).join('')}</div>`;
}
const labels=['기획력','사회성','창의성','탐구력'];
const ages={young:'7~9세',middle:'10~12세',high:'13~15세'};
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function traitFields(p){
 const select=(key,title,options)=>`<label>${title}<select data-trait="${key}"><option value="">선택 안 함</option>${Object.entries(options).filter(([k])=>k).map(([k,v])=>`<option value="${k}" ${p[key]===k?'selected':''}>${v}</option>`).join('')}</select></label>`;
 return `<div class="traitPrefs"><strong>검사 전 예상과 수학 진도 <small>선택</small></strong>${select('prediction','평소에 어떤 모습이 가장 자주 보이나요?',{A:'순서를 정하고 꼼꼼히 마무리합니다',B:'다른 사람과 함께 의논합니다',C:'새로운 방법을 시도합니다',D:'원리를 깊이 파고듭니다'})}${select('level','현재 수학 수준',mathLevelLabel)}${select('advance','선행 정도',mathAdvanceLabel)}</div>`;
}
export function metrics(p){
 const raw={A:0,B:0,C:0,D:0};
 p.picks.forEach((n,i)=>Object.entries(identify.questions[p.group][i].options[n].score).forEach(([k,v])=>raw[k]+=v));
 return Object.values(identify.normalize(raw));
}
function radar(data){
 const pt=(i,v)=>[155+[0,1,0,-1][i]*v*.88,115+[-1,0,1,0][i]*v*.88];
 const line=vals=>vals.map((v,i)=>pt(i,v).join(',')).join(' ');
 return `<svg viewBox="0 0 310 230" id="radar-chart" role="img" aria-label="${labels.map((t,i)=>t+' '+data[i]).join(', ')}">
 ${[20,40,60,80,100].map(n=>`<polygon points="${line(data.map(()=>n))}" stroke="#ffffff50" fill="#ffffff05"/>`).join('')}
 <path d="M67 115H243M155 27V203" stroke="#ffffff50"/>
 <polygon points="${line(data)}" fill="#53cff67a" stroke="#6ee7ff" stroke-width="3"/>
 ${data.map((v,i)=>{const [x,y]=pt(i,v);return `<circle cx="${x}" cy="${y}" r="4" fill="white"/>`}).join('')}
 ${labels.map((t,i)=>`<text x="${[155,274,155,36][i]}" y="${[18,120,222,120][i]}" text-anchor="middle" fill="white" font-size="16" font-weight="700">${t}</text>`).join('')}</svg>`;
}

export function traitResult(p,r,controls='',sample=null){
 const code=r.primaryType+(r.isMixed?r.secondaryType:'');
 const data=metrics(p),t=typeProfile[r.primaryType],name=esc(sample?.name||'우리 아이');
 const stamp=sample?.stamp||new Date().toLocaleDateString('ko-KR');
 const chips=data.map((v,i)=>`<div class="score-chip" style="--amount:${v}%"><span class="score-chip-label">${labels[i]}</span><span class="score-chip-val">${v}%</span></div>`).join('');
 const young=p.group==='young'&&r.primaryType==='C';
 const list=a=>a.map(v=>'<li>'+esc(young?v.replace('40분 집중','10분 집중').replace('풀이 과정 생략 금지 → 오답 즉시 두 줄 메모','푼 방법을 그림 한 장이나 한 줄 식으로 남기기'):v)+'</li>').join('');
 const hasMath=!!(mathLevelLabel[p.level]&&mathAdvanceLabel[p.advance]);
 const expected=identify.typeNames[p.prediction],main=identify.typeNames[r.primaryType];
 const habits={A:'순서를 정하고 마무리하기',B:'다른 사람과 의논하기',C:'새로운 방법 시도하기',D:'원리와 이유 파고들기'};
 const ask={A:'어디부터 시작할지 순서를 정해 볼까?',B:'서로 생각한 방법을 번갈아 말해 볼까?',C:'처음과 다른 방법으로도 풀 수 있을까?',D:'그 방법이 되는 이유를 알아볼까?'};
 const keys=['A','B','C','D'],top=keys.filter((k,i)=>data[i]===Math.max(...data));
 const shown=top.length>1?top:r.isMixed?[r.primaryType,r.secondaryType]:[r.primaryType];
 const related=shown.includes(p.prediction),other=shown.find(k=>k!==p.prediction);
 const finding=!expected?'이번에는 사전 예상을 선택하지 않아 차이를 판단하지 않습니다.':top.length>1&&related?'예상한 성향과 다른 성향이 함께 가장 높았습니다.':p.prediction===r.primaryType?'예상과 가장 많이 나타난 모습이 일치합니다.':related?'예상한 모습도 나타났고, 다른 모습이 더 자주 나타났습니다.':'평소 떠올린 모습과 이번 응답에서 두드러진 모습이 다릅니다.';
 const focus=other||r.primaryType;
 const proof=p.picks.map((n,i)=>({i,n,w:identify.questions[p.group][i].options[n].score[focus]||0})).sort((a,b)=>b.w-a.w)[0];
 const compare=`<div class="lens"><div><small>부모님의 예상</small><b>${expected||'선택 안 함'}</b><span>${habits[p.prediction]||'사전 응답 없음'}</span></div><div><small>관찰 10문항에서 보인 모습</small><b>${shown.map(k=>identify.typeNames[k]).join(' · ')}</b><span>${shown.map(k=>habits[k]).join(' · ')}</span></div></div>
 <strong>${finding}</strong>
 ${proof?.w>0?`<p>관찰 ${proof.i+1}번에서 고른 답　“${esc(observationText(p.group,proof.i).options[proof.n].text)}”</p>`:''}
 <p><b>집에서 물어보세요</b>　“${ask[focus]}” ${expected&&!related?'익숙한 과제와 낯선 과제에서 각각 무엇부터 하는지 비교해 주세요.':'아이가 먼저 선택한 방법을 기다려 주세요.'}</p>`;
 return `
  <div id="screen-result" class="responsePaper">


    <div class="report-header">
      <div class="report-header-inner">
        <div class="report-header-text">
          <div class="report-date-str" id="r-date">LSP-10 · ${stamp}</div>
          <h1 class="report-title-txt" id="r-title">${name} 학습 성향 분석<span class="srTrait">${r.label}</span></h1>
          <div class="report-subtitle-txt" id="r-subtitle">${ages[p.group]+' · '+r.label}</div>
          <div class="report-badge-txt" id="r-badge">${r.isMixed?'혼합형 · 복합 성향':'단일 주성향'}</div>
        </div>

      </div>
      <div class="score-chips" id="score-chips">${chips}</div>
    </div>


    <div class="rpt-section">
      <div class="rpt-section-head">
        <span class="rpt-section-num">01</span>
        <span class="rpt-section-title">종합 진단 총평</span>
      </div>
      <div id="r-diagnosis" class="rpt-body">${diagnosisTemplates[code].replaceAll('{name} 어린이',name).replaceAll('{name}',name)}</div>
    </div>


    <div class="rpt-section">
      <div class="rpt-section-head">
        <span class="rpt-section-num">02</span>
        <span class="rpt-section-title">학습 성향 분석</span>
      </div>
      <div class="chart-card">
        <div class="chart-char-row">
          <div class="chart-wrap">
            ${radar(data)}
          </div>
          <div class="chart-char-right">
            ${learner(code,p)}
          </div>
        </div>
        <div class="chart-legend">
          <span><strong>기획력</strong> — 계획·완성도</span>
          <span><strong>사회성</strong> — 관계·배려</span>
          <span><strong>창의성</strong> — 도전·실행</span>
          <span><strong>탐구력</strong> — 원리·몰입</span>
        </div>
      </div>
    </div>


    <div class="rpt-section">
      <div class="rpt-section-head">
        <span class="rpt-section-num">03</span>
        <span class="rpt-section-title">강점 &amp; 성장 포인트</span>
      </div>
      <div class="trait-grid">
        <div class="trait-card trait-strength">
          <div class="trait-head"><span class="traitIcon" aria-hidden="true">✅</span> 핵심 강점</div>
          <ul id="r-strengths" class="trait-list">${list(t.strengths)}</ul>
        </div>
        <div class="trait-card trait-weakness">
          <div class="trait-head"><span class="traitIcon" aria-hidden="true">⚠️</span> 성장 포인트</div>
          <ul id="r-weaknesses" class="trait-list">${list(t.weaknesses)}</ul>
        </div>
      </div>
    </div>


    <div class="rpt-section">
      <div class="rpt-section-head">
        <span class="rpt-section-num">04</span>
        <span class="rpt-section-title">맞춤형 학습 전략</span>
      </div>
      <div class="study-card">
        <div class="study-card-title"><span class="traitIcon" aria-hidden="true">🎯</span> 추천 학습법</div>
        <ul id="r-study-methods" class="study-list">${list(t.studyMethods)}</ul>
      </div>
      <div class="parent-card">
        <div class="parent-card-title"><span class="traitIcon" aria-hidden="true">👨‍👩‍👧</span> 부모님 가이드</div>
        <div id="r-parent-tip" class="parent-card-body">${p.group==='young'?({
          A:'미리 오늘 풀 분량을 함께 정합니다. 틀린 문제에서 맞게 시작한 부분을 먼저 짚고 한 단계만 고쳐 보도록 합니다.',
          B:'아이가 설명하는 동안 끝까지 듣고, 함께 정한 시간에 한 문제씩 번갈아 풉니다. 끝난 뒤 아이가 알려 준 방법을 말로 되짚어 주세요.',
          C:'여러 풀이가 떠오르면 한 가지를 골라 그림이나 식으로 마무리합니다. 새로운 방법은 그다음에 함께 비교해 주세요.',
          D:'아이가 궁금해한 이유를 작은 수나 직접 만질 수 있는 물건으로 확인하고 스스로 설명할 시간을 주세요.'
        })[r.primaryType]:t.parentTip}</div>
      </div>
    </div>


    <div class="rpt-section" id="r-math-section" ${hasMath?"":"hidden"}>
      <div class="rpt-section-head">
        <span class="rpt-section-num">05</span>
        <span class="rpt-section-title">수학 학습 솔루션</span>
      </div>
      <div class="math-badge" id="r-math-badge">${hasMath?mathLevelLabel[p.level]+' · '+mathAdvanceLabel[p.advance]:''}</div>
      <div class="rpt-body" id="r-math-text">${hasMath?young&&p.advance==='none'?'새로운 문제를 놀이처럼 시작하면 집중하기 쉽습니다. 계산을 마친 뒤에는 그림과 식 중 하나를 골라 풀이를 남기고 가족에게 설명하도록 도와주세요.':mathSolutions[r.primaryType][p.advance].replaceAll('{name}',name):''}</div>
      <div class="math-action-card">
        <div class="math-action-title"><span class="traitIcon" aria-hidden="true">📋</span> 지금 당장 실천할 것</div>
        <ul id="r-math-actions" class="study-list">${hasMath?list(getMathActions(r.primaryType,p.advance,p.group==='high'?14:9)):''}</ul>
      </div>
    </div>


    <div class="rpt-section">
      <div class="rpt-section-head">
        <span class="rpt-section-num" id="r-compare-num">${hasMath?"06":"05"}</span>
        <span class="rpt-section-title">부모님의 예상과 관찰 결과</span>
      </div>
      <div class="compare-box" id="r-compare">${compare}</div>
    </div>

 <p class="traitFoot">보호자 응답을 환산한 지표입니다. 또래 순위나 정답률을 뜻하지 않으며, 네 값의 합은 100%와 다를 수 있습니다.</p>
 ${controls}</div>`;
}
