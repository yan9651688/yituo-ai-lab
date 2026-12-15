import {example,parse,reconcile,labels} from './ledger-core.mjs'
const $=q=>document.querySelector(q)
const fields=[$('#left'),$('#right')],names=['发货','回传']
const state=$('#notice'),results=$('#report'),book=$('#xlsx'),foot=$('#saved'),load=$('#preset'),clear=$('#blank'),undo=$('#undo'),filters=$('#filters')
const chunk=40
let current=null,pending=null,backup=null,page=0,tag=-1,timer,selected=[],demo=false
const el=(name,content)=>{const node=document.createElement(name);if(content!==undefined)node.textContent=content;return node}
const values=()=>fields.map(t=>t.value)
const count=n=>n.toLocaleString('zh-CN')
function draw(){
 const tbody=$('#grid tbody'),start=page*chunk,frag=document.createDocumentFragment()
 for(const r of selected.slice(start,start+chunk)){
  const trigger=el('button',labels[r.key])
  trigger.dataset.key=r.key
  trigger.setAttribute('aria-label',r.id+' '+labels[r.key]+'，查看原行')
  trigger.setAttribute('aria-expanded','false')
  const tr=el('tr'),last=el('td')
  last.append(trigger)
  const qty=i=>r.parts[i].length?count(r.total[i]):'—'
  tr.append(el('td',r.id),el('td',qty(0)),el('td',qty(1)),last)
  trigger.onclick=()=>{
   if(trigger.getAttribute('aria-expanded')==='true'){
     if(tr.nextElementSibling?.classList.contains('sub'))tr.nextElementSibling.remove()
     trigger.setAttribute('aria-expanded','false')
     return
   }
   const extra=el('tr'),td=el('td'),wrap=el('div')
   extra.className='sub';td.colSpan=4
   for(const [side,rows]of r.parts.entries()){
     const text=rows.length?rows.map(a=>'第 '+a.line+' 行 '+count(a.qty)+' 件').join('，'):'无此单'
     wrap.append(el('p',names[side]+'表　'+text))
   }
   const note=['两边各一行，件数相等。','有重复记录，表内显示各侧小计。请核实是否拆单。','两边件数相差 '+count(Math.abs(r.total[0]-r.total[1]))+' 件。','请核对回传表中的单号。','请核对发货表中的单号。'][r.key]
   wrap.append(el('p',note))
   if(r.parts.some(a=>a.length>6))wrap.tabIndex=0
   td.append(wrap);extra.append(td);tr.after(extra)
   trigger.setAttribute('aria-expanded','true')
  }
  frag.append(tr)
 }
 tbody.replaceChildren(frag)
 $('#pager').hidden=selected.length<=chunk
 $('#prev').disabled=page===0
 $('#next').disabled=(page+1)*chunk>=selected.length
 $('#info').textContent=page+1+' / '+Math.ceil(selected.length/chunk)
}
function filter(key){
 if(!current)return
 tag=key
 for(const b of filters.children)b.setAttribute('aria-pressed',+b.dataset.key===tag?'true':'false')
 selected=key===-1?current.rows:key===-2?current.rows.filter(a=>a.key!==0):current.rows.filter(a=>a.key===key)
 page=0;draw()
}
function sync(){
 const {rows,groups}=current,n=rows.length-groups[0]
 const v=$('#verdict')
 v.replaceChildren(document.createTextNode(n?'待核 '+count(n)+' 单':'全部一致'),el('em','　共 '+count(rows.length)+' 单'))
 const options=[[-1,'全部',rows.length],[-2,'待核',n],...[1,2,3,4,0].map(i=>[i,labels[i],groups[i]])]
 const buttons=[]
 for(const [k,label,num]of options){
  if(!num||k===-2&&(n===rows.length||groups.slice(1).filter(Boolean).length<2)||k>=0&&num===rows.length)continue
  const b=el('button',label);b.append(el('i',count(num)));b.dataset.key=k;b.onclick=()=>filter(k)
  buttons.push(b)
 }
 filters.replaceChildren(...buttons)
 filters.hidden=buttons.length<2
 // Do not silently exclude newly pasted records, even if a previous filter was active.
 filter(-1)
}
function notify(text,error=false){
 state.textContent=text
 state.dataset.state=error?'error':'ok'
}
function stop(){
 if(pending){clearTimeout(pending.timer);pending.worker.terminate();pending=null}
 book.textContent='导出全部'
}
function invalidate(){
 stop();current=null;selected=[]
 results.hidden=true;foot.textContent=''
 $('#grid tbody').replaceChildren()
}
function check(){
 clearTimeout(timer)
 invalidate()
 const parsed=fields.map(input=>parse(input.value))
 let problem=false
 for(const [i,obj]of parsed.entries()){
   const field=fields[i],error=$('#'+field.id+'-error'),tick=$('#'+field.id+'-state')
   field.setAttribute('aria-invalid',obj.error?'true':'false')
   error.hidden=!obj.error
   tick.textContent=obj.rows?.length?count(obj.rows.length)+' 行 · '+count(obj.full)+' 件':''
   if(obj.error){
    problem=true
    error.textContent=(obj.line?'第 '+obj.line+' 行 · ':'')+obj.error
    error.onclick=()=>{
      field.focus()
      if(!obj.line)return
      const parts=field.value.split('\n'),off=parts.slice(0,obj.line-1).reduce((n,a)=>n+a.length+1,0)
      field.setSelectionRange(off,off+parts[obj.line-1].length)
      field.scrollTop=(obj.line-1)*parseFloat(getComputedStyle(field).lineHeight)
    }
   }
 }
 const sample=demo&&fields.every((f,i)=>f.value===example[i])
 load.disabled=sample
 clear.disabled=!fields.some(f=>f.value)
 undo.hidden=!backup
 if(problem){notify('请先改正标记的行。',true);return}
 const blank=parsed.map(t=>!t.rows.length)
 if(blank[0]||blank[1]){
  notify(blank[0]&&blank[1]?'两表填好后自动核对。':'请粘贴'+names[blank[0]?0:1]+'表。');return
 }
 current=reconcile(...parsed)
 const note=sample?'虚构示例，两边各 20 件。':''
 notify(note)
 results.hidden=false
 sync()
}
function put(pair,showExample=false){
 clearTimeout(timer)
 backup={pair:values(),demo};demo=showExample
 fields.forEach((f,i)=>{if(f.value!==pair[i]){f.value=pair[i];f.scrollTop=0;f.scrollLeft=0}})
 check()
}
load.onclick=()=>put(example,true)
clear.onclick=()=>{put(['','']);fields[0].focus()}
undo.onclick=()=>{if(backup){const recover=backup;put(recover.pair,recover.demo);backup=null;undo.hidden=true}}
for(const [i,t] of fields.entries()){
 t.addEventListener('focus',()=>{if(demo&&t.value===example[i])t.select()})
 t.addEventListener('paste',e=>{
   const raw=e.clipboardData?.getData('text/plain')
   if(!raw)return
   const selectDemo=demo&&t.value===example[i]&&(!t.selectionStart&&!t.selectionEnd||t.selectionEnd-t.selectionStart===t.value.length||t.selectionEnd===t.selectionStart)
   if(!selectDemo&&raw.length<1024)return
   const pair=values(),next=selectDemo?raw:t.value.slice(0,t.selectionStart)+raw+t.value.slice(t.selectionEnd)
   e.preventDefault()
   if(next.length>1500000){notify('粘贴过长，未替换原表。',true);return}
   if(selectDemo&&fields[1-i].value===example[1-i])pair[1-i]=''
   pair[i]=next
   put(pair)

 })
 t.addEventListener('input',()=>{
  clearTimeout(timer);invalidate()
  if(demo){
    if(!backup)backup={pair:example.slice(),demo:true}
    if(!t.value.includes('\n')||t.value.split('\n').length!==example[i].split('\n').length)fields[1-i].value=''
    demo=false
  }
  notify('核对中…')
  timer=setTimeout(check,110)
 })
}
for(const [id,inc] of [['#next',1],['#prev',-1]])$(id).onclick=()=>{
 const target=page+inc
 if(target<0||target*chunk>=selected.length)return
 page=target;draw()
 $('#grid').focus({preventScroll:true});$('#grid').scrollIntoView({block:'start'})
}
book.onclick=()=>{
 if(!current)return
 if(pending){stop();foot.textContent='已取消导出。';return}
 const fail=()=>{
   stop();book.textContent='重新导出';foot.textContent='导出失败，请重试。'
 }
 const snapshot=current
 try{
  const worker=new Worker(new URL('./ledger-save.mjs',import.meta.url),{type:'module'})
  pending={worker,timer:setTimeout(fail,45000)}
  book.textContent='取消导出';foot.textContent='正在生成全部核对结果…'
  worker.onmessage=e=>{
   if(current!==snapshot||pending?.worker!==worker)return
   if(!(e.data instanceof Uint8Array)||!e.data.length){fail();return}
   try{
    const blob=new Blob([e.data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
    const a=el('a')
    a.href=URL.createObjectURL(blob);a.download='发货核对.xlsx'
    document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),45000)
    const n=snapshot.rows.length
    stop();foot.textContent='已请求保存全部 '+count(n)+' 单。'
   }catch{fail()}
  }
  worker.onerror=()=>{if(pending?.worker===worker)fail()}
  worker.postMessage(snapshot)
 }catch{fail()}
}
if(fields.every(f=>!f.value)){demo=true;fields.forEach((f,i)=>f.value=example[i])}
$('.sides').hidden=false;$('.tools').hidden=false
check()
window.addEventListener('pageshow',()=>check())
window.addEventListener('pagehide',stop)
