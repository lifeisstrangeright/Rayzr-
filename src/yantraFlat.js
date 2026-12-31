import {surface,TAU,artwork,leather,layout,palettes,disk,sheen,pose,ease} from './yantraDial'
// Lightweight poster and live 2D configurator when the browser has no WebGL2.
export function flat(canvas){
 const c=canvas.getContext('2d'),cv=surface(900)
 let last='',band
 function draw({w,h,p,opts,tick,turn,zoom}){
  const dpr=Math.min(devicePixelRatio,2,1800/Math.max(w,h))
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  }
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
  const {r,x,y,rz,a,b,k}=pose(p,w,h)
  if(last!==opts.join('')){
   last=opts.join('');artwork(cv,opts);band=leather(palettes[3][opts[3]][1])
  }
  const color=palettes[2][opts[2]][1],gold=sheen(c,color,1)
  const gap=1-a,rear=p>.22&&p<.53||k>.5&&Math.cos(turn)<0
  c.save();c.translate(x,y);c.rotate(rz);c.scale(r*(1+k*(zoom-1)),r*(1+k*(zoom-1)))
  function layer(offset,fn){
   c.save();c.translate(0,offset*gap);c.scale(1,1-.4*gap);fn();c.restore()
  }
  if(p>.5){
   const reach=1+4*(1-ease(p,.5,.68))
   for(let i=0;i<2;i++){c.rotate(Math.PI);c.drawImage(band,-.475,reach,.95,3);c.fillStyle=gold;c.fillRect(-.59,.71,.12,.45);c.fillRect(.47,.71,.12,.45)}
  }
  layer(1.15,()=>{disk(c,1,gold);disk(c,.94,'#161716');disk(c,.88,gold);disk(c,.84,'#28211b')})
  layer(.5,()=>{
   for(let j=0;j<7;j++){
    const radius=j===6?.3:.175
    c.save()
    if(j!==6)c.translate(Math.cos(j*TAU/6)*(.52+gap*.61),Math.sin(j*TAU/6)*(.52+gap*.30))
    c.scale(radius,radius);c.rotate(p*(j===6?-7:13))
    const shade=sheen(c,j%3?'#efbd6a':'#d5d5d5',1)
    c.fillStyle=shade;disk(c,.8,shade,.15)
    for(let n=0;n<24;n++){
     c.rotate(TAU/24);c.fillRect(-.064,.86,.128,.14)
     if(n%4===0)c.fillRect(-.072,0,.144,.78)
    }
    disk(c,.29,shade);disk(c,.17,'#631329');c.restore()
   }
  })
  if(!rear){
   layer(-.41,()=>{disk(c,.964,gold,.139);c.fillStyle=gold;c.fillRect(1,-.119,.18,.238)})
   layer(-1.32,()=>{
    disk(c,.912,gold);c.imageSmoothingQuality='high';c.drawImage(cv,-.838,-.838,1.676,1.676)
    for(let i=0;i<12;i++){
     c.fillStyle=gold;c.fillRect(-.02,-.665,.04,.089);c.rotate(TAU/12)
    }
    layout(opts[4]).forEach(([dx,dy],i)=>{
     c.save();c.translate(dx*.001672,dy*.001672);c.rotate(i*1.21+.38)
     c.fillStyle='#825632';c.fillRect(-.008,-.17,.016,.22);disk(c,.026,gold);c.restore()
    })
    for(const [angle,width,len] of [[-.97,.06,.47],[1.047,.043,.66],[(34+tick)*TAU/60,.013,.74]]){
     c.save();c.rotate(angle);c.fillStyle=width>.02?gold:'#df8139';c.fillRect(-width/2,-len,width,len+.118);c.restore()
    }
    disk(c,.059,gold);disk(c,.025,'#1b2234')
   })
  }else disk(c,.807,gold,.031)
  c.restore()
 }
 return {draw}
}
