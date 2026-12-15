import {groups,limits} from './cost-core.mjs'

export function amount(text, name, allowZero=false) {
 const raw=String(text).trim().replace(/[０-９]/g, c=>String(c.charCodeAt(0)-65296)).replace(/，/g,',')
 if (!/^(?:\d{1,6}|\d{1,3},\d{3})$/.test(raw)) throw Error(name+'请填整数')
 const value=Number(raw.replace(',',''))
 if(value===0&&!allowZero)throw Error(name+'至少为 1')
 return value
}
export function compare(n,system,ask,answer,model){
 const g=groups[model]
 if(![n,system,ask,answer,model].every(Number.isSafeInteger)||!g||model<0)throw Error('请检查输入')
 if(n<1||n>20||system<0||ask<1||answer<1)throw Error('请检查条数和长度')
 if(answer>limits.output)throw Error('回复最多 64,000')
 const fresh=system+ask
 const history=(n-1)*(ask+answer)
 if(history+fresh>limits.input)throw Error('末轮输入超过 20 万')
 const resent=n*history/2
 const output=answer*n, independent=fresh*n, threaded=independent+resent
 const rateIn=Math.round(g.input*10),rateOut=Math.round(g.output*10)
 const quote=x=>x*rateIn+output*rateOut
 const a=quote(independent),b=quote(threaded)
 if(![a,b].every(Number.isSafeInteger))throw Error('用量太大')
 return {
  g,n,system,ask,answer,fresh,history,resent,output,independent,threaded,
  both:[independent+output,threaded+output],
  credits:[a/1e7,b/1e7],
  ratio:b/a
 }
}
