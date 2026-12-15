'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 const field=$('parent'),hint=$('validation'),anchor=$('response-link'),clear=$('clear-post'),copy=$('copy-reply')
 const post=$('response').textContent.trim()
 const initial=hint.textContent
 const owner=new URLSearchParams(location.hash.slice(1)).get('owner')||''
 const update=()=>{
   const raw=field.value.trim()
   anchor.removeAttribute('href')
   anchor.hidden=true
   clear.hidden=!field.value
   field.removeAttribute('aria-invalid')
   if(!raw){hint.textContent=initial;return}
   const match=/^https:\/\/(?:(?:www|mobile)\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/([1-9][0-9]{16,19})\/?(?:[?#]\S*)?$/i.exec(raw)
   if(!match||match[1].toLowerCase()==='i'||(owner&&match[1].toLowerCase()!==owner.toLowerCase())){
      hint.textContent='请用本人主页带用户名的原帖链接。'
      field.setAttribute('aria-invalid','true')
      return
   }
   const url=new URL('https://x.com/intent/tweet')
   url.searchParams.set('in_reply_to',match[2])
   url.searchParams.set('text',post)
   hint.textContent='将回复 @'+match[1]+' 的帖子。'
   anchor.href=url.href
   anchor.hidden=false
 }
 field.addEventListener('input',update)
 window.addEventListener('pageshow',update)
 clear.onclick=()=>{field.value='';update();field.focus()}
 copy.hidden=false
 let ticket=0
 copy.onclick=async()=>{
   const i=++ticket
   try{
     await navigator.clipboard.writeText(post)
     if(i!==ticket)return
     copy.textContent='已复制'
     setTimeout(()=>{if(i===ticket)copy.textContent='复制首评'},1800)
   }catch{
     const selection=window.getSelection(),range=document.createRange()
     range.selectNodeContents($('response'))
     selection.removeAllRanges();selection.addRange(range)
     hint.textContent='已选中首评，请长按或按快捷键复制。'
   }
 }
 update()
})()
