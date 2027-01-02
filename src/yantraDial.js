// Artwork shared by the mechanical model, the 2D preview and exported design.
export const palettes=[
 [['Malachite','#096451'],['Indigo','#294677'],['Porcelain','#eedfc2'],['Garnet','#872d42'],['Onyx','#2b3036']],
 [['Tonal',null],['Ivory','#f6eddb'],['Midnight','#1c2430'],['Copper','#c37850']],
 [['Champagne','#e8bc87'],['Steel','#d9dedf'],['Rose gold','#eda181']],
 [['Espresso','#482219'],['Tan','#a85b31'],['Black','#1c1e20'],['Forest','#123d34']],
 [['Triple',null],['Twin',null],['Small seconds',null]]
]
export const defaults=[0,1,0,0,0]
export const fields=['Dial','Subdials','Case','Strap','Layout']
export const TAU=2*Math.PI
export const clamp=x=>Math.min(1,Math.max(0,x))
export function ease(x,a,b){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const mix=(a,b,t)=>a+(b-a)*t
export function surface(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function shade(hex,k){
 const rgb=[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k)))
 return 'rgb('+rgb.join(',')+')'
}
function gradient(g,colors){colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g}
export function sheen(ctx,c,r){
 return gradient(ctx.createLinearGradient(-r,-r*.55,r,r*.55),[shade(c,.37),shade(c,1.3),'#fff7df',shade(c,.86),shade(c,.38),shade(c,1.32),shade(c,.69),'#fffaee',shade(c,.45)])
}
export function disk(ctx,r,c,stroke=0){
 ctx.beginPath();ctx.arc(0,0,r,0,TAU)
 if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
}
function label(c,str,y,size,fill,font='Arial',track=0){
 c.fillStyle=fill;c.font=(size===24?'600 ':'')+size+'px '+font;c.textAlign='center';c.textBaseline='middle'
 c.letterSpacing=track+'px';c.fillText(str,track/2,y);c.letterSpacing='0px'
}
function ray(c,n,r1,r2,w,fill){
 c.save();c.rotate(n*TAU);c.fillStyle=fill;c.fillRect(-w/2,-r2,w,r2-r1);c.restore()
}
function star(c,color,r){
 const g=c.createConicGradient(-.45,0,0)
 gradient(g,[.68,.76,1.27,.94,.72,.82,1.12,1.17,.72,.68].map(k=>shade(color,k)))
 disk(c,r,g)
 let n=172
 for(let i=0;i<2000;i++){
  n=n*16807%2147483647
  ray(c,i/2000,0,r,n%4*.33,(n%2)?'#fff2':'#0002')
 }
 disk(c,r,gradient(c.createRadialGradient(0,0,0,0,0,r),['#0001','#0000','#0000','#0001','#0007']))
}
export function layout(n){return n===0?[[-201,0,30],[201,0,24],[0,204,60]]:n===1?[[-201,0,30],[201,0,60]]:[[0,204,60]]}
export function artwork(canvas,options){
 const c=canvas.getContext('2d'),[d,s,m,,l]=options
 const [color,small,metal]=options.map((n,i)=>palettes[i][n][1])
 const ink=d===2?'#292521':'#fff2dc'
 c.save();c.translate(canvas.width/2,canvas.height/2);c.scale(canvas.width/1000,canvas.height/1000)
 star(c,color,501)
 // A fine engine-turned rosette cut into the centre of the dial.
 c.save();c.globalAlpha=.11;c.strokeStyle=ink;c.lineWidth=.9
 for(let i=0;i<116;i++){
  c.rotate(TAU/116);c.beginPath();c.ellipse(0,172,51,172,.3,0,TAU);c.stroke()
 }
 c.restore()
 disk(c,467,d===2?'#d0bc94':'#04151cdc',52)
 disk(c,485,ink,1.6);disk(c,440,ink,1.5);disk(c,336,ink,.65)
 for(let i=0;i<300;i++)ray(c,i/300,i%25===0?443:i%5===0?457:473,485,i%25===0?6:i%5===0?3:1.25,ink)
 for(let i=0;i<12;i++){
  c.save();c.rotate(i*TAU/12);label(c,((i*5||60)+'').padStart(2,'0'),-415,19,ink);c.restore()
 }
 // Paired applied indices are carried on the 3D model.
 const edge=sheen(c,metal,334)
 c.save();c.translate(0,-288);c.fillStyle=d===2?'#53391a':edge
 for(const k of [-1,1]){c.beginPath();c.moveTo(0,24);c.lineTo(k*37,-15);c.lineTo(k*16,-10);c.fill()}
 c.restore()
 label(c,'VĀYU',-219,55,ink,'Georgia',10)
 label(c,'BENGALURU',-172,15,ink,'Arial',4.6)
 if(l===1){label(c,'YANTRA',151,23,ink,'Georgia',5);label(c,'AUTOMATIC',192,14,ink,'Arial',3)}
 else if(l===2)label(c,'AUTOMATIC',-104,15,ink,'Arial',3)
 const dark=s===1||s===3||(!s&&d===2)
 const si=dark?'#15120f':'#fff2d9'
 for(const [x,y,n] of layout(l)){
  c.save();c.translate(x,y)
  disk(c,138,'#05050075');disk(c,134,sheen(c,metal,134));disk(c,128,'#291e17')
  const finish=small||color
  const sun=c.createConicGradient(-.83,0,0)
  gradient(sun,[.73,.96,1.22,.86,.68,.78,1.19,.99,.73].map(v=>shade(finish,v)))
  disk(c,126,sun)
  const bevel=c.createRadialGradient(7,8,28,1,1,124)
  bevel.addColorStop(0,'#1a110433');bevel.addColorStop(.73,'#10080000');bevel.addColorStop(.9,'#180f0514');bevel.addColorStop(1,'#16090094')
  disk(c,125,bevel)
  for(let i=5;i<125;i+=3.2)disk(c,i,'#0f0b0839',1)
  disk(c,62,'#140e1038');disk(c,63,si,1.1);disk(c,119,si,1.5)
  for(let j=0;j<60;j++)ray(c,j/60,j%5===0?97:107,119,j%5===0?4.8:1.8,si)
  const count=n===30?3:4
  for(let j=0;j<count;j++){
   const a=j*TAU/count;c.save();c.translate(82*Math.sin(a),-82*Math.cos(a))
   label(c,String((j||count)*n/count),0,24,si,'Arial');c.restore()
  }
  c.restore()
 }
 c.restore()
}
export function leather(color){
 const cv=surface(360,1024),c=cv.getContext('2d')
 c.fillStyle=gradient(c.createLinearGradient(0,0,360,0),[shade(color,.27),color,shade(color,1.28),color,shade(color,.83),shade(color,1.17),shade(color,.32)])
 c.fillRect(0,0,360,1024)
 let seed=92
 const noise=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<70000;i++){
  c.fillStyle=i%2?'#fffee920':'#08030041'
  c.fillRect(360*noise(),1024*noise(),noise()*4,noise()*2)
 }
 for(let x of [19,341]){
  c.fillStyle='#11070055';c.fillRect(x-5,0,10,1024)
  for(let i=0;i<32;i++){
   c.fillStyle='#130c09';c.fillRect(x-2,i*32,5,26)
   c.fillStyle='#e0bd919c';c.fillRect(x-2,i*32,4,23)
  }
 }
 return cv
}
// The shared projection keeps the 3D and canvas layouts aligned in every chapter.
export function pose(p,w,h){
 const compact=w<740&&h>w*.96
 const a=ease(p,.073,.343),b=ease(p,.477,.661),k=ease(p,.748,.931)
 const macro=ease(p,.403,.493)*(1-ease(p,.493,.598))
 const blend=(x,y,z,last)=>mix(mix(mix(x,y,a),z,b),last,k)
 const r=compact?blend(Math.min(w*.291,h*.136),Math.min(w*.38,h*.175),Math.min(w*.328,h*.179),Math.min(w*.293,h*.136)):
 blend(Math.min(w*.161,h*.19),Math.min(w*.184,h*.28),Math.min(w*.194,h*.265),Math.min(w*.19,h*.266))
 return {r:r*(1+macro*(compact?.62:.96)),macro,x:w*(compact?.5:blend(.645,.5,.5,.306)),
 y:h*(compact?blend(.593,.50,.5,.30):blend(.51,.515,.51,.52)),
 compact,a,b,k,rx:blend(-.914,.24,-.04,-.10)-macro*.165,ry:blend(.124,Math.PI+.192,TAU,TAU-.22)+macro*.097,rz:blend(-.34,-.186,0,-.17)+macro*.236}
}
