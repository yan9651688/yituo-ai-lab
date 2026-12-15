// Dated, read-only worksheet. The prices below are the group rates, per 1M tokens.
export const asOf='2026-12-15'
export const groups=[
 {name:'gpt-6.2-sol',route:'gpt-codex',tier:'base',input:4,output:20},
 {name:'gpt-6.3-astra',route:'gpt-codex',tier:'0_272k',input:20,output:100},
 {name:'claude-opus-5-5',route:'claude',tier:'standard',input:9.6,output:48},
 {name:'claude-opus-4-8',route:'claude',tier:'standard',input:12,output:60},
]
export const bundles=[
 {yuan:29,credits:100},{yuan:99,credits:400},
 {yuan:199,credits:850},{yuan:499,credits:2500}
]
export const limits={input:200000,output:64000}
export function readCount(text,key){
 const s=String(text).trim().replace(/[０-９]/g,a=>String(a.charCodeAt(0)-65296)).replace(/，/g,',')
 const name=key==='input'?'输入':'输出'
 if(s==='')throw new Error('请填写'+name+'量。')
 if(!/^(?:\d{1,8}|\d{1,3}(?:,\d{3}){1,2})$/.test(s))throw new Error(name+'量请填整数。')
 const n=Number(s.replaceAll(',',''))
 if(!Number.isSafeInteger(n)||n<1||n>limits[key])throw new Error(name+'量试算范围为 1 至 '+limits[key]+'。')
 return n
}
export function estimate(modelIndex,packIndex,nIn,nOut) {
 const g=groups[modelIndex],bundle=bundles[packIndex]
 if(!g||!bundle||!Number.isInteger(modelIndex)||!Number.isInteger(packIndex))throw new Error('请重新选择模型和充值档。')
 // Keep integer tenths of a microcredit, then convert the total once.
 const left=Math.round(g.input*10)*readCount(nIn,'input')
 const right=Math.round(g.output*10)*readCount(nOut,'output')
 const denominator=bundle.credits*10000000
 const units=left+right
 // Scale integer products before dividing so half-cent fractions round consistently.
 function label(x){
  const scaled=x*bundle.yuan*10000
  if(!Number.isSafeInteger(scaled))throw new Error('请缩小试算范围。')
  if(scaled<denominator)return '不足 ¥0.0001'
  const digits=Math.floor((scaled+denominator/2)/denominator)
  return '¥'+Math.floor(digits/10000)+'.'+String(digits%10000).padStart(4,'0')
 }
 return {inputLabel:label(left),outputLabel:label(right),totalLabel:label(units),
  total:units*bundle.yuan/denominator,share:left/units,credits:units/10000000,
  yuan:bundle.yuan,quantity:bundle.credits,g}
}
