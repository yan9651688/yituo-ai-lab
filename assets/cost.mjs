import {groups,bundles,asOf,estimate,readCount} from './cost-core.mjs'
const $=id=>document.getElementById(id)
const model=$('model'),pack=$('pack'),left=$('in'),right=$('out')
for(const g of groups)model.add(new Option(g.name+' · '+g.route,g.name))
for(const pkg of bundles)pack.add(new Option(pkg.yuan+' 元  /  '+pkg.credits+' 额度',pkg.yuan))
function invalid(message) {
 $('error').textContent=message
 $('error').hidden=false
 for(const k of ['total','left','right','credits'])$(k).textContent='—'
 $('part').style.transform='scaleX(0)'
 document.querySelector('.rail').hidden=true
 $('copy').disabled=true
 $('copy').removeAttribute('data-summary')
 $('explain').textContent='请先填好两项用量。'
 $('math').textContent=''
}
function update(){
 const fields=[[left,'input'],[right,'output']]
 let message=''
 for(const [field,type] of fields){
  field.removeAttribute('aria-invalid')
  try{readCount(field.value,type)}
  catch(e){message||=e.message;field.setAttribute('aria-invalid','true')}
 }
 if(message){invalid(message);return}
 const a=readCount(left.value,'input'),b=readCount(right.value,'output')
 let value
 try{value=estimate(model.selectedIndex,pack.selectedIndex,a,b)}
 catch(e){invalid(e.message);return}
 const {g,quantity,yuan,totalLabel,share,credits}=value
 $('total').textContent=totalLabel
 $('left').textContent=value.inputLabel
 $('right').textContent=value.outputLabel
 $('credits').textContent=credits.toFixed(7).replace(/0+$/,'').replace(/\.$/,'')
 document.querySelector('.rail').hidden=false
 $('part').style.transform='scaleX('+share+')'
 $('error').textContent=''
 $('error').hidden=true
 const labels=g.name+' · '+g.route+' · '+g.tier
 $('explain').textContent=labels+'。每百万 token 输入 '+g.input+'、输出 '+g.output+' 个站内额度。'
 $('math').textContent='（'+a+' × '+g.input+' ＋ '+b+' × '+g.output+'）÷ 1,000,000 × '+yuan+' ÷ '+quantity+' ≈ '+totalLabel
 $('copy').dataset.summary=['易拓 AI 单次文本试算 · '+asOf,labels,'输入 '+a+' token，输出 '+b+' token。',yuan+' 元 / '+quantity+' 额度，预估单次 '+totalLabel+'。','不含缓存或长上下文。实际以账单为准。'].join('\n')
 $('copy').disabled=false
}
function reset(){
 model.selectedIndex=0
 pack.selectedIndex=0
 left.value='10000'
 right.value='2000'
 update()
}
$('reset').addEventListener('click',reset)
for(const elem of [left,right])elem.addEventListener('input',update)
for(const elem of [model,pack])elem.addEventListener('change',update)
window.addEventListener('pageshow',update)
update()
$('app').hidden=false
$('waiting').hidden=true
document.dispatchEvent(new Event('cost-ready'))
