// Photo pixels and drafts belong to this mounted view only. Never key them
// by an account, a student, or an exam id.
import {scienceWords} from './science.js';
import {proofEditor} from './proof.js';
import {paperRows,penLayer} from './pen.js';
import {overlayMarks} from './ink.js';
const mounts = new WeakMap();

async function decode(file) {
  if (!file.size || file.size > 35 * 1024 * 1024) throw Error('size');
  if (!/^image\/(jpe?g|png|webp|heic|heif|avif|bmp)$/i.test(file.type)) throw Error('type');
  let image, url;
  try {
    if (typeof createImageBitmap === 'function') {
      try { image = await createImageBitmap(file, {imageOrientation:'from-image'}); } catch {}
    }
    if (!image) {
      url = URL.createObjectURL(file);
      image = new Image();
      image.src = url;
      await image.decode();
    }
    if (!image.width || !image.height) throw Error('type');
    const scale = Math.min(1, 2000 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    image?.close?.();
    if (url) URL.revokeObjectURL(url);
  }
}

function markup() {
  const corners = ['왼쪽 위','오른쪽 위','왼쪽 아래','오른쪽 아래'].map((name, n) =>
    '<button type="button" class="oc-grip" data-corner="'+n+'" aria-label="'+name+' 모서리 조정" title="방향키로 조절"></button>').join('');
  return `
    <div class="oc-actions">
      <button type="button" data-do="camera">사진 찍기</button>
      <button type="button" data-do="file">사진 선택</button>
      <button type="button" data-do="manual">직접 쓰기</button>
    </div>
    <input hidden data-pick="camera" type="file" accept="image/*" capture="environment" aria-label="후면 카메라로 찍기">
    <input hidden data-pick="file" type="file" accept="image/*" aria-label="답안 사진 파일 선택">
    <p>이름과 얼굴을 빼고 답만 찍어 주세요. 손글씨는 이 기기에서 읽습니다. 사진은 외부로 보내지 않습니다.</p>
    <div class="oc-tools" hidden>
      <div class="oc-frame">
        <canvas role="img" aria-label="선택한 답안 사진"></canvas>
        <canvas class="oc-ink" aria-hidden="true" hidden></canvas><div class="oc-region" hidden><div class="oc-box">${corners}</div></div>
      </div>
      <div class="oc-actions">
        <button type="button" data-do="toggleInk" hidden>첨삭 숨기기</button><button type="button" data-do="zoom" hidden>첨삭 크게 보기</button>
        <button type="button" data-do="crop" aria-pressed="false">영역 선택</button>
        <button type="button" data-do="rotate">90° 회전</button>
        <button type="button" data-do="remove">사진 지우기</button>
      </div>
      <p class="oc-tip" hidden>네 모서리를 끌거나 방향키로 조절하세요. 한두 줄씩 고르면 더 잘 읽을 수 있어요.</p>
      <label class="oc-gain">대비 <input type="range" min="70" max="220" step="5" value="100"><output>100%</output></label>
      <div class="oc-actions"><button type="button" class="oc-main" data-do="read">글자 읽기</button><button type="button" data-do="hand">손글씨 정밀 인식</button></div>
    </div>
    <p class="oc-status" role="status" aria-live="polite"></p>
    <div class="oc-review" hidden>
      <div class="oc-editor-title"><b>사진에서 읽은 답안</b><div class="oc-bar" hidden><span class="oc-count" aria-live="polite"></span><button type="button" data-proof="next">다음 글자</button></div></div>
      <div class="oc-words" hidden></div>
      <div class="oc-edit"><div class="oc-mirror" aria-hidden="true"></div><textarea rows="6" aria-label="사진에서 읽은 답안" wrap="soft"  autocomplete="off" spellcheck="false" placeholder="답을 쓰거나 잘못 읽힌 글자를 고쳐 주세요."></textarea></div>
      <div class="oc-picks" hidden></div>
      <p>사진과 대조해 틀린 글자만 고치세요. 숫자와 단위도 확인하세요.</p>
      <button type="button" class="oc-main" data-do="apply" disabled>답안에 넣기</button>
    </div>`;
}

export function mount(host, id, onText, options={}) {
  mounts.get(host)?.();
  const root = document.createElement('section');
  root.className = 'c2m-ocr';
  root.setAttribute('aria-label','사진으로 답안 입력');
  root.innerHTML = markup();
  host.replaceChildren(root);
  const el = s => root.querySelector(s);
  const btn = action => el('[data-do="'+action+'"]');
  const canvas = el('canvas'), frame = el('.oc-frame'), region = el('.oc-region');
  const box = el('.oc-box'), draft = el('textarea'), gain = el('[type=range]');
  const read = btn('read'), review = el('.oc-review'), tools = el('.oc-tools');
  let alive = true, loading = false, run, drag, rect, sequence = 0, lastRead = '';
  // Prepare the bundled engine before a photo is selected. This import only
  // requests static assets, and is independent of the contents of the photo.
  const proof=proofEditor(root,draft);
  let geometry=null;
  const ink=el('.oc-ink');
  function paint(text,criteria=[]){
    frame.querySelector('.oc-pen')?.remove();
    frame.classList.remove('hideMarks');
    btn('toggleInk').hidden=true;
    btn('toggleInk').textContent='첨삭 숨기기';
    btn('zoom').hidden=true;
    ink.hidden=true;
    ink.width=ink.height=1;
    if(!text||!geometry||tools.hidden||!region.hidden)return 0;
    const {boxes,text:original}=geometry;
    const hand=boxes.some(b=>b.row);
    const rows=paperRows(id,geometry,text,criteria);
    const layer=penLayer(rows,canvas.width,canvas.height,hand);
    if(layer){
      frame.insertAdjacentHTML('beforeend',layer);
      btn('zoom').hidden=btn('toggleInk').hidden=false;
    }
    if(hand)return layer?rows.length:0;
    const spans=[];
    criteria.forEach((c,i)=>{
      if(!c.evidence)return;
      const a=text.indexOf(c.evidence);
      if(a>=0)spans.push({a,b:a+c.evidence.length,num:i+1});
    });
    // Reuse only unchanged readings. After edits keep unambiguous, exact lines.
    const offsets=[];
    if(text===original)offsets.push([0,original.length,0]);
    else for(const m of original.matchAll(/[^\n\r]+/g)){
      const s=m[0].trim(),a=text.indexOf(s),start=original.indexOf(s,m.index);
      if(s.length>=3&&a>=0&&text.indexOf(s,a+1)<0&&original.indexOf(s)===original.lastIndexOf(s))offsets.push([start,start+s.length,a-start]);
    }
    const marks=[];
    for(const box of boxes){
      const line=offsets.find(([a,b])=>a<=box.start&&b>=box.end);
      if(!line)continue;
      const start=box.start+line[2],end=box.end+line[2];
      if(!/[가-힣a-z0-9]/i.test(text.slice(start,end)))continue;
      const match=spans.find(s=>s.a<=start&&s.b>=end);
      marks.push({...box,tone:match?'ok':'warn',num:match?.num});
    }
    if(!marks.length)return layer?rows.length:0;
    ink.width=canvas.width;ink.height=canvas.height;
    overlayMarks(ink,layer?marks.map(m=>({...m,num:null})):marks,canvas);ink.hidden=false;btn('zoom').hidden=btn('toggleInk').hidden=false;
    return marks.length;
  }
  dispose.paint=paint;
  dispose.isReading=()=>!!run||loading;
  const engine = import('./engine.js').catch(() => null);
  const say = text => { if (alive) el('.oc-status').textContent = text; };
  function update() {
    const busy = !!run || loading;
    for (const control of root.querySelectorAll('button,input,textarea')) control.disabled = busy;
    btn('apply').disabled = busy || !draft.value.trim();
    read.disabled = loading;
    read.textContent = run ? '읽기 중지' : (region.hidden ? '글자 읽기' : '선택한 영역 읽기');
    region.style.pointerEvents = busy ? 'none' : '';
    btn('crop').setAttribute('aria-pressed', String(!region.hidden));
    btn('crop').textContent = region.hidden ? '영역 선택' : '전체 보기';
    el('.oc-tip').hidden = region.hidden;
  }
  function crop(enabled) {
    paint();
    drag = null;
    region.hidden = !enabled;
    rect = [.08,.08,.92,.92];
    drawBox();
    update();
  }
  function drawBox() {
    const [l,t,r,b] = rect;
    box.style.inset = [t,1-r,1-b,l].map(x => x*100+'%').join(' ');
  }
  function show(source) {
    geometry=null;
    canvas.width = source.width;
    canvas.height = source.height;
    canvas.getContext('2d').drawImage(source,0,0);
    frame.style.width = Math.min(780, Math.max(120,(frame.closest('.rvDesk')?235:430)*canvas.width/canvas.height))+'px';
    tools.hidden = false;
    crop(false);
  }
  function contrast() {
    el('output').textContent = gain.value+'%';
    canvas.style.filter = 'contrast('+gain.value+'%)';
  }
  function clearPhoto() {
    proof.reset();geometry=null;paint();
    sequence++;
    run?.abort();
    run = null;
    canvas.width = canvas.height = 1;
    tools.hidden = true;
    gain.value = '100';
    contrast();
    crop(false);
  }
  function dispose() {
    if (!alive) return;
    alive = false;proof.stop();
    clearPhoto();
    draft.value = lastRead = '';proof.reset();
    window.removeEventListener('pagehide', leave);
    mounts.delete(host);
    root.remove();
  }
  function leave() {
    loading = false;
    draft.value = lastRead = '';proof.reset();
    review.hidden = true;
    clearPhoto();
    say('');
  }
  window.addEventListener('pagehide', leave);
  mounts.set(host, dispose);

  for (const input of root.querySelectorAll('[data-pick]')) {
    input.onchange = async () => {
      const file = input.files[0];
      input.value = '';
      if (!file || run || loading) return;
      const ticket = ++sequence;
      loading = true;
      update();
      say('사진을 여는 중이에요.');
      try {
        const image = await decode(file);
        if (ticket !== sequence) return;
        gain.value = '100';
        contrast();
        show(image);
        say('필요하면 읽을 부분을 선택하세요.');
        if(options.autoRead&&!draft.value.trim()){loading=false;await scan(false,true)}
      } catch (error) {
        if (ticket === sequence) say(error.message === 'size' ? '35MB 이하 사진을 선택하세요.' : '사진을 열 수 없어요. JPG나 PNG를 선택하거나 답을 직접 써 주세요.');
      } finally {
        if (ticket === sequence) { loading = false; update(); }
      }
    };
  }
  const clamp = (x,min,max) => Math.min(max,Math.max(min,x));
  function adjust(start,n,dx,dy) {
    const [l,t,r,b] = start;
    const x = Math.min(.35,48/region.clientWidth), y = Math.min(.35,48/region.clientHeight);
    if (n < 0) {
      dx = clamp(dx,-l,1-r);
      dy = clamp(dy,-t,1-b);
      rect = [l+dx,t+dy,r+dx,b+dy];
    } else {
      rect = [...start];
      if (n%2) rect[2] = clamp(r+dx,l+x,1);
      else rect[0] = clamp(l+dx,0,r-x);
      if (n>1) rect[3] = clamp(b+dy,t+y,1);
      else rect[1] = clamp(t+dy,0,b-y);
    }
    drawBox();
  }
  box.onpointerdown = e => {
    if (!e.isPrimary || run || loading) return;
    drag = {start:rect, n:Number(e.target.dataset.corner ?? -1), x:e.clientX, y:e.clientY, id:e.pointerId};
    box.setPointerCapture(e.pointerId);
  };
  box.onpointermove = e => {
    if (drag?.id === e.pointerId && !run && !loading) {
      adjust(drag.start,drag.n,(e.clientX-drag.x)/region.clientWidth,(e.clientY-drag.y)/region.clientHeight);
    }
  };
  box.onlostpointercapture = () => {drag = null;};
  box.onkeydown = e => {
    const d = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!d) return;
    e.preventDefault();
    const step = e.shiftKey ? .05 : .01;
    adjust(rect,Number(e.target.dataset.corner),d[0]*step,d[1]*step);
  };
  gain.oninput = contrast;
  draft.oninput = () => { btn('apply').disabled = !draft.value.trim(); };
  async function scan(hand=false,auto=false) {
    if (run) {
      run.abort();
      run = null;
      update();
      say('읽기를 멈췄어요. 다시 읽거나 직접 써 주세요.');
      return;
    }
    if (draft.value.trim() && draft.value !== lastRead && !confirm('직접 쓴 초안을 새로 읽은 글로 바꿀까요?')) return;
    geometry=null;paint();
    const controller = run = new AbortController();
    update();
    say('이 기기에서 글자를 읽고 있어요.');
    try {
      const api = await engine;
      if (controller !== run) return;
      if (!api) throw Error('offline');
      const input = document.createElement('canvas');
      const [l,t,r,b] = region.hidden ? [0,0,1,1] : rect;
      input.width = Math.max(1,Math.round((r-l)*canvas.width));
      input.height = Math.max(1,Math.round((b-t)*canvas.height));
      input.getContext('2d').drawImage(canvas,-Math.round(l*canvas.width),-Math.round(t*canvas.height));
      const perform=async useHand=>{
        const reader=useHand?(await import('./hand.js')).handwriting:api.readPhoto;
        if(run!==controller)throw Error('stop');
        return reader(input,Number(gain.value),pct=>{
          if(run===controller)say((useHand?'손글씨 대조 중 ':'글자 읽는 중 ')+pct+'%');
        },controller.signal);
      };
      let reading=await perform(hand).catch(err=>{if(!auto||run!==controller)throw err;return {text:''}});
      if(auto&&run===controller&&(!reading.text||reading.quality<78)){
        const retry=await perform(true).catch(()=>null);
        if(retry&&/[가-힣A-Za-z0-9]/.test(retry.text)){reading=retry;hand=true}
      }
      const {boxes=[]}=reading;
      const {text,edits,flags}=scienceWords(id,reading.text,reading.flags);
      if (run !== controller) return;
      if (!/[가-힣A-Za-z0-9]/.test(text)) throw Error('blank');
      geometry={text,boxes:boxes.map(o=>({...o,
      x:(Math.round(l*canvas.width)+o.x*input.width)/canvas.width,
      y:(Math.round(t*canvas.height)+o.y*input.height)/canvas.height,
      w:o.w*input.width/canvas.width,h:o.h*input.height/canvas.height}))};
      draft.value = lastRead = text;
      proof.reset(flags,edits);
      say((hand?'손글씨 재인식 결과입니다. ':'')+(flags.length?'노란색 글자를 선택해 사진과 비교하세요.':'사진과 읽은 글이 일치하는지 확인하세요.'));
    } catch (error) {
      if (run !== controller) return;
      say(error.message === 'offline' ? '인식 도구를 열 수 없어요. 답을 직접 써 주세요.' : '잘 읽히지 않아요. 한 줄씩 선택하거나 직접 써 주세요.');
    } finally {
      if (run === controller) {
        run = null;
        review.hidden = false;
        update();
        review.scrollIntoView({block:'nearest'});
      }
    }
  }
  root.onclick = e => {
    const action = e.target.closest('button')?.dataset.do;
    if (!action || loading || (run && action !== 'read')) return;
    if (action === 'camera' || action === 'file') el('[data-pick="'+action+'"]').click();
    if(action==='toggleInk'){
      const hidden=frame.classList.toggle('hideMarks');
      btn('toggleInk').textContent=hidden?'첨삭 보이기':'첨삭 숨기기';
    }
    if(action==='zoom'){
      const viewer=document.createElement('dialog');
      viewer.className='oc-viewer';
      viewer.setAttribute('aria-label','사진 위 첨삭');
      viewer.innerHTML='<div><strong>사진 위 첨삭</strong><button type="button">닫기</button></div><section><div class="oc-sheet"></div></section>';
      const sheet=viewer.querySelector('.oc-sheet');
      for(const source of [canvas,ink]){
        if(source.hidden)continue;
        const copy=source.cloneNode(false);
        copy.getContext('2d').drawImage(source,0,0);
        sheet.append(copy);
      }
      const pen=frame.querySelector('.oc-pen');
      if(pen)sheet.append(pen.cloneNode(true));
      root.append(viewer);
      viewer.querySelector('button').onclick=()=>viewer.close();
      viewer.onclose=()=>viewer.remove();
      viewer.showModal();
    }
    if (action === 'crop') crop(region.hidden);
    if (action === 'rotate') {
      const temp = document.createElement('canvas');
      temp.width = canvas.height;
      temp.height = canvas.width;
      const ctx = temp.getContext('2d');
      ctx.translate(temp.width,0);
      ctx.rotate(Math.PI/2);
      ctx.drawImage(canvas,0,0);
      show(temp);
      say('사진을 돌렸어요. 필요하면 영역을 다시 선택하세요.');
    }
    if (action === 'remove') { clearPhoto(); say('사진을 지웠어요. 작성한 글은 그대로예요.'); }
    if (action === 'read') scan();
    if (action === 'hand') scan(true);
    if (action === 'manual') { review.hidden = false; draft.focus(); }
    if (action === 'apply' && draft.value.trim()) {
      crop(false);
      if (onText(draft.value.trim()) === false || !alive) return;
      draft.value = lastRead = '';proof.reset();
      review.hidden = true;
      update();
      say('답안에 넣었어요. 입력한 답을 확인하세요.');
    }
  };
  return dispose;
}
