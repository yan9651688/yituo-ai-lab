'use strict';
(() => {
 const el=id=>document.getElementById(id);
 const model='gpt-6.2-sol',other='gpt-6.3-astra';
 const tasks=[
  ['只答 7 × 8 的结果。','演示专用',model,'14:02:17','14:02:20',[
   ['14:02:21','演示专用',model,34],['14:02:19','演示专用',model,8],
   ['14:02:18','办公',model,15],['14:02:17','演示专用',model,12]]],
  ['把 09:50 往后推 25 分钟。','日历',other,'09:50:10','09:50:19',[
   ['09:50:18','日历',other,26],['09:50:16','日历',model,31],
   ['09:50:12','日历',other,50],['09:50:08','日历',other,47]]],
  ['把 12,050 米换算成公里。','里程',model,'17:40:00','17:40:09',[
   ['17:40:08','里程',model,17],['17:40:05','里程',model,13],
   ['17:40:03','里程',model,9],['17:40:02','通勤',other,120]]],
  ['只返回“金陵”两个字。','题字',model,'20:03:01','20:03:04',[
   ['20:03:05','题字',other,85],['20:03:04','海报',model,41],
   ['20:03:02','题字',model,16],['20:03:00','题字',model,38]]]
 ];
 let at=0,buttons=[],expected=[],locked=false;
 const sum=ids=>ids.reduce((n,i)=>n+tasks[at][5][i][3],0);
 const format=n=>Math.floor(n/1000)+'.'+String(n%1000).padStart(3,'0');
 const selected=()=>buttons.flatMap((btn,i)=>btn.checked?[i]:[]);
 function update(){
  const chosen=selected();
  locked=false;
  for(const b of buttons)b.parentElement.classList.remove('off');
  el('number').textContent='已选 '+chosen.length+' 笔';
  el('sum').textContent=format(sum(chosen));
  el('reset').disabled=el('check').disabled=chosen.length===0;
  el('check').textContent='核对答案';
  el('answer').className='';
  el('answer').textContent=chosen.length?'再点一次可取消。':'按时间、密钥名和模型筛选。';
 }
 function build(){
  const [prompt,tag,name,begin,end,rows]=tasks[at];
  el('source').textContent=prompt;
  el('token').textContent=tag;el('model').textContent=name;
  el('window').textContent=begin+' — '+end;
  el('rows').replaceChildren();
  expected=[];buttons=[];
  for(const [i,[time,token,mod,cost]] of rows.entries()){
   if(time>=begin&&time<=end&&token===tag&&mod===name)expected.push(i);
   const wrap=document.createElement('label');wrap.className='entry';
   const btn=document.createElement('input');btn.type='checkbox';wrap.append(btn);
   btn.setAttribute('aria-label',[time,mod,token,format(cost)+' 个站内额度'].join('，'));
   for(const txt of [time,token,format(cost)]){
    const s=document.createElement('span');s.textContent=txt;wrap.append(s);
   }
   const m=document.createElement('small');m.textContent=mod;wrap.children[1].append(m);
   btn.onchange=update;
   buttons.push(btn);el('rows').append(wrap);
  }
  update();
 }
 el('again').onclick=()=>{
  at=(at+1)%tasks.length;build();
  el('answer').textContent='第 '+(at+1)+' 题，核对上面的筛选条件。';
 };
 el('reset').onclick=()=>{build();buttons[0].focus({preventScroll:true})};
 el('check').onclick=()=>{
  if(locked)return;
  const chosen=selected(),extra=chosen.filter(i=>!expected.includes(i));
  let msg;
  if(extra.length){
   const [,tag,name,begin,end,rows]=tasks[at];
   const reasons=new Set(extra.map(i=>{
    const [time,token,mod]=rows[i];
    return token!==tag?'密钥名':mod!==name?'模型':time<begin||time>end?'时间':'记录';
   }));
   msg='再查'+[...reasons].join('和')+'，橙色记录不属于这次提问。';
   for(const i of extra)buttons[i].parentElement.classList.add('off');
  }else if(chosen.length<expected.length){
   msg='已选的都对。还有 '+(expected.length-chosen.length)+' 笔没选。';
  }else{
   msg='答对了，共 '+expected.length+' 笔，合计 '+format(sum(expected))+' 个站内额度。';
   el('check').textContent='已核对';locked=true;
  }
  el('answer').textContent=msg;el('answer').className=locked?'ok':'hint';
 };
 // Add only explicit non-negative numbers using integral hundred-millionths.
 const amount=el('amount'),result=el('result');
 function compute(){
  const clean=amount.value;
  lastNumeric=clean;rejected=false;
  el('erase').disabled=!amount.value;
  result.className='';
  if(!clean.trim()){result.textContent='未填写';return}
  if(clean.length>8000){result.className='hint';result.textContent='内容过长，请分次核对。';return}
  let count=0,value=0n;
  const rows=clean.replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/．/g,'.').split(/\r?\n/);
  for(let i=0;i<rows.length;i++){
   const line=rows[i].trim();if(!line)continue;
   if(++count>300){result.textContent='一次最多 300 笔。';result.className='hint';return}
   if(!/^(?:\d{1,9}(?:\.\d{1,8})?|\.\d{1,8})$/.test(line)){
    result.className='hint';result.textContent='第 '+(i+1)+' 行请填非负数字，最多 9 位整数、8 位小数。';return
   }
   const [integer,fraction='']=line.split('.');
   value+=BigInt(integer||'0')*100000000n+BigInt(fraction.padEnd(8,'0'));
  }
  const int=value/100000000n,frac=String(value%100000000n).padStart(8,'0').replace(/0+$/,'').padEnd(3,'0');
  result.textContent=count+' 笔 · '+int+'.'+frac+' 个站内额度';
 }
 const numericText=s=>/^[0-9０-９.．\t \r\n\u3000]*$/.test(s);
 let lastNumeric='',rejected=false;
 function refuse(){
  rejected=true;
  if(amount.value!==lastNumeric)amount.value=lastNumeric;
  el('erase').disabled=!amount.value;
  result.className='hint';result.textContent='只填数字，一行一笔。';
 }
 amount.addEventListener('beforeinput',e=>{
  if(e.cancelable&&e.data&&!numericText(e.data)){e.preventDefault();refuse()}
 });
 amount.addEventListener('paste',e=>{
  const s=e.clipboardData?.getData('text/plain');
  if(!s||!numericText(s)||s.length>8000){
   e.preventDefault();
   result.className='hint';result.textContent='未粘贴。只接受数字，每行一笔。';
  }
 });
 amount.addEventListener('drop',e=>{
  e.preventDefault();
  result.className='hint';result.textContent='请手动输入费用数字。';
 });
 amount.addEventListener('input',()=>{
  if(!numericText(amount.value)){refuse();return}
  if(rejected&&lastNumeric===amount.value)return;
  compute();
 });
 el('amounts').addEventListener('toggle',()=>{
  if(!el('amounts').open){amount.value='';compute()}
 });
 el('erase').onclick=()=>{amount.value='';compute();amount.focus()};
 window.addEventListener('pagehide',()=>{amount.value='';compute();el('manual').querySelector('textarea').value=''});
 window.addEventListener('pageshow',()=>{amount.value='';compute()});
 const v=document.querySelector('video');
 function warn(){el('video-msg').hidden=false}
 v.addEventListener('error',warn);v.querySelector('source').addEventListener('error',warn);
 v.addEventListener('canplay',()=>{el('video-msg').hidden=true});
 el('clip').addEventListener('toggle',()=>{if(!el('clip').open)v.pause()});
 el('retry').onclick=()=>{el('video-msg').hidden=true;v.load();v.play().catch(warn)};
 function expandSection(){
  const key=location.hash.slice(1);
  if(!['clip','setup','amounts','explain'].includes(key))return;
  const target=el(key);
  target.open=true;
  requestAnimationFrame(()=>target.scrollIntoView());
 }
 window.addEventListener('hashchange',expandSection);
 expandSection();
 build();compute();el('active').hidden=false;el('fallback').hidden=true;
})();
