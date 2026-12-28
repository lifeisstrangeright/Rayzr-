import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'


const [bagURL,cupURL]=["https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261218_120239_17ad1acc-d78b-4287-98fd-188bfa9ebae9.glb","https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261218_120230_977684e2-676f-4546-83a1-e86991b59fcf.glb"]
const colors=[['#4a3427','#c9a27e','#f2e6d6','#2f2219'],['#6b4a35','#a8613a','#f2e4d2','#f6eadb'],['#ede3d3','#5c5b42','#2f2219','#efe7da'],['#d9c6b2','#9a5a35','#2f2219','#f3e6d6'],['#b9946f','#4f3424','#2f2219','#f2e4d2'],['#e3d3bf','#7a4b30','#2f2219','#f3e6d6']]
const V=(...a)=>new T.Vector3(...a),pi=Math.PI
function pouch(){
 const g=new T.CylinderGeometry(1,1,1,88,54,true),pos=g.attributes.position
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i)+.5,x=pos.getX(i),z=pos.getZ(i)
  const sq=v=>Math.sign(v)*Math.abs(v)**.47
  const seam=y>.88?(y>.96?2:5):1
  const fold=1-T.MathUtils.smoothstep(y,.72,.925)
  const edge=Math.abs(x)**4,crinkle=Math.sin(x*53+y*23)*Math.sin(y*50)*edge
  pos.setXYZ(i,sq(x)*(143+14*y+12*Math.exp(-y*15)+seam+2*crinkle),y*470,
    sq(z)*(4+fold*(74+14*Math.sin(y*pi))+.6*seam+crinkle*3+2*Math.sin(x*64+y*4)*Math.abs(y-.45)))
 }
 g.computeVertexNormals();return g
}
function saucer(){
 const lathe=new T.LatheGeometry([[0,2],[42,2],[44,5],[45,12],[51,19],[65,32],[77,52],[82,72],[84,101],[84,115],[82,118],[79,117],[79,106],[73,64],[65,50],[0,50]].map(p=>new T.Vector2(...p)),52)
 const group=new T.Group(),mat=new T.MeshStandardMaterial({color:0xfff4df,roughness:.22})
 group.add(new T.Mesh(lathe,mat))
 const handle=new T.Mesh(new T.TorusGeometry(30,7,10,42),mat)
 handle.position.set(85,72,0);group.add(handle)
 const coffee=new T.Mesh(new T.CircleGeometry(79,48),new T.MeshStandardMaterial({color:0x713216,roughness:.25}))
 coffee.position.y=108;coffee.rotation.x=-pi/2;group.add(coffee)
 return group
}
function label(item,brand,palette,request){
 const c=document.createElement('canvas');c.width=512;c.height=700
 const ctx=c.getContext('2d'),texture=new T.CanvasTexture(c)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 const img=new Image()
 function paint(){
  ctx.clearRect(0,0,512,700)
  ctx.textAlign='center';ctx.fillStyle=palette[2];ctx.font='800 119px VCSerif';ctx.fillText(brand,256,120,490)
  ctx.font='700 25px VCText';ctx.letterSpacing='5px';ctx.fillText('COFFEE ATELIER',259,169)
  ctx.letterSpacing='0px'
  ctx.save();ctx.beginPath();ctx.arc(256,339,136,0,2*pi);ctx.clip()
  if(img.naturalWidth){const l=Math.min(img.width,img.height);ctx.drawImage(img,(img.width-l)/2,(img.height-l)/2,l,l,119,202,274,274)}
  ctx.restore()
  ctx.fillStyle=palette[1];ctx.beginPath();ctx.roundRect(12,507,488,155,12);ctx.fill()
  ctx.fillStyle=palette[3];ctx.font='700 43px VCText';ctx.fillText(item.title,256,573,448)
  ctx.font='600 36px VCText';ctx.fillText('₹'+item.price,256,627)
  texture.needsUpdate=true;request()
 }
 img.onload=paint;img.src=item.img;paint()
 return texture
}
function orbit(){
 const points=[[-1000,72,-600],[-720,64,-320],[-440,42,-100],[-235,56,10]].map(a=>V(...a))
 for(let a=-.62*pi;a>=-2.56*pi;a-=.1)points.push(V(285*Math.cos(a),200*Math.sin(a),0).applyEuler(new T.Euler(.98,0,-.2)).add(V(-30,-112,0)))
 points.push(V(250,34,-30),V(430,-22,-130),V(660,-120,-390),V(960,-200,-640))
 const curve=new T.CatmullRomCurve3(points),group=new T.Group()
 for(const [radius,color,opacity] of [[2.4,0xfff7ec,1],[6,0xf4be86,.45],[13,0xe9a867,.16]]){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
   uniforms:{ink:{value:new T.Color(color)},op:{value:opacity},lo:{value:0},hi:{value:0},time:{value:0}},
   vertexShader:'varying float u; void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying float u;uniform float lo,hi,time,op;uniform vec3 ink;
    void main(){
     float vis=smoothstep(lo,lo+.02,u)*(1.-smoothstep(hi-.004,hi,u));
     float ends=smoothstep(0.,.07,u)*(1.-smoothstep(.9,1.,u));
     float flow=.62+.38*pow(.5+.5*sin((3.*u-.32*time)*6.283185),5.);
     float x=(hi-u)*70.;float head=exp(-x*x)*step(hi,.999);
     gl_FragColor=vec4(ink+.4*head,op*(vis*ends*flow+1.6*head));
     #include <colorspace_fragment>
    }`})
  const mesh=new T.Mesh(new T.TubeGeometry(curve,900,radius,10,false),mat);mesh.userData.base=opacity;mesh.renderOrder=3;group.add(mesh)
 }
 return group
}
function ribbons(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,1,20000)
 const specs=[['TIGER-STRIPE CREMA',17.7,113,226,-400,42],['SINGLE ORIGIN',4,239,370,-350,36],['NATURAL PROCESS',-170.4,198,351,-380,40],['FRESH 48H',-27,171,346,-360,40],['',154,199,370,-250,9],['',-10,60,120,-250,8],['',75,70,150,-250,7]]
 for(const [txt,a,rf,rn,dn,width] of specs){
  const c=document.createElement('canvas'),W=c.width=2048,H=c.height=Math.max(24,Math.round(W*width/Math.hypot(rn-rf,dn)))
  const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,W,0)
  for(const [p,color] of [[0,'#3e2b1f00'],[.03,'#3e2b1ff5'],[.97,'#3a281df5'],[1,'#3a281d00']])g.addColorStop(p,color)
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff0dc19';ctx.fillRect(0,0,W,Math.max(2,H*.04))
  ctx.fillStyle='#eedfcb';ctx.font=Math.round(H*.72)+'px Anton';ctx.letterSpacing=H*.03+'px';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,W/2,H*.54,W*.9)
  const map=new T.CanvasTexture(c);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(12),3))
  geo.setAttribute('uv',new T.Float32BufferAttribute([0,1,0,0,1,1,1,0],2))
  geo.setIndex([0,1,2,1,3,2])
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}))
  mesh.frustumCulled=false;scene.add(mesh)
 }
 return {scene,draw(renderer,w,h,t,shift){
  const portrait=w<h*.9,sq=portrait?.62:1
  camera.fov=portrait?50:34;camera.setViewOffset(w,h,-shift*w,0,w,h)
  const z=t<6.62?1150+1450*(1-T.MathUtils.clamp((t-6.32)/.30,0,1))**3:t<6.94?1150-450*(t-6.62)/.32:700-320*(t-6.94)/.36
  scene.children.forEach((mesh,i)=>{
   const [,angle,rf,rn,dn,width]=specs[i],a=angle*pi/180+(t-6.6)*.35
   const A=V(Math.cos(a)*sq*rf,Math.sin(a)*rf,-z),B=V(Math.cos(a)*sq*rn,Math.sin(a)*rn,-z-dn)
   const normal=B.clone().sub(A).cross(A.clone().add(B).negate()).normalize().multiplyScalar(width/2)
   const p=mesh.geometry.attributes.position
   ;[A,A,B,B].forEach((v,k)=>{const u=v.clone().addScaledVector(normal,k%2?-1:1);p.setXYZ(k,u.x,u.y,u.z)})
   p.needsUpdate=true
   const texture=mesh.material.map
   texture.repeat.set(Math.cos(a)<0?-1:1,normal.y<0?-1:1);texture.offset.set(texture.repeat.x<0?1:0,texture.repeat.y<0?1:0)
  })
  renderer.render(scene,camera)
 }}
}
export function build(root,items,brand,request){
 const host=root.querySelector('.vc-model'),rib=root.querySelector('.vc-spokes')
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const canvas=renderer.domElement
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,1,14000)
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04)
 room.dispose();pmrem.dispose()
 scene.environment=env.texture;scene.environmentIntensity=.78
 const sun=new T.DirectionalLight(0xfff3e4,1.6);sun.position.set(-300,600,700);scene.add(sun)
 const group=new T.Group(),loop=orbit(),bars=ribbons()
 scene.add(group,loop)
 const shape=pouch(),cup=saucer()
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=128
 const ctx=shadowCanvas.getContext('2d');ctx.scale(2,1)
 const grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#472506b0');grad.addColorStop(1,'#47250600');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const shadow=new T.CanvasTexture(shadowCanvas)
 function outline(width){
  const mesh=new T.Mesh(new T.PlaneGeometry(width,width*.2),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
  mesh.position.y=1;mesh.renderOrder=-2;return mesh
 }
 function copy(obj){
  const instance=obj.clone()
  instance.traverse(node=>{if(node.isMesh){node.material=node.material.clone();node.material.transparent=true}})
  return instance
 }
 const slots=items.map((item,i)=>{
  const pivot=new T.Group(),pack=new T.Group(),palette=colors[i]
  group.add(pivot);pivot.add(pack)
  const bag=new T.Mesh(shape,new T.MeshStandardMaterial({color:new T.Color(palette[0]).multiplyScalar(.93),roughness:.78,side:T.DoubleSide,transparent:true}))
  pack.add(bag)
  const seal=new T.Mesh(new T.BoxGeometry(316,3,15),bag.material);seal.position.y=442;pack.add(seal)
  const front=new T.Mesh(new T.PlaneGeometry(226,309,24,1),new T.MeshBasicMaterial({map:label(item,brand,palette,request),transparent:true,depthWrite:false,toneMapped:false}))
  front.position.set(0,224,99);front.renderOrder=1;pack.add(front)
  const base=outline(480);pivot.add(base)
  const cups=[[60,330,1,.3],[225,270,1.04,-.15],[30,250,1.06,-.5]].map(([x,z,size,ry])=>{
   const obj=new T.Group();obj.add(copy(cup),outline(260));obj.position.set(x,0,z);obj.scale.setScalar(size);obj.rotation.y=ry;pivot.add(obj);return obj
  })
  return {pivot,pack,bag,seal,front,cups,base}
 })
 let w,h,small,disposed=false
 const loader=new GLTFLoader()
 function clear(obj){
  obj.traverse(n=>{if(n.isMesh){n.geometry.dispose();for(const m of [n.material].flat()){m.map?.dispose();m.dispose()}}})
 }
 // If the remote assets are available, normalize their bounding boxes to the stage.
 async function upgrade(url,isBag){
  try{
   const response=await fetch(url,{credentials:'omit'})
   if(!response.ok)return
   const binary=await response.arrayBuffer()
   if(new TextDecoder().decode(binary.slice(0,32768)).includes('EXT_meshopt_compression')){
    const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js')
    await MeshoptDecoder.ready;loader.setMeshoptDecoder(MeshoptDecoder)
   }
   const asset=(await loader.parseAsync(binary,'' )).scene
   if(disposed){clear(asset);return}
   const box=new T.Box3().setFromObject(asset),size=box.getSize(V()),center=box.getCenter(V())
   if(!size.y||size.x/size.y>2.6){clear(asset);return}
   const obj=new T.Group(),scale=(isBag?470:118)/size.y
   asset.position.sub(V(center.x,box.min.y,center.z));obj.add(asset);obj.scale.setScalar(scale)
   slots.forEach(({bag,pack,seal,front,cups},i)=>{
    if(isBag){
     const next=copy(obj)
     next.traverse(n=>{if(n.isMesh){n.material.color.set(colors[i][0]).multiplyScalar(1.12);n.material.roughness=.78}})
     bag.visible=seal.visible=false;front.position.z=scale*size.z*.5+1;front.scale.x=Math.min(1,size.x*scale/280);pack.add(next)
    }else cups.forEach(node=>{node.children[0].visible=false;node.add(copy(obj))})
   })
   request()
  }catch{/* Keep the locally modelled item. */}
 }
 upgrade(bagURL,true);upgrade(cupURL,false)
 function fade(group,a){
  group.visible=a>.002
  if(group.visible)group.traverse(node=>{if(node.isMesh)node.material.opacity=a})
 }
 return {
  resize(W,H,dpr,compact,r,oy){
   w=W;h=H;small=compact
   renderer.setPixelRatio(Math.min(2,dpr));renderer.setSize(w,h,false)
   const d=h/r/2/Math.tan(pi/15),y=364-(h/2-oy)/r
   camera.aspect=w/h;camera.position.set(0,y+40,d);camera.lookAt(0,y,0);camera.updateProjectionMatrix()
  },
  tags(t,shift){if(canvas.parentNode!==rib)rib.append(canvas);bars.draw(renderer,w,h,t,shift)},
  render(angle,rise,yaw,warm,lo,hi,time){
   if(canvas.parentNode!==host)host.append(canvas)
   host.classList.add('ready');group.position.y=rise
   renderer.toneMappingExposure=.62+.38*warm
   slots.forEach(({pivot,pack,cups,base},i)=>{
    const a=i*2*pi/items.length+angle,co=Math.cos(a),theta=Math.atan2(Math.sin(a),co),abs=Math.abs(theta)
    const alpha=T.MathUtils.smoothstep(co,-.35,.2),side=T.MathUtils.smoothstep(abs,.35,.85)
    pivot.position.set((small?520:720)*Math.sin(a),-266,1190*(co-1))
    pack.rotation.y=-theta*.22+yaw*(1-side)
    fade(pack,alpha);fade(base,alpha)
    cups.forEach((item,j)=>fade(item,alpha*side*((theta<0?j<2:j===2)?1:0)))
   })
   loop.children.forEach(node=>{
    const u=node.material.uniforms
    u.lo.value=lo;u.hi.value=hi;u.time.value=time;u.op.value=node.userData.base*(.7+.3*warm)
   })
   renderer.render(scene,camera)
  },
  dispose(){disposed=true;clear(scene);clear(bars.scene);clear(cup);env.dispose();renderer.dispose();canvas.remove()}
 }
}
