// Track UTF-16 textarea offsets, including IME replacements. Never apply guesses automatically.
export function rebaseFlags(before,after,flags){
 let start=0,left=before.length,right=after.length;
 while(start<left&&start<right&&before[start]===after[start])start++;
 while(left>start&&right>start&&before[left-1]===after[right-1]){left--;right--}
 return flags.flatMap(f=>f.end<=start?[f]:f.start>=left?[{...f,start:f.start+right-left,end:f.end+right-left}]:[]);
}
export function proofEditor(root,draft){
 const mirror=root.querySelector('.oc-mirror'),bar=root.querySelector('.oc-bar'),count=root.querySelector('.oc-count');
 const picks=root.querySelector('.oc-picks'),next=root.querySelector('[data-proof=next]');
 const words=root.querySelector('.oc-words');
 let edits=[],flags=[],previous='',current=-1,composing=false;
 function sync(){
  mirror.style.width=draft.clientWidth+'px';
  mirror.style.height=draft.clientHeight+'px';
  mirror.scrollTop=draft.scrollTop;mirror.scrollLeft=draft.scrollLeft;
 }
 function buttons(){
  picks.replaceChildren();
  const f=flags[current];picks.hidden=!f;
  if(!f)return;
  const add=(text,action,title)=>{
   const b=document.createElement('button');b.type='button';b.textContent=text;
   b.setAttribute('aria-label',title);b.onclick=action;picks.append(b);
  };
  const ch=draft.value.slice(f.start,f.end);
  const label=document.createElement('b');label.textContent='‘'+ch+'’';picks.append(label);
  for(const alt of f.alts)add(alt,()=>{
   if(draft.disabled||composing||flags[current]!==f)return;
   draft.setRangeText(alt,f.start,f.end,'end');
   draft.dispatchEvent(new Event('input',{bubbles:true}));
   jump(flags.findIndex(item=>item.start>=f.start));
  },ch+' 대신 '+alt+' 입력');
  add('그대로',()=>{
   if(composing||flags[current]!==f)return;
   const i=current;
   flags.splice(i,1);current=-1;draw();jump(i);
  },ch+' 그대로 두기');
 }
 function changes(){
  words.replaceChildren();words.hidden=!edits.length;
  if(!edits.length)return;
  const title=document.createElement('b');title.textContent='과학 낱말 교정';words.append(title);
  for(const e of edits){
   const undo=document.createElement('button');undo.type='button';
   undo.textContent=e.before+' → '+e.after+'  ↶';
   undo.setAttribute('aria-label',e.after+' 교정 취소, '+e.before+' 복원');
   undo.title='교정 전 글자로 되돌리기';
   undo.onclick=()=>{
    if(composing||draft.disabled||draft.value.slice(e.start,e.end)!==e.after)return;
    draft.setRangeText(e.before,e.start,e.end,'select');
    draft.dispatchEvent(new Event('input',{bubbles:true}));
    draft.focus();
   };
   words.append(undo);
  }
 }
 function draw(){
  const nodes=[];let offset=0;
  for(const [i,f] of flags.entries()){
   nodes.push(previous.slice(offset,f.start));
   const mark=document.createElement('mark');mark.textContent=previous.slice(f.start,f.end);
   if(i===current)mark.className='active';
   nodes.push(mark);offset=f.end;
  }
  nodes.push(previous.slice(offset)+'\u200b');mirror.replaceChildren(...nodes);
  count.textContent='확인할 글자 '+flags.length+'개';
  bar.hidden=!flags.length;buttons();sync();
 }
 function jump(i){
  if(composing||draft.disabled)return;
  if(!flags.length){draft.focus({preventScroll:true});return}
  current=i<0||i>=flags.length?0:i;
  const f=flags[current];
  draft.focus({preventScroll:true});draft.setSelectionRange(f.start,f.end);
  draw();
  const mark=mirror.querySelector('mark.active');
  draft.scrollTop=Math.max(0,mark.offsetTop-draft.clientHeight/2+mark.offsetHeight/2);
  sync();draft.scrollIntoView({block:'nearest'});
 }
 function inspect(){
  if(composing)return;
  const a=draft.selectionStart,b=draft.selectionEnd;
  let i=flags.findIndex(f=>f.start===a&&(b===a||b===f.end));
  if(i<0&&a===b)i=flags.findIndex(f=>f.end===b);
  if(i!==current){current=i;draw()}
 }
 function edited(){
  edits=rebaseFlags(previous,draft.value,edits);changes();
  flags=rebaseFlags(previous,draft.value,flags);previous=draft.value;current=-1;draw();
 }
 next.onclick=()=>jump(current+1);
 draft.addEventListener('compositionstart',()=>{composing=true});
 draft.addEventListener('compositionend',()=>{composing=false;edited()});
 draft.addEventListener('input',()=>{if(!composing)edited()});
 draft.addEventListener('scroll',sync);
 draft.addEventListener('click',inspect);draft.addEventListener('keyup',inspect);
 const resize=new ResizeObserver(sync);resize.observe(draft);
 return {
  reset(items=[],corrections=[]){
   edits=corrections;changes();
   previous=draft.value;
   flags=items.filter(f=>f.start>=0&&f.start<f.end&&f.end<=previous.length);
   current=-1;draft.scrollTop=0;draw();
  },
  stop(){resize.disconnect()}
 };
}