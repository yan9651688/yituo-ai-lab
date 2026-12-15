import {groups,asOf} from './cost-core.mjs'
import {compare,amount} from './turns-core.mjs'

const $=id=>document.getElementById(id)
const num=x=>x.toLocaleString('en-US')
const cost=x=>x.toFixed(7).replace(/0+$/,'').replace(/\.$/,'')
const model=$('model'),n=$('n'),copy=$('copy')
const bar=[...document.querySelectorAll('.bar i')]
for(const g of groups)model.add(new Option(g.name+' · '+g.route,g.name))
const fields=['system','ask','answer']
const titles=['说明','输入','回复']
const put=(id,value)=>{$(id).textContent=value}
let timer
function update(){
 const size=Number(n.value)
 put('count',size+' 条')
 n.setAttribute('aria-valuetext',size+' 条')
 put('turntitle','第 '+size+' 轮')
 $('error').hidden=true
 for(const key of fields)$(key).removeAttribute('aria-invalid')
 let d,problem
 try{
  const sizes=fields.map((key,i)=>{
   problem=key
   return amount($(key).value,titles[i],i===0)
  })
  problem=null
  d=compare(size,...sizes,model.selectedIndex)
 }catch(e){
  if(problem)$(problem).setAttribute('aria-invalid','true')
  put('error',e.message);$('error').hidden=false
  copy.disabled=true;delete copy.dataset.summary
  for(const id of ['a','b','c','last','i0','i1','o0','o1','t0','t1','v0','v1','factor'])put(id,'—')
  put('price','');put('arithmetic','请检查试算数字。')
  $('app').classList.add('invalid')
  return
 }
 $('app').classList.remove('invalid')
 const {n:rounds,g,system,ask,answer,history,independent,threaded,output,both,credits,ratio,resent}=d
 const last=system+ask+history
 put('last','输入 '+num(last))
 ;[system,ask,history].forEach((value,i)=>{
   put(['a','b','c'][i],num(value))
   bar[i].style.flexGrow=String(value/last)
 })
 for(const [i,v] of [independent,threaded].entries()){
   put('i'+i,num(v));put('o'+i,num(output));put('t'+i,num(both[i]));put('v'+i,cost(credits[i]))
 }
 const times=+ratio.toFixed(2)
 const total=rounds===1?'一条时，用量相同':times===1?'额度增加不足 0.5%':'无缓存费用约为分开问的 '+times+' 倍'
 put('factor',total)
 put('total',rounds+' 条文案的累计用量')
 const price=g.name+' · '+g.route+' · '+g.tier+'，每百万 token 输入 '+g.input+'、输出 '+g.output+' 个站内额度。取价 '+asOf+'。'
 const arithmetic='每轮输入 '+num(system)+' ＋ '+num(ask)+'。若发回全部历史，累计还要加 （'+num(ask)+' ＋ '+num(answer)+'）× '+num(rounds*(rounds-1)/2)+' ＝ '+num(resent)+' token。'
 put('price',price);put('arithmetic',arithmetic)
 copy.dataset.summary=[
  '易拓 AI · 多轮文本试算，'+rounds+' 条独立文案',
  '每轮系统说明 '+num(system)+'，本轮输入 '+num(ask)+'，回复 '+num(answer)+' token。',
  '分开问，输入 '+num(independent)+'，输出 '+num(output)+'，共 '+num(both[0])+' token，约 '+cost(credits[0])+' 额度。',
  '发回全部历史，输入 '+num(threaded)+'，输出 '+num(output)+'，共 '+num(both[1])+' token，约 '+cost(credits[1])+' 额度。',
  arithmetic,price,
  '模拟固定长度、无缓存的普通文本。不含额外工具、推理或长上下文费用，以实际账单为准。'
 ].join('\n')
 copy.disabled=false
}
for(const node of [n,...fields.map($)])node.oninput=update
model.onchange=update
$('reset').onclick=()=>{
 for(const [key,value] of Object.entries({system:800,ask:1200,answer:400,n:10}))$(key).value=value
 model.selectedIndex=0
 update()
 clearTimeout(timer);put('reset','已还原')
 timer=setTimeout(()=>put('reset','还原示例'),1150)
}
window.addEventListener('pageshow',update)
update()
$('app').hidden=false
$('waiting').hidden=true
document.dispatchEvent(new Event('cost-ready'))
