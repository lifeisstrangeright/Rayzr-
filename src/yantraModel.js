import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {surface,artwork,leather,layout,palettes,TAU,pose,ease,mix} from './yantraDial'

// Soft boxes and black flags reflected in the bevels. Generated once, with no HDR download.
function lighting(){
 const w=512,h=256,data=new Float32Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=(i/w-.5)*TAU,t=(j/h-.5)*Math.PI
  const x=Math.cos(a)*Math.cos(t),y=Math.sin(t),z=Math.sin(a)*Math.cos(t)
  const strip=(v,lo,hi)=>v>lo&&v<hi?1:0
  let l=.012+.037*(y+1)
  if(y>.8)l=.77
  if(y<-.89)l=.47
  l+=strip(z-.17*y,.48,.835)*(x<0?2.8:1.12)
  l+=strip(x+.23*y,-.7,-.62)*7+strip(x-.4*y,.17,.27)*3.1+strip(x+.42*y,-.365,-.25)*1.2
  if(z<-.48)l+=strip(y+.29*x,.2,.79)*3.4+strip(y-.3*x,-.67,-.51)*2
  l+=strip(y-.43*x,.41,.56)*2
  data.set([l,l*(1+.035*x),l*(1+.09*x),1],(j*w+i)*4)
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
 t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t
}
function dialTexture(cv){
 const t=new T.CanvasTexture(cv)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}

