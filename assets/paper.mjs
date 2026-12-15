const $=id=>document.getElementById(id)
const picture=$('base'),sheet=$('print'),fold=$('fold'),result=$('result')
const field=$('words'),save=$('save'),info=$('info'),turn=$('turn'),swing=$('swing')
const tags=Array.from(document.querySelectorAll('[data-line]'))
const player=$('cinema'),movie=player.querySelector('video')
const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)')
const split=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null
const ctx=sheet.getContext('2d'),forest=fold.getContext('2d')
const angle=[0,0,1,2,3,5,8,11,14,17,21,23,27,32,36,41,46,51,53,58,63,67,72,77,81,83,87,91,94,97,100,101,103,105,106,107,107,107,107,107,107,107,107,107,107,107,107,107,107]
const clean=text=>text.replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g,'').trim()
const chars=value=>split?[...split.segment(value)].map(t=>t.segment):Array.from(value)
let book=false,valid=false,ready=false,pages=null,loading=false,running=0,revision=0,timeout=0,temp='',paused=false,composing=false,saving=false
function tell(message,bad=false){
 info.classList.toggle('error',bad)
 info.textContent=message
}
function show(el){
 for(const x of [picture,sheet,fold,result,$('cover-error')])x.hidden=x!==el
}
function cancelResult(){
 if(temp){URL.revokeObjectURL(temp);temp='';result.removeAttribute('src')}
 revision++
 saving=false
 save.textContent='保存图片'
}
function lettering(text,x,y,px,color,family,weight=700){
 ctx.font=weight+' '+px+'px '+family
 ctx.fillStyle=color
 ctx.textBaseline='middle'
 ctx.textAlign='center'
 const m=ctx.measureText(text)
 const dx=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2||0,dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2||0
 ctx.fillText(text,x+dx,y+dy)
}
function paint(){
 cancelResult()
 const text=clean(field.value),gs=chars(text),n=gs.length
 $('prompt-count').textContent=n+' / 8'
 valid=n>0&&n<=8&&/\S/u.test(text)&&!(/^[\p{M}\p{Cf}\p{Z}]*$/u.test(text))
 field.setAttribute('aria-invalid',String(!valid))
 save.disabled=!valid||!ready||composing
 tags.forEach(x=>x.setAttribute('aria-pressed',String(x.textContent===text)))
 if(book)return
 tell(!ready?'画面加载中…':valid?'免费制作，题字只留在本机。':n>8?'最多八个字，删几个再试。':'写几个字，或选一句。',!valid)
 if(!ready)return
 ctx.drawImage(picture,0,0,1080,1440)
 const wash=ctx.createLinearGradient(0,0,0,288)
 wash.addColorStop(0,'#fff2cd9e');wash.addColorStop(.62,'#ffefce55');wash.addColorStop(1,'#ffebbb00')
 ctx.fillStyle=wash;ctx.fillRect(0,0,1080,294)
 if(valid){
  const family='"Songti SC","STSong","Noto Serif CJK SC","Source Han Serif SC","PingFang SC",serif'
  const stride=Math.min(193,825/n),sz=Math.min(164,stride*.88)
  const bias=[-2,10,-5,3,2,-3,6,-3]
  ctx.font='700 '+sz+'px '+family
  const maxWidth=Math.max(...gs.map(c=>ctx.measureText(c).width))
  const size=sz*Math.min(1,(stride*.96)/Math.max(maxWidth,1))
  for(let i=0;i<n;i++)lettering(gs[i],490+(i-(n-1)/2)*stride,143+bias[i],size,'#0a373c',family)
  ctx.save();ctx.translate(508+n*stride/2+56,147);ctx.rotate(-.043)
  ctx.fillStyle='#a32c1f';ctx.fillRect(-45,-45,90,90)
  ctx.lineWidth=2.1;ctx.strokeStyle='#fff4d9';ctx.strokeRect(-40,-40,80,80)
  lettering('易拓',0,-18,34,'#fff1d5','sans-serif')
  lettering('AI',0,20,38,'#fff1d5','sans-serif',780)
  ctx.restore()
 }
 ctx.fillStyle='rgba(5,32,35,.78)';ctx.fillRect(0,1359,1080,81)
 ctx.font='600 43px "Songti SC",serif';ctx.textAlign='left';ctx.fillStyle='#fff6db';ctx.fillText('纸 上 金 陵',36,1400)
 ctx.font='500 46px sans-serif';ctx.textAlign='right';ctx.fillText('易拓 AI  ·  AI 辅助生成',1044,1400)
 sheet.setAttribute('aria-label',valid?'金陵明信片，题字为'+text:'待题字的金陵明信片')
 show(sheet)
}
function readyCard(){
 if(!picture.naturalWidth)return
 ready=true;clearTimeout(timeout)
 paint()
}
function noCard(){
 ready=false
 save.disabled=true
 if(!book){show($('cover-error'));tell('没有加载图片，可以重试。',true)}
}
function attemptCard(){
 clearTimeout(timeout)
 timeout=setTimeout(noCard,13500)
 if(!book){show(picture);tell('正在打开画册…')}
}
picture.addEventListener('load',readyCard)
picture.addEventListener('error',noCard)
$('again').onclick=()=>{
 if(book){getPages();return}
 attemptCard()
 picture.src='img/paper-card.webp'
}
field.addEventListener('compositionstart',()=>{composing=true;save.disabled=true})
field.addEventListener('compositionend',()=>{composing=false;paint()})
field.addEventListener('input',()=>{if(!composing)paint()})
tags.forEach(t=>t.onclick=()=>{field.value=t.textContent;composing=false;paint()})
save.onclick=()=>{
 if(!ready||book||!valid||saving||composing)return
 saving=true;save.disabled=true;save.textContent='正在制图'
 const id=++revision
 const fail=()=>{
  if(id!==revision)return
  cancelResult();show(sheet);save.disabled=false
  tell('未能保存，请再试一次。',true)
 }
 try{
   const watchdog=setTimeout(fail,10000)
   sheet.toBlob(blob=>{
    if(id!==revision)return
    clearTimeout(watchdog)
    if(!blob){fail();return}
    try{
     if(temp)URL.revokeObjectURL(temp)
     temp=URL.createObjectURL(blob)
     result.onerror=fail
     result.src=temp
     show(result)
     const file=document.createElement('a')
     file.download='纸上金陵-明信片.png';file.href=temp
     document.body.append(file)
     try{file.click()}finally{file.remove()}
     tell('已生成明信片，也可以长按图片保存。')
     save.textContent='再次保存'
     setTimeout(()=>{if(id===revision){saving=false;save.disabled=false}},530)
    }catch{fail()}
   },'image/png')
 }catch{fail()}
}
function draw(){
 const index=Number(turn.value)
 const name=index===0?'已合上':index===48?'已展开':index>=36?'纸城升起':'翻书中'
 const word=name+' · '+angle[index]+'°'
 $('degree').textContent=word;turn.setAttribute('aria-valuetext',word)
 swing.textContent=running?'暂停':paused?'继续':index===48?'合上':'翻开'
 if(!pages||!book)return
 forest.drawImage(pages,(index%7)*384,Math.floor(index/7)*512,384,512,0,0,384,512)
 fold.setAttribute('aria-label','金陵立体书，'+word)
 show(fold)
}
function pause(remember=false){
 if(running){if(remember)paused=true;cancelAnimationFrame(running)}
 running=0;draw()
}
function swingTo(dst){
 pause()
 const start=+turn.value
 if(prefersReduced.matches||dst===start){
  turn.value=String(dst);draw();return
 }
 let time=performance.now(),duration=Math.max(235,Math.abs(dst-start)*39)
 const animate=now=>{
  let u=Math.max(0,Math.min(1,(now-time)/duration))
  turn.value=String(Math.round(start+(dst-start)*(u*u*(3-2*u))))
  running=u<1?requestAnimationFrame(animate):0
  draw()
 }
 running=requestAnimationFrame(animate);draw()
}
swing.onclick=()=>{
 if(!pages||!book)return
 if(running){paused=true;pause();return}
 let end=paused?Number(swing.dataset.target):Number(turn.value)===48?0:48
 paused=false;swing.dataset.target=String(end);swingTo(end)
}
turn.oninput=()=>{paused=false;pause()}
turn.onpointerdown=()=>{paused=false;pause()}
function getPages(){
 if(pages){turn.disabled=swing.disabled=false;draw();tell('拖动书页，看看哪座楼最后站起来。');return}
 show(ready?sheet:picture)
 turn.disabled=swing.disabled=true;tell('书页加载中…')
 if(loading)return
 loading=true
 const atlas=new Image()
 let expired=false
 function fail(){
  expired=true;loading=false
  if(!book)return
  tell('书页未能加载，请重试。',true);show($('cover-error'))
 }
 const timer=setTimeout(fail,12000)
 atlas.onerror=()=>{if(!expired){clearTimeout(timer);fail()}}
 atlas.onload=()=>{
  if(expired)return
  clearTimeout(timer)
  if(atlas.naturalWidth!==2688||atlas.naturalHeight!==3584){fail();return}
  loading=false;pages=atlas
  if(!book)return
  getPages()
 }
 atlas.src='img/paper-leaves.webp'
}
function selectMode(isBook){
 if(book===isBook)return
 cancelResult();book=isBook;paused=false;pause()
 $('card').setAttribute('aria-pressed',String(!book));$('book').setAttribute('aria-pressed',String(book))
 $('write').hidden=save.hidden=book
 $('read').hidden=swing.hidden=!book
 if(book){getPages()}else if(ready)paint()
 else if(!picture.complete)attemptCard()
 else noCard()
}
$('card').onclick=()=>selectMode(false)
$('book').onclick=()=>selectMode(true)
prefersReduced.addEventListener?.('change',()=>pause(true))
let playRev=0,watchdog
function playing(msg,bad=false){
 $('playing').textContent=msg;$('retry').hidden=!bad
}
function loadMovie(retry){
 pause(true)
 if(typeof player.showModal!=='function'){location.assign('film/paper.mp4');return}
 if(!player.open)player.showModal()
 if(retry)movie.load()
 const rev=++playRev
 clearTimeout(watchdog)
 playing('加载中…')
 watchdog=setTimeout(()=>{if(playRev===rev&&player.open&&movie.readyState<2)playing('加载太慢',true)},13000)
 try{
  Promise.resolve(movie.play()).catch(e=>{
   if(playRev!==rev||!player.open)return
   if(movie.error||e.name==='NotSupportedError')playing('播放失败',true)
   else if(e.name==='NotAllowedError')playing('点播放键继续')
  })
 }catch{playing('播放失败',true)}
}
$('watch').onclick=()=>loadMovie(false)
$('retry').onclick=()=>loadMovie(true)
$('back').onclick=()=>player.close()
player.addEventListener('close',()=>{++playRev;clearTimeout(watchdog);movie.pause()})
movie.addEventListener('playing',()=>{clearTimeout(watchdog);playing('配乐《纸燕衔春》')})
movie.addEventListener('ended',()=>playing('播放完毕'))
movie.addEventListener('error',()=>{if(player.open)playing('播放失败',true)})
movie.querySelector('source').onerror=()=>{if(player.open)playing('播放失败',true)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause(true);movie.pause()}})
window.addEventListener('pagehide',()=>{pause(true);movie.pause();if(temp||saving){cancelResult();if(!book&&ready)paint()}})
window.addEventListener('pageshow',event=>{if(event.persisted&&!book&&ready)paint()})
if(ctx&&forest){
 $('app').hidden=false
 $('loader').hidden=true;$('direct').hidden=false
 if(typeof player.showModal==='function')$('direct').hidden=true
 if(picture.complete){if(picture.naturalWidth)readyCard();else noCard()}else attemptCard()
}else $('loader').textContent='当前浏览器不能制图。'
