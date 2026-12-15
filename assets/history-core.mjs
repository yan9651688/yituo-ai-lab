import {limits} from './cost-core.mjs'

export function asCount(raw,min,max,name) {
 const text=String(raw).trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/，/g,',')
 const n=Number(text.replace(',',''))
 if(!/^(?:\d{1,6}|\d{1,3},\d{3})$/.test(text)||!Number.isInteger(n)||n<min||n>max)
   throw Error(name+' needs a whole number from '+min+' to '+max.toLocaleString('en-US')+'.')
 return n
}
export function asRate(raw,name) {
 const s=String(raw).trim()
 if(!/^(?:\d{1,5}(?:\.\d{0,6})?|\.\d{1,6})$/.test(s)||Number(s)>10000)
   throw Error(name+' rate must be 0 to 10,000 with up to six decimal places. Omit commas.')
 const [whole,frac='']=s.split('.')
 return BigInt(whole||0)*1000000n+BigInt(frac.padEnd(6,'0'))
}
export function decimal(x) {
 if(typeof x!=='bigint'||x<0n)throw Error('Expected a nonnegative cost.')
 const s=x.toString().padStart(13,'0')
 return (s.slice(0,-12)+'.'+s.slice(-12).replace(/0+$/,'')).replace(/\.$/,'')
}
export function calculate(v) {
 const n=asCount(v.turns,1,20,'Request count')
 if(!['all','1','3','5'].includes(v.window))throw Error('Choose a history window.')
 const limit=v.window==='all'?n-1:Number(v.window)
 const system=asCount(v.system,0,limits.input,'System')
 const prompt=asCount(v.prompt,1,limits.input,'Prompt')
 const reply=asCount(v.reply,1,limits.output,'Reply')
 const input=asRate(v.rin,'Input'),output=asRate(v.rout,'Output')
 const base=system+prompt
 const pair=prompt+reply
 const last=base+Math.min(n-1,limit)*pair
 if(last>limits.input)throw Error('Final input exceeds 200,000 tokens. Shorten a message or include fewer prior turns.')
 const unitCost=x=>BigInt(x)*input+BigInt(reply)*output
 const rows=Array.from({length:n},(_,i)=>{
  const prior=Math.min(i,limit)*pair
  return {turn:i+1,base,prior,sent:base+prior,reply,freshCost:unitCost(base),cost:unitCost(base+prior)}
 })
 const extra=rows.reduce((a,r)=>a+r.prior,0)
 const fees=rows.reduce((a,r)=>a+r.cost,0n)
 const fresh=unitCost(base)*BigInt(n)
 return {rows,base,pair,last,extra,plain:base*n,thread:base*n+extra,replies:reply*n,
          fresh,fees,extraCost:fees-fresh,retained:Math.min(n-1,limit),n}
}
export function asCsv(d,unit,inputRate,outputRate){
 if(!['credits','units'].includes(unit))throw Error('Unknown unit.')
 const rIn=decimal(asRate(inputRate,'Input')*1000000n)
 const rOut=decimal(asRate(outputRate,'Output')*1000000n)
 const head='request,system_and_prompt,prior_tokens,input_tokens,reply_tokens,input_rate_per_million,output_rate_per_million,separate_'+unit+',with_history_'+unit
 const rows=d.rows.map(r=>[r.turn,r.base,r.prior,r.sent,r.reply,rIn,rOut,decimal(r.freshCost),decimal(r.cost)].join(','))
 return [head,...rows,''].join('\r\n')
}
