const $=id=>document.getElementById(id)
const put=(id,value)=>{$(id).textContent=value}
const fmt=x=>x.toLocaleString('en-US')
const later=setTimeout(()=>put('loadMessage','Still loading. Check the connection if the controls do not appear.'),5500)
put('loadMessage','Loading the interactive calculator…')
Promise.all([import('./cost-core.mjs'),import('./history-core.mjs')])
 .then(([pricing,logic])=>mount(pricing,logic))
 .catch(()=>put('loadMessage','Could not load the calculator. Reload to try again.'))
 .finally(()=>clearTimeout(later))

function mount({groups,asOf},{calculate,decimal,asCsv}){
 const ids=['turns','window','system','prompt','reply','rin','rout']
 const defaultValues={turns:'10',system:'800',prompt:'1200',reply:'400',window:'all'}
 const values=()=>Object.fromEntries(ids.map(x=>[x,$(x).value]))
 const preset=$('preset'),chart=$('chart'),range=$('inspect')
 let state=null,unit,downloaded=false,saveTimer
 const blocks=Array.from({length:20},(_,n)=>{
  const part=document.createElement('div'),tube=document.createElement('div')
  const all=document.createElement('b'),base=document.createElement('span')
  part.className='part';tube.className='tube';tube.append(all,base);part.append(tube)
  part.addEventListener('click',()=>{if(state&&n<state.n){range.value=n+1;inspect()}})
  chart.append(part)
  return {part,base,all}
 })
 groups.forEach((g,i)=>preset.add(new Option(g.name+' · '+g.route,String(i))))
 preset.add(new Option('Custom rates','custom'))
 function rates(){
  if(preset.value!=='custom'){
   const g=groups[Number(preset.value)]
   $('rin').value=g.input
   $('rout').value=g.output
  }
 }
 function inspect(){
  if(!state)return
  const t=Math.min(Number(range.value),state.n)
  const row=state.rows[t-1]
  put('whichTurn','Request '+t)
  const desc=fmt(row.base)+' new + '+fmt(row.prior)+' prior = '+fmt(row.sent)
  put('breakdown',desc)
  range.setAttribute('aria-valuetext','Request '+t+', '+desc+' input tokens')
  blocks.forEach(({part},i)=>part.classList.toggle('current',i===t-1))
 }
 function clearSave(){
  clearTimeout(saveTimer)
  put('export','Save CSV')
  $('export').disabled=!state
  downloaded=false
 }
 function update(){
  const prev=state?.n,oldCursor=+range.value
  state=null;clearSave()
  const v=values(),size=Number(v.turns)
  put('turnCount',size)
  const custom=preset.value==='custom'
  unit=custom?'units':'credits'
  put('costName',custom?'Cost in units':'Credits')
  put('units',custom?'Units per million tokens':'Credits per million tokens')
  put('source',custom?'Use one unit for both rates, such as USD.':'Yituo AI rates on '+asOf+'. Edit a rate to use your own.')
  ids.forEach(id=>$(id).removeAttribute('aria-invalid'))
  try{state=calculate(v)}
  catch(e){
   const tag=[['System','system'],['Prompt','prompt'],['Reply','reply'],['Input rate','rin'],['Output rate','rout']].find(([word])=>e.message.startsWith(word))
   if(tag)$(tag[1]).setAttribute('aria-invalid','true')
   $('quick').hidden=true;put('mini','')
   put('problem',e.message)
   put('blankNote',e.message)
   $('summary').hidden=true;$('blank').hidden=false;$('problem').hidden=false
   put('worked','');return
  }
  $('problem').hidden=true;$('blank').hidden=true;$('summary').hidden=false
  $('export').disabled=false
  const d=state
  $('quick').hidden=false
  put('mini',decimal(d.fresh)+' → '+decimal(d.fees)+' '+unit)
  put('extra',fmt(d.extra))
  const factor=d.fresh>0n ? Number(d.fees)/Number(d.fresh) : 1
  put('factor',d.n===1?'One request has no history.':d.fees===d.fresh?'Both options cost the same at these rates.':
    factor<1.005?'History adds '+decimal(d.extraCost)+' '+unit+'.':factor.toFixed(2).replace(/0+$/,'').replace(/\.$/,'')+'× the cost of separate requests.')
  put('startLabel',d.n===1?'One call':'1')
  put('endLabel',d.n===1?'':d.n)
  for(const [key,val] of Object.entries({in0:d.plain,in1:d.thread,out0:d.replies,out1:d.replies}))put(key,fmt(val))
  put('price0',decimal(d.fresh));put('price1',decimal(d.fees))
  blocks.forEach(({part,all,base},i)=>{
   part.hidden=i>=d.n
   if(part.hidden)return
   const r=d.rows[i]
   part.title='Request '+r.turn+' · '+fmt(r.sent)+' input tokens'
   all.style.transform='scaleY('+(r.sent/d.last)+')'
   base.style.transform='scaleY('+(r.base/d.last)+')'
  })
  range.min=1;range.max=d.n
  range.disabled=d.n===1
  range.hidden=d.n===1
  range.value=(!prev||prev===oldCursor||prev!==d.n)?d.n:Math.min(d.n,oldCursor)
  put('worked','The last request sends '+fmt(d.base)+' new tokens plus '+d.retained+' × '+fmt(d.pair)+' from prior turns. Total cost is (input tokens × input rate + output tokens × output rate) ÷ 1,000,000.')
  inspect()
 }
 function reset(){
  for(const [id,v] of Object.entries(defaultValues))$(id).value=v
  preset.value='0';rates();state=null;update()
 }
 range.addEventListener('input',inspect)
 for(const id of ids)$(id).addEventListener(id==='window'?'change':'input',()=>{
  if(id==='rin'||id==='rout')preset.value='custom'
  update()
 })
 preset.addEventListener('change',()=>{rates();update()})
 $('single').addEventListener('click',()=>{$('turns').value=1;update()})
 $('reset').addEventListener('click',reset)
 $('export').addEventListener('click',()=>{
  if(!state||downloaded)return
  let object
  try{
   const v=values(),report=asCsv(calculate(v),unit,v.rin,v.rout)
   object=URL.createObjectURL(new Blob([report],{type:'text/csv;charset=UTF-8'}))
   const a=document.createElement('a')
   a.href=object;a.download='yituo-chat-history.csv';document.body.append(a)
   try{a.click()}finally{a.remove()}
   downloaded=true
   put('export','Saving…');$('export').disabled=true
   saveTimer=setTimeout(clearSave,1000)
  }catch{put('export','Retry CSV')}
  finally{if(object)setTimeout(()=>URL.revokeObjectURL(object),30000)}
 })
 reset()
 window.addEventListener('pageshow',e=>{if(e.persisted)update()})
 $('loading').hidden=true;$('tool').hidden=false
}
