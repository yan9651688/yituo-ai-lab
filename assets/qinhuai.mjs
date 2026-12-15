import {original, radius, sourceTime} from './qin-distance.mjs'

const $=id=>document.getElementById(id)
const movie=document.querySelector('video'), seek=$('seek'), play=$('go')
const stamp=$('stamp'), marks=[...document.querySelectorAll('[data-f]')]
const work=$('work'), distance=$('distance'), playBoth=$('compare')
const hint='纯音乐《第七盏灯》 · 13 秒'
let pending=null, attempt=0, seeking=0, timer, chosen=null, waiting=false
let nativeFallback=false, failed=false, last=0, raf=0, painted=-1, ownsPlayback=false, ended=false
let active=null, anim=0, strip=null, strips=0, comparisonTime=8
const marker=f=>Math.min(389, Math.max(0, Math.trunc(f)))
const now=()=>marker(movie.currentTime*30+.0001)
const clock=t=>t.toFixed(2)+' 秒'
function draw(f){
  const frame=marker(f)
  if(painted===frame)return
  painted=frame
  seek.value=String(frame)
  $('clock').textContent=clock(frame/30)
  seek.setAttribute('aria-valuetext',clock(frame/30))
  for(const button of marks)button.setAttribute('aria-pressed',String(Number(button.dataset.f)===frame))
}
function display(){
  $('start').hidden=failed||waiting||!movie.paused||painted!==0||ended||nativeFallback
  if(movie.controls!==$('start').hidden)movie.controls=$('start').hidden
  $('edit').textContent=chosen===null&&!ended&&work.hidden?'直接看拆解 ↓':'动手改镜头 ↓'
  play.disabled=failed
  play.textContent=waiting?'取消加载':ended?'重放短片':movie.paused?(painted?'继续播放':'播放短片'):'暂停'
  $('found').disabled=failed||waiting||movie.paused||ended||movie.seeking||movie.readyState<2
  $('retry-line').hidden=!failed
  stamp.toggleAttribute('data-chosen',chosen!==null)
  stamp.textContent=waiting?'正在载入短片…':chosen!==null?'你在 '+clock(chosen/30)+' 按下了按钮。':ended?'故事讲完了，再回去看一眼？':hint
}
function loop(){
  if(movie.paused||ended||failed)return
  if(waiting&&movie.readyState>=3&&!movie.seeking)wait(false)
  if(pending===null&&!movie.seeking){
    last=now()
    draw(last)
  }
  raf=requestAnimationFrame(loop)
}
function wait(on){
  clearTimeout(timer)
  waiting=on
  if(on)timer=setTimeout(()=>{if(waiting)unavailable()},14000)
  display()
}
function unavailable(){
  if(failed)return
  attempt++
  failed=true
  ownsPlayback=false
  movie.pause()
  wait(false)
}
function pause(){
  attempt++
  ownsPlayback=false
  movie.pause()
  cancelAnimationFrame(raf)
  wait(false)
}
function honor(){
  if(pending===null||movie.readyState<1||failed)return
  const frame=pending
  try{
    // Aim into the frame, since a decoder may round a timestamp at a frame boundary.
    movie.currentTime=(frame+.18)/30
    pending=null
  }catch{unavailable()}
}
function position(f){
  const frame=marker(f)
  last=frame
  ended=false
  pending=frame
  draw(frame)
  if(failed){display();return}
  wait(true)
  if(!movie.readyState){
    if(movie.networkState!==movie.NETWORK_LOADING)movie.load()
  }else honor()
}
async function start(){
  if(failed)return
  stopCompare()
  if(ended||movie.ended||now()>=389){chosen=null;position(0)}
  const thisTry=++attempt
  ownsPlayback=true
  wait(true)
  try{
    await movie.play()
    if(thisTry===attempt&&ownsPlayback)wait(false)
  }catch(e){
    if(thisTry!==attempt)return
    if(e.name==='NotAllowedError'){nativeFallback=true;pause();stamp.textContent='请用画面上的播放键。'}
    else unavailable()
  }
}
function toggle(){
  if(ownsPlayback||waiting||!movie.paused){pause();return}
  start()
}
movie.addEventListener('loadedmetadata',honor)
movie.addEventListener('seeking',display)
movie.addEventListener('seeked',()=>{
  if(failed||pending!==null)return
  last=now()
  draw(last)
  if(!ownsPlayback&&movie.paused&&movie.readyState>=2)wait(false)
  else display()
})
movie.addEventListener('loadeddata',()=>{
  if(!failed&&!ownsPlayback&&movie.paused&&!movie.seeking&&pending===null)wait(false)
})
movie.addEventListener('waiting',()=>{if(!movie.paused&&!failed)wait(true)})
movie.addEventListener('playing',()=>{
  if(failed||movie.paused){movie.pause();return}
  stopCompare()
  ownsPlayback=true
  ended=false
  wait(false)
  cancelAnimationFrame(raf)
  loop()
})
movie.addEventListener('pause',()=>{
  if(!movie.paused)return
  ownsPlayback=false
  cancelAnimationFrame(raf)
  if(!movie.seeking&&pending===null&&!failed)draw(now())
  display()
})
movie.addEventListener('ended',()=>{
  ownsPlayback=false
  ended=true
  last=389
  draw(389)
  wait(false)
})
movie.addEventListener('error',unavailable)
movie.querySelector('source').addEventListener('error',unavailable)
$('start').onclick=start
play.onclick=toggle
$('found').onclick=()=>{
  if($('found').disabled)return
  chosen=now()
  pause()
  draw(chosen)
  display()
}
$('again').onclick=()=>{
  stopCompare()
  cancelAnimationFrame(seeking)
  chosen=null
  pause()
  position(0)
}
for(const b of marks)b.onclick=()=>{
  cancelAnimationFrame(seeking)
  pause()
  position(+b.dataset.f)
}
seek.addEventListener('input',()=>{
  const f=+seek.value
  pause()
  cancelAnimationFrame(seeking)
  draw(f)
  seeking=requestAnimationFrame(()=>position(f))
})
$('retry').onclick=()=>{
  if(!failed)return
  failed=false
  pending=last
  wait(true)
  movie.load()
  start()
}

