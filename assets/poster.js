import {matrix} from './vendor/qr.js'
const $=s=>document.querySelector(s)
const panel=$('#paper'),save=$('#save'),state=$('#poster-state'),poster=$('#art')
const themes={
 'cache.html':['金陵雪夜','同样 1 万 token，','读写各花多少？','cache-night','#f9f6ed','#102439','另有普通输入、输出各 500 token。'],
 'turns.html':['多轮用量','改十条文案，','旧对话算了几遍？','turns','#edf5ed','#0d343a','固定长度，无缓存，不截断。'],
 'audit.html':['单次查账','只问了句 7 × 8，','哪两笔算这次的？','audit','#fff5e8','#522819','模拟题，时段内该密钥仅供本次。'],
 'cost.html':['费用试算','输入量是输出量的 5 倍','为什么费用相同？','cost','#f6f3e9','#102442','普通文本，未计缓存和长上下文。'],
 'paper.html':['纸上金陵','一只纸燕，','撑开一座南京。','paper','#faf7ed','#093c3f','翻开书页，题上你的祝福。',.5,.41],
 'qinhuai.html':['秦淮雪','看着那盏灯，','第几秒认出全貌？','qinhuai','#f6f5ef','#14273c','试着改第 8 秒的拉镜头。',.5,.5],
 'index.html':['接龙改单','一人改单，一人减量。','到底要装几盒？','bakery','#f9f3e9','#613119','有人只说了句「照旧」。',.47,.44],
 'excel.html':['发货对账','单号 0007 和 7，','能算同一单吗？','labels','#ecf1ed','#0b453a','两张表里，还有一单重复了。',.5,.85],
 'ledger.html':['两表核对','两张表各有 20 件，','只对上了 1 单？','labels','#f5f2e8','#383321','点开单号，看看差在哪一行。',.5,.85],
 'retime.html':['字幕校时','字幕先到了，','鱼灯还没入画。','cue','#f8f1e8','#462620','用《冬日金陵》试一试。',.5,.46],
 'reply.html':['客户改稿','「用上周拍的。」','可上周拍了两套。','client','#fff8de','#362610','主图和交期，该怎么问？',.5,.47],
 'jinling.html':['冬日金陵','一滴雪水，','把白天剪到夜里。','jinling-steps','#f4f4f2','#1b2d39','回放水滴、涟漪和鱼灯。',.53,.52],
 'river.html':['一篙入秋','小船往前走，','水纹怎么往后散？','river3','#f7f0dc','#273b32','从远山到归舟，亲手拆成四层。',.54,.70]
}
const images=new Map()
async function load(path){
 if(!images.has(path)){
  const img=new Image()
  const p=new Promise((resolve,reject)=>{img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('image'))})
  images.set(path,p);img.src=path
 }
 try{return await images.get(path)}catch(e){images.delete(path);throw e}
}
// Render a price example using the calculator's dated rates. No requests to a model.
function costDiagram(c,sans,{asOf,estimate}){
 const usage=estimate(0,0,10000,2000)
 const {g}=usage
 if(g.name!=='gpt-6.2-sol'||g.route!=='gpt-codex'||g.tier!=='base'||
    g.input!==4||g.output!==20||usage.share!==.5||usage.credits!==.08||
    asOf!=='2026-12-15')throw new Error('pricing example needs review')
 const navy='#102442',blue='#2048ce',orange='#f79b47',paper='#fffcf4'
 const line=(text,x,y,size,weight,color=navy,align='left')=>{
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
  c.font=weight+' '+size+'px '+sans;c.fillText(text,x,y)
 }
 c.save()
 c.fillStyle=navy
 c.fillRect(60,428,960,636)
 line(g.name+'  ·  '+g.route+' / '+g.tier,99,482,33,600,paper)
 line(asOf.replaceAll('-','.'),980,482,30,500,paper,'right')
 c.fillStyle=paper
 c.fillRect(74,529,932,521)
 const col=(x,which,n,price,accent)=>{
  line(which,x,582,32,600)
  line(n.toLocaleString('en-US'),x,651,68,700)
  c.fillStyle=accent
  const units=n/2000
  for(let j=0;j<units;j++)c.fillRect(x+j*79,703,72,32)
  line('每百万 '+price+' 额度',x,784,33,500)
  c.fillStyle='#c5cacc';c.fillRect(x,824,388,2)
  line((n*price/1000000).toFixed(2),x,891,80,720)
  line('额度',x+199,905,33,560)
 }
 col(119,'输入 token',10000,g.input,blue)
 col(577,'输出 token',2000,g.output,orange)
 c.fillStyle=blue;c.fillRect(119,950,418,16)
 c.fillStyle=orange;c.fillRect(547,950,418,16)
 line('合计 '+usage.credits+' 站内额度',540,1010,36,650,navy,'center')
 c.restore()
}

