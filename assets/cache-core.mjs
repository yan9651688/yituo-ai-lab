// Dated standard tier, already includes the group multiplier. Prices per million tokens.
export const example=Object.freeze({asOf:'2026-12-15',model:'claude-opus-4-8',group:'claude',tier:'standard',
 prefix:10000,extra:500,initial:500,min:0,max:4000,step:50,
 input:12,output:60,read:1.2,write5:15,write60:24})
// Keep one tenth of a microcredit throughout. Neither totals nor ratios use rounded subtotals.
export function unitText(n){
 if(!Number.isSafeInteger(n)||n<0)throw new RangeError('额度无效')
 const str=String(n).padStart(8,'0')
 return str.slice(0,-7)+'.'+str.slice(-7,-4)+str.slice(-4).replace(/0+$/,'')
}
export function modelCase(out,minutes=5){
 const e=example
 if(!Number.isSafeInteger(out)||out<e.min||out>e.max||out%e.step!==0)throw new RangeError('请在滑杆范围内调整输出')
 if(minutes!==5&&minutes!==60)throw new RangeError('请选择写入时长')
 const scale=rate=>Math.round(rate*10)
 const prefixRead=e.prefix*scale(e.read),writeRate=minutes===5?e.write5:e.write60
 const prefixWrite=e.prefix*scale(writeRate)
 const inCost=e.extra*scale(e.input),outCost=out*scale(e.output),fixed=inCost+outCost
 const read=prefixRead+fixed,write=prefixWrite+fixed
 const centi=Math.floor((write*200+read)/(2*read))
 const rounded=(centi/100).toFixed(2)
 return {out,minutes,writeRate,prefixRead,prefixWrite,inCost,outCost,fixed,read,write,
  ratio:write/read,prefixRatio:prefixWrite/prefixRead,rounded,diff:write-read}
}
