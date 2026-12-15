'use strict';
(()=>{
  const $=q=>document.querySelector(q);
  const video=$('video'), pick=$('#city'), hint=$('#cut'), prompt=$('#source');
  const source=prompt.textContent;
  const scenes=[
    ['南京','冬天下午，雪落在一座塔的屋檐上。最后，秦淮河畔刚亮起一盏鱼灯。','让雪水接住秦淮河的灯。'],
    ['杭州','初夏午后，一滴雨在西湖的荷叶上滚动。最后，一盏暖灯跟着湖上的小船远去。','从荷叶的雨，剪到船上的灯。'],
    ['成都','夏天午后，竹椅旁的盖碗刚刚揭开，茶面上冒着热气。最后，街边小店的玻璃上泛起橘红的灯光。','从盖碗的热气，剪到起雾的窗。'],
    ['哈尔滨','冬日午后，松花江的冰面上有一道长长的滑痕。最后，街角一块结霜的玻璃上映着屋里的灯。','从冰面的滑痕，剪到窗上的霜。']
  ];
  const chapters=Array.from(document.querySelectorAll('[data-frame]'));
  const caption=['雪落得慢，先把塔留在远处。','跟到檐下，等水滴落出画面。','水面先借来鱼灯的颜色。','再让鱼灯入画，最后拉远。'];
  const intro=hint.textContent;
  const marks=chapters.map(b=>Number(b.dataset.frame)/30);
  let active=-1;
  function mark(i) {
    if(active===i)return;
    active=i;
    chapters.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    hint.textContent=caption[i]||intro;
  }
  function sync(){
    const t=video.currentTime;
    let i=0;
    while(i+1<marks.length&&marks[i+1]<=t+.012)i++;
    mark(i);
  }
  pick.onchange=()=>{
    const [city,scene,line]=scenes[pick.selectedIndex]||scenes[0];
    prompt.textContent=source.replace('南京',city).replace(scenes[0][1],scene);
    $('#hook').textContent=line;
    $('#copy').textContent='复制提示词';
    document.dispatchEvent(new Event('sample-change'));
  };
  pick.hidden=false;
  pick.onchange();
  $('#chapters').hidden=false;
  const bad=$('#broken');
  function failed(){bad.hidden=false;mark(-1)}
  video.addEventListener('error',failed);
  video.querySelector('source').addEventListener('error',failed);
  video.addEventListener('loadedmetadata',()=>bad.hidden=true);
  for (const e of ['timeupdate','play','seeked'])video.addEventListener(e,sync);
  video.addEventListener('ended',()=>mark(-1));
  let requested=0;
  const cue=async i=>{
    const self=++requested;
    try{
      if(!bad.hidden){video.load();bad.hidden=true}
      video.currentTime=marks[i]+.01;
      mark(i);await video.play();
    }catch(err){
      if(self!==requested||err.name==='AbortError')return;
      if(err.name==='NotAllowedError'){hint.textContent='请点画面上的播放键。';return}
      failed();
    }
  };
  chapters.forEach((b,i)=>b.onclick=()=>cue(i));
  $('#retry').onclick=()=>cue(0);
})();