function readPreview(t){
  comparisonTime=t
  const point=+distance.value/100
  const from=sourceTime(t,point)
  const atEight=sourceTime(8,point)
  const shown=t.toFixed(1)+' 秒'
  if($('at').textContent!==shown)$('at').textContent=shown
  if(distance.getAttribute('aria-valuetext')!==point.toFixed(2)+' 个场景单位'){
    $('amount').textContent=point.toFixed(2)
    distance.setAttribute('aria-valuetext',point.toFixed(2)+' 个场景单位')
    $('comparison').textContent=point===original?'与原版同一位置。':'第 8 秒相当于原片 '+atEight.toFixed(2)+' 秒的位置。'
  }
  if(!strip)return
  for(const [id,time] of [['a',t],['b',from]]){
    const frame=Math.min(115,Math.max(0,Math.round(time*10)))
    const c=$(id)
    if(c.dataset.tick===String(frame))continue
    c.getContext('2d').drawImage(strip,180*(frame%12),320*Math.floor(frame/12),180,320,0,0,180,320)
    c.dataset.tick=String(frame)
    c.setAttribute('aria-label',(id==='a'?'原版':'修改后')+' · 原片 '+(frame/10).toFixed(1)+' 秒')
  }
}
function loadStrip(){
  const id=++strips
  const slots=document.querySelector('.pairs')
  $('missing').hidden=true
  $('buffer').hidden=false
  slots.setAttribute('aria-busy','true')
  playBoth.disabled=true
  const img=new Image()
  const bail=()=>{
    if(id!==strips)return
    clearTimeout(limit)
    strips++
    $('buffer').hidden=true
    $('missing').hidden=false
    slots.removeAttribute('aria-busy')
  }
  const limit=setTimeout(bail,15000)
  img.onerror=bail
  img.onload=()=>{
    if(id!==strips)return
    if(img.naturalWidth!==2160||img.naturalHeight!==3200)return bail()
    clearTimeout(limit)
    slots.removeAttribute('aria-busy')
    strip=img
    $('buffer').hidden=true
    playBoth.disabled=false
    readPreview(comparisonTime)
  }
  img.src='img/qin-strip.webp'
}
function stopCompare(){
  cancelAnimationFrame(anim)
  active=null
  playBoth.textContent='播放对比'
}
function replay(t){
  if(active===null)return
  const sec=Math.min(11.5,5+(t-active)/1000)
  readPreview(sec)
  if(sec<11.5)anim=requestAnimationFrame(replay)
  else stopCompare()
}
function restart(){
  stopCompare()
  readPreview(8)
}
playBoth.onclick=()=>{
  if(active!==null){stopCompare();return}
  pause()
  active=performance.now()
  playBoth.textContent='停止对比'
  anim=requestAnimationFrame(replay)
}
distance.oninput=restart
$('restore').onclick=()=>{distance.value=String(Math.round(radius(8)*100));restart()}
$('retry-strip').onclick=loadStrip
$('edit').onclick=()=>{
  pause()
  if(work.hidden){
    work.hidden=false
    $('edit').textContent='动手改镜头 ↓'
    $('edit').setAttribute('aria-expanded','true')
    loadStrip()
  }
  work.setAttribute('tabindex','-1')
  work.focus({preventScroll:true})
  work.scrollIntoView({block:'start'})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopCompare();pause()}})
window.addEventListener('pagehide',()=>{cancelAnimationFrame(seeking);stopCompare();pause()})
function checkNavigation(){
  const missing=!!document.querySelector('a[data-route]:not([href])')
  $('links-lost').hidden=!missing
  $('refresh-links').onclick=e=>{e.preventDefault();location.reload()}
}
if(document.readyState==='complete')checkNavigation()
else window.addEventListener('load',checkNavigation,{once:true})
draw(0)
$('controls').hidden=false
display()
