import * as T from 'three'

// One unit is the original handi width. Every pose is a function of scroll.
export function serve(host:HTMLElement,photo:HTMLImageElement){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,12)
 camera.position.z=5
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 host.appendChild(renderer.domElement)
 const key=new T.DirectionalLight(0xffedd0,1.92)
 key.position.set(-3,5,4)
 scene.add(key,new T.HemisphereLight(0xfff5e9,0x9f5929,1.22))
 const dish=new T.Group(),china=new T.Group()
 scene.add(dish);dish.add(china);china.rotation.x=.43
 const ceramic=new T.MeshStandardMaterial({color:0xe5d1ae,roughness:.27,side:T.DoubleSide})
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
 const shadow=new T.Mesh(new T.CircleGeometry(.54,64),new T.MeshBasicMaterial({color:0x642000,transparent:true,opacity:.54,depthWrite:false}))
 shadow.renderOrder=1;dish.add(shadow)
 let seed=345
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const grains=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({roughness:.74}),3400)
 grains.frustumCulled=false;scene.add(grains)
 const pose=new T.Object3D(),tint=new T.Color()
 // Neighbouring grains share a release time and velocity until impact.
 const data: {start:number,duration:number,drift:number,depth:number,x:number,z:number,r:number,spin:number,scale:number,color:number}[]=[]
 const colors=[0xffe6b4,0xf59018,0xffedbc,0xd5720b,0xf9bc54,0x9e420b,0xffefcf,0xfed991]
 for(let i=0;i<340;i++){
  const start=.355+.382*(i+rand())/340
  const duration=.108+.034*rand()-.027*smoothFill(start)
  const drift=rand()-.5,depth=rand()-.5
  const shade=rand()<.19?Math.floor(rand()*6):-1
  for(let j=0;j<10;j++){
   const a=rand()*Math.PI*2,r=Math.sqrt(rand())
   data.push({start:start+rand()*.009,duration:duration+rand()*.009,
    drift:drift+.092*(rand()-.5),depth:depth+.09*(rand()-.5),
    x:r*Math.cos(a),z:r*Math.sin(a),r,spin:rand()*9,scale:.69+rand()*.61,
    color:colors[shade<0?Math.floor(rand()*8):shade]})
  }
 }
 data.sort((a,b)=>a.start-b.start)
 function smoothFill(p:number){return T.MathUtils.smoothstep(p,.47,.865)}
 const smooth=(p:number,a:number,b:number)=>T.MathUtils.smoothstep(p,a,b)
 let width=0,last=-1
 function draw(p:number){
  const w=host.clientWidth
  if(!w||w===width&&last===p)return
  if(w!==width){width=w;renderer.setSize(w,w,false)}
  last=p
  const enter=smooth(p,.19,.35),tip=smooth(p,.16,.39),finish=smooth(p,.85,1)
  const filled=smoothFill(p),size=Math.cbrt(filled)
  const x=.06*(1-finish),y=-.34-.15*(1-enter)+.23*finish
  dish.position.set(x,y,0);dish.scale.setScalar(enter+.13*finish)
  dish.visible=enter>0
  mound.position.set(0,.015+.123*size,.34)
  mound.scale.set(size,size*(.48+.52*filled),1)
  shadow.position.set(0,-.012,.305);shadow.scale.set(size,.37*size,1)
  const retreat=smooth(p,.747,.938)
  const pot=host.parentElement!
  pot.style.setProperty('--pot-x',(-.37*tip-.22*retreat)*100+'%')
  pot.style.setProperty('--pot-y',(-.55*tip-.38*retreat)*100+'%')
  pot.style.setProperty('--pot-angle',(tip*69+smooth(p,.36,.72)*19-retreat*51)+'deg')
  pot.style.setProperty('--pot-size',String(1-.33*tip))
  pot.style.setProperty('--pot-alpha',String(1-retreat))
  let count=0
  for(const g of data){
   if(g.start>p)break
   const t=(p-g.start)/g.duration
   if(t>1.46)continue
   const k=Math.min(1,t),fall=k*k
   const land=smoothFill(g.start+g.duration),radius=Math.cbrt(land)
   const scatter=smooth(t,.83,1.36)
   const spread=(.08+.45*radius)*scatter
   const fallX=-.195+.245*k+.029*Math.sin(Math.PI*k)+g.drift*(.08+.135*k)+.026*Math.sin(g.start*58)
   const crest=.035+.12*radius+.256*radius*land
   const impact=y+crest
   const dx=fallX*(1-scatter)+(x+g.x*spread)*scatter
   const dy=T.MathUtils.lerp(.396+g.depth*.062,impact,fall)
    -scatter*(g.z*spread*.31+crest*g.r*g.r*.84)+.039*Math.sin(Math.PI*smooth(t,1,1.32))
   pose.position.set(dx,dy,.51+g.depth*.14+g.z*.085*scatter)
   pose.rotation.set(g.spin+t*3,g.drift*1.3,g.spin+t*5)
   const n=g.scale*(1-smooth(t,1.2,1.46))*smooth(t,0,.08)
   pose.scale.set(.026*n,.0062*n,.005*n)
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

