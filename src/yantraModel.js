import {macroLens} from './yantraOptics'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {surface,artwork,layout,palettes,TAU,pose,ease,mix} from './yantraDial'

import {studio,finish,crystal,mapped as dialTexture,leatherSet,lineLeather} from './yantraFinish'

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
// Duplicate profile edges at the tool breaks. A shared normal across a
// machining step makes two distinct polished surfaces look like one radius.
function cut(g,m,profile,n=160){
 const pts=[]
 for(let i=0;i<profile.length;i++){
  const a=profile[i],b=profile[(i+1)%profile.length]
  for(const t of [.001,.999])pts.push(new T.Vector2(mix(a[0],b[0],t),mix(a[1],b[1],t)))
 }
 pts.push(pts[0].clone())
 const geo=new T.LatheGeometry(pts,n)
 geo.rotateX(Math.PI/2)
 return mesh(g,geo,m)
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
// Curved lugs with a satin face, chamfered shoulder and a recessed spring bar.
// Sweep a changing cross-section along the strap rather than extruding a slab.
function caseLug(parent,sx,sy,polish,satin){
 const rows=[]
 for(let j=0;j<=28;j++){
  const t=j/28,y=.486+.718*t
  const tip=ease(t,.92,1)
  const outer=.896-.269*t+.019*Math.sin(t*3.9)-tip*.014
  const inner=Math.max(.497+.006*t+.009*tip,Math.sqrt(Math.max(0,.924*.924-y*y)))
  const width=outer-inner
  const z=.079-.025*t-.166*t*t-.013*tip
  const base=z-(.214-.097*t*t)
  const bevel=Math.min(width*.27,.033+.013*Math.sin(t*Math.PI))
  const xz=[
   [inner,base+.01],[inner+.01,base],[outer-.019,base],[outer,base+.018],
   [outer,z-.041],[outer-.008,z-.025],[outer-bevel,z-.004],
   [inner+width*.50,z+.003],[inner+.009,z],[inner,z-.012]
  ]
  rows.push(xz.map(([x,h])=>[sx*x,sy*y,h]))
 }
 const strips=rows[0].length
 function ribbon(a,b,mat,cap=false){
  const pts=[],tri=[]
  if(cap){
   pts.push(...rows[rows.length-1].flat())
   for(let i=1;i<strips-1;i++)tri.push(0,i,i+1)
  }else{
   const cols=b-a+1
   for(let j=0;j<rows.length;j++)for(let i=a;i<=b;i++){
    pts.push(...rows[j][i%strips])
    if(j>0&&i>a){
     const p=j*cols+i-a
     tri.push(p-cols-1,p-cols,p,p-cols-1,p,p-1)
    }
   }
  }
  if(sx*sy>0)tri.reverse()
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pts.length/3*2),2))
  geometry.setIndex(tri);geometry.computeVertexNormals()
  mesh(parent,geometry,mat)
 }
 ribbon(0,3,polish);ribbon(3,4,satin);ribbon(4,6,polish)
 ribbon(6,8,satin);ribbon(8,10,polish);ribbon(0,0,satin,true)
}
function gear(g,r,n,mat,pin,hub,stone,index){
 const shape=new T.Shape()
 // Fine teeth with shoulders and a short flat on the tip of each tooth.
 const dedendum=1-2.7/n
 for(let i=0;i<n;i++)for(const [phase,k] of [[0,dedendum],[.114,1-.8/n],[.23,1],[.42,1],[.54,1-.8/n],[.64,dedendum]]){
  const a=(i+phase)*TAU/n
  shape[i+phase===0?'moveTo':'lineTo'](r*k*Math.cos(a),r*k*Math.sin(a))
 }
 shape.closePath()
 const arms=index===0?5:index%2?6:5
 for(let j=0;j<arms;j++){
  const a=j*TAU/arms,b=(j+1)*TAU/arms,path=new T.Path()
  path.absarc(0,0,r*.824,a+.058,b-.058,false)
  path.absarc(0,0,r*.25,b-.164,a+.164,true)
  path.closePath()
  shape.holes.push(path)
 }
 mesh(g,new T.ExtrudeGeometry(shape,{depth:.024,curveSegments:5,bevelSegments:1,bevelSize:.0013,bevelThickness:.0013}),mat,0,0,-.012)
 for(const s of [-1,1]){
  ring(g,hub,r*.835,r*.882,s*.013,.003,64)
  ring(g,hub,r*.212,r*.248,s*.014,.005,32)
 }
 // Each wheel runs on a steel arbor with a smaller coaxial pinion.
 cylinder(g,pin,r*.133,.111,0,0,0,28)
 for(let z of [-.044,.044]){
  cylinder(g,hub,r*.165,.011,z,0,0,28)
  cylinder(g,pin,r*.122,.014,z*1.13,0,0,28)
  mesh(g,new T.SphereGeometry(r*.096,20,10),index%2?pin:stone,0,0,z*1.29).scale.z=.48
  cylinder(g,hub,r*.028,.007,z*1.47,0,0,18)
 }
 for(let j=0;j<12;j++){
  const t=j*TAU/12
  block(g,hub,r*.075,r*.041,.047,r*.145*Math.cos(t),r*.145*Math.sin(t),.021).rotation.z=t
 }
 bake(g)
}

