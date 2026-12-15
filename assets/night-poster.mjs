import {example,modelCase,unitText} from './cache-core.mjs'
const shot=modelCase(example.initial,5)
const read=unitText(shot.read),write=unitText(shot.write)
const model=example.model+' · '+example.group+' / '+example.tier
export const caption='前缀一万 token，另有普通输入和输出各 500 token。读已有缓存整笔 '+read+'，写入 5 分钟缓存整笔 '+write+' 个站内额度。读不含首建费。'+model+'，'+example.asOf+' 价目示例。'
export function scene(c,face,photo) {
 c.save()
 const w=960,h=435
 const cut=photo.width*h/w
 c.drawImage(photo,0,(photo.height-cut)*.53,photo.width,cut,60,428,w,h)
 const navy='#102439',cream='#fff9e7',gold='#ffd393',blue='#b6efea'
 c.fillStyle=navy
 c.fillRect(60,862,w,202)
 function label(s,x,y,px,color,weight,max=410,align='left'){
  c.textAlign=align
  c.textBaseline='middle'
  c.fillStyle=color
  c.font=weight+' '+px+'px '+face
  c.fillText(s,x,y,max)
 }
 for (const [x,title,v,tint] of [[96,'读已有缓存',read,blue],[564,'写入 5 分钟',write,gold]]){
  label(title,x,920,33,cream,570,193)
  label(v,x+407,920,65,tint,730,209,'right')
 }
 c.fillStyle='#ffffff39';c.fillRect(96,975,888,2)
 label(model,96,1020,28,cream,500,487)
 label(example.asOf.replaceAll('-','.')+' · 整笔站内额度',984,1020,28,cream,500,388,'right')
 c.restore()
}
