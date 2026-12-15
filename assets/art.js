const one=s=>document.querySelector(s)
const canvas=one('canvas'), still=one('#still'), play=one('#play'), layerButtons=Array.from(document.querySelectorAll('[data-layer]'))
const range=one('#time'), panel=one('#playbar'), intro=one('#look'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
const captions=['淡墨勾远山，山脚留白。','近山加深，雾里留一道河湾。','倒影切成横条，错开一点。','船往前走，水纹往后散。']
let layer=3, running=!reduce.matches,t=16.52,now=0,req=0,busy=false,onscreen=true,worker=null,ready=false,failed=false
function refresh(){
 play.textContent=running?'暂停':'播放'
 play.setAttribute('aria-label',running?'暂停动画':'播放动画')
 range.value=t
 range.setAttribute('aria-valuetext',Math.floor(t)+' 秒')
 intro.textContent=captions[layer]
 layerButtons.forEach((e,i)=>e.setAttribute('aria-pressed',i===layer))
}
function stop(){cancelAnimationFrame(req);req=0;now=0}
function draw(){
 if(!worker||busy||failed)return
 busy=true
 worker.postMessage({t,layer})
}
function tick(timestamp) {
 req=0
 if(!running||!onscreen||document.hidden||failed)return
 if(!busy && (!now || timestamp-now>=40)){
   if(now) t=(t+Math.min(timestamp-now,110)/1000)%24
   now=timestamp
   draw();range.value=t
   range.setAttribute('aria-valuetext',Math.floor(t)+' 秒')
 }
 req=requestAnimationFrame(tick)
}
function schedule(){stop();if(running&&ready&&!document.hidden&&onscreen&&!failed)req=requestAnimationFrame(tick)}
function sync(){
 if(failed){still.src='img/river'+layer+'.webp';return}
 if(worker&&!busy)draw()
}
const deck=one('#layers')
deck.hidden=false
layerButtons.forEach((el,i)=>el.onclick=()=>{
 layer=i;refresh()
 if(!ready||failed)still.src='img/river'+layer+'.webp'
 sync()
})
function fallback(){
 if(failed)return
 failed=true;stop()
 worker?.terminate();worker=null
 canvas.hidden=true;still.src='img/river'+layer+'.webp';still.hidden=false
 panel.hidden=true
 one('#offline').hidden=false
}
play.onclick=()=>{running=!running;refresh();schedule()}
range.oninput=()=>{
 t=Number(range.value);running=false;refresh();schedule();sync()
}
reduce.addEventListener?.('change',e=>{if(e.matches){running=false;refresh();schedule()}})
document.addEventListener('visibilitychange',schedule)
if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;schedule()}).observe(canvas.parentElement)
refresh()
try{
 if (!canvas.transferControlToOffscreen || !window.Worker || !window.OffscreenCanvas) fallback()
 else{
   const surface=canvas.transferControlToOffscreen()
   worker=new Worker(new URL('ink-worker.js',import.meta.url),{type:'module'})
   const wait=setTimeout(()=>{if(!ready)fallback()},18000)
   worker.onerror=()=>{clearTimeout(wait);fallback()}
   worker.onmessage=({data:[painted,stage]})=>{
     busy=false
     if(failed)return
     if(layer!==stage||(!running&&Math.abs(t-painted)>.002)){draw();return}
     if(!ready){
       clearTimeout(wait); ready=true;canvas.hidden=false;still.hidden=true;panel.hidden=false
       refresh();schedule()
     }
   }
   busy=true
   worker.postMessage({canvas:surface,t,layer},[surface])
 }
}catch{fallback()}
