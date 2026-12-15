import {compare} from './turns-core.mjs'

// Each example is checked against its corresponding exercise in the browser tests.
const logs=[
 ['14:02:21','演示专用',34],
 ['14:02:19','演示专用',8],
 ['14:02:18','办公',15],
 ['14:02:17','演示专用',12]
]
const tally=logs.filter(([at,key])=>at>='14:02:17'&&at<='14:02:20'&&key==='演示专用').reduce((s,r)=>s+r[2],0)
const tokenExample=compare(10,800,1200,400,0)
const value=n=>n.toLocaleString('en-US')
export function label(key){
 if(key==='turns')return '十轮独立输入 '+value(tokenExample.independent)+' 个 token，逐轮重发全部历史共输入 '+value(tokenExample.threaded)+' 个。'
 if(key==='audit')return '模拟账单，14:02:17 至 14:02:20 的演示专用密钥有两笔，合计 '+(tally/1000).toFixed(3)+' 个站内额度。'
 throw Error('unknown example')
}

export function paintExample(c,face,kind){
 c.save()
 const dark='#0d343a',white='#fffdf6',cyan='#9bf0da',red='#944512'
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
 const write=(msg,x,y,size,weight,color=dark,align='left',font=face)=>{
  c.font=weight+' '+size+'px '+font
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(msg,x,y)
 }
 const mono='Menlo, "SFMono-Regular", monospace'
 if(kind==='turns'){
  const {independent,threaded,resent}=tokenExample
  if(independent!==20000||threaded!==92000||resent!==72000)throw Error('usage example changed')
  rect(60,430,960,633,dark)
  write('每轮 · 系统 800　文案 1,200　回复 400',105,498,35,620,white)
  write('单位  token',964,498,29,510,cyan,'right')
  rect(110,551,860,2,'#508078')
  const bar=(y,label,n)=>{
   write(label,110,y,39,600,white)
   write(value(n),969,y,58,680,white,'right',mono)
   rect(110,y+54,860,54,'#29535a')
   const first=Math.round(860*independent/threaded)
   rect(110,y+54,first,54,cyan)
   if(n>independent)rect(110+first,y+54,860-first,54,'#ffba79')
  }
  bar(626,'每条分开问',independent)
  bar(817,'每轮重发此前问答',threaded)
  rect(110,976,24,24,cyan)
  write('新输入共 '+value(independent),149,989,33,550,white)
  rect(542,976,24,24,'#ffba79')
  write('重发历史 '+value(resent),582,989,33,590,white)
 }else if(kind==='audit'){
  if(tally!==20)throw Error('audit example changed')
  rect(60,430,960,634,'#522819')
  rect(67,436,946,621,white)
  rect(67,436,946,115,'#522819')
  write('14:02:17 — 14:02:20',104,491,42,680,white,'left',mono)
  write('密钥 · 演示专用',971,491,37,610,'#ffcb98','right')
  write('时间',125,601,34,600,red)
  write('密钥名',457,601,34,600,red)
  write('站内额度',955,601,34,600,red,'right')
  rect(109,644,861,3,'#cfac94')
  logs.forEach(([at,key,cost],i)=>{
   const y=698+i*101
   write(at,122,y,45,570,'#341c16','left',mono)
   write(key,457,y,40,570,'#341c16')
   write((cost/1000).toFixed(3),956,y,46,650,'#341c16','right',mono)
   if(i!==logs.length-1)rect(109,y+48,861,2,'#e3cebd')
  })
 }else throw Error('unknown example')
 c.restore()
}
