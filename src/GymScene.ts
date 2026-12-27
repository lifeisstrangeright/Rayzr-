import * as T from 'three'
import {stage,texture,seed,ease} from './stage'

export function build(host:HTMLElement){
 const {renderer,scene,camera,resize,destroy}=stage(host)
 const PI=Math.PI, rand=seed(91)
 const roof=new T.Group(),front=new T.Group(),left=new T.Group(),right=new T.Group()
 scene.add(roof,front);front.add(left,right)
 const sun=new T.DirectionalLight(0xffedd6,2.5)
 sun.position.set(-8,15,7)
 const sky=new T.HemisphereLight(0xfff6ef,0xcac3cb,1.7)
 scene.add(sun,sky)
 const grey=0x48484b,metal=0x26262b,black=0x151518,fire=0xe6411c,chrome=0xa7a8ad,ivory=0xe7ddca
 const box=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,24),round=new T.SphereGeometry(.5,14,9)
 const material=new T.MeshStandardMaterial({roughness:.63})
 const batches=new Map<T.Group|T.Scene,Map<T.BufferGeometry,T.Object3D[]>>()
 function part(g:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,d:number,c:number,group:T.Group|T.Scene=scene,rx=0,ry=0,rz=0){
  const m=new T.Object3D()
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(w,h,d);m.userData.tint=c
  if(!batches.has(group))batches.set(group,new Map())
  const list=batches.get(group)!
  if(!list.has(g))list.set(g,[])
  list.get(g)!.push(m)
 }
 const block=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,parent:T.Group|T.Scene=scene,rz=0)=>part(box,x,y,z,w,h,d,c,parent,0,0,rz)
 const post=(x:number,y:number,z:number,w:number,h:number,c:number,side=false)=>part(cylinder,x,y,z,w,h,w,c,scene,0,0,side?PI/2:0)
 function plane(map:T.Texture,x:number,y:number,z:number,w:number,h:number,rotX:number,rotY=0,parent:T.Group|T.Scene=scene,transparent=false){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent,depthWrite:!transparent}))
  m.position.set(x,y,z);m.rotation.set(rotX,rotY,0);parent.add(m);return m
 }
 const shade=texture(128,128,c=>{const g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#070101cf');g.addColorStop(.68,'#08010155');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)})
 const shadow=(x:number,z:number,w:number,d:number,y=.021)=>plane(shade,x,y,z,w,d,-PI/2,0,scene,true)
 function sign(label:string,x:number,y:number,z:number,w:number,h:number,bg:string,fg:string,group:T.Group|T.Scene=scene,rot=0){
  const map=texture(1024,192,c=>{c.fillStyle=bg;c.fillRect(0,0,1024,192);c.fillStyle=fg;c.textAlign='center';c.font='900 156px Impact, Arial Black, sans-serif';c.fillText(label,512,157,970)})
  plane(map,x,y,z,w,h,0,rot,group)
 }
 // An open centre aisle keeps the camera clear of every training station.
 const floor=texture(1536,1024,c=>{
  c.fillStyle='#414143';c.fillRect(0,0,1536,1024)
  for(let i=0;i<85000;i++){c.fillStyle=rand()<.5?'#ffffff13':'#0002';c.fillRect(rand()*1536,rand()*1024,2,2)}
  c.strokeStyle='#29292b';c.lineWidth=1.5
  for(let x=0;x<1536;x+=96)for(let z=0;z<1024;z+=96)c.strokeRect(x,z,96,96)
  c.strokeStyle='#fa5125';c.lineWidth=6;c.strokeRect(558,230,420,599)
  c.fillStyle='#bf3a1e';c.fillRect(719,231,98,598)
  c.fillStyle='#fcdfc1';for(let z=245;z<826;z+=46)c.fillRect(730,z,76,3)
  c.font='bold 40px Impact, sans-serif';c.fillText('IRON DISTRICT',648,919)
 })
 block(0,-.23,0,20.5,.46,14.5,metal)
 plane(floor,0,.01,0,20,14,-PI/2)
 shadow(0,0,33,23,-.49)
 block(0,-.57,0,130,.13,130,0xe5ded4)
 block(0,2.5,-7,20.4,5,.28,grey)
 for(const s of [-1,1]){
  block(s*10,2.5,0,.23,5,14,0x747272)
  block(s*9.83,.5,0,.14,1,14,metal)
  for(let i=0;i<7;i++){
   const z=-6+i*2
   block(s*9.8,3.05,z,.14,3.2,1.84,black)
   for(let j=0;j<3;j++)block(s*9.70,2.1+j,z,.08,.92,1.68,0xd0dbe0)
   block(s*9.63,3,z,.08,3.25,.06,metal)
   block(s*9.69,2.5,z-1,.3,5,.18,metal)
  }
  block(s*9.55,1.19,0,.08,.08,14,fire)
  block(s*9.85,5,0,.5,.15,14.3,metal)
  block(s*5.94,.55,6.96,8,1.1,.24,grey,front)
  block(s*5.94,4.42,6.96,8,1.16,.24,metal,front)
  for(let i=0;i<=4;i++)block(s*(1.94+i*2),2.5,6.96,.12,5,.32,metal,front)
  const door=s<0?left:right
  for(const side of [-1,1])block(s+side*.91,1.85,7,.09,3.7,.12,metal,door)
  block(s,1.2,7,1.8,.11,.1,fire,door)
  block(s*.18,1.25,7.1,.06,.67,.07,chrome,door)
  const glass=new T.Mesh(new T.BoxGeometry(1.8,3.6,.035),new T.MeshBasicMaterial({color:0x8ed3e4,transparent:true,opacity:.16}))
  glass.position.set(s,1.85,7);door.add(glass)
 }
 block(0,4.42,6.96,4.1,1.16,.24,metal,front)
 sign('IRON DISTRICT',0,4.4,7.1,6,1,'#19191d','#fff1dc',front)
 block(0,3.79,7,20,.08,.38,fire,front)
 block(0,5.18,0,20.5,.32,14.6,metal,roof)
 for(let i=-6;i<=6;i+=3){
  block(0,4.85,i,20,.25,.15,black,roof)
  for(let k=-1;k<=1;k++)block(k*6,4.68,i,4.4,.08,.11,0xfff3d9,roof)
 }
 for(let i=-9;i<=9;i+=2)block(i,2.5,-6.82,.16,5,.25,metal)
 block(0,3.68,-6.65,19.8,.075,.2,fire)
 sign('IRON DISTRICT',0,2.63,-6.55,6.2,1.4,'#211f20','#f7ede2')
 sign('STRENGTH',-6.45,4.29,-6.6,4,.8,'#cc3618','#fff4ed')
 sign('CARDIO',6.4,4.29,-6.6,4,.8,'#cc3618','#fff4ed')
 sign('BOXING',-9.4,3.9,4,3.4,.72,'#221f20','#f4ebe1',scene,PI/2)
 sign('COACHING',9.4,3.9,4,3.4,.72,'#221f20','#f4ebe1',scene,-PI/2)
 // Squat racks, safeties, Olympic bars and weight stacks.
 for(let i=0;i<3;i++){
  const x=-8+i*2.77
  shadow(x,-4,4.4,5)
  for(const s of [-1,1]){
   for(const z of [-5,-3.35])block(x+s*.84,1.48,z,.13,2.9,.13,fire)
   block(x+s*.84,.12,-4.2,.26,.19,2.52,black)
   block(x+s*.84,2.9,-4.2,.15,.19,1.8,metal)
   block(x+s*.84,1.06,-4.2,.14,.1,1.8,metal)
   for(let j=0;j<3;j++)post(x+s*(1.04+j*.08),1.55,-3.22,.72-j*.07,.07,j===2?fire:black,true)
   post(x+s*1.25,1.55,-3.22,.13,.16,chrome,true)
  }
  post(x,1.55,-3.22,.056,2.65,chrome,true)
  block(x,2.9,-3.35,1.75,.12,.12,black)
  block(x,.45,-4,.58,.17,1.56,black)
  block(x,.23,-4,.18,.45,1.16,grey)
 }
 for(let i=0;i<4;i++){
  const x=3.42+i*1.65
  shadow(x,-3.8,2.5,5.5)
  block(x,.19,-3.9,1.44,.32,3.4,black)
  block(x,.37,-3.89,1.12,.06,3.2,0x37373b)
  block(x,.32,-2.27,1.4,.06,.08,fire)
  for(const s of [-1,1]){
   block(x+s*.63,1.04,-5,.1,1.66,.16,chrome)
   block(x+s*.63,1.39,-4.52,.12,.12,1.34,metal)
  }
  block(x,1.63,-5,1.4,.56,.28,metal)
  block(x,1.64,-4.845,.82,.37,.05,0x486071)
  block(x,1.62,-4.81,.47,.045,.035,0xcefcfc)
 }
 // Punching bags suspended on four straps.
 for(const x of [-8.65,-3.45])block(x,1.85,4.7,.19,3.7,.19,black)
 block(-6.05,3.69,4.7,5.4,.2,.18,metal)
 for(let i=0;i<3;i++){
  const x=-7.73+i*1.65
  shadow(x,4.7,2.1,1.68)
  post(x,1.54,4.7,.81,1.91,0xb92913)
  for(const y of [.65,2.4])post(x,y,4.7,.83,.17,black)
  for(const s of [-1,1])block(x+s*.16,3.01,4.7,.055,1.23,.05,black,scene,s*.27)
  post(x,2.05,4.7,.82,.09,ivory)
 }
 for(let i=0;i<3;i++){
  const x=4.4+i*1.86
  shadow(x,4.22,2.5,4.2)
  block(x,.06,4.4,1.28,.07,3.17,i===1?0xb34126:0x191a1e)
  block(x,.59,4.18,.57,.19,1.85,black)
  for(const z of [3.55,4.78]){
   block(x,.32,z,.15,.47,.17,chrome);block(x,.16,z,.85,.1,.16,metal)
  }
 }
 for(const side of [-1,1]){
  const x=side*5.95
  shadow(x,.18,7,2.25)
  for(const offset of [-2.45,2.45])block(x+offset,.62,.18,.12,1.2,.74,grey)
  for(const y of [.55,1.1]){
   block(x,y,.18,5.31,.09,.54,metal)
   for(let i=0;i<8;i++){
    const u=x-2.28+i*.65
    post(u,y+.18,.18,.08,.48,chrome,true)
    for(const s of [-1,1])post(u+s*.19,y+.18,.18,.27,.16,black,true)
   }
  }
  for(let i=0;i<5;i++){
   const u=side*2.3,z=2.2-i*.9
   shadow(u,z,.8,.77)
   part(round,u,.23,z,.44,.44,.44,i%2?fire:metal)
   post(u,.52,z,.05,.31,black,true)
   for(const s of [-1,1])block(u+.13*s,.42,z,.044,.23,.05,black)
  }
 }
 for(let i=0;i<5;i++){
  const x=(i-2)*.85
  block(x,.095,-5.86,.69,.18,1.1,fire)
  block(x,.48,-5.86,.64,.76,1,black)
 }
 for(const x of [-9,9,-2.65,2.65]){
  const z=Math.abs(x)>5?6:6.55
  post(x,.36,z,.68,.72,0x383635)
  for(let j=0;j<15;j++)part(round,x+rand()*.65-.325,1+rand()*.65,z+rand()*.58-.29,.24,1,.18,j%2?0x405f38:0x27462d,scene,rand()-.5,rand()*3,rand()*1.6-.8)
 }
 for(const [group,sets] of batches)for(const [geometry,objects] of sets){
  const mesh=new T.InstancedMesh(geometry,material,objects.length)
  objects.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(o.userData.tint))})
  group.add(mesh)
 }

 const stations=[[-6,1.55,4.7],[6,.84,4.2],[1.8,.6,.32],[-5.6,1.5,-3.8],[5.5,1.2,-4]]
 const pins=Array.from(host.parentElement!.querySelectorAll<HTMLElement>('.id-pin'))
 const vec=new T.Vector3()
 const mix=T.MathUtils.lerp
 // Eye position, yaw and pitch along a clear aisle, after the building approach.
 const path=[
  [0,2.2,15,0,0],[0,1.64,7.9,0,-.05],[0,1.64,6.1,0,-.06],
  [-.42,1.65,4.39,-1.56,-.05],[.35,1.62,3.23,1.69,-.16],
  [0,1.92,2.35,.4,-.38],[-.5,1.68,-1.2,-1.03,-.07],[.5,1.62,-2,1.19,-.12]
 ]
 const keys=[1,1.38,1.58,2,3,4,5,6]
 function draw(p:number,pan:number,lit:boolean,plan:boolean){
  resize()
  const aspect=camera.aspect,phone=aspect<.82
  const t=ease(p,0,1),u=ease(p,0,.45)
  const home=plan||p<=.001
  const angle=plan?0:(.39+pan)*(1-t)
  const pitch=plan?1.5706:mix(.76,.036,t)
  const fov=plan?18:mix(24,phone?78:67,t)
  camera.fov=fov;camera.updateProjectionMatrix()
  const rad=1/Math.tan(PI*fov/360)
  const fit=Math.max((plan?10.8:13.15)*rad/aspect,(plan?10:13.4)*rad)+(plan?3:10)
  const dist=mix(fit,15,t)
  const baseY=mix(1.85,1.66,t)
  camera.position.set(dist*Math.cos(pitch)*Math.sin(angle),baseY+dist*Math.sin(pitch),dist*Math.cos(pitch)*Math.cos(angle))
  camera.lookAt(0,baseY,0)
  if(p>1&&!plan){
   let i=0
   while(i<keys.length-2&&p>keys[i+1])i++
   const k=ease(p,keys[i],keys[i+1])
   const [x,y,z,yaw,tilt]=path[i].map((v,j)=>mix(v,path[i+1][j],k))
   camera.position.set(x,y,z)
   const a=yaw+pan
   camera.lookAt(x+Math.sin(a),y+tilt,z-Math.cos(a))
  }
  roof.visible=front.visible=!plan&&p>.05
  front.position.y=-5.4*(1-u)
  const cover=ease(p,.34,.8)
  roof.visible=roof.visible&&cover>0
  roof.scale.z=Math.max(.001,cover)
  roof.position.z=-7.3*(1-cover)
  left.position.x=-1.82*ease(p,1.02,1.36);right.position.x=-left.position.x
  sky.intensity=lit?1.8:.48;sun.intensity=lit?2.55:.66
  scene.background=new T.Color(lit?0xe7e2da:0x777578)
  renderer.render(scene,camera)
  if(home)stations.forEach(([x,y,z],i)=>{
   vec.set(x,y,z).project(camera)
   pins[i].style.left=(vec.x+1)*50+'%';pins[i].style.top=(1-vec.y)*50+'%'
  })
 }
 return {draw,destroy}
}
