import {example as e,modelCase,unitText as u} from './cache-core.mjs'
const $=id=>document.getElementById(id)
const range=$('tokens'), ttl=[...document.querySelectorAll('input[name=ttl]')]
const fmt=n=>n.toLocaleString('en-US')
const put=(id,s)=>{$(id).textContent=s}
const bar=(id,n,w)=>{$(id).style.width=(n/w*100)+'%'}
function draw(){
 const minutes=Number(ttl.find(a=>a.checked)?.value||5)
 const v=modelCase(range.valueAsNumber,minutes)
 const when=minutes===5?'5 分钟':'1 小时'
 const quantity=fmt(v.out)+' token'
 put('quantity',quantity)
 range.setAttribute('aria-valuetext',quantity)
 put('read',u(v.read))
 put('write',u(v.write))
 put('voice','整笔费用，读缓存 '+u(v.read)+' 个站内额度，写缓存 '+u(v.write)+' 个站内额度。')
 $('minus').disabled=v.out===e.min
 $('plus').disabled=v.out===e.max
 put('multiple','写入约为读取的 '+v.rounded+' 倍')
 put('diff','多用 '+u(v.diff))
 bar('readBar',v.prefixRead,v.write)
 bar('readRest',v.fixed,v.write)
 bar('writeBar',v.prefixWrite,v.write)
 bar('writeRest',v.fixed,v.write)
 const lines=[
  '普通输入 '+fmt(e.extra)+' × '+e.input+' ÷ 100 万 = '+u(v.inCost),
  '输出 '+fmt(v.out)+' × '+e.output+' ÷ 100 万 = '+u(v.outCost),
  '读取 '+fmt(e.prefix)+' × '+e.read+' ÷ 100 万 = '+u(v.prefixRead),
  '写入 '+fmt(e.prefix)+' × '+v.writeRate+' ÷ 100 万 = '+u(v.prefixWrite),
  '读缓存合计 '+u(v.prefixRead)+' + '+u(v.fixed)+' = '+u(v.read),
  '写缓存合计 '+u(v.prefixWrite)+' + '+u(v.fixed)+' = '+u(v.write)]
 $('lines').replaceChildren(...lines.map(line=>{
  const p=document.createElement('p')
  p.textContent=line
  return p
 }))
 const reason='只比缓存，'+when+'写入单价是读取的 '+v.prefixRatio+' 倍。两笔都加上 '+u(v.fixed)+'，总额之比约为 '+v.rounded+' 倍，差额仍是 '+u(v.diff)+'。'
 put('math',reason)
 $('copy').dataset.summary=[
  '易拓 AI · 缓存读写试算 · '+e.asOf,
  e.model+' / '+e.group+' / '+e.tier,
  '前缀 1 万 token 全读或全写，缓存有效期 '+when+'。单位为站内额度。',
  ...lines,reason,
  '每笔普通输入 '+e.extra+' token，输出 '+v.out+' token。读取不含首建费。未计额外费用，实际以账单为准。'
 ].join('\n')
 $('copy').disabled=false
}
function reset(){
 range.value=String(e.initial)
 ttl[0].checked=true
 draw()
}
function start(){
 if(typeof $('copy').onclick!=='function'){
  put('wait','未能加载试算。')
  $('retry').onclick=event=>{event.preventDefault();location.reload()}
  return
 }
 range.min=e.min;range.max=e.max;range.step=e.step
 range.addEventListener('input',draw)
 range.addEventListener('change',draw)
 $('minus').addEventListener('click',()=>{range.stepDown();draw()})
 $('plus').addEventListener('click',()=>{range.stepUp();draw()})
 ttl.forEach(a=>a.addEventListener('change',draw))
 $('reset').addEventListener('click',reset)
 reset()
 $('app').hidden=false
 $('waiting').hidden=true
 document.dispatchEvent(new Event('cost-ready'))
 if(location.hash==='#clip') $('clip').scrollIntoView({block:'start'})
}
if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',start,{once:true})
else start()
window.addEventListener('pageshow',()=>{if(!$('app').hidden)draw()})
