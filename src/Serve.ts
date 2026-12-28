import * as T from 'three'

const {smoothstep:smooth,lerp,clamp}=T.MathUtils
const tau=Math.PI*2
function layer(w:number,h=w){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')!
}

// All lengths are in handi widths, screen y points down. Keep a single
// transform for the photographed lip, the ingredients and each launch point.
function vessel(p:number){
 const tip=smooth(p,.135,.295),empty=smooth(p,.805,.888),exit=smooth(p,.89,.985)
 const angle=(tip*70+smooth(p,.29,.805)*37-48*empty-26*exit)*Math.PI/180
 const size=1-.30*tip
 const x=-.36*tip-.06*empty-.23*exit,y=-.549*tip-.026*empty-.36*exit
 const c=Math.cos(angle)*size/680,s=Math.sin(angle)*size/680
 return {angle,size,x,y,exit,point(u:number,v:number){
  return {x:x+(u-340)*c-(v-340)*s,y:y+(u-340)*s+(v-340)*c}
 }}
}

export function serve(host:HTMLElement,photo:HTMLImageElement,atlas:HTMLImageElement){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,12)
 camera.position.z=5
 const dpr=Math.min(devicePixelRatio,2)
 renderer.setPixelRatio(dpr)
 const base=layer(1),front=layer(1),bowl=layer(680)
 host.append(base.canvas,renderer.domElement,front.canvas)
 bowl.canvas.hidden=true
 photo.before(bowl.canvas)
 const pot=host.parentElement!
 const key=new T.DirectionalLight(0xffedd0,2.1)
 key.position.set(-3,5,4)
 scene.add(key,new T.HemisphereLight(0xfff5e9,0x9f5929,1.4))
 // Cut the photographed vessel and plate along their outer contours once.
 const empty=layer(680),plate=layer(1236,500)
 empty.clip(new Path2D('M64 218 C64 -9 570 -9 570 218 Q570 243 561 269 C681 467 495 617 319 615 C120 615 -36 445 76 268 Q64 244 64 218Z'))
 empty.drawImage(atlas,0,0)
 plate.clip(new Path2D('M45 234 C45 126 302 39 617 39 C932 39 1188 126 1188 234 C1188 307 1049 373 966 398 Q903 472 617 473 Q338 472 273 397 C126 362 45 301 45 234Z'))
 plate.drawImage(atlas,0,-700)
 const tile=layer(580)
 tile.drawImage(atlas,648,30,580,580,0,0,580,580)
 const rice=tile.createPattern(tile.canvas,'repeat')!
 // Silhouettes in the original 680px food photograph. Each topping travels
 // only once, first sliding to the copper rim, then tumbling onto the rice.
 function topping(path:string,x:number,y:number,w:number,h:number,time:number,tx:number,ty:number,spin:number){
  const cut=layer(w,h)
  cut.translate(-x,-y);cut.clip(new Path2D(path));cut.drawImage(photo,0,0,680,680)
  return {image:cut.canvas,x:x+w/2,y:y+h/2,w,h,time,tx,ty,spin}
 }
 const toppings=[
  topping('M403 299 Q420 252 517 203 Q531 200 533 251 Q520 307 472 323 Q422 329 403 299Z',400,200,136,128,.352,.26,.042,1),
  topping('M278 211 Q303 148 383 125 L424 37 Q450 29 468 70 L429 136 Q438 200 386 249 L314 260Z',274,33,198,230,.498,-.038,-.06,-1),
  topping('M109 272 Q102 210 153 209 Q203 217 237 304 L220 365 Q145 347 109 272Z',102,205,139,163,.615,-.282,.05,1),
  topping('M263 139 Q180 152 201 201 Q248 193 268 144 Q346 119 359 89 Q328 71 293 91 Q284 40 245 38 Q213 68 263 139Z',195,34,168,172,.72,-.148,-.199,-1)
 ]
 let seed=345
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const grains=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({roughness:.66}),6400)
 grains.frustumCulled=false;scene.add(grains)
 const pose=new T.Object3D(),tint=new T.Color()
 const colors=[0xffe6b4,0xf59018,0xffedbc,0xd5720b,0xf9bc54,0x9e420b,0xffefcf,0xfed991]
 const data=Array.from({length:640},(_,i)=>{
  // Faster discharge through the middle, isolated grains at each end.
  const q=(i+rand())/640
  const start=.27+.525*(.53*q+.47*Math.acos(1-2*q)/Math.PI)
  const source=vessel(start).point(588,225+25*Math.sin(start*62))
  const drift=rand()-.5,depth=rand()-.5
  const duration=(.067-.03*q)*(.89+.23*rand())
  const shade=rand()<.19?Math.floor(rand()*6):-1
  return Array.from({length:10},()=>{
   const a=rand()*tau,r=Math.sqrt(rand()),time=start+rand()*.006
   return {time,origin:source,land:time+duration+rand()*.005,
    drift:drift+.10*(rand()-.5),depth:depth+.12*(rand()-.5),
    x:r*Math.cos(a),z:r*Math.sin(a),r,spin:rand()*9,scale:.68+rand()*.63,
    color:colors[shade<0?Math.floor(rand()*8):shade]}
  })
 }).flat().sort((a,b)=>a.time-b.time)
 const arrivals=data.map(g=>g.land).sort((a,b)=>a-b)
 const releases=data.map(g=>g.time)
 function countAt(times:number[],p:number){
  let l=0,r=times.length
  while(l<r){const mid=(l+r)>>1;if(times[mid]<=p)l=mid+1;else r=mid}
  return l
 }
 const outline=Array.from({length:240},()=>rand()-.5)
 function fillBowl(p:number,drained:number){
  bowl.canvas.hidden=p<.17
  if(p<.17||p>.985)return
  bowl.clearRect(0,0,680,680)
  bowl.drawImage(empty.canvas,0,0,636,636,0,0,680,680)
  if(drained<1){
   bowl.save()
   // Surface settles below the back rim, then slides toward the low edge.
   const above=1-smooth(drained,0,.24)
   bowl.beginPath()
   bowl.ellipse(339,230-21*above,253,163+23*above,0,0,tau);bowl.clip()
   bowl.beginPath()
   const left=76+534*drained
   for(let j=0;j<=80;j++){
    const v=j*5
    bowl.lineTo(left+(v-230)*(.29-drained*.59)+outline[j]*12+Math.sin(v*.085+p*90)*4,v)
   }
   bowl.lineTo(650,405);bowl.lineTo(650,0);bowl.clip()
   rice.setTransform(new DOMMatrix().translate(340*drained,50*drained).scale(.41))
   bowl.fillStyle=rice;bowl.fillRect(0,0,680,450)
   const shade=bowl.createRadialGradient(245,128,20,352,222,263)
   shade.addColorStop(0,'#ffb52e00');shade.addColorStop(1,'#48100099')
   bowl.fillStyle=shade;bowl.fillRect(0,0,680,450)
   bowl.restore()
  }
  for(const a of toppings){
   if(p>=a.time)continue
   const k=smooth(p,a.time-.088,a.time)
   // The surface slopes toward the lip as the handi rotates.
   const restX=Math.max(a.x,114+493*drained)
   const restY=lerp(a.y,218,smooth(restX,338,535))
   const u=lerp(restX,565,k),v=lerp(restY,221,k)
   bowl.save();bowl.translate(u,v);bowl.rotate(k*.37*a.spin)
   bowl.shadowColor='#240900aa';bowl.shadowBlur=16;bowl.shadowOffsetY=8
   bowl.drawImage(a.image,-a.w/2,-a.h/2);bowl.restore()
  }
  if(p<.265){
   bowl.globalAlpha=1-smooth(p,.17,.265)
   bowl.drawImage(photo,0,0,680,680);bowl.globalAlpha=1
  }
 }
 const dishX=.085,dishY=.232
 function pile(size:number){
  if(!size)return
  base.save()
  const w=.546*size,h=.288*size,cy=-.105*size
  base.scale(w,.193*size)
  const shadow=base.createRadialGradient(0,0,.41,0,0,1.15)
  shadow.addColorStop(0,'#401305e0');shadow.addColorStop(.84,'#60220788');shadow.addColorStop(1,'#74350800')
  base.fillStyle=shadow;base.fillRect(-1.2,-1.2,2.4,2.4)
  base.restore()
  base.save();base.beginPath()
  outline.forEach((n,i)=>{
   const a=tau*i/outline.length
   const r=1+.022*Math.cos(9*a)+.017*Math.sin(13*a)+n*.061
   base.lineTo(w*r*Math.cos(a),cy+h*r*Math.sin(a))
  })
  base.clip()
  rice.setTransform(new DOMMatrix().translate(-.13,-.145*size).scale(.00058))
  base.fillStyle=rice;base.fillRect(-.6,-.48,1.2,.78)
  base.translate(0,cy);base.scale(w,h)
  const lighting=base.createRadialGradient(-.34,-.47,.15,0,0,1.08)
  lighting.addColorStop(0,'#ffca5b19');lighting.addColorStop(.6,'#a23c001c');lighting.addColorStop(1,'#431000a8')
  base.fillStyle=lighting;base.fillRect(-1.1,-1.1,2.2,2.2)
  base.restore()
 }
 let width=0,last=-1
 function draw(p:number){
  const w=host.clientWidth
  if(!w||w===width&&last===p)return
  if(w!==width){
   width=w;renderer.setSize(w,w,false)
   for(const ctx of [base,front]){
    const n=Math.round(w*dpr)
    ctx.canvas.width=ctx.canvas.height=n
    ctx.setTransform(n/2,0,0,n/2,n/2,n/2)
   }
  }
  last=p
  const enter=smooth(p,.224,.312),finish=smooth(p,.913,1)
  const released=countAt(releases,p),landed=countAt(arrivals,p)
  const size=Math.cbrt(landed/data.length)
  const x=dishX*(1-finish),y=dishY-.105*finish+.081*(1-enter),scale=.72+.28*enter+.12*finish
  const v=vessel(p)
  pot.style.setProperty('--pot-x',v.x*100+'%')
  pot.style.setProperty('--pot-y',v.y*100+'%')
  pot.style.setProperty('--pot-angle',v.angle+'rad')
  pot.style.setProperty('--pot-size',String(v.size))
  pot.style.setProperty('--pot-alpha',String(1-v.exit))
  fillBowl(p,released/data.length)
  base.clearRect(-1,-1,2,2);front.clearRect(-1,-1,2,2)
  if(enter){
   base.save();base.translate(x,y);base.scale(scale,scale)
   base.globalAlpha=enter
   base.drawImage(plate.canvas,-.85,-.35,1.70,.72)
   pile(size);base.restore()
  }
  // Garnish tumbles from its exact rim position and casts a contact shadow
  // when it reaches the growing pile. Later rice covers the lower edge.
  for(const a of toppings){
   if(p<a.time)continue
   const launch=vessel(a.time),from=launch.point(565,221)
   const t=(p-a.time)/.066,k=Math.min(1,t),settle=smooth(t,.87,1.28)
   const dx=lerp(from.x,x+a.tx*scale*size,k)
   const dy=lerp(from.y,y+scale*(a.ty-.11)*size,k*k)-.029*Math.sin(Math.PI*smooth(t,1,1.29))
   const angle=lerp(launch.angle+.37*a.spin,.14*a.spin,k)+.18*(settle-k)
   const unit=lerp(launch.size,1.01*scale,k)/680
   front.save();front.translate(dx,dy);front.rotate(angle)
   front.shadowColor='rgba(51,12,0,'+.72*settle+')'
   front.shadowBlur=width*dpr*.013;front.shadowOffsetY=width*dpr*.009
   front.drawImage(a.image,-a.w*unit/2,-a.h*unit/2,a.w*unit,a.h*unit)
   front.restore()
  }
  let count=0
  for(let i=countAt(releases,p-.125);i<released;i++){
   const g=data[i],t=(p-g.time)/(g.land-g.time)
   if(t>1.47)continue
   const k=Math.min(1,t),scatter=smooth(t,.91,1.34)
   const radius=Math.cbrt(countAt(arrivals,g.land)/data.length)
   const spread=.05+.46*radius
   const impact=dishY-.355*radius
   const dx=lerp(g.origin.x+g.drift*.072,x+g.drift*.228+.029*Math.sin(g.time*74),k)
   const dy=lerp(g.origin.y+g.depth*.059,impact,k*k)
   const bounce=(.022+.023*g.depth)*Math.sin(Math.PI*smooth(t,1,1.32))
   const drift=scatter*g.r*g.r*.31*radius+scatter*g.z*spread*.25
   pose.position.set(lerp(dx,x+g.x*spread,scatter),-dy-drift+bounce,.3+g.depth*.14+g.z*.085*scatter)
   pose.rotation.set(g.spin+t*3,g.drift*1.3,g.spin+t*5)
   const n=g.scale*(1-smooth(t,1.19,1.47))*smooth(t,0,.06)
   pose.scale.set(.023*n,.0052*n,.0047*n)
   pose.updateMatrix();grains.setMatrixAt(count,pose.matrix);grains.setColorAt(count++,tint.setHex(g.color))
  }
  grains.count=count;grains.instanceMatrix.needsUpdate=true
  if(grains.instanceColor)grains.instanceColor.needsUpdate=true
  renderer.render(scene,camera)
 }
 return {draw,destroy(){
  grains.geometry.dispose();grains.material.dispose();grains.dispose();renderer.dispose()
  renderer.domElement.remove();bowl.canvas.remove();base.canvas.remove();front.canvas.remove()
 }}
}
