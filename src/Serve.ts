import * as T from 'three'

// One unit is the original handi width. Every pose is a function of scroll.
export function serve(host:HTMLElement,photo:HTMLImageElement){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,12)
 camera.position.z=5
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 host.appendChild(renderer.domElement)
 const key=new T.DirectionalLight(0xffedd0,2.35)
 key.position.set(-3,5,4)
 scene.add(key,new T.HemisphereLight(0xfff5e9,0xa8673c,1.7))
 const dish=new T.Group(),china=new T.Group()
 scene.add(dish);dish.add(china);china.rotation.x=.43
 const ceramic=new T.MeshStandardMaterial({color:0xffebcb,roughness:.27,side:T.DoubleSide})
 const brass=new T.MeshStandardMaterial({color:0xc07825,roughness:.27,metalness:.25})
 const profile=[[0,-.07],[.33,-.07],[.4,-.055],[.65,.019],[.723,.071],[.73,.082],[.723,.088],[.68,.08],[.47,.012],[.38,0],[0,0]]
 china.add(new T.Mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),96),ceramic))
 for(const [r,y] of [[.724,.084],[.687,.081],[.48,.018]]){
  const ring=new T.Mesh(new T.TorusGeometry(r,.004,8,100),brass)
  ring.rotation.x=Math.PI/2;ring.position.y=y;china.add(ring)
 }
 // Use the original food pixels above the copper rim as a cutout.
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=460
 const ctx=canvas.getContext('2d')!
 ctx.scale(768,768);ctx.beginPath();ctx.moveTo(.10,.30)
 ctx.bezierCurveTo(.16,-.09,.85,-.09,.90,.30)
 ctx.bezierCurveTo(.91,.68,.09,.68,.10,.30);ctx.clip()
 ctx.drawImage(photo,0,0,1,1)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const mound=new T.Mesh(new T.PlaneGeometry(1.34,.79),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 dish.add(mound);mound.renderOrder=2
 const shadow=new T.Mesh(new T.CircleGeometry(.54,64),new T.MeshBasicMaterial({color:0x642000,transparent:true,opacity:.31,depthWrite:false}))
 shadow.renderOrder=1;dish.add(shadow)
 let seed=345
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const grains=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({roughness:.74}),1500)
 grains.frustumCulled=false;scene.add(grains)
 const pose=new T.Object3D(),tint=new T.Color()
 const data=Array.from({length:grains.count},(_,i)=>{
  const r=Math.sqrt(rand()),a=6.283*rand()
  return {start:.374+.352*rand(),duration:.09+.065*rand(),x:r*Math.cos(a),z:r*Math.sin(a),r,
    jitter:rand()-.5,spin:rand()*12,scale:.65+rand()*.7,color:[0xffdf93,0xffac21,0xffedbc,0xe8770a,0xffc44a,0xad4709,0xfff2c3][i%7]}
 }).sort((a,b)=>a.start-b.start)
 const smooth=(p:number,a:number,b:number)=>T.MathUtils.smoothstep(p,a,b)
 let width=0,last=-1
 function draw(p:number){
  const w=host.clientWidth
  if(!w||w===width&&last===p)return
  if(w!==width){width=w;renderer.setSize(w,w,false)}
  last=p
  const enter=smooth(p,.24,.404),tip=smooth(p,.19,.42),finish=smooth(p,.85,1)
  const filled=smooth(p,.47,.865),size=Math.sqrt(filled)
  const x=.06*(1-finish),y=-.34-.15*(1-enter)+.23*finish
  dish.position.set(x,y,0);dish.scale.setScalar(enter+.13*finish)
  dish.visible=enter>0
  mound.position.set(0,.015+.123*size,.34)
  mound.scale.set(size,size*(.48+.52*filled),1)
  shadow.position.set(0,-.012,.305);shadow.scale.set(size,.37*size,1)
  const retreat=smooth(p,.77,.94)
  const pot=host.parentElement!
  pot.style.setProperty('--pot-x',(-.39*tip-.22*retreat)*100+'%')
  pot.style.setProperty('--pot-y',(-.49*tip-.38*retreat)*100+'%')
  pot.style.setProperty('--pot-angle',(tip*77-retreat*32)+'deg')
  pot.style.setProperty('--pot-size',String(1-.33*tip))
  pot.style.setProperty('--pot-alpha',String(1-retreat))
  let count=0
  for(const g of data){
   if(g.start>p)break
   const t=(p-g.start)/g.duration
   // The densest part of the pile gives way to the detailed food texture.
   if(t>1.16&&g.r<.88)continue
   const k=Math.min(1,t),land=smooth(g.start+g.duration,.47,.865)
   const spread=.13+.445*Math.sqrt(g.r>.88?filled:land)
   const edge=g.r>.88
   const targetX=x+g.x*spread*(1+.13*finish)
   const targetY=y-g.z*spread*.35+(edge?.03:.07+.32*land*(1-g.r*g.r))
   const fade=edge?1:1-smooth(t,.96,1.16)
   const bounce=t>1?.034*Math.sin(Math.PI*smooth(t,1,1.17)):0
   pose.position.set(T.MathUtils.lerp(-.235+g.jitter*.13,targetX,k)+.064*Math.sin(k*Math.PI),
    T.MathUtils.lerp(.32+g.jitter*.05,targetY,k*k)+bounce,.42+g.z*.2)
   pose.rotation.set(g.spin+k*5,g.jitter*1.3,g.spin+k*8)
   const n=g.scale*fade*(1+finish*.13)
   pose.scale.set(.025*n,.006*n,.006*n)
   pose.updateMatrix();grains.setMatrixAt(count,pose.matrix);grains.setColorAt(count++,tint.setHex(g.color))
  }
  grains.count=count;grains.instanceMatrix.needsUpdate=true
  if(grains.instanceColor)grains.instanceColor.needsUpdate=true
  renderer.render(scene,camera)
 }
 return {draw,destroy(){
  scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
  grains.dispose();map.dispose();renderer.dispose();renderer.domElement.remove()
 }}
}
