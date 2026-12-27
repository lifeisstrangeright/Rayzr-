import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {stage,ease,texture,seed} from './stage'

export function build(host:HTMLElement){
 const {renderer,scene,camera,resize,destroy}=stage(host)
 const rand=seed(47),pi=Math.PI
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 const env=pm.fromScene(room,.05)
 scene.environment=env.texture
 room.dispose();pm.dispose()
 scene.environmentIntensity=.33
 const key=new T.DirectionalLight(0xffe1b6,2.15);key.position.set(-3,5,2)
 const rim=new T.DirectionalLight(0xffaa51,2.7);rim.position.set(2,3,-3)
 scene.add(key,rim,new T.HemisphereLight(0xffc779,0x641605,.55))
 function crumb(raw:boolean){
  const map=texture(768,384,c=>{
   c.fillStyle=raw?'#efb569':'#8b2406';c.fillRect(0,0,768,384)
   for(let i=0;i<42000;i++){
    const x=rand()*768,y=rand()*384,r=i<1600?rand()*10:rand()*1.8
    c.fillStyle=rand()<.5?(raw?'#ffefcc80':'#ef7a1535'):(raw?'#a4672544':'#33080044')
    c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
   }
  })
  map.wrapS=T.RepeatWrapping
  return new T.MeshPhysicalMaterial({map,bumpMap:map,bumpScale:raw?.26:.32,roughness:raw?.86:.48,clearcoat:raw?0:.54,clearcoatRoughness:.33})
 }
 const crust=crumb(false),inside=crumb(true)
 const copper=new T.MeshStandardMaterial({color:0xbb5828,metalness:.88,roughness:.27})
 const gold=new T.MeshStandardMaterial({color:0xffbf57,metalness:.85,roughness:.22})
 const sugar=new T.MeshPhysicalMaterial({color:0xaa4105,roughness:.14,clearcoat:1,metalness:.55,transparent:true,opacity:.92})
 const plate=new T.Group(),sweet=new T.Group()
 scene.add(plate,sweet)
 function place(parent:T.Group|T.Scene,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const profile=[[0,-.75],[.78,-.75],[.82,-.68],[.74,-.61],[1.22,-.45],[1.61,-.14],[1.76,.15],[1.8,.23],[1.74,.27],[1.67,.11],[1.49,-.16],[.9,-.42],[0,-.42]]
 place(plate,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),96),copper)
 for(const [r,y] of [[.82,-.7],[1.79,.23],[1.75,.13],[1.7,.02],[1.59,-.16]]){
  place(plate,new T.TorusGeometry(r,.026,8,96),gold,0,y).rotation.x=pi/2
 }
 place(plate,new T.CylinderGeometry(1.67,1.44,.29,80),sugar,0,-.04)
 // Sample in object space so the two crusts meet cleanly along the cut.
 function dumpling(radius:number,longitude=0,arc=2*pi){
  const g=new T.SphereGeometry(radius,arc===pi?96:128,96,longitude,arc)
  const a=g.attributes.position
  for(let j=0;j<a.count;j++){
   const x=a.getX(j),y=a.getY(j),z=a.getZ(j)
   const d=1+Math.min(1,Math.abs(x)*10)*(.012*Math.sin(13*x+9*y)*Math.cos(8*z-11*y)+.005*Math.sin(88*y+12*x)*Math.sin(72*z+51*x))
   a.setXYZ(j,x*d,y*d,z*d)
  }
  g.computeVertexNormals()
  return g
 }
 const sphere=dumpling(.67)
 for(const s of [-1,1])place(plate,sphere,crust,s*.715,.42,-.54)
 const halves=[-1,1].map(s=>{
  const half=new T.Group();sweet.add(half)
  place(half,dumpling(.78,s<0?-pi/2:pi/2,pi),crust)
  const edge=place(half,new T.CircleGeometry(.78,72),crust)
  edge.rotation.y=-s*pi/2
  const face=place(half,new T.CircleGeometry(.746,72),inside)
  face.position.x=-s*.002
  face.rotation.y=-s*pi/2
  return half
 })
 const nuts=[0x9aa320,0xcadb59,0xffcd78,0x9e5212].map(color=>new T.MeshStandardMaterial({color}))
 const sliver=new T.IcosahedronGeometry(1,0)
 const pieces=Array.from({length:68},(_,i)=>{
  const obj=place(scene,sliver,nuts[i%4])
  const r=rand()*.61,angle=rand()*pi*2
  const x=r*Math.cos(angle),z=Math.abs(r*Math.sin(angle))
  obj.scale.set(.046+rand()*.05,.019+rand()*.016,.024)
  return {obj,x,z,angle,v:rand(),speed:rand(),i}
 })
 const pour=place(scene,new T.CylinderGeometry(.048,.065,1,24),sugar)
 const ripple=place(scene,new T.TorusGeometry(1,.022,8,48),sugar)
 ripple.rotation.x=pi/2
 camera.position.set(0,2.65,7.4);camera.lookAt(0,.45,0)
 function draw(p:number,lean:number){
  resize()
  camera.fov=camera.aspect<1?2*Math.atan(.295/camera.aspect)*180/pi:35
  camera.updateProjectionMatrix()
  const settle=ease(p,.21,.65),split=ease(p,.68,.94)
  plate.position.y=-5.8*(1-ease(p,.18,.6))-.41
  plate.rotation.y=.35*(1-settle)
  sweet.position.set(0,.54+Math.sin(p*pi)*.4,.69*settle+.21*split)
  sweet.scale.setScalar(1.83-.83*settle)
  sweet.scale.y*=.93
  sweet.rotation.y=lean*.27+(1-settle)*-.65
  halves.forEach((half,i)=>{
   const side=i?1:-1
   half.position.x=side*split*.79
   half.rotation.y=side*split*.94
   half.rotation.z=-side*.12*split
  })
  const top=sweet.position.y+.78*sweet.scale.y
  const start=top+5,end=top+5*(1-ease(p,.08,.23)+ease(p,.37,.55))
  pour.visible=start>end
  pour.position.set(0,(start+end)/2,sweet.position.z)
  pour.scale.y=Math.max(.001,start-end)
  ripple.visible=p>.23&&p<.49
  const radius=.08+.43*ease(p,.23,.49)
  ripple.scale.setScalar(radius)
  ripple.position.set(0,top-radius*radius/(1.56*sweet.scale.x)+.008,sweet.position.z)
  pieces.forEach(({obj,x,z,angle,v,speed,i})=>{
   const t=ease(p,.62+.1*v,.97+.03*v)
   const f=i<29?0:t
   const r=(1.4+speed*1.35)*f
   obj.position.set(x*sweet.scale.x+Math.sign(x)*split*.94+r*Math.cos(angle),
    sweet.position.y+Math.sqrt(.78*.78-x*x-z*z)*sweet.scale.y+.008+f*(2+v*2)-4.3*f*f-.14*split,
    sweet.position.z+z*sweet.scale.x+r*Math.sin(angle)*.76)
   obj.rotation.set(v+f*7,angle+f*10,x)
   obj.visible=i<29||(f>0&&f<.99)
  })
  renderer.render(scene,camera)
 }
 return {draw,destroy:()=>{scene.environment=null;env.dispose();destroy()}}
}
