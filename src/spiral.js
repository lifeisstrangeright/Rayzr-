const [url,poster,pour]=["https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_061652_a83848ad-f985-4d9f-a404-dc7ef760ee03.mp4","https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_061538_39776c38-ded0-41e8-b47f-e588d8ae75c7.png","https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261218_120031_f4dd9b2e-b4fd-4cba-a27c-e4a0f8d06a8d.png"]
const proxy=(u,w)=>'https://images.higgs.ai/?default=1&output=webp&url='+encodeURIComponent(u)+'&w='+w+'&q=85'
const clamp=x=>Math.max(0,Math.min(1,x)),seg=(x,a,b)=>clamp((x-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k
const smooth=x=>clamp(x)**2*(3-2*clamp(x)),s=(t,a,b)=>smooth(seg(t,a,b)),out=x=>1-(1-x)**3,io=x=>x<.5?4*x**3:1-(-2*x+2)**3/2
const pi=Math.PI,tau=pi*2
function knots(x,arr){
 for(let i=1;i<arr.length;i++)if(x<=arr[i][0])return mix(arr[i-1][1],arr[i][1],seg(x,arr[i-1][0],arr[i][0]))
 return arr.at(-1)[1]
}
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function drop(c,x,y,r,photo){
 if(r<.2)return
 c.save();c.fillStyle='#c67425';circle(c,x,y,r);c.clip()
 if(photo?.naturalWidth){
  const w=r*2.5*photo.naturalWidth/photo.naturalHeight
  c.globalAlpha*=.7;c.drawImage(photo,x-w*.25,y-r*1.25,w,r*2.5)
 }
 const shade=c.createRadialGradient(x-.3*r,y-.35*r,.1*r,x,y,r)
 ;['#ffe1a955','#da833755','#612705df','#f6a646'].forEach((v,i)=>shade.addColorStop([0,.5,.9,1][i],v))
 c.fillStyle=shade;circle(c,x,y,r)
 c.strokeStyle='#ffe2b4eb';c.lineWidth=Math.max(1,.04*r);c.beginPath();c.arc(x,y,r*.92,.95*pi,1.6*pi);c.stroke()
 c.fillStyle='#fff5e4a6';circle(c,x-.38*r,y-.52*r,r*.107);c.restore()
}
function band(c,path,loop=false){
 const N=path.length
 const points=path.map(([x,y,w],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(N-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1
  return [x,y,(b[1]-a[1])*w/d,(a[0]-b[0])*w/d]
 })
 c.save()
 for(const [scale,shift,col] of [[1,0,'#83441a'],[.86,-.03,'#c98340'],[.5,-.1,'#e3a764'],[.14,-.24,'#fff1cfed']]){
  c.beginPath();c.fillStyle=col
  for(const d of [1,-1]){
   const k=d*scale*.5+shift
   for(let i=0;i<N;i++){
    const [x,y,n,m]=points[d===1?i:N-1-i]
    if(i===0&&loop)c.moveTo(x+n*k,y+m*k)
    else c.lineTo(x+n*k,y+m*k)
   }
  }
  c.shadowColor='#10040050';c.shadowBlur=scale===1?Math.min(32,path[N-1][2]*.35):0;c.fill('evenodd')
 }
 c.restore()
}
function splash(c,w,h,t,photo){
 const diag=Math.hypot(w,h)*.5,r=Math.min(Math.max(w*.06,Math.min(w,h)*.09),Math.min(w,h)*.11)
 const R=Math.max(r*1.5,t<1.16?0:diag*knots(t,[[1.16,.157],[1.24,.383],[1.32,.436],[1.4,.523],[1.48,.575],[1.56,.784],[1.64,.871],[1.8,1.08],[2.05,1.4]]))
 const W=mix(.5*r,diag*mix(.12,.19,seg(t,1.24,1.9)),seg(t,1.16,1.24)),S=R/(1.5*r)
 let seed=7
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2)
 const bg=c.createRadialGradient(0,0,0,0,0,diag)
 bg.addColorStop(0,'#33231a');bg.addColorStop(1,'#170f0a')
 c.globalAlpha=1-s(t,1.22,1.55);c.fillStyle=bg;c.fillRect(-w/2,-h/2,w,h)
 if(t>=1.16){c.globalCompositeOperation='destination-out';c.globalAlpha=1;circle(c,0,0,R-W*.3);c.globalCompositeOperation='source-over'}
 c.globalAlpha=s(t,0,.25)*(1-s(t,1.16,1.26))
 if(t<.25)c.filter='blur('+10*(1-t/.25)+'px)'
 drop(c,0,0,r,photo);c.filter='none'
 const phi=-pi/2-.7,rad=u=>r*(1.45+3.4*Math.exp(-u/1.5))*S
 const head=t<.52?mix(-1.2,0,seg(t,.42,.52)):(3.05*pi+.4)*seg(t,.52,1.18)**1.1,tail=mix(-1.2,1.1*pi+.4,s(t,.95,1.35))
 c.globalAlpha=1-s(t,1.24,1.5)
 if(head>tail&&t<1.5){
  const count=Math.max(10,Math.ceil((head-tail)/.03))
  const path=Array.from({length:count+1},(_,i)=>{
   const u=mix(tail,head,i/count),a=phi-u
   const width=r*(.16+.4*smooth((u-.8*pi-.4)/(1.6*pi)))*(1+.55*seg(t,1,1.2))*S**.55
   return [Math.cos(a)*rad(u),Math.sin(a)*rad(u),width*Math.max(.35,smooth((u-tail)/.5)*(.75+.25*smooth((head-u)/.25)))]
  })
  band(c,path);const [x,y,b]=path.at(-1);drop(c,x,y,b*.55)
 }
 for(let i=0;i<12;i++){
  const u=rnd()*1.4,v=.3+rnd()*.7,b=.05+rnd()*.08,a=phi-u+.3*(rnd()-.5),k=seg(t,.95,1.5),z=rad(u)+r*v*2.5*k
  if(k>0&&k<1)drop(c,Math.cos(a)*z,Math.sin(a)*z+1.6*r*k*k,r*b*(1-.6*k))
 }
 c.globalAlpha=seg(t,1.12,1.16)
 if(t>1.12)band(c,Array.from({length:141},(_,i)=>{
  const a=tau*i/140,z=R*(1+.05*Math.sin(3*a+5*t)+.025*Math.sin(5*a-3.2*t))
  return [Math.cos(a)*z,Math.sin(a)*z,W*(1+.22*Math.sin(2*a+1.3+2*t))]
 }),true)
 for(let i=0;i<34;i++){
  const a=rnd()*tau,v=.25+rnd()*.6,b=.06+rnd()*.12,k=clamp((t-1.2-.125*rnd())/.7),z=R+W*.5+diag*v*k*.6
  if(k>0)drop(c,Math.cos(a)*z,Math.sin(a)*z,r*b*(1-.5*k)*S**.3)
 }
 c.restore()
}
function fallback(c,stream,w,h,t,cup,foam,small){
 c.clearRect(0,0,w,h)
 const zoom=s(t,1.08,2.43),macro=s(t,1.81,2.28)
 const base=small?Math.min(w*1.13,h*.83):Math.min(w*.69,h*.93)
 const x=mix(small?w*.47:w*.305,w*.5,zoom),y=mix(small?h*.56:h*.426,h*.5,zoom)
 if(macro<1&&cup.naturalWidth){
  c.save();c.translate(x,y);c.scale(base*(1+zoom**2*4),base*(1+zoom**2*4))
  c.drawImage(cup,-.465,-.197,1,.75)
  for(const [x1,y1,x2,y2] of [[-.465,0,-.29,0],[.535,0,.44,0],[0,-.197,0,-.145],[0,.553,0,.516]]){
   const g=c.createLinearGradient(x1,y1,x2,y2);g.addColorStop(0,'#f2ece4');g.addColorStop(1,'#f2ece400')
   c.fillStyle=g;c.fillRect(-.47,-.2,1.01,.76)
  }
  c.restore()
 }
 if(macro&&foam.naturalWidth){
  c.save();c.globalAlpha=macro
  const width=Math.max(w,h*1.8)*(1+.14*seg(t,2.15,5.16))
  c.drawImage(foam,w*.5-width*.49,h*.5-width*.292,width,width*.5625)
  c.restore()
 }
 const flow=s(t,.12,.58)*(1-s(t,2.08,2.42))*(small?1-s(t,.6,.84)+s(t,1.38,1.74):1)
 if(flow>0){
  const end=y*s(t,.12,.58)*(small&&t<.84?1-s(t,.6,.84):1),r=Math.max(3,base*.009)*flow*(1+3*zoom)
  for(const a of [c,stream]){
   a.save();a.translate(x,0)
   const g=a.createLinearGradient(-r,0,r,0)
   ;['#4a1804','#be5a13','#ffb951','#a5460a','#6d2105','#ffce76'].forEach((v,i)=>g.addColorStop(i/5,v))
   a.fillStyle=g;a.fillRect(-r,-1,2*r,end+1);circle(a,0,end,r);a.restore()
  }
 }
 const peak=s(t,2.42,2.93),settle=s(t,2.91,3.42)
 if(peak){
  const scale=Math.min(w,h)
  for(let i=0;i<18;i++){
   const a=i*2.4,k=seg(t,2.43+i*.009,3.36),d=scale*.46*k
   if(k>0&&k<1)drop(c,w/2+d*Math.cos(a),h/2+d*Math.sin(a)*.42-4*k*(1-k)*scale*(.13+.015*(i%7)),scale*(.005+i%5*.004)*Math.sin(pi*k))
  }
  drop(c,w*(.5-.19*settle),h*(.5-.31*peak+.066*settle),scale*.115*peak,foam)
 }
}
function keyer(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 p; uniform vec4 frame; varying vec2 v;void main(){v=frame.xy+frame.zw*vec2(.5+.5*p.x,.5-.5*p.y);gl_Position=vec4(p,0.,1.);}')
 shader(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D tex; varying vec2 v; void main(){vec3 c=texture2D(tex,v).rgb;float m=max(c.r,c.b);float a=1.-smoothstep(.06,.32,c.g-m);c.g=min(c.g,min(m*.96,(c.r+c.b)*.5+.05));gl_FragColor=vec4(c*a,a);}')
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const frame=gl.getUniformLocation(program,'frame'),loc=gl.getAttribLocation(program,'p')
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
 const tex=gl.TEXTURE_2D
 gl.bindTexture(tex,gl.createTexture())
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,key,gl.CLAMP_TO_EDGE)
 gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 return {draw(img,stream,w,h,t){
  const ratio=w/h/(img.width/img.height),rw=Math.min(1,ratio),rh=Math.min(1,1/ratio)
  const x=clamp(((w<h*.9?mix(.345,.5,s(t,1.1,2.1)):.5)-rw/2)/Math.max(.00001,1-rw))*(1-rw)
  gl.viewport(0,0,canvas.width,canvas.height);gl.uniform4f(frame,x,(1-rh)*.62,rw,rh)
  gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  if(t<1.85){stream.save();stream.globalAlpha=1-s(t,1.6,1.85);stream.drawImage(canvas,0,0,w,h);stream.restore()}
  gl.clearColor(.949,.925,.894,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  return (.5-x)/rw-.5
 },destroy(){gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}
function capture(request,onFail){
 const v=document.createElement('video'),cn=document.createElement('canvas'),ctx=cn.getContext('2d')
 const blobs=[],cache=new Map(),pending=new Set()
 let dead=false,cb=0,timer,release,goal=0
 v.onerror=()=>{if(!dead)onFail()};v.muted=true;v.playsInline=true;v.crossOrigin='anonymous';v.src=url
 v.style.cssText='position:fixed;top:0;left:0;width:2px;height:2px;opacity:.001;pointer-events:none'
 document.body.append(v)
 function decode(i){
  if(!blobs[i]||cache.has(i)||pending.has(i)||dead)return
  pending.add(i)
  createImageBitmap(blobs[i]).then(b=>{
   if(dead){b.close();return}
   cache.set(i,b)
   if(cache.size>14){
    const key=cache.keys().next().value
    cache.get(key).close();cache.delete(key)
   }
   request()
  }).catch(()=>{blobs[i]=null}).finally(()=>pending.delete(i))
 }
 function grab(i){
  if(dead||blobs[i]||!v.videoWidth||v.readyState<2)return
  if(!cn.dataset.ready){cn.width=Math.min(1600,v.videoWidth);cn.height=Math.round(cn.width*v.videoHeight/v.videoWidth);cn.dataset.ready='yes'}
  ctx.drawImage(v,0,0,cn.width,cn.height)
  cn.toBlob(blob=>{if(!dead&&blob){blobs[i]=blob;if(Math.abs(i-goal)<3||i===21||i===0)request()}},'image/jpeg',.9)
 }
 function next(_,meta){
  if(dead||v.ended)return
  grab(Math.min(129,Math.floor(meta.mediaTime*25+.001)))
  cb=v.requestVideoFrameCallback(next)
 }
 async function fill(){
  v.pause();if(cb)v.cancelVideoFrameCallback(cb)
  for(let i=0;i<130&&!dead;i++)if(!blobs[i]){
   await new Promise(resolve=>{
    release=()=>{clearTimeout(timer);v.onseeked=null;resolve()}
    timer=setTimeout(release,1500);v.onseeked=release
    v.currentTime=Math.min(v.duration-.005,(i+.15)/25)
   })
   grab(i)
  }
  v.remove()
 }
 if(v.requestVideoFrameCallback){
  cb=v.requestVideoFrameCallback(next);v.onended=fill
  v.play().catch(()=>{if(!dead&&v.readyState>=1)fill()})
 }else v.onloadedmetadata=fill
 return {ready:()=>!!blobs[21],get(t){
  goal=Math.min(129,Math.round(t*25))
  for(const j of [0,1,-1,2,-2])decode(goal+j)
  if(!cache.has(goal)&&!blobs[goal])for(let i=1;i<130;i++){
   if(blobs[goal-i]||blobs[goal+i]){decode(blobs[goal-i]?goal-i:goal+i);break}
  }
  if(!cache.size)return
  const j=[...cache.keys()].sort((a,b)=>Math.abs(a-goal)-Math.abs(b-goal))[0],b=cache.get(j)
  cache.delete(j);cache.set(j,b);return b
 },stop(){dead=true;release?.();if(cb)v.cancelVideoFrameCallback(cb);v.onended=null;v.onloadedmetadata=null;v.pause();v.removeAttribute('src');v.load();v.remove();cache.forEach(b=>b.close());cache.clear()}}
}
export function mount(root,items,brand,select){
 const $=key=>root.querySelector('.vc-'+key)
 const track=root.closest('.v-opening'),small=matchMedia('(max-width:819px),(orientation:portrait) and (max-width:1024px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const stage=$('stage'),base=$('base'),film=$('film'),stream=$('stream'),veil=$('splash'),ring=$('ring'),nav=$('nav'),model=$('model')
 const c=base.getContext('2d'),top=stream.getContext('2d'),splashCtx=veil.getContext('2d')
 const events=new AbortController(),listen=(el,event,fn)=>el.addEventListener(event,fn,{signal:events.signal,passive:true})
 let w,h,dpr,compact,r,oy,ox,raf=0,prev=0,dead=false,scene,loading=false,dirty=true,source,key,video
 let start,entered,started,L=0,q=0,offset=0,moveState,queued=0,angle=0,current=0,shift=0,lastT=-1,sc=0
 const n=items.length,step=tau/Math.max(1,n)
 const lock=document.documentElement.style.overflow
 let locked=false
 function request(){if(!dead&&!raf)raf=requestAnimationFrame(tick)}
 function invalidate(){dirty=true;request()}
 function pic(src){const img=new Image();img.crossOrigin='anonymous';img.onload=invalidate;img.src=src;return img}
 const cup=pic('/art/vccup.webp'),foam=pic('/art/vccrema.webp'),still=pic(proxy(poster,1920)),photo=pic(proxy(pour,1280))
 function prepare(){
  if(loading||dead||!n)return
  loading=true
  Promise.all([import('./spiralModels'),document.fonts.load('400 40px Anton'),document.fonts.load('800 72px VCSerif')]).then(([m])=>{
   if(dead)return
   scene=m.build(root,items,brand,invalidate)
   resize()
  }).catch(()=>{model.classList.remove('ready')})
 }
 function resize(){
  w=root.clientWidth;h=root.clientHeight;if(!w||!h)return
  compact=small.matches&&h>w*.72;dpr=Math.min(2,devicePixelRatio)
  for(const el of [base,film,stream,veil]){
   const height=el===stream?nav.offsetHeight+6:h
   el.width=Math.round(w*dpr);el.height=Math.round(height*dpr)
   if(el!==film)el.getContext('2d').setTransform(dpr,0,0,dpr,0,0)
   if(el===stream)el.style.height=height+'px'
  }
  const navBottom=$('links').getBoundingClientRect().bottom-nav.getBoundingClientRect().top
  r=compact?Math.min(w/620,h/960,(h-navBottom-36)/870):Math.min(w/1440,h/728)
  ox=(w-1440*r)/2
  oy=compact?Math.max(h/2-465*r,navBottom+12-52*r):(h-r*728)/2
  for(const [k,v] of Object.entries({r,ox,oy}))ring.style.setProperty('--'+k,v+'px')
  root.querySelector('#arcA')?.setAttribute('d',compact?'M440,150 Q530,92 700,84':'M310,340 Q420,264 564,258')
  root.querySelector('#arcB')?.setAttribute('d',compact?'M745,84 Q905,92 1010,150':'M875,258 Q1010,268 1130,340')
  scene?.resize(w,h,dpr,compact,r,oy)
  invalidate()
 }
 function seek(k){scrollTo({top:scrollY+track.getBoundingClientRect().top+h*k,behavior:reduce.matches?'instant':'smooth'})}
 function move(steps){
  if(!steps||n<2||q<.995)return
  if(moveState||L<1.53){queued=steps;return}
  moveState={steps,at:performance.now(),from:offset,duration:600*Math.sqrt(Math.abs(steps)),changed:false}
  request()
 }
 let drag
 listen(model,'pointerdown',e=>{drag=e.clientX;model.setPointerCapture(e.pointerId)})
 listen(model,'pointercancel',()=>drag=null)
 listen(model,'pointerup',e=>{
  if(drag==null)return
  const dx=drag-e.clientX;drag=null
  if(Math.abs(dx)>60)move(Math.sign(dx))
  else if(Math.abs(dx)<10)move(e.clientX<w/3?-1:e.clientX>w*2/3?1:0)
 })
 listen(window,'keydown',e=>{if(!document.querySelector('dialog[open]')&&['ArrowRight','ArrowLeft'].includes(e.key))move(e.key==='ArrowRight'?1:-1)})
 function unlock(){if(locked){document.documentElement.style.overflow=lock;locked=false}}
 function enter(now){
  entered=now
  if(reduce.matches||scrollY>20)return
  const children=[...nav.children,...root.querySelectorAll('.vc-heading b,.vc-heading p')]
  children.forEach((node,i)=>node.animate([{opacity:0,translate:'0 '+(i<3?-10:18)+'px'},{opacity:1,translate:'0 0'}],{duration:1000,delay:i<3?i*80:220+(i-3)*120,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))
 }
 function tick(now){
  raf=0;if(!w||!h||dead)return
  const dt=Math.min(.08,(now-prev)/1000);prev=now
  const stillMode=reduce.matches
  if(start==null)start=now
  const elapsed=(now-start)/1000
  sc=-track.getBoundingClientRect().top/h
  if(!veil.hidden){
   if(stillMode||elapsed>=2.05||sc*h>20){veil.hidden=true;unlock()}
   else{
    veil.style.background='transparent';splash(splashCtx,w,h,elapsed,photo.naturalWidth?photo:cup)
    request()
   }
  }
  if(entered==null&&(veil.hidden||elapsed>1.16))enter(now)
  if(!loading&&(elapsed>.75||sc>.1||stillMode||veil.hidden))prepare()
  const t=3.94+3*clamp(sc/3)
  q=clamp(sc-3)
  const tr=q<.3?6.94+1.36*q/.3:8.3+q-.3
  let ft=knots(t,[[3.94,.84],[4.5,1.1],[5.3,2.1],[5.6,2.55],[5.8,2.95],[6.05,3.25],[6.94,5.16]])
  if(sc>.001)started=now-1000
  if(!stillMode&&sc<=.001){
   if(!started&&entered&&(video?.ready()||!source||now-entered>4000))started=now
   ft=started?Math.min(.84,(now-started)/1000):0
   if(entered&&ft<.84)request()
  }
  const dv=s(tr,6.94,8.3)
  const navA=q>.3?(stillMode?Number(q>.5):s(L,.6,.8)):1-s(t,5.85,6.15)
  nav.style.opacity=navA;nav.inert=navA<.5
  ;[...$('links').children].forEach((b,i)=>b.setAttribute('aria-current',String(i===(q>.3?2:t>4.55?1:0))))
  $('heading').style.opacity=1-s(t,4.55,4.9)
  $('outline').style.opacity=s(t,4.57,4.9)*(1-s(t,5.8,6))
  $('outline').style.transform='scale('+(1+.07*seg(t,4.57,5.38))+')'
  stage.style.transform='scale('+(1+.22*dv)+')'
  stage.style.filter=dv?'brightness('+(1-.38*dv)+') saturate('+(1+.25*dv)+')':''
  if((lastT!==ft||dirty)&&q<1){
   dirty=false;lastT=ft
   top.clearRect(0,0,w,h)
   const image=(!stillMode&&video?.get(ft))||(still.naturalWidth?still:null)
   if(image&&!key)key=keyer(film)
   let keyed=false
   if(image&&key)try{shift=key.draw(image,top,w,h,ft);keyed=true}catch{}
   base.hidden=keyed;film.hidden=!keyed
   if(!keyed)fallback(c,top,w,h,stillMode?0:ft,cup,foam,compact)
  }
  stream.style.opacity=q||stillMode?0:1-s(ft,1.6,1.85)
  const tagTime=q?tr:t
  $('spokes').style.opacity=stillMode?0:s(tagTime,6.3,6.42)*(1-s(tagTime,6.94,7.25))
  if(!stillMode&&tagTime>6.3&&tagTime<7.3)scene?.tags(tagTime,shift)
  const landed=q>=.995
  L=stillMode?(q>.5?1.53:0):Math.min(1.53,Math.max(0,L+dt*(landed?1:-4.12)))
  if(!landed)queued=0
  if(!moveState&&queued&&L>=1.53){const next=queued;queued=0;move(next)}
  const k=moveState?(stillMode?1:seg(now,moveState.at,moveState.at+moveState.duration)):0
  if(moveState){
   offset=moveState.from+io(k)*moveState.steps
   if(k>=.45&&!moveState.changed){current=((Math.round(moveState.from)+moveState.steps)%n+n)%n;select(current);moveState.changed=true}
   if(k>=1)moveState=null
  }
  const spin=io(seg(L,0,.6)),warm=io(seg(L,1.17,1.53)),rise=out(seg(tr,8.3,8.66))
  const radius=knots(tr,[[8.3,0],[8.38,.09*w],[8.5,.12*w],[8.62,.2*w],[8.74,.32*w],[8.86,.45*w],[9,Math.hypot(w,h)/2+40]])
  ring.style.clipPath=landed||stillMode&&q>.5?'none':'circle('+(stillMode?0:radius)+'px at 50% '+(oy+395*r)+'px)'
  ring.inert=!landed
  ring.style.pointerEvents=landed?'auto':'none'
  ring.style.setProperty('--warm',warm)
  ring.style.backgroundColor='rgb('+[217+25*warm,206+30*warm,193+35*warm].join(',')+')'
  const labels=s(L,.4,.7)*(1-s(k,0,.3)+s(k,.55,.85))
  for(const label of all('.vc-caption,.vc-dots,.vc-arcs,.vc-menu'))label.style.opacity=labels
  if($('taste'))$('taste').style.opacity=s(L,.7,.83)
  if(q>.3&&sc<5.6){
   const lo=k<.45?io(k/.45):0
   const hi=k>.45?io((k-.45)/.55):L?mix(.3,1,io(seg(L,0,.55))):.3*s(tr,8.7,9)
   angle+=stillMode?0:dt
   scene?.render(-(offset+1-spin)*step,-560*(1-rise),Math.sin(pi*spin)*pi/2+Math.sin(pi*k)*pi,warm,lo,hi,angle)
   if(!stillMode&&scene)request()
  }
  if(moveState||queued||L>0&&L<1.53||landed&&L<1.53)request()
 }
 function mode(){
  video?.stop();video=null
  if(!reduce.matches&&window.createImageBitmap){
   video=capture(invalidate,()=>{source=false;request()})
   source=true
  }else source=false
  invalidate()
 }
 function all(sel){return root.querySelectorAll(sel)}
 if(scrollY<=20&&!reduce.matches&&!location.hash.includes('?menu')){
  locked=true;document.documentElement.style.overflow='hidden'
 }else veil.hidden=true
 listen(reduce,'change',mode);listen(window,'scroll',request);listen(window,'resize',resize)
 const obs=new ResizeObserver(resize);obs.observe(root)
 resize();mode()
 return {move,seek,destroy(){
  dead=true;events.abort();obs.disconnect();cancelAnimationFrame(raf);unlock()
  video?.stop();scene?.dispose();key?.destroy()
 }}
}
