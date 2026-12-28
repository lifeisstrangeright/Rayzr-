import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function createFloor(host:HTMLElement,photo:HTMLImageElement){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.045,55)
 const pi=Math.PI
 const batches=new Map<T.BufferGeometry,Map<T.Material,T.Matrix4[]>>()
 const cube=new RoundedBoxGeometry(1,1,1,1,.026),tube=new T.CylinderGeometry(1,1,1,24),plane=new T.PlaneGeometry()
 const basic=(color:number)=>new T.MeshBasicMaterial({color})
 // A high dynamic range studio reflection map gives chrome and paint distinct highlights.
 const sky=new Float32Array(512*256*4)
 for(let y=0;y<256;y++)for(let x=0;x<512;x++){
  const i=(512*y+x)*4,window=y>99&&y<153&&x<205&&x%27>2
  const strip=y>155&&y<231&&(Math.abs(y-188)<2||x%80<5)
  const l=window?3.4:strip?9:y<100?.11:.035
  sky.set([l,l*(window?.92:.73),l*(window?.82:.49),1],i)
 }
 const env=new T.DataTexture(sky,512,256,T.RGBAFormat,T.FloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const generator=new T.PMREMGenerator(renderer)
 const reflections=generator.fromEquirectangular(env)
 scene.environment=reflections.texture;scene.environmentIntensity=.48
 generator.dispose();env.dispose()
 const metal=(color:number,roughness=.35,metalness=.69)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const steel=metal(0x353638),rubber=metal(0x212123,.54,.08),chrome=metal(0xd4d6d6,.19,.94),bronze=metal(0xbb7644,.32,.78),black=basic(0x090807),light=basic(0xffe1b5)
 const leather=metal(0x302826,.47,.08),pad=new RoundedBoxGeometry(1,1,1,2,.085)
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
 for(const z of [-9.75,3.25])put(plane,logo,-4.98,2.95,z,2.85,.445,1,0,pi/2)
 box(basic(0x211d1b),0,4.04,0,10,.08,26)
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
 // Brushed duct seams, cable runs and recessed LED diffusers.
 const glow=surface(64,4,c=>{
  const g=c.createLinearGradient(0,0,64,0)
  for(const [p,a] of [[0,0],[.4,.17],[.5,.7],[.6,.17],[1,0]])g.addColorStop(p,'rgba(255,155,66,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,64,4)
 })
 glow.transparent=true;glow.blending=T.AdditiveBlending;glow.depthWrite=false
 for(const x of [-4,-2.4,-1.2,1.2,2.4,4])put(plane,glow,x,3.616,0,.53,26,1,pi/2)
 for(const x of [-.55,.55,-3.25,3.25])rod(steel,x,3.8,0,.052,26)
 for(let z=-12;z<13;z+=.41)rod(steel,0,3.76,z,.222,.012)
 const floor=surface(1024,2662,c=>{
  c.fillStyle='#494039';c.fillRect(0,0,1024,2662)
  c.fillStyle='#242627';c.fillRect(393,0,238,2662)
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
  c.font='bold 31px Arial';c.textAlign='center'
  for(let i=0;i<24;i++){
   const y=110+i*102
   c.fillStyle='#dacabb';c.fillRect(399,y,i%2?10:26,2);c.fillRect(i%2?615:599,y,i%2?10:26,2)
   if(!(i%2))c.fillText(String(24-i).padStart(2,'0'),512,y+12)
  }
  for(let i=0;i<8;i++)for(const x of [218,780]){
   c.save();c.translate(x,166+i*333);c.scale(1.35,1)
   const g=c.createRadialGradient(0,0,12,0,0,170);g.addColorStop(0,'#000e');g.addColorStop(1,'#0000')
   c.fillStyle=g;c.fillRect(-180,-180,360,360);c.restore()
  }
 })
 const flooring=new T.MeshStandardMaterial({map:floor.map,roughness:.67,metalness:.08})
 put(plane,flooring,0,0,0,10,26,1,-pi/2)
 put(plane,wood,0,2,13,10,4,1,0,pi)
 put(plane,logo,0,2.33,12.98,3.8,.59,1,0,pi)
 box(steel,0,.5,12.28,3.6,1,.75)
 box(bronze,0,1,12.28,3.72,.04,.78)
 box(light,0,.95,11.895,3.56,.018,.015)
 const marking=surface(512,512,c=>{
  c.translate(256,256);c.textAlign='center';c.fillStyle='#e7d7bf'
  for(let side=0;side<2;side++){
   c.font='bold 31px Arial'
   Array.from('IRON DISTRICT').forEach((ch,j)=>{
    c.save();c.rotate((j-6)*.122);c.fillText(ch,0,-177);c.restore()
   })
   c.rotate(pi/2);c.fillStyle='#e9a05d';c.font='bold 35px Arial';c.fillText('20 KG',0,-174)
   c.fillStyle='#e7d7bf';c.rotate(pi/2)
  }
 })
 marking.transparent=true
 const profile=[[.027,-.033],[.105,-.033],[.116,-.029],[.196,-.029],[.202,-.036],[.217,-.036],[.225,-.028],[.225,.028],[.217,.036],[.202,.036],[.196,.029],[.116,.029],[.105,.033],[.027,.033]]
 const disc=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),56)
 const lip=new T.TorusGeometry(.204,.002,5,48)
 const collar=new T.CylinderGeometry(1,1,1,6)
 function weight(x:number,y:number,z:number,side:number){
  put(disc,rubber,x,y,z,1,1,1,pi/2)
  rod(steel,x,y,z,.102,.068)
  rod(chrome,x,y,z,.056,.072)
  for(const s of [-1,1]){
   put(lip,steel,x,y,z+s*.036,1,1,1)
   put(plane,marking,x,y,z+s*.030,.448,.448,1,0,s===1?0:pi,side*.11)
  }
 }
 const shade=surface(128,128,c=>{
  const g=c.createRadialGradient(64,64,3,64,64,64)
  g.addColorStop(0,'#050301f5');g.addColorStop(.43,'#0603019a');g.addColorStop(1,'#05030100')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 shade.transparent=true;shade.depthWrite=false
 const shadow=(x:number,y:number,z:number,w:number,d:number)=>put(plane,shade,x,y+.003,z,w,d,1,-pi/2)
 const screen=surface(360,192,c=>{
  c.fillStyle='#181a1f';c.fillRect(0,0,360,192)
  c.fillStyle='#ff9452';c.font='bold 18px Arial';c.fillText('IRON DISTRICT',18,31)
  c.fillStyle='#eeeeec';c.font='44px monospace';c.fillText('0.0   00:00',18,99)
  c.fillStyle='#59bfab';c.fillRect(18,143,136,21)
  c.fillStyle='#ad5439';c.fillRect(197,143,136,21)
 })
 const platform=metal(0xa47750,.52,.05)
 const number=surface(80,1000,c=>{
  c.fillStyle='#eee2c8';c.font='bold 20px Arial'
  for(let i=0;i<10;i++)c.fillText(String(20-i*2).padStart(2,'0'),3,34+100*i)
 })
 number.transparent=true
 for(let i=0;i<8;i++){
  const z=11.375-i*3.25
  shadow(-3,0,z,4.5,3.7)
  box(steel,-3,.033,z,3.15,.065,2.86)
  box(platform,-2.91,.074,z,2.88,.022,1.08)
  for(const s of [-1,1]){
   const t=z+s*.58
   shadow(-3,.067,t,3.12,.47)
   box(steel,-3,.126,t,2.3,.09,.09)
   box(steel,-3.25,2.48,t,1.62,.09,.09)
   for(const x of [-4,-2.50]){
    box(steel,x,1.3,t,.092,2.44,.092)
    box(steel,x,.162,t,.21,.144,.135)
    for(let h=.39;h<2.33;h+=.097)put(tube,black,x+.047,h,t,.014,.004,.014,0,0,pi/2)
    put(plane,number,x+.049,1.37,t,.095,1.94,1,0,pi/2)
    for(const h of [.195,2.48]){
     for(const b of [-1,1])put(collar,chrome,x,h,t+.066*b,.017,.018,.017,pi/2)
    }
   }
   box(steel,-2.51,1.31,t,.116,.204,.113)
   box(bronze,-2.42,1.31,t,.16,.054,.088)
   rod(chrome,-2.515,1.345,t,.019,.145)
   box(steel,-2.19,.83,t,.69,.077,.063)
   box(rubber,-2.19,.876,t,.69,.019,.066)
   box(bronze,-1.87,.89,t,.04,.12,.06)
   box(bronze,-2.36,1.34,t,.043,.088,.087)
   for(const h of [.51,1.07]){
    rod(chrome,-4,h,z+s*.78,.023,.43)
    weight(-4,h,z+s*.695,s)
    weight(-4,h,z+s*.77,s)
   }
   weight(-2.413,1.36,z+s*.716,s)
   if(i%2===0)weight(-2.413,1.36,z+s*.794,s)
   rod(chrome,-2.413,1.36,z+s*.909,.026,.452)
   rod(bronze,-2.413,1.36,z+s*.665,.042,.025)
   const lock=i%2===0?.854:.776
   rod(steel,-2.413,1.36,z+s*lock,.047,.039)
   box(bronze,-2.397,1.405,z+s*lock,.065,.016,.037)
   for(let n=0;n<10;n++)rod(steel,-2.413,1.36,z+s*(1.02+n*.01),.0265,.002)
   rod(black,-2.413,1.36,z+s*1.137,.019,.006)
   rod(steel,-2.413,1.36,z+s*.337,.0164,.263)
   for(const a of [.222,.45])rod(chrome,-2.413,1.36,z+s*a,.017,.009)
  }
  for(const x of [-2.55,-3.99])rod(steel,x,2.44,z,.023,1.25)
  rod(chrome,-2.413,1.36,z,.016,1.42)
  const cardio=i===0||i===2||i===6
  for(const x of [-2.23,2.34]){
   if(x<0?i%3===1:cardio)continue
   const bottom=x<0?.085:0
   shadow(x,bottom,z,2.5,1.06)
   for(const offset of [-.54,.54]){
    const foot=x+offset
    box(steel,foot,bottom+.044,z,.109,.088,.57)
    box(steel,foot,.195+bottom/2,z,.084,.251-bottom,.082)
    shadow(foot,bottom,z,.42,.93)
    for(const s of [-1,1])box(rubber,foot,bottom+.045,z+s*.26,.124,.09,.066)
   }
   box(steel,x,.32,z,1.39,.093,.087)
   const angle=x>0&&i%2?.82:0
   put(pad,leather,x-.527,.435,z,.399,.116,.338)
   put(pad,leather,x-.30+.52*Math.cos(angle),.435+.52*Math.sin(angle),z,1.04,.116,.338,0,0,angle)
   if(angle)put(cube,steel,x+.217,.557,z,.079,.60,.064,0,0,.37)
   for(const side of [-1,1])rod(bronze,x-.322,.34,z+side*.065,.028,.018)
   box(steel,x,.38,z,1.49,.018,.312)
  }
  if(cardio){
   for(const offset of [-.75,.75]){
    const t=z+offset
    shadow(3.61,0,t,3.6,1.56)
    put(pad,rubber,3.66,.143,t,2.17,.225,.94)
    box(steel,3.52,.26,t,1.75,.032,.65)
    put(pad,steel,4.44,.311,t,.51,.19,.85)
    for(const s of [-1,1]){
     put(cube,steel,4.24,.82,t+s*.371,.101,1.28,.084,0,0,.22)
     put(tube,rubber,3.89,1.17,t+s*.371,.037,.74,.037,0,0,pi/2)
     box(chrome,3.58,.258,t+s*.391,1.82,.032,.039)
    }
    put(pad,steel,4.119,1.366,t,.133,.51,.81,0,0,.24)
    put(cube,black,4.042,1.39,t,.017,.37,.62,0,0,.24)
    put(plane,screen,4.026,1.39,t,.588,.342,1,0,-pi/2,.24)
    put(cube,bronze,4.076,1.203,t,.029,.029,.34,0,0,.24)
   }
   continue
  }
  shadow(3.86,0,z,1.62,4)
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
  mesh.castShadow=m===steel||m===rubber||m===leather||m===bronze
  mesh.receiveShadow=m instanceof T.MeshStandardMaterial
  scene.add(mesh)
 }
 scene.add(new T.HemisphereLight(0xffe1c8,0x604836,1.38))
 const sun=new T.DirectionalLight(0xffdfbb,2.65)
 sun.position.set(15,7,-5);scene.add(sun)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 renderer.shadowMap.type=T.PCFShadowMap
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,1536)
 Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-7,top:9,near:.5,far:40})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.012;sun.shadow.bias=-.00015;sun.shadow.radius=2.2
 const copper=new T.DirectionalLight(0xff9b54,1.12)
 copper.position.set(-4,4,3);scene.add(copper)
 scene.fog=new T.FogExp2(0xb28e73,.018)
 // Render the hero on a second depth layer using the gym's renderer and lighting map.
 const studio=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.01,160)
 lens.position.z=75;studio.environment=reflections.texture;studio.environmentIntensity=.56
 const product=new T.Group();studio.add(product)
 const sweep=surface(512,512,c=>{
  const g=c.createRadialGradient(74,126,12,80,180,380)
  g.addColorStop(0,'#ffac52');g.addColorStop(.35,'#ff621e');g.addColorStop(1,'#9c2108')
  c.fillStyle=g;c.fillRect(0,0,512,512)
 })
 const cut=new T.Mesh(plane,sweep)
 studio.add(cut);cut.rotation.z=-.19
 function turn(points:number[][],material:T.Material){
  const mesh=new T.Mesh(new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),224),material)
  mesh.rotation.x=pi/2;product.add(mesh)
 }
 const face=[[.059,.033],[.072,.033],[.073,.032],[.078,.032],[.08,.033],[.099,.033],
  [.102,.032],[.105,.03],[.108,.028],[.113,.027],[.118,.027],[.121,.029],[.124,.03],
  [.129,.03],[.13,.029],[.192,.029],[.196,.03],[.20,.034],[.204,.036],[.216,.036],
  [.220,.035],[.223,.033],[.225,.029],[.225,.021],[.224,.019],[.225,.017],[.225,0]]
 const shell=[...face.slice(0,-1).map(([r,y])=>[r,-y]),...face.slice().reverse()]
 const rubberFace=metal(0x18191d,.48,.18)
 const grain=surface(512,512,c=>{
  const data=c.createImageData(512,512)
  for(let i=0;i<data.data.length;i+=4){
   const value=128+Math.sin(i*7.34+Math.sin(i*.11)*31)*110
   data.data.set([value,value,value,255],i)
  }
  c.putImageData(data,0,0)
 })
 rubberFace.bumpMap=grain.map;rubberFace.bumpScale=.00032
 turn(shell,rubberFace)
 const steelLiner=metal(0xcad0d7,.24,.88)
 const inset=metal(0x48494e,.31,.78)
 turn([[.026,-.036],[.060,-.036],[.062,-.033],[.062,.033],[.060,.036],[.057,.037],
  [.034,.037],[.033,.036],[.030,.036],[.026,.040],[.025,.040],[.024,.038],[.024,-.034],[.026,-.036]],steelLiner)
 const screw=new T.CylinderGeometry(.0054,.0054,.0014,36)
 const socket=new T.CylinderGeometry(.0028,.0028,.0016,6)
 for(let n=0;n<6;n++){
  const a=n*pi/3
  for(const g of [screw,socket]){
   const bolt=new T.Mesh(g,g===socket?black:inset)
   bolt.position.set(.046*Math.sin(a),.046*Math.cos(a),.0371)
   bolt.rotation.x=pi/2;product.add(bolt)
  }
 }
 const ink=new T.MeshStandardMaterial({map:marking.map,transparent:true,roughness:.52,metalness:.12,depthWrite:false})
 const print=new T.Mesh(plane,ink);print.scale.setScalar(.448);print.position.z=.0306;product.add(print)
 for(const [r,z,t,m] of [[.204,.036,.0016,bronze],[.127,.030,.00065,steel],[.110,.027,.0013,bronze],
  [.057,.037,.00045,chrome],[.060,.036,.0004,inset],[.028,.038,.00045,chrome],[.082,.033,.00065,steel]] as const){
  const ring=new T.Mesh(new T.TorusGeometry(r,t,8,192),m)
  ring.position.z=z;product.add(ring)
 }
 const fill=new T.DirectionalLight(0xbedcff,1.15)
 fill.position.set(-5,2,-1);studio.add(fill)
 const softbox=new T.DirectionalLight(0xffe8cf,3.95),rimLight=new T.DirectionalLight(0xff631d,8.2)
 softbox.position.set(-3,4,2);rimLight.position.set(4,1,-2);studio.add(softbox,rimLight)
 let w=0,h=0
 // The path and view direction have separate splines so a glance doesn't
 // pivot the travel direction. Distances are in metres.
 const path=new T.CatmullRomCurve3([
  [0,1.56,11.9],[.16,1.55,9.4],[.29,1.56,6.8],[.22,1.55,4.4],
  [-.24,1.54,2.98],[-.86,1.48,2.39],[-.85,1.46,1.06],
  [-.28,1.55,-.84],[0,1.58,-3.46],[.3,1.56,-6.19],[.1,1.62,-8.4],
  [-.21,2.16,-9.83],[0,2.85,-11.24]
 ].map(v=>new T.Vector3(...v)) )
 const view=new T.CatmullRomCurve3([
  [0,-.07],[.05,-.06],[.01,-.075],[-.18,-.08],[-.82,-.12],[-1.20,-.112],[-1.73,-.095],
  [-.37,-.07],[.05,-.08],[.22,-.11],[-.41,-.09],[-1.74,-.25],[-Math.PI,-.28]
 ].map(([a,b])=>new T.Vector3(a,b,0)) ,false,'catmullrom',.38)
 function draw(p:number){
  if(host.clientWidth!==w||host.clientHeight!==h){
   w=host.clientWidth;h=host.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(1.42,devicePixelRatio,Math.sqrt(1500000/(w*h))))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?84:64;camera.updateProjectionMatrix()
  }
  const t=Math.min(1,p/.97),pos=path.getPoint(t),look=view.getPoint(t)
  const stride=pos.z*4.34
  const retreat=w<h?.49*Math.exp(-(((t-.43)/.118)**2)):0
  camera.position.set(pos.x+retreat+.019*Math.sin(stride),pos.y+.012*Math.cos(stride*2),pos.z)
  camera.rotation.set(look.y,-look.x,.003*Math.sin(stride),'YXZ')
  renderer.render(scene,camera)
  if(p<.161){
   const ratio=w/h,phone=w<=720&&w<h
   lens.left=-ratio;lens.right=ratio;lens.updateProjectionMatrix()
   // The foreground reaches the lens as the backdrop moves out of frame.
   // Logarithmic scale keeps the last part of the pass from snapping.
   const ease=T.MathUtils.smoothstep
   const slide=ease(p,.012,.094),align=ease(p,.006,.090),pass=ease(p,.047,.159)
   cut.scale.set(2*ratio,phone?1.48:3,1)
   cut.position.set(ratio*(phone?1.03:1.39)+(ratio+.45)*slide,phone?.62:0,-8)
   const size=phone?Math.min(.39,ratio*.82):Math.min(.69,ratio*.405)
   const clear=Math.hypot(1,ratio)*1.08/.024
   const scale=size/.225
   product.scale.setScalar(scale*(1+.32*align)*Math.pow(clear/(scale*1.32),pass))
   product.position.set((phone?.04:.54)*ratio*(1-align),(phone?.348:.013)*(1-align),0)
   product.rotation.set(-.19*(1-align),-.59*(1-align),-.31+align*.69+pass*.33)
   softbox.position.set(-3+slide*6,4-slide*2,1.6)
   rimLight.position.set(3-5*pass,1+2*align,-1.3+pass*2)
   rimLight.intensity=8.2-6*pass
   renderer.autoClear=false;renderer.clearDepth();renderer.render(studio,lens);renderer.autoClear=true
  }
 }
 draw(0)
 host.append(renderer.domElement)
 return {draw,destroy(){
  for(const [g,ms] of batches){g.dispose();for(const m of ms.keys()){
   if(m instanceof T.MeshBasicMaterial||m instanceof T.MeshStandardMaterial)m.map?.dispose()
   m.dispose()
  }}
  scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
  product.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})
  sweep.map?.dispose();sweep.dispose();inset.dispose();ink.dispose();rubberFace.dispose();grain.map?.dispose();grain.dispose();steelLiner.dispose()
  reflections.dispose();sun.shadow.dispose();floor.dispose()
  renderer.dispose();renderer.domElement.remove()
 }}
}