// Balance rim, timing weights, spring collet and the hair-fine spiral.
function balance(g,r,brass,steel,blue,jewel,black){
 ring(g,brass,r*.91,r,.003,.035,108)
 ring(g,steel,r*.957,r*.974,.021,.0025,96)
 ring(g,steel,r*.90,r*.93,-.017,.005,96)
 for(let i=0;i<4;i++){
  const a=i*TAU/4
  const spoke=extrude(g,brass,[[.016,-.013],[r*.916,-.009],[r*.929,.009],[.016,.013]],.011,-.011,.001)
  spoke.rotation.z=a
 }
 for(let i=0;i<12;i++){
  const a=(i+.5)*TAU/12,x=r*.875*Math.cos(a),y=r*.875*Math.sin(a)
  cylinder(g,brass,.014,.021,.007,x,y,16)
  screw(g,x,y,.017,.009,steel,black,1,a-.7)
 }
 const spiral=new T.CatmullRomCurve3(Array.from({length:321},(_,i)=>{
  const a=i*TAU/40,s=r*(.178+.604*i/320)
  return new T.Vector3(s*Math.cos(a),s*Math.sin(a),.025)
 }))
 mesh(g,new T.TubeGeometry(spiral,320,.0028,4,false),blue)
 cylinder(g,steel,.032,.086,0)
 for(let sign of [-1,1]){
  ring(g,brass,.014,.034,sign*.044,.017,32)
  mesh(g,new T.SphereGeometry(.016,24,12),jewel,0,0,sign*.049).scale.z=.6
 }
 bake(g)
}
function strap(g,mat,thread,edge,polished,satin,lining,isTail){
 // Padded raised centre, folded edge, a convex tab that follows the case
 // and individual lengths of saddle stitching under tension.
 const pos=[],uv=[],idx=[],cols=56,rows=56
 function point(x,v,top){
  const w=.497-.049*Math.min(v*1.75,1)
  const roll=Math.sqrt(Math.max(0,1-x*x))
  const fold=Math.sin(Math.min(1,v*19)*Math.PI)
  const raised=.035+.074*roll+.015*fold-.033*ease(Math.abs(x),.62,.85)-.012*Math.exp(-(((Math.abs(x)-.871)/.045)**2))
  const start=Math.sqrt(1.002**2-(x*w)**2)
  const y=mix(start,isTail?4.54:3.68,v)-(isTail?.295*(1-roll)*ease(v,.83,1):0)
  const z=.025-v*.105-v*v*(isTail?1.47:1.09)
  return new T.Vector3(w*x,y,z+(top===1?raised:-.054)*Math.min(1,roll*4)*Math.min(1,(1-v)*35))
 }
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const t=i/cols*TAU,v=j/rows,x=Math.cos(t)
  pos.push(...point(x,v,Math.sin(t)>0?1:-1).toArray())
  uv.push((x+1)*.5,1-v)
  const k=j*(cols+1)+i
  if(i<cols&&j<rows)idx.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 const top=mat.clone(),bottom=lining.clone()
 lineLeather(bottom,isTail)
 if(isTail){
  // Punch the adjustment holes through both surfaces and line their walls.
  const mask=surface(512,1792),c=mask.getContext('2d')
  c.fillStyle='white';c.fillRect(0,0,512,1792)
  c.fillStyle='black'
  for(let i=0;i<6;i++){
   const v=.479+i*.078
   c.beginPath();c.arc(256,v*1792,26,0,TAU);c.fill()
   const ctr=point(0,v,1),b=point(0,v,-1)
   const tube=new T.CylinderGeometry(.046,.047,ctr.z-b.z,24,1,true)
   tube.rotateX(Math.PI/2)
   mesh(g,tube,edge,0,ctr.y,(ctr.z+b.z)/2)
   for(let t of [ctr,b]){
    const piping=mesh(g,new T.TorusGeometry(.047,.006,7,36),edge,0,t.y,t.z)
    piping.rotation.x=-Math.atan((.105+v*2.94)/3.53)
   }
  }
  top.alphaMap=bottom.alphaMap=dialTexture(mask,false)
  top.alphaTest=bottom.alphaTest=.5
 }
 top.customProgramCacheKey=mat.customProgramCacheKey;top.onBeforeCompile=mat.onBeforeCompile
 g.userData.leather=top
 const indices=[[],[]]
 for(let k=0;k<idx.length;k+=6)indices[(k/6)%cols<cols/2?0:1].push(...idx.slice(k,k+6))
 const underside=geo.clone()
 geo.setIndex(indices[0]);underside.setIndex(indices[1])
 mesh(g,geo,top);mesh(g,underside,bottom)
 const sewn=group(g)
 for(const side of [-1,1])for(const top of [-1,1]){
  for(let i=1;i<=(isTail?22:23);i++){
   const a=point(.875*side,(i+.05)/24,top),b=point(.875*side,(i+.93)/24,top)
   const mid=a.clone().lerp(b,.5);mid.z+=top*(.012+.002*Math.sin(i*3.1))
   a.x+=.007*side;b.x-=.005*side
   mesh(sewn,new T.TubeGeometry(new T.QuadraticBezierCurve3(a,mid,b),5,.0068,6,false),thread)
  }
  const seam=new T.CatmullRomCurve3(Array.from({length:30},(_,i)=>point(.964*side,i/29,top)))
  mesh(sewn,new T.TubeGeometry(seam,36,.007,5,false),edge)
 }
 if(isTail){
  for(let i=0;i<10;i++){
   const a=-.88+i*.176
   const pts=[point(a,.952,1),point(a+.07,.952,1),point(a+.15,.952,1)]
   mesh(sewn,new T.TubeGeometry(new T.CatmullRomCurve3(pts),4,.006,5,false),thread)
  }
 }else{
  // Rounded tongue buckle, spring bar and a pair of leather keepers.
  const mount=point(0,1,1),clasp=group(g,0,mount.y,mount.z)
  clasp.rotation.x=-.68
  for(const sign of [-1,1]){
   const arm=mesh(clasp,new RoundedBoxGeometry(.125,.685,.154,3,.043),polished,sign*.504,.247,0)
   arm.rotation.z=-sign*.065
  }
  mesh(clasp,new RoundedBoxGeometry(1.15,.183,.17,3,.048),satin,0,.563,0)
  mesh(clasp,new RoundedBoxGeometry(.073,.675,.071,3,.026),polished,0,.29,.099)
  const axle=cylinder(clasp,polished,.056,1.055,0,0,0,32);axle.geometry.rotateY(Math.PI/2)
  bake(clasp)
  for(const v of [.641,.799]){
   const center=point(0,v,1),keeper=group(g,0,center.y,center.z-.061)
   keeper.rotation.x=-Math.atan((.105+2.18*v)/2.68)
   mesh(keeper,new RoundedBoxGeometry(.981,.171,.227,3,.061),top)
   for(let i of [-1,1])mesh(keeper,new RoundedBoxGeometry(.975,.011,.22,1,.004),edge,0,i*.068,0)
  }
 }
 bake(sewn)
}
function screw(g,x,y,z,r,steel,slot,sign=1,angle=.2){
 const head=group(g,x,y,z)
 head.rotation.x=sign===1?0:Math.PI
 ring(head,slot,r*.75,r*1.13,0,.009,32)
 cylinder(head,steel,r,.011,.004,0,0,32)
 ring(head,steel,r*.73,r,.009,.006,32)
 block(head,slot,r*1.57,r*.18,.0025,0,0,.011).rotation.z=angle
 block(head,steel,r*1.53,r*.036,.002,-Math.sin(angle)*r*.115,Math.cos(angle)*r*.115,.0112).rotation.z=angle
 // Flatten into the parent to batch all screw heads of a plate together.
 head.updateMatrix()
 for(const m of [...head.children]){m.applyMatrix4(head.matrix);g.add(m)}
 g.remove(head)
}
function engraving(radius,lines){
 const c=surface(1536),ctx=c.getContext('2d')
 ctx.translate(768,768);ctx.scale(768/radius,768/radius)
 for(const [str,r,size,start,step] of lines){
  ctx.save();ctx.rotate(start-step*(str.length-1)/2)
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(const ch of str){
   ctx.save();ctx.translate(0,-r);ctx.scale(size/80,size/80)
   ctx.font='600 80px Arial'
   ctx.fillStyle='#fff8d697';ctx.fillText(ch,2,3)
   ctx.fillStyle='#211308e5';ctx.fillText(ch,0,0)
   ctx.restore();ctx.rotate(step)
  }
  ctx.restore()
 }
 return new T.MeshBasicMaterial({map:dialTexture(c),transparent:true,depthWrite:false,toneMapped:false})
}
function stamp(g,r,z,mat,reverse=false){
 const label=mesh(g,new T.CircleGeometry(r,112),mat,0,0,z)
 if(reverse)label.rotation.y=Math.PI
 label.renderOrder=3
}
function oscillatingWeight(engine,satin,gold,dark,steel,jewel){
 const rotor=group(engine,0,0,-.184)
 const shape=new T.Shape()
 shape.moveTo(-.132,.05);shape.quadraticCurveTo(0,.23,.132,.05)
 shape.lineTo(.625,-.105);shape.absarc(0,0,.64,-.166,-Math.PI+.166,true)
 shape.lineTo(-.132,.05);shape.closePath()
 for(let i=0;i<3;i++){
  const a=-2.88+i*.918,b=a+.78,hole=new T.Path()
  hole.absarc(0,0,.454,a,b,false);hole.absarc(0,0,.185,b,a,true)
  hole.closePath();shape.holes.push(hole)
 }
 mesh(rotor,new T.ExtrudeGeometry(shape,{depth:.018,bevelThickness:.005,bevelSize:.005,bevelSegments:2,curveSegments:30}),satin)
 for(const r of [.479,.498,.607,.632]){
  const a=new T.TorusGeometry(r,.004,6,90,2.76)
  mesh(rotor,a,r===.498||r===.607?dark:gold,0,0,-.005).rotation.z=Math.PI+.19
 }
 for(let i=0;i<14;i++){
  const t=i*TAU/14
  cylinder(rotor,steel,.017,.022,-.004,.106*Math.cos(t),.106*Math.sin(t),12)
 }
 ring(rotor,gold,.122,.145,-.009,.029,64)
 cylinder(rotor,dark,.089,.026,-.008)
 cylinder(rotor,steel,.073,.021,-.022)
 ring(rotor,gold,.042,.054,-.034,.006,40)
 ring(rotor,dark,.019,.039,-.035,.014,40)
 mesh(rotor,new T.SphereGeometry(.032,28,14),jewel,0,0,-.038).scale.z=.32
 cylinder(rotor,steel,.008,.007,-.048,0,0,24)
 for(let i=0;i<2;i++){
  const x=(i===0?1:-1)*.512
  screw(rotor,x,-.193,-.006,.026,steel,dark,-1,x*2)
 }
 bake(rotor)
 stamp(rotor,.646,-.007,engraving(.646,[['V Ā Y U    •    Y A N T R A',.553,.048,Math.PI,.074]]),true)
 return rotor
}
export function build(canvas,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.88
 let lens=macroLens(renderer)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(16,1,.1,64)
 cam.position.z=11
 scene.environment=studio();scene.environmentIntensity=.82
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const key=new T.DirectionalLight(0xfff4e6,2.16);key.position.set(-3.5,4.3,7);scene.add(key)
 key.castShadow=true
 const res=innerWidth<820?1024:1536
 key.shadow.mapSize.set(res,res)
 Object.assign(key.shadow.camera,{left:-2,right:2,bottom:-2,top:2,near:.5,far:17})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.00012;key.shadow.normalBias=.002;key.shadow.radius=4.2
 const rim=new T.DirectionalLight(0xd8ecff,1.58);rim.position.set(3,-2,-2);scene.add(rim)
 scene.add(new T.AmbientLight(0xfffaff,.055))
 const metal=(color,roughness=.2,metalness=.997)=>finish(new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide}),roughness>.245?'brushed':'turned')
 const polished=metal('#ebbd79',.066),satin=metal('#f3c78a',.255),silver=metal('#dedde0',.27)
 const striped=finish(new T.MeshStandardMaterial({color:'#e1e0dd',metalness:.963,roughness:.308,side:T.DoubleSide}),'geneva')
 const rotorMetal=finish(new T.MeshStandardMaterial({metalness:.981,roughness:.26,side:T.DoubleSide}),'geneva')
 const gold=metal('#ecaf50',.255),dark=metal('#212128',.34),ink=metal('#0b1519',.26),ruby=new T.MeshStandardMaterial({color:'#a00025',roughness:.105,metalness:.42,emissive:'#430416'}),blued=metal('#17426b',.2,.65)
 const lume=metal('#ffefd1',.32,.2),accent=metal('#e08b37',.19,.69)
 const root=group(scene),caseBand=group(root),face=group(root),back=group(root),engine=group(root)
 const hardware=group(caseBand)
 lathe(hardware,satin,[[.855,-.165],[.965,-.165],[1,-.123],[1.008,-.09],[1.008,.07],[.979,.106],[.855,.106]])
 ring(hardware,polished,.927,1.012,-.103,.032)
 ring(hardware,dark,.86,1.009,.057,.018)
 cut(hardware,polished,[[.869,.066],[.981,.066],[1.002,.078],[1.002,.092],[.993,.101],[.984,.104],[.949,.131],[.87,.131]])
 ring(hardware,dark,.947,.985,.105,.006)
 ring(hardware,polished,.975,1.008,-.062,.012)
 ring(hardware,satin,.953,.986,.113,.009)
 // A turned border and fine reeding under the bezel.
 const flutePositions=[],indices=[]
 for(let j=0;j<220;j++){
  for(const [fraction,d] of [[0,1.001],[.22,1.008],[.57,1.008],[.85,1.001]]){
   const a=TAU*(j+fraction)/220
   flutePositions.push(Math.cos(a)*d,Math.sin(a)*d,.073,Math.cos(a)*d,Math.sin(a)*d,.099)
   const k=flutePositions.length/3-2,v=(k+2)%1760
   indices.push(k,v,k+1,k+1,v,v+1)
  }
 }
 const knurl=new T.BufferGeometry()
 knurl.setAttribute('position',new T.Float32BufferAttribute(flutePositions,3))
 knurl.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(3520),2))
 knurl.setIndex(indices)
 const ridges=knurl.toNonIndexed()
 ridges.computeVertexNormals();knurl.dispose()
 mesh(hardware,ridges,polished)
 ring(hardware,ink,.836,.871,.112,.046)
 // Curved lugs and end links
 for(let i of [-1,1])for(let j of [-1,1]){
  caseLug(hardware,i,j,polished,satin)
  const mount=group(hardware,i*.658,j*1.096,-.123)
  mount.rotation.y=i*Math.PI/2;mount.rotation.z=j*.06;mount.rotation.x=-j*.42
  ring(mount,ink,.022,.031,.004,.006,40)
  cylinder(mount,polished,.021,.01,.001,0,0,32)
  cylinder(mount,dark,.012,.006,.005,0,0,32)
  bake(mount)
  const bar=cylinder(hardware,silver,.032,.101,-.111,.54*i,j*1.102,24)
  bar.geometry.rotateY(Math.PI/2)
 }
 for(const s of [-1,1]){
  const button=group(caseBand,.936,s*.346,0);button.rotation.y=Math.PI/2;button.rotation.x=-s*.33
  cylinder(button,satin,.072,.12,.051)
  ring(button,polished,.067,.086,.055,.051)
  ring(button,dark,.065,.078,.089,.016)
  cylinder(button,polished,.092,.047,.125)
  ring(button,polished,.051,.092,.148,.017)
  cylinder(button,satin,.063,.007,.154)
  ring(button,ink,.061,.065,.156,.004)
  bake(button)
 }
 const crown=group(caseBand,.989,0,0);crown.rotation.y=Math.PI/2
 cylinder(crown,dark,.104,.093,.018)
 ring(crown,polished,.087,.123,.027,.032)
 cylinder(crown,polished,.141,.156,.123)
 cylinder(crown,satin,.13,.008,.204)
 ring(crown,polished,.077,.102,.21,.012)
 cylinder(crown,ink,.069,.011,.213)
 for(let j=0;j<52;j++){
  const a=j*TAU/52
  const flute=cylinder(crown,satin,.0076,.119,.123,.143*Math.cos(a),.143*Math.sin(a),8)
  flute.rotation.z=a
 }
 for(const q of [-1,1])extrude(crown,polished,[[0,-.038],[q*.048,.032],[q*.024,.022]],.004,.22,.001)
 ring(crown,satin,.118,.15,.182,.021,64)
 ring(crown,satin,.117,.15,.063,.022,64)
 bake(crown);bake(hardware)
 const band=leatherSet(),thread=new T.MeshStandardMaterial({color:'#a27d58',roughness:.67}),edge=metal('#1b0e09',.47,.1)
 const lining=new T.MeshStandardMaterial({color:'#925d3e',roughness:.68,bumpMap:band.bumpMap,bumpScale:.002,side:T.DoubleSide})
 const straps=[-1,1].map(i=>{
  const g=group(root,0,0,-.078);if(i<0)g.rotation.z=Math.PI
  strap(g,band,thread,edge,polished,satin,lining,i<0)
  return g
 })
 // Exhibition back, blackened rotor plate, bearing races and blued screws
 ring(back,satin,.717,.963,-.159,.07)
 ring(back,polished,.71,.766,-.196,.029)
 ring(back,polished,.875,.949,-.19,.02)
 ring(back,dark,.689,.721,-.152,.071)
 for(let j=0;j<6;j++){
  const a=j*TAU/6+Math.PI/6,x=Math.sin(a)*.82,y=Math.cos(a)*.82
  screw(back,x,y,-.195,.029,silver,dark,-1,a+.42)
 }
 ring(back,ink,.760,.768,-.197,.006)
 ring(back,ink,.874,.882,-.197,.006)
 bake(back)
 const legends=Array.from({length:6},(_,i)=>[['V Ā Y U','CAL. 01','BENGALURU','AUTOMATIC','YANTRA','40 MM'][i],.822,.044,i*TAU/6,.064])
 stamp(back,.89,-.201,engraving(.89,legends),true)
 stamp(back,.89,-.121,engraving(.89,legends))
 const rearGlass=crystal(.714,.67);back.add(rearGlass);rearGlass.position.z=-.278;rearGlass.rotation.y=Math.PI
 const rotor=oscillatingWeight(engine,rotorMetal,polished,dark,silver,ruby)
 const plate=group(engine)
 // Circular machining and engraved sockets on the bridge plate
 const stripe=surface(768),sctx=stripe.getContext('2d')
 sctx.translate(384,384)
 sctx.fillStyle='#65636a';sctx.fillRect(-384,-384,768,768)
 for(let i=0;i<32;i++){
  sctx.save();sctx.rotate(i*TAU/32);sctx.translate(0,-230)
  for(let r=12;r<=147;r+=3){
   sctx.strokeStyle=r%2?'#d9dadd38':'#00000055';sctx.beginPath();sctx.arc(0,0,r,0,TAU);sctx.stroke()
  }
  sctx.restore()
 }
 const texture=finish(new T.MeshStandardMaterial({map:dialTexture(stripe),metalness:.56,roughness:.32,side:T.DoubleSide}),'turned')
 for(let sign of [-1,1]){
  mesh(plate,new T.CircleGeometry(.777,96),texture,0,0,sign===1?.072:.022)
  for(let j=0;j<5;j++)ring(plate,j%2?dark:satin,.64+j*.008,.644+j*.008,sign===1?.075:.018,.005,96)
 }
 cylinder(plate,dark,.837,.046,.047)
 ring(plate,silver,.774,.84,.067,.044)
 ring(plate,gold,.672,.699,.074,.022)
 // Shoulders, countersinks and blued fasteners along the movement spacer.
 ring(plate,silver,.706,.764,.075,.011)
 for(let i=0;i<16;i++){
  const a=i*TAU/16,x=.737*Math.sin(a),y=.737*Math.cos(a)
  if(i%2)screw(plate,x,y,.082,.022,blued,ink,1,a+.41)
  else ring(plate,dark,.012,.022,.082,.007,28).position.set(x,y,.082)
 }
 for(let i=0;i<3;i++){
  const a=i*TAU/3
  const bridge=extrude(plate,striped,[[.04,.12],[.13,.06],[.50,.171],[.58,.155],[.627,.202],[.531,.317],[.382,.287],[.32,.213],[.17,.172]],.012,.077,.004)
  bridge.rotation.z=a
  for(const [u,v,r] of [[.527,.236,.033],[.391,.216,.022],[.121,.121,.024]]){
   const x=u*Math.cos(a)-v*Math.sin(a),y=u*Math.sin(a)+v*Math.cos(a)
   screw(plate,x,y,.092,r,blued,ink,1,a+v*4)
  }
 }
 for(let i=0;i<9;i++){
  const a=i*TAU/9
  const px=.548*Math.sin(a),py=.548*Math.cos(a)
  ring(plate,silver,.082,.096,-.001,.01,48).position.set(px,py,-.001)
  ring(plate,dark,.073,.08,-.002,.009,48).position.set(px,py,-.002)
 }
 for(const sign of [-1,1]){
  extrude(plate,striped,[[.57,.52],[.08,.71],[-.51,.55],[-.38,.405],[.04,.533],[.51,.381]].map(([x,y])=>[x,y*sign]),.048,-.133)
  for(const x of [-.38,.04,.46]){
   const y=(x===.04?.61:.495)*sign
   cylinder(plate,gold,.055,.029,-.137,x,y,24)
   screw(plate,x,y,-.153,.033,blued,ink,-1,x*4)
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
 // A skeletonised motion-work bridge sits between the dial and the train.
 // Three cutouts leave the central pinion and the outer ratchet teeth visible.
 const carrier=group(root)
 ring(carrier,striped,.52,.619,.061,.024,128)
 cut(carrier,polished,[[.511,.052],[.535,.052],[.54,.066],[.532,.078],[.513,.078]])
 ring(carrier,dark,.598,.61,.073,.007)
 ring(carrier,gold,.62,.632,.066,.012)
 ring(carrier,striped,.097,.158,.065,.029,96)
 ring(carrier,polished,.093,.108,.079,.009,64)
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.35
  const wing=extrude(carrier,striped,[[.115,-.057],[.29,-.028],[.50,-.061],[.538,-.098],[.55,.137],[.472,.084],[.298,.045],[.119,.064]],.021,.053,.005)
  wing.rotation.z=a
  for(const r of [.316,.555]){
   const x=r*Math.cos(a),y=r*Math.sin(a)
   ring(carrier,polished,.024,.044,.079,.01,36).position.set(x,y,.079)
   if(r>.5)screw(carrier,x,y,.08,.032,blued,ink,1,a+.38)
   else{
    cylinder(carrier,gold,.026,.016,.082,x,y,24)
    mesh(carrier,new T.SphereGeometry(.018,24,10),ruby,x,y,.091).scale.z=.44
   }
  }
 }
 for(let j=0;j<90;j++){
  const a=j*TAU/90
  block(carrier,gold,.013,.024,.012,.637*Math.sin(a),.637*Math.cos(a),.063).rotation.z=-a
 }
 bake(carrier)
 // Jewel seats carried by the train bridges above the wheels.
 const links=[
  [[-.43,-.51],[-.395,-.376],[-.22,-.37],[-.14,-.33],[.019,-.394],[.20,-.249],[.271,-.25],[.416,-.469],[.378,-.535],[.204,-.36],[.006,-.48],[-.146,-.433],[-.35,-.469]],
  [[.586,.3],[.452,.149],[.346,.146],[.331,.07],[.412,.04],[.431,-.165],[.395,-.312],[.473,-.407],[.537,-.214],[.493,.039],[.639,.18]],
  [[-.429,.489],[-.381,.303],[-.316,.26],[-.239,.322],[-.096,.304],[-.017,.319],[.163,.431],[.36,.418],[.424,.506],[.165,.521],[-.048,.397],[-.299,.406],[-.352,.534]]
 ]
 for(const pts of links)extrude(plate,striped,pts,.015,-.119,.006)
 for(const [x,y] of [[.24,-.3],[-.138,-.385],[.382,.11],[.48,-.188],[-.043,.36],[-.33,.319],[.174,.482]]){
  cylinder(plate,gold,.042,.021,-.119,x,y,36)
  ring(plate,polished,.022,.039,-.131,.006,32).position.set(x,y,-.131)
  cylinder(plate,dark,.022,.011,-.129,x,y,28)
  mesh(plate,new T.SphereGeometry(.017,16,8),ruby,x,y,-.133).scale.z=.51
  cylinder(plate,silver,.005,.009,-.141,x,y,16)
 }
 bake(plate)
 const wheels=[
  [0,0,.244,36,-.045],[-.455,.012,.201,32,-.035],[.382,.11,.169,26,-.033],
  [.24,-.30,.157,24,-.025],[-.138,-.385,.183,28,-.025],[-.043,.36,.139,21,-.037],
  [-.33,.319,.12,18,-.02],[.174,.482,.12,19,-.018],[.48,-.188,.143,21,-.029]
 ].map(([x,y,r,n,z],i)=>{
  const g=group(engine,x,y,z)
  const teeth=Math.round(n*1.59)
  if(i===1)balance(g,r,gold,silver,blued,ruby,dark)
  else gear(g,r,teeth,i%3===1?silver:gold,dark,i%3?polished:silver,ruby,i)
  return {g,x,y,z,n:teeth}
 })
 const cv=surface(2048),tex=dialTexture(cv),surfaceMat=finish(new T.MeshStandardMaterial({map:tex,metalness:.29,roughness:.48,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.14}),'enamel')
 const register=finish(new T.MeshStandardMaterial({map:tex,metalness:.34,roughness:.45,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.16}),'register')
 cylinder(face,dark,.834,.03,.098)
 // Apertures, lowered registers and chapter scales share the same dial print.
 function dialPlate(layoutId){
  const outline=new T.Shape()
  outline.absarc(0,0,.836,0,TAU,false)
  for(const [x,y] of layout(layoutId)){
   const cut=new T.Path()
   cut.absarc(x*.001672,-y*.001672,.215,0,TAU,true);outline.holes.push(cut)
  }
  const geometry=new T.ShapeGeometry(outline,72)
  const uv=geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/1.672+.5,uv.getY(i)/1.672+.5)
  return geometry
 }
 const dial=mesh(root,dialPlate(0),surfaceMat)
 cut(face,polished,[[.836,.10],[.917,.10],[.95,.128],[.951,.151],[.927,.18],[.87,.18],[.837,.155]])
 ring(face,dark,.943,.949,.15,.004)
 ring(face,satin,.878,.947,.111,.051)
 ring(face,polished,.822,.85,.158,.027)
 ring(face,ink,.853,.858,.168,.005)
 lathe(face,satin,[[.838,.125],[.867,.128],[.855,.206],[.827,.215],[.808,.174],[.804,.14]])
 ring(face,polished,.824,.862,.214,.012)
 ring(face,dark,.858,.87,.199,.017)
 cut(face,polished,[[.855,.159],[.938,.159],[.938,.17],[.917,.19],[.89,.203],[.867,.206],[.86,.199]])
 ring(face,satin,.873,.893,.204,.005)
 ring(face,ink,.89,.893,.206,.003)
 // Raised two-piece marque with a burnished facet along each edge.
 for(const sign of [-1,1])extrude(face,polished,[[0,.442],[sign*.059,.507],[sign*.027,.498]],.006,.131,.0018)
 for(let i=0;i<12;i++){
  const a=-i*TAU/12
  for(let dx of i===0?[-.034,.034]:[0]){
   const x=-Math.sin(a)*.622+dx,y=Math.cos(a)*.622
   const base=extrude(face,dark,[[-.02,-.057],[.02,-.057],[.028,.05],[-.028,.05]],.003,.131,.001)
   base.position.set(x,y,.131);base.rotation.z=a
   const b=extrude(face,polished,[[-.014,-.05],[.014,-.05],[.02,.045],[-.02,.045]],.012,.139,.007)
   b.position.x=x;b.position.y=y;b.rotation.z=a
   block(face,ink,.019,.077,.003,x,y,.157).rotation.z=a
   block(face,lume,.013,.069,.004,x,y,.159).rotation.z=a
   block(face,polished,.028,.009,.003,x-Math.sin(a)*.042,y+Math.cos(a)*.042,.158).rotation.z=a
  }
 }
 bake(face)
 const subs=group(root),pointers=[]
 function addSubs(l){
  for(const o of [...subs.children])if(o.isMesh){subs.remove(o);o.geometry.dispose()}
  dial.geometry.dispose();dial.geometry=dialPlate(l)
  for(const o of pointers){o.traverse(m=>m.geometry?.dispose());subs.remove(o)}
  pointers.length=0
  layout(l).forEach(([x,y,n],i)=>{
   const cx=x*.001672,cy=-y*.001672,a=[2.42,.58,-2.21][i]
   const inset=new T.CircleGeometry(.217,80),uv=inset.attributes.uv,pos=inset.attributes.position
   for(let j=0;j<uv.count;j++)uv.setXY(j,(cx+pos.getX(j))/1.672+.5,(cy+pos.getY(j))/1.672+.5)
   mesh(subs,inset,register,cx,cy,.115)
   // Fine polished steps between the printed scale and the engine-turned well.
   ring(subs,polished,.100,.106,.116,.003,72).position.set(cx,cy,.116)
   ring(subs,satin,.197,.201,.1165,.004,80).position.set(cx,cy,.1165)
   lathe(subs,polished,[[.206,.114],[.219,.114],[.224,.129],[.218,.136],[.211,.134]],0,80).position.set(cx,cy,0)
   ring(subs,dark,.205,.208,.119,.008,80).position.set(cx,cy,.119)
   const g=group(subs,cx,cy,0)
   g.userData={a,n};pointers.push(g)
   extrude(g,blued,[[-.007,-.036],[-.012,-.052],[.012,-.052],[.007,-.036],[.005,.144],[0,.188],[-.005,.144]],.005,.133,.0015)
   cylinder(g,polished,.024,.012,.145,0,0,32)
   cylinder(g,ink,.013,.009,.153,0,0,24)
   cylinder(g,silver,.006,.005,.158,0,0,24)
   bake(g)
  })
  bake(subs);subs.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 }
 const hands=group(root)
 function hand(z,len,w){
  const pivot=group(hands,0,0,z)
  const geo=new T.BufferGeometry()
  const points=[[-w*.45,-.049,0],[-w,.105,0],[-w*.64,len*.72,0],[0,len,0],[w*.64,len*.72,0],[w,.105,0],[w*.45,-.049,0],[0,-.049,.009],[0,.105,.017],[0,len*.72,.012]]
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
  geo.setIndex([0,7,1,7,8,1,1,8,2,8,9,2,2,9,3,7,6,5,7,5,8,8,5,4,8,4,9,9,4,3])
  const facets=geo.toNonIndexed();facets.computeVertexNormals()
  mesh(pivot,facets,polished);geo.dispose()
  extrude(pivot,polished,points.slice(0,7),.008,-.009,.001)
  extrude(pivot,lume,[[-w*.275,.119],[w*.275,.119],[w*.19,len*.66],[0,len*.80],[-w*.19,len*.66]],.002,.017,.001)
  cylinder(pivot,polished,.064,.015,.005)
  return pivot
 }
 const hours=hand(.177,.47,.041),minutes=hand(.206,.72,.029)
 const seconds=group(root)

 extrude(seconds,accent,[[-.004,-.141],[.004,-.141],[.003,.701],[0,.78],[-.003,.701]],.005,.237,.0008)
 ring(seconds,polished,.032,.036,.239,.007,48).position.y=-.164
 ring(seconds,accent,.023,.035,.239,.008,40).position.y=-.164
 cylinder(seconds,polished,.042,.016,.244)
 ring(seconds,polished,.022,.04,.254,.007,56)
 cylinder(seconds,ink,.024,.006,.256)
 mesh(seconds,new T.SphereGeometry(.016,32,16),blued,0,0,.258).scale.z=.38
 bake(seconds)
 const cover=crystal(.837,1)
 root.add(cover)
 const glassEdge=group(root)
 ring(glassEdge,polished,.824,.841,0,.019)
 ring(glassEdge,ink,.819,.825,0,.011)
 ring(glassEdge,new T.MeshBasicMaterial({transparent:true,opacity:.23,depthWrite:false,color:'#82b0cd'}),.819,.829,-.048,.09)
 root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true})
 let prev='',lastW=0,lastH=0
 function update(opts){
  const key=opts.join('')
  if(prev===key)return
  const prevKey=prev
  prev=key
  const m=palettes[2][opts[2]][1]
  polished.color.set(m);satin.color.set(m).multiplyScalar(.85);rotorMetal.color.set(m)
  if(prevKey[3]!==key[3])for(const strap of straps)strap.userData.leather.color.set(palettes[3][opts[3]][1]).multiplyScalar(1.57)
  if(prevKey[4]!==key[4])addSubs(opts[4])
  if(prevKey.slice(0,3)!==key.slice(0,3)||prevKey[4]!==key[4]){artwork(cv,opts);tex.needsUpdate=true}
 }
 function draw(state){
  const {w,h,p,opts,turn,tilt,zoom,tick,photo,light=0}=state
  const {x,y,r,rx,ry,rz,a,b,k,compact}=pose(p,w,h)
  update(opts)
  // Bound the multisampled target on high-density and ultrawide displays.
  const ratio=photo?1:Math.min(Math.max(devicePixelRatio,1.3),2,2304/Math.max(w,h),Math.sqrt(2450000/(w*h)))
  scene.environmentRotation.set(.038*light,-.173*light,.035*light)
  key.position.set(-3.5+1.15*light,4.3+.36*light,7)
  if(lastW!==w||lastH!==h||renderer.getPixelRatio()!==ratio){
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);lastW=w;lastH=h
  }
  const complete=zoom<=.4
  const extent=complete?Math.min(r*.4,h*(compact?.038:.077)):r*zoom
  const scale=photo?(complete?121:432):mix(r,extent,k)
  const dx=photo?w/2:x,dy=photo?h/2:y-(complete?h*(compact?.022:.045)*k:0)
  // Shift the film window rather than moving the object sideways in the lens.
  cam.position.z=11+2.5*(1-a)
  cam.fov=2*Math.atan(h/(2*scale*cam.position.z))*180/Math.PI
  cam.setViewOffset(w,h,w*.5-dx,h*.5-dy,w,h)
  root.rotation.set(rx+tilt*k,ry+turn*k,rz,'ZXY')
  const join=ease(p,.19,.348),fold=ease(p,.105,.37)
  caseBand.position.z=.36*(1-join)
  caseBand.rotation.z=.26*(1-join)
  face.position.z=1.305*(1-ease(p,.194,.545))
  face.rotation.z=-.34*(1-b)
  back.position.z=-1.32*(1-ease(p,.14,.36))
  engine.position.z=-.69*(1-fold)-.024*fold
  carrier.position.z=-.02-.24*(1-ease(p,.14,.36))
  carrier.rotation.z=.94*(1-ease(p,.13,.392))
  for(let i=0;i<wheels.length;i++){
   const {g,x,y,z,n}=wheels[i],f=1-ease(p,.014+.012*i,.252+.012*i)
   const angle=i*2.4
   g.position.set(x*(1+1.88*f)+.14*f*Math.cos(angle),y*(1+1.68*f)+.12*f*Math.sin(angle)+(i===1?.135*f:0),z+f*(i===0?.859:i%3*.262+.25))
   const size=1+(i===1?.64:.38)*f;g.scale.setScalar(size)
   g.rotation.z=i===1?Math.sin(p*43+tick*12.56637)*1.23:(i%2?-1:1)*(p*15+tick*.023)*58/n
   g.rotation.x=f*(i===1?.36:.28*Math.cos(i))
  }
  const handGap=.003*(1-ease(p,.305,.594))
  dial.position.z=face.position.z+.129;dial.rotation.z=face.rotation.z
  for(const point of pointers){
   const {a,n}=point.userData
   point.rotation.z=a-tick*TAU/(n===60?60:n===30?1800:86400)
  }
  hours.rotation.z=TAU*(1.858-tick/3600)/12
  minutes.rotation.z=-TAU*(8.54+tick/60)/60
  subs.position.z=face.position.z;subs.rotation.z=face.rotation.z
  hands.position.z=face.position.z+handGap;hands.rotation.z=face.rotation.z
  seconds.position.z=hands.position.z+handGap*.52
  seconds.rotation.z=-TAU*(37.4+Math.floor(tick*6)/6)/60+face.rotation.z
  cover.position.z=.271+seconds.position.z
  glassEdge.position.z=cover.position.z
  cover.visible=glassEdge.visible=true
  glassEdge.scale.z=.84
  straps.forEach((g,i)=>{
   const v=1-ease(p,.558+i*.011,.673+i*.013)
   g.visible=v<1;g.position.y=(i?1:-1)*v*4.95
  })
  rotor.rotation.z=.57*Math.sin(p*10.2)+turn*k*.79+.23*Math.sin(tilt*k*3)
  // The simple crystal shader remains available on GPUs without HDR targets.
  const fine=lens&&canvas.width*canvas.height<=4300000
  cover.visible=!fine;rearGlass.visible=!fine||a<.84
  if(fine){
   if(lens.draw(scene,cam,root,cover,rearGlass,scale*ratio,1-a,.04*Math.sin(9*p)+light*.146))return
   lens.dispose();lens=null
   cover.visible=rearGlass.visible=true
  }
  renderer.render(scene,cam)
 }
 function dispose(){
  lens?.dispose()
  const mats=new Set()
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)mats.add(o.material)})
  mats.forEach(m=>{m.map?.dispose();m.bumpMap?.dispose();m.alphaMap?.dispose();m.dispose()});band.dispose();lining.dispose();scene.environment.dispose();key.shadow.dispose();renderer.dispose()
 }
 return {draw,dispose}
}