function paint(t,url,photo,brand,extra){
 const [tag,a,b,art,paper,ink,detail,fx,fy]=t
 const out=document.createElement('canvas')
 out.width=1080;out.height=1440
 const c=out.getContext('2d')
 c.fillStyle=paper;c.fillRect(0,0,1080,1440)
 c.imageSmoothingQuality='high'
 function type(s,x,y,size,weight=500,max=960,align='left',face='sans-serif'){
  c.textAlign=align;c.textBaseline='middle'
  c.font=weight+' '+size+'px '+face
  c.fillStyle=ink
  c.fillText(s,x,y,max)
 }
 const sans='"PingFang SC","Microsoft YaHei",sans-serif'
 const serif='"Songti SC","Noto Serif SC",serif'
 const film=['jinling-steps','river3','cue','qinhuai','paper','cache-night'].includes(art)
 c.drawImage(brand,60,49,56,56)
 type('易拓 AI',132,78,37,650,320,'left',sans)
 type(tag,1020,78,35,520,320,'right',sans)
 c.fillStyle=ink;c.globalAlpha=.24;c.fillRect(60,133,960,2);c.globalAlpha=1
 type(a,60,223,91,700,968,'left',film?serif:sans)
 type(b,60,342,91,700,968,'left',film?serif:sans)
 const w=960,h=art==='jinling-steps'?483:614
 const y=435
 const frame=(img,x,y,w,h,fx,fy)=>{
  const scale=Math.min(img.width/w,img.height/h)
  const cw=w*scale,ch=h*scale
  c.drawImage(img,(img.width-cw)*fx,(img.height-ch)*fy,cw,ch,x,y,w,h)
 }
 if(art==='cache-night'){
  extra.scene(c,sans,photo)
 }else if(art==='cost'){
  costDiagram(c,sans,photo)
 }else if(art==='audit'||art==='turns'){
  photo.paintExample(c,sans,art)
 }else if(art==='cue'){
  frame(photo,60,y,474,523,fx,fy)
  frame(extra,546,y,474,523,.5,.43)
  type('16.8 秒　字幕出现',60,1016,37,550,464,'left',sans)
  type('17.8 秒　鱼灯入画',546,1016,37,550,464,'left',sans)
 }else frame(photo,60,y,w,h,fx,fy)
 if(art==='jinling-steps'){
  const cue=(x,t,s)=>{type(t,x,967,30,540,240,'left',sans);type(s,x,1026,38,650,250,'left',serif)}
  cue(63,'12.77 秒','檐下一滴水')
  cue(406,'16.00 秒','满河灯影')
  cue(734,'17.80 秒','一尾鱼亮了')
 }
 const invite=url.includes('#invite=')
 c.fillStyle=ink;c.globalAlpha=.24;c.fillRect(60,1095,960,2);c.globalAlpha=1
 type(art==='cache-night'?'扫码换个输出量':art==='audit'?'扫码核对用量':art==='turns'?'扫码换个轮数':art==='cost'?'扫码改数试算':art==='paper'?'扫码做明信片':art==='cue'?'扫码对齐这一秒':tag==='两表核对'?'扫码试对账':film?'扫码看拆解':'扫码试一题',60,1195,56,660,620,'left',sans)
 type(detail,60,1273,36,530,620,'left',sans)
 type(invite?'含邀请，邀请人可能获奖励。':['audit','turns'].includes(art)?'免费练习，无需登录。':art==='paper'?'免登录存图，输入只留在本机。':'免登录看示例，易拓 AI 模型另计费。',60,1347,29,440,620,'left',sans)
 type(art==='cache-night'?'广告 · AI 辅助绘制 · 读不含首建费 · 以账单为准':['cost','turns','audit'].includes(art)?'广告 · 易拓 AI 模型按量计费 · 以账单为准':['qinhuai','paper'].includes(art)?'广告 · 易拓 AI 自有推广 · AI 辅助三维动画':invite?'广告 · AI 生成画面 · 易拓 AI 模型另计费':'广告 · 易拓 AI 自有推广 · AI 生成画面',60,1396,24,440,620,'left',sans)
 const q=matrix(url),unit=Math.floor(320/(q.size+8)),total=(q.size+8)*unit
 const x0=1020-total,y0=1267-Math.floor(total/2)
 c.fillStyle='#fff';c.fillRect(x0,y0,total,total)
 c.fillStyle='#0c1a1b'
 for(let y=0;y<q.size;y++)for(let x=0;x<q.size;x++)if(q.get(y,x))c.fillRect(x0+(x+4)*unit,y0+(y+4)*unit,unit,unit)
 return out
}
let count=0,ready=null,inputs
save.hidden=false
async function render({url,file}){
 if(inputs?.file===file&&inputs?.url===url&&(ready||panel.hasAttribute("aria-busy")))return
 const t=themes[file],id=++count
 ready=null;save.disabled=true;save.textContent='保存海报';state.textContent=''
 panel.removeAttribute('aria-busy');poster.removeAttribute('aria-label');panel.hidden=true;poster.getContext('2d').clearRect(0,0,1080,1440)
 if(!url||!t){panel.hidden=false;panel.className='paper empty';panel.setAttribute('aria-label','请先检查邀请链接');return}
 inputs={url,file}
 panel.className='paper loading';panel.hidden=false;panel.setAttribute('aria-busy','true')
 try{
  const timing=t[3]==='cue'
  const [img,logo,extra]=await Promise.all([t[3]==='cost'?import('./cost-core.mjs'):['audit','turns'].includes(t[3])?import('./usage-poster.mjs'):load('img/'+t[3]+(timing?'.jpg':'.webp')),load('img/yituo.png'),timing?load('img/cue-lamp.jpg'):t[3]==='cache-night'?import('./night-poster.mjs'):null])
  if(id!==count)return
  const out=paint(t,url,img,logo,extra)
  const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'))
  if(!blob)throw new Error('missing file')
  if(id!==count)return
  ready={blob,name:t[0]+'-'+(url.includes('#invite=')?'含邀请':'普通分享')+'.png'}
  poster.getContext('2d').drawImage(out,0,0)
  const diagram=['turns','audit'].includes(t[3])?img.label(t[3]):t[3]==='cache-night'?extra.caption:''
  const cost=t[3]==='cost'?'本例输出单价是输入的 5 倍，两项各花 0.04 额度，合计 0.08 站内额度。':''
  poster.setAttribute('aria-label',t[0]+'，'+t[1]+t[2]+cost+diagram+(url.includes('#invite=')?'含邀请':'普通分享'))
  panel.setAttribute('aria-label','海报预览');panel.className='paper'
  save.disabled=false
 }catch{
  if(id!==count)return
  state.textContent='海报生成失败，仍可复制链接。'
  panel.className='paper empty';save.textContent='重试';save.disabled=false
 }finally{if(id===count)panel.removeAttribute('aria-busy')}
}
save.onclick=()=>{
 if(!ready){if(inputs)render(inputs);return}
 const uri=URL.createObjectURL(ready.blob)
 const a=document.createElement('a');a.href=uri;a.download=ready.name
 document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(uri),30000)
}
document.addEventListener('poster-refresh',e=>render(e.detail))
document.dispatchEvent(new Event('poster-ready'))
