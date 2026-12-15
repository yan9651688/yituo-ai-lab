// Monospace IDs are opaque text. Never coerce an ID to a number, even in comparisons.
export const cases=[
  [['0007',2],['0142',3],['0142',4],['0230',1],['0081',6],['0314',4]],
  [['7',2],['0142',7],['0230',2],['0081',6],['0314',3]]
]
export const example=cases.map(side=>side.map(line=>line.join('\t')).join('\n'))
export const labels=['一致','重复待核','件数不同','仅发货','仅回传']
const unquote=s=>s.length>=2&&s.startsWith('"')&&s.endsWith('"')?s.slice(1,-1):s
export function parse(raw){
 if(raw.length>1500000)return {error:'内容过长，请分批核对。'}
 const lines=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n')
 const rows=[]
 let full=0,seen=false
 for(let i=0;i<lines.length;i++){
  const line=lines[i]
  if(!line.trim())continue
  const fail=error=>({line:i+1,error})
  if(line.length>300)return fail('请核对这一行的长度。')
  const fields=(line.includes('\t')?line.split('\t'):line.split(/[,，]/)).map(unquote)
  if(fields.length!==2)return fail('请只粘贴单号、件数两列。')
  const [id,quantity]=fields
  if(!seen&&/^(单号|订单号|发货单号|运单号|订单编号|id|order_?id)$/i.test(id)&&/^(数量|件数|发货件数|回传件数|qty|quantity)$/i.test(quantity)){
    seen=true;continue
  }
  seen=true
  if(!id.trim())return fail('缺少单号。')
  if(id.length>96)return fail('单号超过 96 个字符。')
  if(/[\s\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\ufffe\uffff"]/u.test(id)||/[,，]/.test(id))return fail('请检查单号中的空格或符号。')
  if(/^[=+@]/.test(id)||/^[-+]?\d+(?:\.\d+)?[Ee][+-]?\d+$/.test(id))return fail('请粘贴完整的文本单号。')
  if(!quantity.trim())return fail('缺少件数。')
  const n=quantity.trim()
  if(!/^\d{1,10}$/.test(n))return fail('件数须为 0 至 9999999999 的整数。')
  if(rows.length===10000)return fail('每表最多一万行，请分批核对。')
  rows.push({id,qty:Number(n),line:i+1})
  full+=Number(n)
 }
 return {rows,full}
}
export function reconcile(first,second){
 const items=new Map()
 for(const [side,table]of[first,second].entries()){
  if(!table.rows)throw new Error('Invalid source table')
  for(const row of table.rows){
   if(!items.has(row.id))items.set(row.id,{id:row.id,parts:[[],[]],total:[0,0]})
   const item=items.get(row.id)
   item.parts[side].push(row);item.total[side]+=row.qty
  }
 }
 const rows=[...items.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
 const groups=labels.map(()=>0)
 for(const r of rows){
  const [l,m]=r.parts.map(arr=>arr.length)
  r.key=l>1||m>1?1:!l?4:!m?3:r.total[0]===r.total[1]?0:2
  groups[r.key]++
 }
 return {groups,rows}
}