function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function mesh(g,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m
}
function cylinder(g,mat,r,h,z,x=0,y=0,n=72){
 const geo=new T.CylinderGeometry(r,r,h,n);geo.rotateX(Math.PI/2);return mesh(g,geo,mat,x,y,z)
}
function lathe(g,mat,coords,z=0,n=128){
 const pts=coords.map(([r,a])=>new T.Vector2(r,a))
 pts.push(pts[0].clone())
 const geo=new T.LatheGeometry(pts,n);geo.rotateX(Math.PI/2)
 // A shallow dome on the turned faces catches the narrow studio strips.
 const norm=geo.attributes.normal,v=new T.Vector3()
 for(let i=0;i<norm.count;i++){
  v.fromBufferAttribute(norm,i)
  if(Math.abs(v.z)>.83){v.x+=geo.attributes.position.getX(i)*.12;v.y+=geo.attributes.position.getY(i)*.12;v.normalize();norm.setXYZ(i,v.x,v.y,v.z)}
 }
 return mesh(g,geo,mat,0,0,z)
}
function ring(g,m,ri,ro,z,d=.03,n=112){
 const b=Math.min((ro-ri)*.25,d*.26)
 return lathe(g,m,[[ri,-d/2+b],[ri+b,-d/2],[ro-b,-d/2],[ro,-d/2+b],[ro,d/2-b],[ro-b,d/2],[ri+b,d/2],[ri,d/2-b]],z,n)
}
function block(g,m,w,h,d,x,y,z){return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z)}
function extrude(g,m,points,d,z,b=.004){
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return mesh(g,new T.ExtrudeGeometry(shape,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:2}),m,0,0,z)
}
// Bake rigid hardware into one draw call per material. Moving wheels remain independent.
function bake(g){
 const batches=new Map()
 for(const m of [...g.children]){
  if(!m.isMesh)continue
  let geo=m.geometry
  if(geo.index){const old=geo;geo=geo.toNonIndexed();old.dispose()}
  m.updateMatrix();geo.applyMatrix4(m.matrix)
  if(!batches.has(m.material))batches.set(m.material,[])
  batches.get(m.material).push(geo);g.remove(m)
 }
 batches.forEach((geos,mat)=>{
  const merged=mergeGeometries(geos);mesh(g,merged,mat)
  geos.forEach(geo=>geo.dispose())
 })
}
function gear(g,r,n,mat,pin,hub,stone){
 const shape=new T.Shape()
 for(let i=0;i<n;i++)for(const [phase,k] of [[0,.918],[.16,1],[.5,1],[.67,.918]]){
  const a=(i+phase)*TAU/n
  shape[i+phase===0?'moveTo':'lineTo'](r*k*Math.cos(a),r*k*Math.sin(a))
 }
 shape.closePath()
 const arms=r>.18?6:5
 for(let j=0;j<arms;j++){
  const a=j*TAU/arms+.11,b=(j+1)*TAU/arms-.11,path=new T.Path()
  path.absarc(0,0,r*.79,a,b,false);path.absarc(0,0,r*.32,b,a,true);path.closePath()
  shape.holes.push(path)
 }
 mesh(g,new T.ExtrudeGeometry(shape,{depth:.041,curveSegments:4,bevelSegments:1,bevelSize:.002,bevelThickness:.002}),mat,0,0,-.02)
 ring(g,hub,r*.81,r*.865,.022,.004,48)
 cylinder(g,pin,r*.23,.112,0,0,0,28)
 for(let s of [-1,1]){
  cylinder(g,hub,r*.19,.035,.053*s,0,0,28)
  cylinder(g,stone,r*.114,.012,.074*s,0,0,22)
 }
 bake(g)
}
function strap(g,mat){
 // Tapered, padded strap with a rolled edge and a curved inner surface.
 const pos=[],uv=[],idx=[],cols=18,rows=26
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const t=i/cols*TAU,v=j/rows,x=Math.cos(t)
  pos.push(x*(.493-.046*Math.min(v*2,1)),v*3.05,-v*v*1.13+.058*Math.sin(t))
  uv.push((x+1)*.5,v)
  const k=j*(cols+1)+i
  if(i<cols&&j<rows)idx.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 mesh(g,geo,mat)
}
export function build(canvas,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.84
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,12000)
 cam.position.z=5500
 scene.environment=lighting();scene.environmentIntensity=.53
 const key=new T.DirectionalLight(0xfff2d9,1.45);key.position.set(-4,6,4);scene.add(key)
 const rim=new T.DirectionalLight(0xd8eeff,1.24);rim.position.set(3,-2,-2);scene.add(rim)
 scene.add(new T.AmbientLight(0xffffff,.28))
 const metal=(color,roughness=.2,metalness=.94)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
 const polished=metal('#ebbd79',.13),satin=metal('#f3c78a',.275),silver=metal('#dedde0',.27)
 const gold=metal('#ecaf50',.255),dark=metal('#212128',.34),ink=metal('#0b1519',.26),ruby=metal('#a10929',.17,.35),blued=metal('#17426b',.2,.65)
 const lume=metal('#ffefd1',.32,.2),accent=metal('#e18139',.22,.52)
 const root=group(scene),caseBand=group(root),face=group(root),back=group(root),engine=group(root)
 const hardware=group(caseBand)
 lathe(hardware,satin,[[.855,-.165],[.965,-.165],[1,-.123],[1.008,-.09],[1.008,.07],[.979,.106],[.855,.106]])
 ring(hardware,polished,.927,1.012,-.103,.032)
 ring(hardware,dark,.86,1.009,.057,.018)
 ring(hardware,polished,.87,.994,.096,.067)
 ring(hardware,ink,.836,.871,.112,.046)
 // Curved lugs and end links
 for(let i of [-1,1])for(let j of [-1,1]){
  const lug=extrude(hardware,satin,[[.456,.796],[.823,.53],[.679,.958],[.605,1.177],[.51,1.177],[.507,.917]].map(([x,y])=>[i*x,j*y]),.157,-.113,.017)
  lug.rotation.x=-j*.106;lug.position.z+=.077
  const bar=cylinder(hardware,silver,.045,.13,-.077,.57*i,j*1.119,24)
  bar.geometry.rotateY(Math.PI/2)
 }
 for(const s of [-1,1]){
  const button=group(caseBand,.936,s*.346,0);button.rotation.y=Math.PI/2;button.rotation.x=-s*.33
  cylinder(button,satin,.079,.11,.053);cylinder(button,polished,.092,.052,.127);ring(button,ink,.064,.069,.156,.005);bake(button)
 }
 const crown=group(caseBand,1,0,0);crown.rotation.y=Math.PI/2
 cylinder(crown,dark,.104,.093,.018)
 cylinder(crown,polished,.141,.156,.123)
 cylinder(crown,satin,.13,.008,.204)
 ring(crown,polished,.077,.102,.21,.012)
 cylinder(crown,ink,.069,.011,.213)
 for(let j=0;j<40;j++){
  const a=j*TAU/40
  block(crown,satin,.012,.021,.125,.14*Math.cos(a),.14*Math.sin(a),.123).rotation.z=a
 }
 bake(crown);bake(hardware)
 const bandTex=dialTexture(leather(palettes[3][0][1]))
 const band=new T.MeshStandardMaterial({map:bandTex,roughness:.64,side:T.DoubleSide})
 const straps=[-1,1].map(i=>{
  const g=group(root,0,i*1.045,-.08);if(i<0)g.rotation.z=Math.PI
  strap(g,band)
  const roll=cylinder(g,band,.081,.986,0,0,.04,24);roll.geometry.rotateY(Math.PI/2)
  return g
 })
 // Exhibition back, blackened rotor plate, bearing races and blued screws
 ring(back,satin,.717,.963,-.159,.07)
 ring(back,polished,.71,.766,-.196,.029)
 ring(back,polished,.875,.949,-.19,.02)
 ring(back,dark,.689,.721,-.152,.071)
 for(let j=0;j<12;j++){
  const a=j*TAU/12,x=Math.sin(a)*.82,y=Math.cos(a)*.82
  cylinder(back,silver,.039,.021,-.198,x,y,28)
  block(back,dark,.055,.006,.002,x,y,-.21).rotation.z=a+.42
 }
 bake(back)
 const plate=group(engine)
 // Circular machining and engraved sockets on the bridge plate
 const stripe=surface(768),sctx=stripe.getContext('2d')
 sctx.translate(384,384)
 sctx.fillStyle='#333234';sctx.fillRect(-384,-384,768,768)
 for(let i=0;i<32;i++){
  sctx.save();sctx.rotate(i*TAU/32);sctx.translate(0,-230)
  for(let r=12;r<=147;r+=3){
   sctx.strokeStyle=r%2?'#d9dadd38':'#00000055';sctx.beginPath();sctx.arc(0,0,r,0,TAU);sctx.stroke()
  }
  sctx.restore()
 }
 const texture=new T.MeshBasicMaterial({map:dialTexture(stripe),toneMapped:false,side:T.DoubleSide})
 for(let sign of [-1,1]){
  mesh(plate,new T.CircleGeometry(.777,96),texture,0,0,sign===1?.072:.022)
  for(let j=0;j<5;j++)ring(plate,j%2?dark:satin,.64+j*.008,.644+j*.008,sign===1?.075:.018,.005,96)
 }
 cylinder(plate,dark,.837,.046,.047)
 ring(plate,silver,.774,.84,.067,.044)
 ring(plate,gold,.672,.699,.074,.022)
 for(let i=0;i<38;i++){
  const a=i*TAU/38
  cylinder(plate,i%3?silver:gold,.039,.018,.075,.736*Math.sin(a),.736*Math.cos(a),20)
 }
 for(const sign of [-1,1]){
  const bridge=extrude(plate,silver,[[.57,.52],[.08,.71],[-.51,.55],[-.38,.405],[.04,.533],[.51,.381]].map(([x,y])=>[x,y*sign]),.048,-.133)
  for(const x of [-.38,.04,.46]){
   const y=(x===.04?.61:.495)*sign
   cylinder(plate,gold,.055,.029,-.137,x,y,24)
   cylinder(plate,blued,.032,.036,-.141,x,y,20)
   block(plate,silver,.044,.006,.002,x,y,-.16).rotation.z=x*4
  }
 }
 for(let i=0;i<3;i++){
  ring(plate,i===1?gold:silver,.312+i*.009,.318+i*.009,.078,.01,80)
  cylinder(plate,i===1?polished:silver,.133-i*.039,.009,.076+i*.008)
 }
 for(let i=0;i<12;i++){
  const a=TAU*i/12
  const x=Math.cos(a)*.49,y=Math.sin(a)*.49
  cylinder(plate,satin,.04,.021,.083,x,y,20)
  cylinder(plate,i%2?blued:ruby,.023,.026,.089,x,y,20)
 }
 bake(plate)
 const wheels=[
  [0,0,.244,36,-.045],[-.439,.012,.214,32,-.035],[.382,.11,.169,26,-.033],
  [.24,-.30,.157,24,-.025],[-.138,-.385,.183,28,-.025],[-.043,.36,.139,21,-.037],
  [-.33,.319,.12,18,-.02],[.174,.482,.12,19,-.018],[.48,-.188,.143,21,-.029]
 ].map(([x,y,r,n,z],i)=>{
  const g=group(engine,x,y,z)
  gear(g,r,n,i%3===1?silver:gold,dark,polished,ruby)
  return {g,x,y,z,n}
 })
 const cv=surface(1536),tex=dialTexture(cv),surfaceMat=new T.MeshBasicMaterial({map:tex,toneMapped:false})
 cylinder(face,dark,.834,.051,.102)
 mesh(face,new T.CircleGeometry(.836,144),surfaceMat,0,0,.129)
 ring(face,polished,.837,.931,.136,.067)
 ring(face,satin,.878,.947,.111,.051)
 ring(face,polished,.822,.85,.158,.027)
 ring(face,ink,.853,.858,.168,.005)
 for(let i=0;i<12;i++){
  const a=-i*TAU/12
  for(let dx of i===0?[-.034,.034]:[0]){
   const x=-Math.sin(a)*.62+dx,y=Math.cos(a)*.62
   const b=extrude(face,polished,[[-.016,-.047],[.016,-.047],[.021,.05],[-.021,.05]],.015,.139,.004)
   b.position.x=x;b.position.y=y;b.rotation.z=a
   block(face,lume,.014,.059,.01,x,y,.159).rotation.z=a
  }
 }
 bake(face)
 const subs=group(root)
 function addSubs(l){
  for(const o of [...subs.children]){subs.remove(o);o.geometry.dispose()}
  layout(l).forEach(([x,y],i)=>{
   const cx=x*.001672,cy=-y*.001672,a=[2.42,.58,-2.21][i]
   ring(subs,polished,.216,.226,.134,.012,64).position.set(cx,cy,.134)
   block(subs,ink,.013,.202,.006,cx-.072*Math.sin(a),cy+.072*Math.cos(a),.143).rotation.z=a
   cylinder(subs,gold,.027,.012,.15,cx,cy,24)
   cylinder(subs,ink,.012,.009,.159,cx,cy,16)
  })
  bake(subs)
 }
 const hands=group(root)
 function hand(z,len,w,a){
  const h=extrude(hands,polished,[[-w,-.106],[-w,len*.68],[0,len],[w,len*.68],[w,-.106]],.009,z,.003)
  h.rotation.z=a
  const fill=block(hands,lume,w*.81,len*.54,.005,-Math.sin(a)*len*.393,Math.cos(a)*len*.393,z+.014);fill.rotation.z=a
 }
 hand(.172,.464,.037,TAU*1.84/12);hand(.197,.665,.025,-TAU*10/60)
 cylinder(hands,polished,.064,.052,.202);bake(hands)
 const seconds=group(root)
 block(seconds,accent,.012,.94,.012,0,.285,.234)
 ring(seconds,accent,.033,.046,.235,.01,32).position.y=-.172
 cylinder(seconds,polished,.04,.024,.242);cylinder(seconds,blued,.023,.012,.26);bake(seconds)
 const glass=new T.MeshBasicMaterial({transparent:true,opacity:.054,depthWrite:false,color:'#f5fcff'})
 const cover=mesh(root,new T.CircleGeometry(.824,128,0,Math.PI*.81),glass,0,0,.276)
 cover.rotation.z=.044
 let prev='',lastW=0,lastH=0
 function update(opts){
  const key=opts.join('')
  if(prev===key)return
  const prevKey=prev
  prev=key
  const m=palettes[2][opts[2]][1]
  polished.color.set(m);satin.color.set(m)
  if(prevKey[3]!==key[3]){bandTex.image=leather(palettes[3][opts[3]][1]);bandTex.needsUpdate=true}
  if(prevKey[4]!==key[4])addSubs(opts[4])
  if(prevKey.slice(0,3)!==key.slice(0,3)||prevKey[4]!==key[4]){artwork(cv,opts);tex.needsUpdate=true}
 }
 function draw(state){
  const {w,h,p,opts,turn,tilt,zoom,tick}=state
  const {x,y,r,rx,ry,rz,a,b,k}=pose(p,w,h)
  update(opts)
  const ratio=Math.min(devicePixelRatio,2,2048/Math.max(w,h))
  if(lastW!==w||lastH!==h){
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);lastW=w;lastH=h
   cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;cam.updateProjectionMatrix()
  }
  root.position.set(x-w/2,h/2-y,0)
  root.scale.setScalar(r*mix(1,zoom,k))
  root.rotation.set(rx+tilt*k,ry+turn*k,rz,'ZXY')
  const join=ease(p,.39,.585),fold=ease(p,.105,.37)
  caseBand.position.z=.48*(1-join)
  caseBand.rotation.z=.26*(1-join)
  face.position.z=1.44*(1-ease(p,.405,.62))-.3*a*(1-b)
  face.rotation.z=-.34*(1-b)
  back.position.z=-1.32*(1-ease(p,.14,.36))
  engine.position.z=-.57*(1-fold)
  for(let i=0;i<wheels.length;i++){
   const {g,x,y,z,n}=wheels[i],f=1-ease(p,.014+.012*i,.252+.012*i)
   const angle=i*2.4
   g.position.set(x*(1+1.88*f)+.14*f*Math.cos(angle),y*(1+1.68*f)+.12*f*Math.sin(angle),z+f*(i===0?.699:i%3*.262+.25))
   const size=1+.38*f;g.scale.setScalar(size)
   g.rotation.z=(i%2?-1:1)*(p*15+tick*.023)*36/n
   g.rotation.x=f*.28*Math.cos(i)
  }
  const handGap=.155*(1-ease(p,.42,.645))
  subs.position.z=face.position.z;subs.rotation.z=face.rotation.z
  hands.position.z=face.position.z+handGap;hands.rotation.z=face.rotation.z
  seconds.position.z=hands.position.z+handGap*.52
  seconds.rotation.z=-TAU*(34+tick)/60+face.rotation.z
  cover.position.z=.276+seconds.position.z;cover.visible=b>.98
  straps.forEach((g,i)=>{
   const v=1-ease(p,.48+i*.02,.67+i*.014)
   g.visible=v<1;g.position.y=(i?1:-1)*(1.045+v*6.5)
  })
  renderer.render(scene,cam)
 }
 function dispose(){
  const mats=new Set()
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)mats.add(o.material)})
  mats.forEach(m=>{m.map?.dispose();m.dispose()});scene.environment.dispose();renderer.dispose()
 }
 return {draw,dispose}
}
