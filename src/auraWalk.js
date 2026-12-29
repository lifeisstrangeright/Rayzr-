const [walk,chair,story]=["https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_084447_3bbaa061-ffaa-47af-b573-8e48391b3571.mp4","https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_084449_c9b2a33a-5a71-44e2-b94c-ac8a12eb23c4.mp4","https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_071431_af41ba8e-788d-4ad6-a33a-8429b27a69e9.mp4"]
const clamp=x=>Math.max(0,Math.min(1,x))
function smooth(x,a,b){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
let parser
function mp4(){
 if(window.MP4Box)return Promise.resolve(window.MP4Box)
 return parser??=new Promise((ok,no)=>{
  const s=document.createElement('script')
  s.src='https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js'
  s.onload=()=>ok(window.MP4Box);s.onerror=no;document.head.append(s)
 })
}
// Demux in decoding order. Cache compressed frames and keep only the nearby bitmaps.
async function decode(signal){
 const res=await fetch(walk,{signal})
 if(!res.ok)throw Error('Walk unavailable')
 const [lib,buf]=await Promise.all([mp4(),res.arrayBuffer()])
 signal.throwIfAborted()
 const file=lib.createFile(),samples=[]
 let config
 file.onReady=info=>{
  const track=info.videoTracks[0],entry=file.getTrackById(track.id).mdia.minf.stbl.stsd.entries[0]
  const box=entry.avcC||entry.hvcC
  const Stream=window.DataStream||lib.DataStream
  const ds=new Stream(undefined,0,Stream.BIG_ENDIAN)
  box.write(ds)
  config={codec:track.codec,codedWidth:track.video.width,codedHeight:track.video.height,description:new Uint8Array(ds.buffer,8)}
  file.setExtractionOptions(track.id,null,{nbSamples:1});file.start()
 }
 file.onSamples=(_,__,batch)=>samples.push(...batch)
 buf.fileStart=0;file.appendBuffer(buf);file.flush()
 if(!samples.length||!config)throw Error('No frames')
 const canvas=new OffscreenCanvas(innerWidth>1350?1920:1280,innerWidth>1350?1080:720)
 const thumb=new OffscreenCanvas(32,18).getContext('2d',{willReadFrequently:true})
 const ctx=canvas.getContext('2d'),jobs=[],diff=[]
 let last
 const decoder=new VideoDecoder({error(){},output(frame){
  try{
   if(signal.aborted)return
   ctx.drawImage(frame,0,0,canvas.width,canvas.height)
   thumb.drawImage(canvas,0,0,32,18)
   const now=thumb.getImageData(0,0,32,18).data
   let d=0
   if(last)for(let i=0;i<now.length;i+=4)d+=Math.abs(now[i+1]-last[i+1])
   diff.push(d);last=now
   jobs.push(canvas.convertToBlob({type:'image/jpeg',quality:.9}))
  }finally{frame.close()}
 }})
 try{
  decoder.configure(config)
  for(const s of samples){
   while(decoder.decodeQueueSize>5)await new Promise(ok=>setTimeout(ok,8))
   signal.throwIfAborted()
   decoder.decode(new EncodedVideoChunk({type:s.is_sync?'key':'delta',timestamp:Math.round(s.cts*1e6/s.timescale),data:s.data}))
  }
  await decoder.flush()
 }finally{if(decoder.state!=='closed')decoder.close()}
 const frames=await Promise.all(jobs)
 if(frames.length<2)throw Error('Incomplete walk')
 return frames.filter((_,i)=>i<2||i===frames.length-1||diff[i]>=.25*Math.min(diff[i-1],diff[i+1]))
}
function loop(box,url){
 const pair=[...box.querySelectorAll('video')]
 let active=false,tick=0,a=0,failed=false
 function step(){
  if(!active||failed)return
  const v=pair[a],w=pair[1-a]
  if(v.readyState>=2){
   const edge=Math.min(4,v.duration-.22)
   if(v.currentTime>=edge){
    if(w.paused)w.play().catch(()=>{if(active)stop()})
    const t=w.readyState>=2?clamp((v.currentTime-edge)/.2):0
    w.style.opacity=t;v.style.opacity=1-t
    if(t>=1||v.ended){v.pause();v.currentTime=0;a=1-a}
   }else{v.style.opacity=1;w.style.opacity=0}
  }
  tick=requestAnimationFrame(step)
 }
 function stop(){
  active=false;cancelAnimationFrame(tick)
  pair.forEach(v=>{v.pause();if(v.readyState)v.currentTime=0;v.style.opacity=0})
 }
 return {set(on){
  if(active===on||failed)return
  if(!on)return stop()
  active=true
  for(const v of pair)if(!v.src){v.onerror=()=>{failed=true;stop()};v.src=url}
  pair[a].play().catch(()=>{});step()
 },destroy(){stop();pair.forEach(v=>{v.onerror=null;v.removeAttribute('src');v.load()})}}
}
export function createWalk(root,request,still){
 const canvas=root.querySelector('.au-stage canvas'),ctx=canvas.getContext('2d')
 const imgs=[...root.querySelectorAll('.au-stage img')]
 const idle=loop(root.querySelector('.au-idle'),chair),detail=loop(root.querySelector('.au-detail'),story)
 const abort=new AbortController(),signal=abort.signal,cache=new Map(),busy=new Set()
 let frames,goal=0,p=0,film=false,started=false,visible=false
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()})
 observer.observe(root.querySelector('.au-detail'))
 function cacheAt(i){
  if(!frames?.[i]||busy.has(i)||cache.has(i))return
  busy.add(i)
  createImageBitmap(frames[i]).then(bitmap=>{
   if(signal.aborted){bitmap.close();return}
   cache.set(i,bitmap)
   if(cache.size>(innerWidth>1100?30:16)){
    const old=[...cache.keys()].sort((a,b)=>Math.abs(b-goal)-Math.abs(a-goal))[0]
    cache.get(old).close();cache.delete(old)
   }
   if(Math.abs(goal-i)<=2)request()
  }).catch(()=>{}).finally(()=>busy.delete(i))
 }
 function start(){
  if(started||still.matches||navigator.connection?.saveData||!window.VideoDecoder||!window.OffscreenCanvas)return
  started=true
  decode(signal).then(list=>{
   if(signal.aborted)return
   frames=list;goal=Math.floor(list.length*.4);cacheAt(goal);request()
  }).catch(()=>{}) // Offline, CORS or unsupported codec: retain the Bandra walk.
 }
 imgs.forEach(im=>im.addEventListener('load',request,{signal}))
 // The outer and inner rooms advance at different speeds. Keep the AURA sign
 // on the street, joining the film inside the doorway, past the original signage.
 function draw(progress,inView){
  p=progress
  const quiet=still.matches||document.hidden
  detail.set(visible&&!quiet&&!navigator.connection?.saveData)
  if(p<.2)film=!!frames&&!!cache.size&&!still.matches
  idle.set(film&&p>=.995&&inView&&!quiet)
  if(!ctx||!inView)return
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2,2100/Math.max(w,h))
  if(!w||!h)return
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h)
  if(!imgs[0].naturalWidth)return
  start()
  const scale=Math.max(w/720,h/405),portrait=w<h
  function plate(im,k,x=w/2,y=h/2,alpha=1){
   if(!im||im.naturalWidth===0)return
   ctx.globalAlpha=alpha;ctx.drawImage(im,x-360*k,y-202.5*k,720*k,405*k);ctx.globalAlpha=1
  }
  if(still.matches){plate(imgs[p<.36?0:p<.78?1:2],scale);return}
  const q=p
  const framing=Math.max(w/304,h/650)
  const opening=Math.min(scale,framing)
  const approach=opening+(scale-opening)*smooth(q,0,.41)
  const door=approach/(1-.82*smooth(q,0,.57))
  const room=approach*(.607+.89*smooth(q,.025,.81))
  const cy=h/2-0.32*Math.max(0,h/2-202.5*door)-16*door*smooth(q,0,.5)+Math.max(0,scale*190-h/2)*(1-smooth(q,0,.4))
  const bob=still.matches?0:Math.sin(p*12)*h*.006*Math.sin(p*Math.PI)
  const turn=smooth(p,.63,.96)
  if(!imgs[1].naturalWidth){plate(imgs[0],scale);return}
  if(p<.57){
   const top=cy-202.5*door,bottom=cy+202.5*door
   if(top>0||bottom<h){
    const im=imgs[0],left=w/2-360*door,sw=im.naturalWidth
    if(top>0){
     const shade=ctx.createLinearGradient(0,0,0,top)
     shade.addColorStop(0,'#090909');shade.addColorStop(.88,'#191517');shade.addColorStop(1,'#0c0b0b')
     ctx.fillStyle=shade;ctx.fillRect(0,0,w,top+1)
    }
    if(bottom<h)ctx.drawImage(im,0,im.naturalHeight-79,sw,79,left,cy+168*door,720*door,h-cy-168*door)
   }
   plate(imgs[0],door,w/2,cy)
   if(bottom<h){
    const overlay=ctx.createLinearGradient(0,bottom-24*door,0,h)
    overlay.addColorStop(0,'#130e0a00');overlay.addColorStop(.24,'#130e0a80');overlay.addColorStop(1,'#0b0705ef')
    ctx.fillStyle=overlay;ctx.fillRect(0,bottom-24*door,w,h)
   }
  }
  ctx.save()
  if(p<.57){
   ctx.beginPath();ctx.rect(w/2-89*door,cy-95*door,178*door,231*door);ctx.clip()
  }
  // Use a very small overlap at the door threshold to avoid a horizontal seam.
  const ry=h/2-0.32*Math.max(0,h/2-202.5*door)+16*approach*(1-smooth(q,0,.44))+bob
  const rk=Math.max(room,Math.min(scale*1.14,door*.67))
  plate(imgs[1],rk,w/2-w*.19*turn,ry)
  if(film){
   const f=(.4+.6*clamp((p-.24)/.76))*(frames.length-1)
   goal=Math.floor(f)
   for(let j=-3;j<=8;j++)cacheAt(goal+j)
   const near=cache.get(goal)||cache.get([...cache.keys()].sort((a,b)=>Math.abs(a-f)-Math.abs(b-f))[0])
   const x=w/2+(720*scale-w)*.12*p,y=h/2
   const alpha=smooth(p,.24,.49)
   plate(near,scale,x,y,alpha)
   plate(cache.get(goal+1),scale,x,y,(f-goal)*alpha)
  }else if(turn>0&&imgs[2].naturalWidth){
   // A foreground walnut mirror jamb passes the lens on the turn to the chair.
   const edge=w-(w+.25*h)*turn
   const anchor=portrait?.573:.5
   const k=scale*(1+.035*smooth(q,.85,1))
   ctx.save();ctx.beginPath();ctx.rect(edge,0,w-edge,h);ctx.clip()
   plate(imgs[2],k,w/2-(720*k-w)*(anchor-.5)+w*.13*(1-turn),h/2+(405*k-h)*.38)
   ctx.restore()
   if(turn<1){
    const g=ctx.createLinearGradient(edge,0,edge+h*.25,0)
    ;['#24140e','#613919','#b47c3a','#342015','#1c110d','#24160e','#7e4f28','#20110a'].forEach((c,i)=>g.addColorStop([0,.03,.05,.08,.17,.89,.963,1][i],c))
    ctx.fillStyle=g;ctx.fillRect(edge,0,h*.25,h)
   }
  }
  ctx.restore()
 }
 return {draw,destroy(){
  abort.abort();observer.disconnect();detail.destroy();idle.destroy()
  cache.forEach(b=>b.close());cache.clear();frames=null
 }}
}
