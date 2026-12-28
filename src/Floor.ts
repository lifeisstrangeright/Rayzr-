import * as T from 'three'

export function createFloor(host:HTMLElement,photo:HTMLImageElement){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.045,55)
 const pi=Math.PI
 const batches=new Map<T.BufferGeometry,Map<T.Material,T.Matrix4[]>>()
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,24),plane=new T.PlaneGeometry()
 const basic=(color:number)=>new T.MeshBasicMaterial({color})
 const metal=(color:number,shine=35)=>new T.MeshPhongMaterial({color,shininess:shine,specular:0x564c44})
 const steel=metal(0x252525),rubber=metal(0x171616,9),chrome=metal(0xa09b91,75),bronze=metal(0xae6736),black=basic(0x090807),light=basic(0xffdfad)
 const obj=new T.Object3D()
 function put(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix()
  if(!batches.has(g))batches.set(g,new Map())
  const group=batches.get(g)!
  if(!group.has(m))group.set(m,[])
  group.get(m)!.push(obj.matrix.clone())
 }
 function box(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
  put(cube,m,x,y,z,w,h,d)
 }
 function rod(m:T.Material,x:number,y:number,z:number,r:number,len:number){
  put(tube,m,x,y,z,r,len,r,pi/2)
 }
 function surface(w:number,h:number,paint:(ctx:CanvasRenderingContext2D)=>void){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  paint(canvas.getContext('2d')!)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  return new T.MeshBasicMaterial({map})
 }
 const wall=(top:boolean)=>surface(1254,627,c=>c.drawImage(photo,0,top?0:627,1254,627,0,0,1254,627))
 const windows=wall(true),wood=wall(false)
 put(plane,windows,0,2,-13,10,4,1)
 for(const z of [-9.75,-3.25,3.25,9.75]){
  put(plane,wood,-5,2,z,6.5,4,1,0,pi/2)
  put(plane,windows,5,2,z,6.5,4,1,0,-pi/2)
  for(const x of [-4.91,4.91])box(steel,x,2,z-3.25,.17,4,.2)
 }
 const logo=surface(1024,160,c=>{
  c.fillStyle='#ffce93';c.font='bold 128px Arial';c.textAlign='center';c.fillText('IRON DISTRICT',512,128,985)
 })
 logo.transparent=true
 for(const z of [-9.75,-3.25,3.25,9.75])put(plane,logo,-4.98,2.95,z,2.85,.445,1,0,pi/2)
 box(black,0,4.04,0,10,.08,26)
 for(const x of [-4,-2.4,-1.2,1.2,2.4,4]){
  box(steel,x,3.73,0,.12,.14,26)
  box(light,x,3.648,0,.055,.028,26)
 }
 rod(steel,0,3.76,0,.218,26)
 for(let z=-13;z<=13;z+=1.625){
  box(steel,0,3.9,z,10,.155,.103)
  rod(steel,0,3.76,z,.231,.057)
  if(z%3.25===0)for(const x of [-4.05,4.05]){
   put(tube,steel,x,3.55,z,.101,.27,.101)
   put(tube,light,x,3.41,z,.093,.015,.093)
  }
 }
 const floor=surface(1024,2662,c=>{
  c.fillStyle='#494039';c.fillRect(0,0,1024,2662)
  c.fillStyle='#201e1e';c.fillRect(393,0,238,2662)
  for(let i=0;i<28;i++){
   c.fillStyle='#08070570';c.fillRect(0,i*102,1024,1);c.fillRect(i*102,0,1,2662)
   c.fillStyle='#ffe3bc3f';c.fillRect(505,i*102,14,1)
  }
  for(let i=0;i<350000;i++){
   c.fillStyle=i%2?'#01000144':'#fff3db19';c.fillRect(Math.random()*1024,Math.random()*2662,1.4,1.4)
  }
  for(const x of [390,632]){c.fillStyle='#c39360';c.fillRect(x,0,2,2662)}
  for(let i=0;i<32;i++){
   c.fillStyle='#ffd5a313';c.beginPath();c.moveTo(1024,i*83);c.lineTo(1024,i*83+71);c.lineTo(310,i*83+343);c.lineTo(310,i*83+272);c.fill()
  }
  for(let i=0;i<8;i++)for(const x of [218,780]){
   c.save();c.translate(x,166+i*333);c.scale(1.35,1)
   const g=c.createRadialGradient(0,0,12,0,0,170);g.addColorStop(0,'#000e');g.addColorStop(1,'#0000')
   c.fillStyle=g;c.fillRect(-180,-180,360,360);c.restore()
  }
 })
 put(plane,floor,0,0,0,10,26,1,-pi/2)
 put(plane,wood,0,2,13,10,4,1,0,pi)
 put(plane,logo,0,2.33,12.98,3.8,.59,1,0,pi)
 box(steel,0,.5,12.28,3.6,1,.75)
 box(bronze,0,1,12.28,3.72,.04,.78)
 box(light,0,.95,11.895,3.56,.018,.015)
 const marking=surface(256,256,c=>{
  c.translate(128,128);c.fillStyle='#e3d7c5';c.textAlign='center';c.font='bold 22px Arial'
  c.fillText('DISTRICT',0,-67);c.rotate(pi);c.fillText('20 KG',0,-67)
 })
 marking.transparent=true
 const rim=new T.TorusGeometry(.197,.006,6,36)
 function weight(x:number,y:number,z:number,side:number){
  rod(rubber,x,y,z,.225,.071)
  rod(steel,x,y,z,.16,.077)
  rod(rubber,x,y,z,.128,.081)
  rod(chrome,x,y,z,.049,.092)
  put(rim,steel,x,y,z+side*.036,1,1,1)
  put(plane,marking,x,y,z+side*.042,.448,.448,1,0,side===1?0:pi)
 }
 for(let i=0;i<8;i++){
  const z=11.375-i*3.25
  box(steel,-3,.033,z,3.15,.065,2.86)
  box(metal(0x86634a),-2.91,.074,z,2.88,.022,1.08)
  for(const s of [-1,1]){
   const t=z+s*.58
   box(steel,-3,.126,t,2.3,.09,.09)
   box(steel,-3.25,2.48,t,1.62,.09,.09)
   for(const x of [-4,-2.50]){
    box(steel,x,1.3,t,.092,2.44,.092)
    box(steel,x,.162,t,.21,.144,.135)
    for(let h=.39;h<2.33;h+=.097)put(tube,black,x+.047,h,t,.014,.004,.014,0,0,pi/2)
    for(const h of [.195,2.48])rod(chrome,x,h,t,.022,.118)
   }
   box(bronze,-2.42,1.31,t,.16,.054,.088)
   box(bronze,-2.36,1.34,t,.043,.088,.087)
   for(const h of [.51,1.07]){
    rod(chrome,-4,h,z+s*.78,.023,.43)
    weight(-4,h,z+s*.695,s)
    weight(-4,h,z+s*.77,s)
   }
   weight(-2.413,1.36,z+s*.716,s)
   if(i%2===0)weight(-2.413,1.36,z+s*.794,s)
   rod(chrome,-2.413,1.36,z+s*.909,.026,.452)
   rod(bronze,-2.413,1.36,z+s*.683,.042,.025)
  }
  for(const x of [-2.55,-3.99])rod(steel,x,2.44,z,.023,1.25)
  rod(chrome,-2.413,1.36,z,.016,1.42)
  for(const x of [-2.78,-1.68,1.79,2.89]){
   box(steel,x,.072,z,.109,.08,.57);box(steel,x,.221,z,.084,.36,.082)
  }
  for(const x of [-2.23,2.34]){
   box(steel,x,.32,z,1.39,.093,.087)
   box(rubber,x,.435,z,1.52,.116,.331)
   box(steel,x,.38,z,1.49,.018,.312)
  }
  // Two-tier free weight rail facing the runway.
  for(const s of [-1,1])box(steel,3.93,.51,z+s*1.33,.1,1.02,.08)
  for(const h of [.55,1.03]){
   const x=h>.7?4:3.7
   box(steel,x,h-.125,z,.34,.064,3.12)
   for(let j=-5;j<=5;j++){
    const t=z+j*.273
    put(tube,chrome,x,h,t,.023,.39,.023,0,0,pi/2)
    for(const s of [-1,1]){
     put(tube,rubber,x+s*.128,h,t,.10+.0018*j,.094,.10+.0018*j,0,0,pi/2)
     put(tube,steel,x+s*.178,h,t,.073,.011,.073,0,0,pi/2)
    }
   }
  }
 }

 for(const [g,materials] of batches)for(const [m,matrices] of materials){
  const mesh=new T.InstancedMesh(g,m,matrices.length)
  matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
  scene.add(mesh)
 }
 scene.add(new T.HemisphereLight(0xffe1c8,0x604836,1.38))
 const sun=new T.DirectionalLight(0xffdfbb,2.65)
 sun.position.set(6,4,-4);scene.add(sun)
 const copper=new T.DirectionalLight(0xff9b54,1.12)
 copper.position.set(-4,4,3);scene.add(copper)
 scene.fog=new T.FogExp2(0xb28e73,.018)
 let w=0,h=0
 // The path and view direction have separate splines so a glance doesn't
 // pivot the travel direction. Distances are in metres.
 const path=new T.CatmullRomCurve3([
  [0,1.56,11.9],[.16,1.55,9.4],[.29,1.56,6.8],[.22,1.55,4.4],
  [-.14,1.51,2.73],[-.63,1.43,1.99],[-.67,1.44,1.12],
  [-.28,1.55,-.84],[0,1.58,-3.46],[.3,1.56,-6.19],[.1,1.62,-8.4],
  [-.21,2.16,-9.83],[0,2.85,-11.24]
 ].map(v=>new T.Vector3(...v)) )
 const view=new T.CatmullRomCurve3([
  [0,-.07],[.05,-.06],[.01,-.075],[-.18,-.08],[-.82,-.12],[-1.39,-.085],[-1.73,-.095],
  [-.37,-.07],[.05,-.08],[.22,-.11],[-.41,-.09],[-1.74,-.25],[-Math.PI,-.28]
 ].map(([a,b])=>new T.Vector3(a,b,0)) ,false,'catmullrom',.38)
 function draw(p:number){
  if(host.clientWidth!==w||host.clientHeight!==h){
   w=host.clientWidth;h=host.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(1.55,devicePixelRatio,Math.sqrt(1500000/(w*h))))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?84:64;camera.updateProjectionMatrix()
  }
  const t=Math.min(1,p/.97),pos=path.getPoint(t),look=view.getPoint(t)
  const stride=pos.z*4.34
  camera.position.set(pos.x+.019*Math.sin(stride),pos.y+.012*Math.cos(stride*2),pos.z)
  camera.rotation.set(look.y,-look.x,.003*Math.sin(stride),'YXZ')
  renderer.render(scene,camera)
 }
 draw(0)
 host.append(renderer.domElement)
 return {draw,destroy(){
  for(const [g,ms] of batches){g.dispose();for(const m of ms.keys()){
   if(m instanceof T.MeshBasicMaterial)m.map?.dispose()
   m.dispose()
  }}
  scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
  renderer.dispose();renderer.domElement.remove()
 }}
}
