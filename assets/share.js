'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 const post=$('#caption').innerText.trim()
 const copy=$('#copy'),status=$('#note'),save=$('#download'),share=$('#send')
 const initial=status.textContent
 const note=s=>{status.textContent=s}
 const select=()=>{
   const range=document.createRange()
   range.selectNodeContents($('#caption'))
   const sel=window.getSelection()
   sel.removeAllRanges();sel.addRange(range)
   note('已选中文案，请长按或按快捷键复制。')
 }
 copy.hidden=false
 let generation=0
 copy.onclick=async()=>{
    const seq=++generation
    try {
      await navigator.clipboard.writeText(post)
      if(seq!==generation)return
      copy.textContent='已复制'
      setTimeout(()=>{if(generation===seq)copy.textContent='复制文案'},2100)
    }catch{select()}
 }
 if(typeof navigator.share!=='function'||typeof navigator.canShare!=='function'||typeof File!=='function')return
 const wrap=blob=>new File([blob],'冬日金陵.mp4',{type:'video/mp4'})
 const supported=file=>{try{return navigator.canShare({files:[file]})}catch{return false}}
 if(!supported(wrap(new Uint8Array(48))))return
 let file,req
 share.hidden=false
 share.textContent='准备视频'
 share.onclick=async()=>{
   if(req){req.abort();return}
   if(!file){
     const ac=new AbortController()
     req=ac
     share.textContent='取消加载'
     note('正在准备视频…')
     try{
       const response=await fetch(save.href,{credentials:'omit',signal:ac.signal})
       if(!response.ok||!response.headers.get('content-type')?.toLowerCase().startsWith('video/mp4'))throw new Error('media')
       const blob=await response.blob()
       if(blob.size!==8427345)throw new Error('incomplete')
       file=wrap(blob)
       if(!supported(file)){share.hidden=true;file=null;note('此设备可直接保存视频。');return}
       note('已就绪。分享时请核对文案和附件。')
       share.textContent='分享视频'
     }catch(e){
       share.textContent='准备视频'
       note(e.name==='AbortError'?initial:'加载失败，请重试或保存视频。')
     }finally{req=null}
     return
   }
   const files=[file],withText={files,text:post}
   let payload={files}
   try{if(navigator.canShare(withText))payload=withText}catch{}
   share.disabled=true
   try{
     await navigator.share(payload)
     note('分享面板已关闭，请在目标应用确认。')
   }catch(e){
     note(e.name==='AbortError'?'已取消，可重新分享。':'此设备请保存视频后再分享。')
   }finally{share.disabled=false}
 }
})()
