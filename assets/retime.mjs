import { parseSrt, maxBytes, offsetMs } from './subtitles.mjs'

const byId = id => document.getElementById(id)
const film = document.querySelector('#variable video')
const still = byId('fallback')
const slider = byId('delay')
const clipStart = 15600
const lampAt = 17800
const earlyAt = 16800
const earlyText = byId('source').textContent.split('\n\n').slice(1).join('\n\n')+'\n'
const lesson = parseSrt(earlyText)
const cues = [
  [11767,15000,'檐下，一滴雪水聚拢、落下。'],
  [15000,16800,'涟漪划过橘红的倒影。'],
  [16800,20233,'一盏鱼灯在檐下轻轻摆动。'],
]
let watching=false, frame, version=0, failed=false, clipOpened=false, cancelled=false
const milliseconds=()=>Number(slider.value)*100
function note(id,text) {
  const el=byId(id)
  el.textContent=text
  el.hidden=!text
}
function caption(ms, label) {
  const active=cues.find(([a,b])=>a+milliseconds()<=ms && ms<b+milliseconds())
  byId('caption').textContent=active?.[2]??''
  byId('event').textContent=label
  byId('cursor').textContent=(ms/1000).toFixed(3)+' s'
}
function showStill(time) {
  const lamp=time>=lampAt
  const src=lamp?'img/cue-lamp.jpg':'img/cue.jpg'
  if(still.getAttribute('src')!==src)still.src=src
  still.alt=lamp?'鱼灯已经入画':'字幕出现时，水面上还只有灯的倒影'
  still.hidden=false
  film.hidden=true
}
function setPlayText(label) {
  byId('play').querySelector('span').textContent=label
  byId('play').querySelector('path').setAttribute('d',label==='停止播放'?'M3 3H13V13H3Z':'M3 2.5a1 1 0 0 1 1.52-.85l9 5.5a1 1 0 0 1 0 1.7l-9 5.5A1 1 0 0 1 3 13.5Z')
}
function seek() {
  if(watching||failed||!clipOpened||film.readyState<1)return
  const when=(earlyAt+milliseconds()-clipStart)/1000
  // Offset by a few ms so a seek to a hard cut cannot land in the preceding frame.
  film.currentTime=when+.005
}
function render() {
  const ms=milliseconds(),at=earlyAt+ms,diff=at-lampAt
  const unit=(ms/1000).toFixed(1)+' 秒'
  byId('delay-value').value=unit
  slider.setAttribute('aria-valuetext',unit)
  byId('sync-text').textContent=diff===0?'正好同一帧':(diff>0?'晚了 ':'早了 ')+(Math.abs(diff)/1000).toFixed(1)+' 秒'
  byId('sync-text').classList.toggle('good',diff===0)
  byId('snap').textContent=diff===0?'还原字幕':'对齐鱼灯'
  if(watching)return
  const exact=ms===0||at===lampAt
  if(exact||!clipOpened||failed||film.readyState<2)showStill(at)
  caption(at,exact||(!film.hidden&&!failed)?'字幕出现':'画面示意')
  if(!exact&&(!clipOpened||film.error&&!cancelled)&&!failed){
    cancelled=false
    clipOpened=true
    film.load()
  }
  seek()
}
function stop() {
  cancelled=watching && film.readyState<2
  version++
  watching=false
  if(frame!==undefined&&film.cancelVideoFrameCallback)film.cancelVideoFrameCallback(frame)
  else cancelAnimationFrame(frame)
  film.pause()
  setPlayText(failed?'重试播放':'播放选段')
  render()
}
function adjust() {
  note('download-note','')
  cancelled=false
  render()
}
function advance(now,meta) {
  if(!watching)return
  caption(clipStart+Math.round((meta?.mediaTime??film.currentTime)*1000),'选段预览')
  frame=film.requestVideoFrameCallback?.(advance)??requestAnimationFrame(advance)
}
function videoFailed() {
  failed=true
  stop()
  note('video-note','选段未能播放，仍可用关键帧校时。')
}
slider.oninput=adjust
byId('snap').onclick=()=>{
  slider.value=milliseconds()===1000?'0':'10'
  adjust()
}
film.addEventListener('loadedmetadata',seek)
film.addEventListener('seeked',()=>{
  if(watching||failed)return
  const at=earlyAt+milliseconds()
  if(Math.abs(film.currentTime*1000-(at-clipStart))>28)return
  if(at!==earlyAt&&at!==lampAt){
    film.hidden=false
    still.hidden=true
    caption(at,'字幕出现')
  }
})
film.addEventListener('error',()=>{
  if(!film.error||cancelled&&!watching)return
  videoFailed()
})
film.addEventListener('ended',stop)
film.addEventListener('pause',()=>{if(watching&&film.paused)stop()})
byId('play').onclick=async()=>{
  if(watching){stop();return}
  const attempt=++version
  cancelled=false
  if(failed||!clipOpened||film.error){failed=false;clipOpened=true;film.load()}
  watching=true
  note('video-note','')
  setPlayText('取消播放')
  try{
    film.currentTime=0
    await film.play()
    if(version!==attempt||!watching)return
    film.hidden=false
    still.hidden=true
    setPlayText('停止播放')
    advance()
  } catch {
    if(version===attempt)videoFailed()
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&watching)stop()})
window.addEventListener('pagehide',()=>{if(watching)stop()})
function download(text, name) {
  const url=URL.createObjectURL(new Blob([text],{type:'application/x-subrip;charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url
  a.download=name
  document.body.append(a)
  try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
}
byId('save-demo').onclick=event=>{
  const button=event.currentTarget
  if(button.disabled)return
  const ms=milliseconds()
  try{
    button.disabled=true
    download(lesson.shift(ms).replaceAll('\n','\r\n'),'鱼灯-'+ms+'ms.srt')
    setTimeout(()=>{button.disabled=false},650)
    note('download-note','已请求保存练习字幕，延后 '+(ms/1000).toFixed(1)+' 秒。')
  } catch {button.disabled=false;note('download-note','保存失败，请重试或打开下方例题下载。')}
}
const input=byId('my-file'), offset=byId('my-shift'), save=byId('my-save')
let localTrack=null,revision=0
// A missing optional editor must leave local retiming fully usable.
let editor=null, reviewText=''
async function installShortEditor(){
  const panel=byId('short-cue')
  if(!panel)return
  try{
    const mod=await import('./cue-editor.mjs')
    editor=mod.prepareEditor(panel)
    if(localTrack&&reviewText)editor.load(reviewText)
  }catch{
    panel.hidden=true
    note('cue-unavailable','精简长句暂不可用，仍可校时。')
  }
}
function loadShortEditor(text){
  reviewText=text
  if(!editor)return
  if(text)editor.load(text)
  else editor.clear()
}
installShortEditor()
function updateFileState(text,error=false) {
  byId('file-state').textContent=text
  byId('file-state').classList.toggle('bad',error)
}
function refresh() {
  save.disabled=true
  if(!localTrack)return
  try {
    const shift=offsetMs(offset.value)
    const {count,first,after}=localTrack.preview(shift)
    updateFileState(count+' 条 · 首条 '+first+' → '+after)
    save.disabled=false
    return shift
  }catch(error){updateFileState(error.message,true)}
}
function clear() {
  revision++
  localTrack=null
  loadShortEditor('')
  input.value=''
  offset.value='1'
  save.disabled=true
  updateFileState('')
}
input.onchange=async()=>{
  const id=++revision
  const file=input.files[0]
  localTrack=null
  loadShortEditor('')
  save.disabled=true
  if(!file){clear();return}
  updateFileState('读取中…')
  try {
    if(!/\.srt$/i.test(file.name)) throw new Error('请选择 .srt 字幕文件。')
    if(file.size>maxBytes)throw new Error('文件超过 2 MB，请分段处理。')
    const bytes=await file.arrayBuffer()
    if(id!==revision)return
    const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
    localTrack=parseSrt(text)
    refresh()
    loadShortEditor(text)
  } catch (error) {
    if(id!==revision)return
    input.value=''
    updateFileState(error instanceof TypeError?'请将原文件保存为 UTF-8 后重试。':error instanceof DOMException?'读取失败，请重新选择文件。':error.message,true)
  }
}
offset.oninput=refresh
byId('clear-local').onclick=()=>{clear();input.focus()}
save.onclick=()=>{
  if(!localTrack||save.disabled)return
  const ms=refresh()
  if(ms===undefined)return
  try{
    save.disabled=true
    const id=revision
    download(localTrack.shift(ms),'字幕校时-'+ms+'ms.srt')
    updateFileState('已请求另存，原文件未修改。')
    setTimeout(()=>{if(id===revision&&localTrack){try{localTrack.preview(offsetMs(offset.value));save.disabled=false}catch{save.disabled=true}}},650)
  }catch{updateFileState('保存失败，请重试。',true);save.disabled=false}
}
window.addEventListener('pagehide',clear)
render()
byId('practice').hidden=false
byId('local').hidden=false

const localPanel=byId('local'),openLocal=byId('work-local')
if(openLocal){
  const updatePanel=()=>openLocal.setAttribute('aria-expanded',String(localPanel.open))
  localPanel.addEventListener('toggle',updatePanel)
  openLocal.onclick=()=>{
    stop()
    localPanel.open=!localPanel.open
    updatePanel()
    if(localPanel.open){
      localPanel.querySelector('summary').focus({preventScroll:true})
      localPanel.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    }
  }
  updatePanel()
  openLocal.hidden=false
}
