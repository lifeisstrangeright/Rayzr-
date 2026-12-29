export const dishes:[number,string][]=[[0,'Paneer tikka'],[1,'Tandoori'],[3,'Biryani'],[2,'Butter chicken'],[4,'Dal makhani'],[5,'Butter naan']]
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const part=(v:number,a:number,b:number)=>clamp((v-a)/(b-a))
const smooth=(v:number)=>v*v*(3-2*v)
const fade=(v:number,a:number,b:number)=>smooth(part(v,a,b))
const ease=(v:number)=>v<.5?4*v*v*v:1-4*(1-v)**3
const out=(v:number)=>1-(1-v)**3
const mix=(a:number,b:number,v:number)=>a+(b-a)*v
const layers=[[9,155,505,448],[8,188,503,431],[9,133,503,396],[26,168,488,368],[20,170,499,393],[75,178,432,398]]
const foods=[[12,144,498,428],[9,145,501,429],[15,138,498,432],[11,127,499,433],[9,112,498,435]]
const order=[0,3,1,2,4,5]
const gold='#e3b23c'
export function startStory(root:HTMLDivElement){
 const canvas=root.querySelector('canvas')!,ctx=canvas.getContext('2d')!
 const get=(q:string)=>root.querySelector<HTMLElement>('.dum-'+q)!
 const intro=get('intro'),title=get('title'),arrows=get('arrows'),end=get('end'),progress=get('progress')
 const labels=Array.from(root.querySelectorAll<HTMLElement>('.dum-label'))
 const tags=Array.from(root.querySelectorAll<HTMLElement>('.dum-tag'))
 const track=root.closest<HTMLElement>('.dum-track')!
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let W=0,H=0,u=1,mobile=false,start=-1,last=0,raf=0,pos=0,target=0,done=false,disposed=false
 function schedule(){if(!raf&&!disposed)raf=requestAnimationFrame(draw)}
 function image(src:string){
  const a=new Image();a.onload=schedule;a.src='/art/'+src+'.webp';return a
 }
 const stack=image('ctLayers'),menu=image('ctMenu')
 function sprite(sheet:HTMLImageElement,i:number,x:number,y:number,w:number,rot=0){
  if(!sheet.naturalWidth)return
  const isLayer=sheet===stack,cols=isLayer?2:3
  const [l,t,r,b]=(isLayer?layers:foods)[i],sw=r-l+6,sh=b-t+6,h=w*sh/sw
  ctx.save();ctx.translate(x,y);ctx.rotate(rot)
  ctx.drawImage(sheet,i%cols*512+l-3,Math.floor(i/cols)*512+t-3,sw,sh,-w/2,-h/2,w,h)
  ctx.restore()
 }
 function shadow(x:number,y:number,w:number,h:number){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'#020100e8');g.addColorStop(.65,'#0a05028a');g.addColorStop(1,'#0a050200')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function plinth(x:number,y:number,w:number){
  ctx.save();ctx.translate(x,y)
  const g=ctx.createLinearGradient(-w*.5,0,w*.5,0)
  ;['#191614','#433832','#2a241e','#191410','#0d0b09'].forEach((col,i)=>g.addColorStop(i/4,col))
  ctx.fillStyle=g;ctx.fillRect(-w/2,0,w,H)
  ctx.beginPath();ctx.ellipse(0,0,w*.5,w*.115,0,0,Math.PI*2)
  ctx.fillStyle='#423931';ctx.fill();ctx.lineWidth=Math.max(.55,w*.003);ctx.strokeStyle='#aa845d88';ctx.stroke()
  shadow(0,0,w*.48,w*.1);ctx.restore()
 }
 function show(el:HTMLElement,a:number,dy=0){
  el.style.opacity=String(a);el.style.visibility=a<.005?'hidden':'visible'
  el.inert=a<.3
  el.style.transform='translateY('+dy+'px)'
 }
 function pour(x:number,y:number,width:number,k:number,first:boolean){
  if(k<=0||k>=1)return
  const f=fade(k,0,.14)*(1-fade(k,.82,1))
  const r=width*(first?.008:.015)*f
  const shift=width*(first?.22:-.18)*Math.sin(k*Math.PI*2)*f
  const tx=x+shift,ty=y+width*(.025*Math.sin(k*10))
  const top=mix(-width*.1,ty,fade(k,.84,1)),bot=mix(-width*.1,ty,fade(k,0,.23))
  const g=ctx.createLinearGradient(tx-r,0,tx+r,0)
  ;[first?'#d36c06':'#985204','#ffb22d','#fff1b6','#ed9419','#ffc657'].forEach((color,i)=>g.addColorStop(i/4,color))
  ctx.save();ctx.fillStyle=g;ctx.beginPath()
  ctx.moveTo(tx-r,top);ctx.lineTo(tx+r,top)
  ctx.quadraticCurveTo(tx+r*.62,(top+bot)/2,tx+r*.83,bot)
  ctx.lineTo(tx-r*.83,bot);ctx.quadraticCurveTo(tx-r*.76,(top+bot)/2,tx-r,top);ctx.fill()
  ctx.beginPath();ctx.arc(tx,bot,r,0,Math.PI*2);ctx.fill()
  if(k>.2){
   ctx.fillStyle='#ffc039';ctx.beginPath();ctx.ellipse(tx,ty,r*2.5,r*.8,0,0,Math.PI*2);ctx.fill()
   for(let i=0;i<13;i++){
    const t=(k*4+i*.347)%1
    ctx.fillStyle=i%3?gold:'#fff2b9'
    ctx.beginPath();ctx.arc(tx+Math.sin(i*91)*width*.16*t,ty-width*.28*t*(1-t),r*(.12+i%4*.05),0,Math.PI*2);ctx.fill()
   }
  }
  ctx.restore()
 }
 function draw(now:number){
  raf=0
  const dt=Math.min(.05,(now-last)*.001);last=now
  if(!W||!H)return
  if(start<0&&stack.naturalWidth)start=now
  if(reduce.matches||target>.0001)done=true
  pos=reduce.matches||Math.abs(target-pos)<.00004?target:mix(pos,target,1-Math.exp(-dt*10))
  const s=pos,t=done?4.24:start<0?0:(now-start)*.001
  if(t>=4.24)done=true
  if(pos!==target||(!done&&start>=0))schedule()
  const k2=ease(part(s,.02,.14)),land=ease(part(s,.75,.85)),reveal=fade(s,.765,.845)
  const split=out(part(s,.30,.4))*(1-ease(part(s,.577,.62)))
  const zoom=ease(part(s,.556,.672))
  ctx.clearRect(0,0,W,H)
  show(intro,1-fade(s,.02,.085),-part(s,0,.1)*60*u)
  show(title,fade(s,.06,.12)*(1-fade(s,.60,.72)),(1-out(part(s,.06,.13)))*26*u-ease(part(s,.60,.72))*H*.28)
  show(arrows,fade(s,.1,.14)*(1-fade(s,.58,.66)))
  show(progress,1-fade(s,.68,.76))
  Array.from(progress.children).forEach((b,i)=>b.classList.toggle('active',i===(s<.08?0:s<.55?1:2)))
  show(end,fade(s,.8,.88),30*u*(1-out(part(s,.8,.88))))
  const X=(x:number)=>W/2+(x-720)*u,Y=(y:number)=>H/2+(y-405)*u
  const mobileTop=end.offsetTop+end.offsetHeight+24
  const area=H-mobileTop-68
  const plateW=mobile?Math.min(W*.32,area*.38):218*u
  function point(i:number){
   if(mobile)return [W*[.19,.50,.50,.81,.19,.81][i],mobileTop+area*[.43,.32,.94,.43,.82,.82][i]]
   return [X([143,377,604,827,1051,1281][i]),Y([590,506,667,413,608,510][i])]
  }
  const [destX,destY]=point(2)
  if(reveal>0){
   ctx.save();ctx.globalAlpha=reveal
   for(const i of [3,1,5,0,4,2]){
    const [x,y]=point(i)
    plinth(x,y,plateW*1.09)
    if(i!==2)sprite(menu,i<2?i:i-1,x,y-plateW*.254,plateW*.98)
   }
   ctx.restore()
  }
  tags.forEach((el,i)=>{
   const [x,y]=point(i),a=.83+i*.01
   el.style.left=x+'px';el.style.top=(y-plateW*(i===2?1.04:.68)-(mobile?12:22*u))+'px'
   show(el,fade(s,a,a+.06),10*(1-out(part(s,a,a+.06))))
  })
  const introTop=get('left').offsetTop+get('left').offsetHeight
  const introBottom=get('right').offsetTop
  const room=introBottom-introTop
  const centerY=mobile?mix((introBottom+introTop)/2,H*.55,k2):Y(mix(413,475,k2))
  const cx=mix(mobile?W*mix(.5,.36,k2*(1-zoom)) : X(720-12*k2),destX,land)
  const baseWidth=mobile?mix(Math.min(W*.84,room*.94),Math.min(W*.81,H*.55),k2):mix(408,460,k2)*u
  const width=mix(baseWidth*(1+.28*zoom),plateW,land)
  const bottom=mix(centerY+width*.45,destY,land)
  const baseY=bottom-width*.296
  const span=mobile?Math.min(H*.58,W*1.25):480*u
  const high=mobile?Math.max(164,H*.55-span*.49):Y(242)
  const low=mobile?Math.min(H-100,high+span):Y(682)
  const opening=mobile?Math.min(room*.76,W*.91):446*u
  const spacing=[1,.8,.6,.4,.2,0]
  const centers:number[]=[],widths:number[]=[]
  const floatWidth=mobile?Math.min(W*.57,(low-high)*.565):270*u
  const introWidth=mobile?Math.min(W*.63,opening*.56):252*u
  const scale=1-.12*split
  shadow(cx,mix(bottom,low+floatWidth*.285,split),width*.74*scale,width*.10)
  for(let j=0;j<6;j++){
   const progress=done?1:part(t,j===0?1.05:1.17+(j-1)*.475,j===0?1.54:1.89+(j-1)*.475)
   const drop=ease(progress),hover=reduce.matches?0:Math.sin(t*2.9+j*1.3)*u*5*(1-drop)
   const deck=centerY+opening*(spacing[j]-.46)
   const floating=mix(high,low,spacing[j])
   const offset=[0,-.158,-.17,-.32,-.402,-.492][j]
   const size=[1,.415,.58,.815,.565,.36][j],expanded=[1,.65,.81,.86,.62,.46][j]
   const y=mix(mix(deck,baseY+offset*width,drop)+hover,floating,split)
   const x=cx+width*[0,.213,-.175,0,.01,-.01][j]*drop*(1-split)
   const w=mix(mix(introWidth*expanded,width*size,drop),floatWidth*expanded,split)
   centers.push(y);widths.push(w)
   const rot=(1-drop)*Math.sin(t*2+j)*.027+split*Math.sin(j*52)*.04
   sprite(stack,order[j],x,y,w,rot)
  }
  labels.forEach((el,i)=>{
   const j=[5,4,2,1][i],left=cx+widths[j]*.51+(mobile?5:9*u)
   const a=.36+.012*i
   el.style.left=left+'px';el.style.top=centers[j]+'px'
   const line=el.firstElementChild as HTMLElement
   line.style.width=Math.max(mobile?9:30*u,(mobile?W*.666:X(960))-left)+'px'
   line.style.transform='scaleX('+mix(.2,1,out(part(s,a,a+.04)))+')'
   show(el,fade(s,a,a+.04)*(1-fade(s,.555,.585)))
  })
  const garnish=part(s,.065,.34)
  if(garnish>0&&garnish<1){
   ctx.save();ctx.globalAlpha=1-fade(garnish,.65,1)
   for(let j=0;j<36;j++){
    const k=part(garnish,(j%7)*.045,1),dir=j%2?1:-1
    if(!k)continue
    const x=cx+width*dir*(.12+k*(.45+(j%5)*.09)),y=centers[4]+width*(k*k*.92-k*(1+j%4*.29))
    ctx.fillStyle=['#fcdfa1','#e9ad38','#c87718','#9bba46'][j%4]
    ctx.beginPath();ctx.ellipse(x,y,width*(j%4===3?.027:.013),width*(j%4===3?.009:.003),j+7*k,0,Math.PI*2);ctx.fill()
   }
   ctx.restore()
  }
  pour(cx,centers[4],width,part(s,0,.3),true)
  pour(cx,centers[4],width,part(s,.613,.752),false)
 }
 function scroll(){
  target=clamp(-track.getBoundingClientRect().top/Math.max(1,track.offsetHeight-H))
  schedule()
 }
 function resize(){
  W=root.clientWidth;H=root.clientHeight;mobile=W<=820
  u=mobile?1:Math.min(W/1440,H/810)
  const dpr=Math.min(2,devicePixelRatio)
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  scroll()
 }
 const observer=new ResizeObserver(resize);observer.observe(root)
 addEventListener('scroll',scroll,{passive:true})
 reduce.addEventListener('change',schedule);document.fonts.ready.then(schedule)
 resize()
 return ()=>{disposed=true;observer.disconnect();removeEventListener('scroll',scroll);reduce.removeEventListener('change',schedule);cancelAnimationFrame(raf)}
}
