// The worksheet's smallest price unit is 0.0000001 credits.
// Convert the exact decimal text into integers before taking the floor.
const scale=10000000
export function readCredit(text) {
 const cleaned=String(text).trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296))
  .replaceAll('．','.').replaceAll('，',',')
 if(!cleaned)return null
 const m=cleaned.match(/^(\d{1,6}|\d{1,3},\d{3}|(?=\.))(\.\d{1,7})?$/)
 if(!m)throw new RangeError('请填非负数，最多 6 位整数、7 位小数。')
 return Number(m[1].replace(',',''))*scale+Number((m[2]||'').slice(1).padEnd(7,'0'))
}
export function wholeCalls(budget,credits) {
 // estimate() returns credits before any currency or display rounding.
 const perCall=Math.round(credits*scale)
 if(!Number.isSafeInteger(budget)||budget<0||!Number.isSafeInteger(perCall)||perCall<1||
    perCall/scale!==credits)throw new RangeError('请检查单次用量。')
 return Number(BigInt(budget)/BigInt(perCall))
}
