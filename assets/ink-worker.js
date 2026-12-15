import {createRiver} from './river.mjs'
let render, ctx
self.onmessage=({data})=>{
 if(data.canvas){
  const {width,height}=data.canvas
  ctx=data.canvas.getContext('2d',{alpha:false})
  render=createRiver((w,h)=>new OffscreenCanvas(w,h),width,height)
 }
 if(render){render(ctx,data.t,data.layer);self.postMessage([data.t,data.layer])}
}
