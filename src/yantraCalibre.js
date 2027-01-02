import * as T from 'three'
import { TAU, surface, ease } from './yantraDial'
import { mapped, finish, crystal } from './yantraFinish'

// A separate rear coordinate system keeps the printing, countersinks and train
// right-reading from the exhibition side. One unit is 20 mm on the watch.
export function calibre(engine,back,tools,alloy){
 const {group,mesh,ring,cut,cylinder,bake}=tools
 const {polished,satin,silver,gold,ink,blued}=alloy
 const movement=group(engine),bezel=group(back)
 movement.rotation.y=bezel.rotation.y=Math.PI
 const plate=group(movement),bridges=group(movement),rotor=group(movement)
 const finishMetal=(color,roughness,style)=>finish(new T.MeshStandardMaterial({
   color,roughness,metalness:.96,side:T.DoubleSide
 }),style)
 const nickel=finishMetal('#d7d5cd',.29,'geneva')
 const anglage=finishMetal('#eef2f7',.105,'turned')
 const ruthenium=finishMetal('#626167',.28,'turned')
 const brass=finishMetal('#f1be64',.21,'turned')
 const mass=finishMetal('#dfb778',.28,'rotor')
 const annulus=finishMetal('#efc992',.25,'circular')
 const garnet=new T.MeshStandardMaterial({color:'#930535',emissive:'#240719',metalness:.32,roughness:.13})
 const bearing=new T.MeshStandardMaterial({color:'#29282a',metalness:.56,roughness:.43})
 const dot=(g,m,x,y,r,z,d=.008,n=32)=>cylinder(g,m,r,d,z,x,y,n)
 const rim=(g,m,x,y,r,R,z,d=.006,n=40)=>ring(g,m,r,R,z,d,n).position.set(x,y,z)
 const ball=(g,m,x,y,r,z,k=1)=>{mesh(g,new T.SphereGeometry(r,16,10),m,x,y,z).scale.z=k}
 const wire=(g,m,pts,width)=>mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(12,pts.length),width,5,false),m)
 function mill(g,m,path,z,d,b=.003,steps=16){
  return mesh(g,new T.ExtrudeGeometry(path,{depth:d,curveSegments:steps,bevelEnabled:b>0,bevelSegments:2,bevelThickness:b,bevelSize:b}),m,0,0,z)
 }
 function arc(g,m,r,R,lo,hi,z,d,b=.0015){
  const path=new T.Shape()
  path.absarc(0,0,R,lo,hi,false)
  path.absarc(0,0,r,hi,lo,true)
  path.closePath()
  return mill(g,m,path,z,d,b,54)
 }
 // Split head halves leave an actual tool slot with a dark, recessed floor.
 function screw(g,x,y,r,z,angle,blue=false){
  const m=blue?blued:anglage
  rim(g,anglage,x,y,r*1.01,r*1.33,z,.006,24)
  dot(g,bearing,x,y,r*1.13,z+.002,.006,24)
  for(const a of [angle,angle+Math.PI]){
   const cap=new T.Shape()
   cap.absarc(0,0,r*.915,a+.132,a+Math.PI-.132,false);cap.closePath()
   mill(g,m,cap,z+.005,.004,r*.055,8).position.set(x,y,z+.005)
  }
 }
 function jewel(g,x,y,r,z){
  dot(g,bearing,x,y,r*1.45,z,.007)
  rim(g,brass,x,y,r*.86,r*1.34,z+.004,.009)
  rim(g,polished,x,y,r*.83,r*1.0,z+.008,.004)
  ball(g,garnet,x,y,.89*r,z+.01,.38)
  rim(g,ink,x,y,.13*r,.32*r,z+.017,.003,20)
  dot(g,anglage,x,y,r*.15,z+.019,.004,16)
 }
 // Transparent foil is clipped to the engraved annulus. The depth buffer
 // masks it under the screws and under any bridge or weight above it.
 function lettering(g,R,z,lines){
  const cv=surface(1536),c=cv.getContext('2d')
  c.translate(768,768);c.scale(768/R,768/R)
  for(const [text,r,size,angle,step,serif=false] of lines){
   c.save()
   const sign=step<0?-1:1
   c.rotate(angle-step*(text.length-1)/2)
   c.textAlign='center';c.textBaseline='middle'
   for(const ch of text){
    c.save();c.translate(0,-r);c.rotate(sign<0?Math.PI:0)
    c.scale(size/90,size/90)
    c.font=serif?'bold 90px Georgia,serif':'600 90px Arial,sans-serif'
    c.fillStyle='rgba(255,245,210,.82)';c.fillText(ch,1,3)
    c.fillStyle='rgba(29,19,13,.94)';c.fillText(ch,0,0)
    c.restore();c.rotate(step)
   }
   c.restore()
  }
  const mat=new T.MeshBasicMaterial({map:mapped(cv),transparent:true,depthWrite:false,toneMapped:false})
  const print=mesh(g,new T.RingGeometry(Math.min(...lines.map(l=>l[1]-l[2])),R,144),mat,0,0,z)
  print.renderOrder=3
 }
 // Tongue, gasket, raised crystal seat and machined rear retaining ring.
 cut(bezel,satin,[[.712,.144],[.939,.144],[.972,.17],[.97,.19],[.941,.218],[.901,.234],[.715,.234]])
 cut(bezel,polished,[[.889,.223],[.965,.18],[.966,.20],[.942,.225],[.922,.237],[.896,.246]])
 ring(bezel,ink,.894,.903,.24,.005)
 cut(bezel,annulus,[[.766,.213],[.895,.213],[.895,.24],[.888,.246],[.779,.246],[.766,.238]])
 cut(bezel,polished,[[.729,.222],[.775,.222],[.78,.247],[.763,.259],[.736,.259],[.729,.25]])
 ring(bezel,ink,.717,.734,.242,.024)
 cut(bezel,polished,[[.697,.146],[.738,.146],[.729,.251],[.719,.255],[.712,.239],[.699,.214]])
 ring(bezel,ruthenium,.682,.699,.158,.036)
 ring(bezel,polished,.674,.689,.174,.013)
 // The inward face remains visible in the exploded view.
 ring(bezel,polished,.764,.932,.143,.007)
 ring(bezel,annulus,.778,.917,.138,.007)
 ring(bezel,ruthenium,.793,.798,.133,.004)
 ring(bezel,satin,.893,.907,.132,.005)
 for(let j=0;j<6;j++){
  const a=(j+.5)*TAU/6
  dot(bezel,bearing,.844*Math.sin(a),.844*Math.cos(a),.028,.132,.006)
  rim(bezel,silver,.844*Math.sin(a),.844*Math.cos(a),.018,.029,.128,.005)
  screw(bezel,.836*Math.sin(a),.836*Math.cos(a),.026,.246,a+Math.sin(9*j))
 }
 bake(bezel)
 const legends=['VĀYU','YANTRA  01','BENGALURU','AUTOMATIC','40 MM','Nº  0001']
 lettering(bezel,.906,.249,legends.map((text,i)=>[text,.836,i===0?.054:.036,i*TAU/6,(i>1&&i<5?-1:1)*(i===0?.083:.047),i===0]))
 const rearGlass=crystal(.718,.83)
 back.add(rearGlass);rearGlass.rotation.y=Math.PI;rearGlass.position.z=-.254

 // Perlage under the wheel train. Overlapping circles mask each previous row.
 const cv=surface(1024),c=cv.getContext('2d')
 c.fillStyle='#565458';c.fillRect(0,0,1024,1024)
 for(let row=0;row<31;row++)for(let j=0;j<31;j++){
  c.save();c.translate(j*35+(row%2)*18-16,row*35)
  const grad=c.createConicGradient(.4+row*.13,0,0)
  ;['#66666b','#c3c1bb','#595a5d','#adacaf','#66666b'].forEach((v,i)=>grad.addColorStop(i/4,v))
  c.fillStyle=grad;c.beginPath();c.arc(0,0,28,0,TAU);c.fill()
  for(let k=3;k<28;k+=3){
   c.strokeStyle='#34313555';c.beginPath();c.arc(0,0,k,0,TAU);c.stroke()
  }
  c.restore()
 }
 const stipple=new T.MeshStandardMaterial({map:mapped(cv),roughness:.38,metalness:.79})
 mesh(plate,new T.CircleGeometry(.696,128),stipple,0,0,-.012)
 ring(plate,nickel,.661,.757,.043,.115,128)
 ring(plate,ruthenium,.649,.673,.026,.068)
 for(let j=0;j<6;j++){
  const a=j*TAU/6
  screw(plate,.689*Math.sin(a),.689*Math.cos(a),.016,.101,a+.64,true)
 }
 bake(plate)

 // Each centre is measured from the pitch circles of the two meshing wheels.
 // The teeth land in opposing gaps, including when the scroll runs backwards.
 const pitch=.0038
 const train=[]
 function wheel(n,parent,dir,x,y,solid=false){
  const prev=train[parent]
  const r=pitch*n
  if(prev){
   x=prev.x+(prev.r+r)*Math.cos(dir)
   y=prev.y+(prev.r+r)*Math.sin(dir)
  }
  const groupWheel=group(movement,x,y,0)
  const form=new T.Shape()
  for(let i=0;i<n;i++){
   for(const [offset,add] of [[-.5,-1.08],[-.32,-1.08],[-.165,.77],[-.08,.96],[.08,.96],[.165,.77],[.32,-1.08]]){
    const a=(i+offset)*TAU/n,R=r+pitch*add
    form[!i&&offset===-.5?'moveTo':'lineTo'](R*Math.cos(a),R*Math.sin(a))
   }
  }
  form.closePath()
  if(!solid)for(let j=0;j<5;j++){
   const a=j*TAU/5,b=(j+1)*TAU/5,path=new T.Path()
   path.absarc(0,0,r*.811,a+.061,b-.061,false)
   path.absarc(0,0,r*.295,b-.16,a+.16,true)
   path.closePath();form.holes.push(path)
  }
  mill(groupWheel,solid?ruthenium:brass,form,.034,.014,.00078,6)
  ring(groupWheel,solid?anglage:gold,r*.808,r*.884,.05,.004,64)
  if(solid){
   dot(groupWheel,n>30?silver:brass,0,0,r*.813,.047,.011,72)
   for(let j=1;j<=4;j++)ring(groupWheel,j%2?anglage:ruthenium,r*(.78-j*.027),r*(.786-j*.027),.053,.002,68)
   screw(groupWheel,0,0,.026,.055,dir-.3,true)
  }else{
   rim(groupWheel,anglage,0,0,r*.206,r*.261,.051)
   dot(groupWheel,ruthenium,0,0,.018,.051,.068)
   for(let j=0;j<10;j++){
    const a=j*TAU/10
    dot(groupWheel,anglage,.019*Math.cos(a),.019*Math.sin(a),.004,.061,.017,6)
   }
  }
  dot(groupWheel,anglage,0,0,.012,.027,.084,20)
  rim(groupWheel,brass,0,0,r*.204,r*.26,.031)
  bake(groupWheel)
  const phase=prev?dir+Math.PI+(Math.PI-(prev.phase-dir)*prev.n)/n:0
  const direction=prev?-prev.direction:1
  train.push({g:groupWheel,x,y,n,phase,direction,r,solid})
 }
 wheel(52,-1,0,-.035,.04)
 wheel(37,0,3.2)
 wheel(27,1,-1.56)
 wheel(40,2,-.545)
 wheel(28,3,.34)
 wheel(18,4,.06)
 wheel(49,-1,0,.064,.417,true)
 wheel(23,6,3.09,0,0,true)
 wheel(19,7,-2.63,0,0,true)

 // The dial-side motion works slide along the centre arbor. A wheel
 // and its pinion have different heights, so the two trains clear the plate.
 const motion=group(engine)
 const settingWheel=new T.Shape()
 for(let j=0;j<66;j++)for(const [u,r] of [[0,.301],[.17,.317],[.52,.317],[.68,.301]]){
  const a=(j+u)*TAU/66
  settingWheel[j+u===0?'moveTo':'lineTo'](r*Math.cos(a),r*Math.sin(a))
 }
 settingWheel.closePath()
 for(let i=0;i<5;i++){
  const a=i*TAU/5,b=a+TAU/5,o=new T.Path()
  o.absarc(0,0,.26,a+.054,b-.054,false);o.absarc(0,0,.08,b-.16,a+.16,true)
  o.closePath();settingWheel.holes.push(o)
 }
 mill(motion,brass,settingWheel,-.007,.014,.0015,7)
 for(const s of [-1,1]){
  ring(motion,polished,.273,.286,s*.009,.003,88)
  ring(motion,anglage,.057,.073,s*.009,.005,40)
 }
 dot(motion,anglage,0,0,.043,.015,.03)
 jewel(motion,0,0,.025,.034)
 bake(motion)
 // Pocketed train bridge. A second, slightly larger cut provides the polished
 // chamfer, leaving the striped surface flat inside the lip.
 const bridge=(s,z=.102)=>{
  s.closePath()
  mill(bridges,anglage,s,z-.035,.029,.007)
  mill(bridges,nickel,s,z-.002,.004,.001)
 }
 const trainBridge=new T.Shape()
 trainBridge.absarc(0,0,.65,2.53,4.94,false)
 trainBridge.bezierCurveTo(.22,-.596,.125,-.443,.161,-.381)
 trainBridge.bezierCurveTo(.217,-.308,.29,-.34,.313,-.271)
 trainBridge.bezierCurveTo(.336,-.195,.236,-.194,.149,-.215)
 trainBridge.bezierCurveTo(.08,-.23,.028,-.18,-.019,-.241)
 trainBridge.bezierCurveTo(-.143,-.401,-.222,-.274,-.306,-.195)
 trainBridge.bezierCurveTo(-.387,-.104,-.264,.077,-.385,.111)
 trainBridge.bezierCurveTo(-.505,.154,-.456,.295,-.515,.373)
 const opening=new T.Path()
 opening.moveTo(-.427,-.228)
 opening.bezierCurveTo(-.426,-.337,-.155,-.428,-.048,-.38)
 opening.bezierCurveTo(.032,-.332,.054,-.47,-.024,-.506)
 opening.bezierCurveTo(-.177,-.59,-.53,-.424,-.427,-.228)
 opening.closePath();trainBridge.holes.push(opening)
 bridge(trainBridge)
 const barrel=new T.Shape()
 barrel.absarc(0,0,.648,.57,2.45,false)
 barrel.bezierCurveTo(-.46,.512,-.321,.522,-.255,.548)
 barrel.bezierCurveTo(-.077,.62,-.097,.351,-.174,.323)
 barrel.bezierCurveTo(-.24,.305,-.272,.367,-.308,.294)
 barrel.bezierCurveTo(-.36,.206,-.487,.265,-.472,.172)
 barrel.bezierCurveTo(-.45,.044,-.227,.185,-.118,.233)
 barrel.bezierCurveTo(-.064,.259,.013,.172,.123,.238)
 barrel.bezierCurveTo(.307,.348,.277,.521,.396,.398)
 barrel.bezierCurveTo(.48,.311,.517,.199,.578,.264)
 barrel.bezierCurveTo(.603,.298,.576,.324,.546,.349)
 bridge(barrel,.105)
 for(const {x,y,r} of train.slice(6)){
  dot(bridges,ruthenium,x,y,r*.81,.104,.014,48)
  rim(bridges,anglage,x,y,r*.29,r*.49,.113,.01,36)
 }
 const anchor=new T.Shape()
 anchor.moveTo(-.43,.17)
 anchor.bezierCurveTo(-.375,.12,-.327,.116,-.215,.06)
 anchor.bezierCurveTo(-.1,.004,-.142,-.129,-.014,-.136)
 anchor.bezierCurveTo(.119,-.144,.179,-.052,.148,.068)
 anchor.bezierCurveTo(.125,.138,.07,.139,.05,.214)
 anchor.lineTo(.128,.258)
 anchor.bezierCurveTo(.05,.316,-.106,.302,-.19,.222)
 anchor.bezierCurveTo(-.265,.16,-.315,.178,-.41,.225)
 bridge(anchor,.119)
 for(let i=1;i<=5;i++){
  const {x,y}=train[i]
  jewel(bridges,x,y,i===5?.017:.024,.108)
 }
 for(const [x,y,r,z] of [[-.553,-.056,.026,.106],[-.408,-.41,.023,.106],[.056,-.555,.025,.106],[-.435,.277,.024,.111],[.443,.379,.024,.11],[-.276,.184,.017,.125],[.048,.233,.019,.125],[-.576,.162,.014,.107],[-.065,.594,.014,.109]]){
  screw(bridges,x,y,r,z,x*4+y*9,true)
 }
 // A click at the barrel catches a ratchet tooth.
 const click=new T.Shape()
 click.moveTo(.28,.486);click.lineTo(.233,.504);click.lineTo(.258,.419)
 click.bezierCurveTo(.28,.402,.327,.39,.356,.43);click.lineTo(.287,.505)
 bridge(click,.126)
 screw(bridges,.294,.451,.015,.131,.56)
 const clickSpring=new T.Shape()
 clickSpring.moveTo(.386,.355);clickSpring.quadraticCurveTo(.339,.472,.256,.467)
 clickSpring.lineTo(.258,.455);clickSpring.quadraticCurveTo(.344,.452,.36,.335)
 mill(bridges,anglage,clickSpring,.128,.009,.001)

 // The balance turns around its fixed ruby. Only the inner end of the
 // hairspring follows the collet. The outer end stays clamped to the stud.
 const bx=.429,by=.022,R=.207
 const oscillator=group(movement,bx,by,.054)
 ring(oscillator,brass,R-.019,R,0,.03,88)
 ring(oscillator,anglage,R-.009,R-.006,.016,.002,88)
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2+.33,spoke=new T.Shape()
  spoke.moveTo(.018,-.008);spoke.lineTo(.192,-.005)
  spoke.lineTo(.192,.005);spoke.lineTo(.018,.008)
  mill(oscillator,brass,spoke,-.01,.011,.001).rotation.z=a
 }
 for(let j=0;j<10;j++){
  const a=j*TAU/10+.26
  dot(oscillator,brass,.183*Math.cos(a),.183*Math.sin(a),.011,.004,.021,12)
  dot(oscillator,ruthenium,.183*Math.cos(a),.183*Math.sin(a),.006,.015,.003,10)
 }
 dot(oscillator,anglage,0,0,.015,.014,.105)
 bake(oscillator)
 const spring=group(movement,bx,by,.085)
 const coils=9,segments=coils*44
 const ribbon=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array((segments+1)*6),3).setUsage(T.DynamicDrawUsage)
 const idx=[]
 for(let i=0;i<segments;i++){const n=i*2;idx.push(n,n+1,n+2,n+2,n+1,n+3)}
 ribbon.setIndex(idx);ribbon.setAttribute('position',pos)
 const hair=new T.MeshStandardMaterial({color:'#5578ab',roughness:.235,metalness:.82,side:T.DoubleSide})
 function breathe(a){
  for(let j=0;j<=segments;j++){
   const t=j/segments,phi=t*coils*TAU+.772+a*(1-t)
   const r=.023+.143*t,cos=Math.cos(phi),sin=Math.sin(phi)
   for(let k=0;k<2;k++)pos.setXYZ(j*2+k,(r+.0035*k)*cos,(r+.0035*k)*sin,0)
  }
  pos.needsUpdate=true
 }
 breathe(0);ribbon.computeVertexNormals()
 mesh(spring,ribbon,hair)
 const cock=new T.Shape()
 cock.absarc(0,0,.653,-.889,-.344,false)
 cock.bezierCurveTo(.542,-.194,.51,-.238,.484,-.149)
 cock.bezierCurveTo(.454,-.065,.512,.045,.438,.077)
 cock.bezierCurveTo(.377,.086,.333,.014,.385,-.064)
 cock.bezierCurveTo(.442,-.147,.41,-.224,.342,-.281)
 cock.bezierCurveTo(.296,-.324,.329,-.401,.412,-.507)
 bridge(cock,.112)
 screw(bridges,.466,-.305,.028,.117,-.3,true)
 screw(bridges,.393,-.359,.013,.117,.81)
 rim(bridges,anglage,bx,by,.05,.066,.122)
 jewel(bridges,bx,by,.031,.123)
 wire(bridges,brass,[[bx-.039,by+.016,.139],[bx,by+.034,.14],[bx+.039,by+.017,.139],[bx+.021,by-.018,.14],[bx,by-.038,.14],[bx-.025,by-.024,.14],[bx-.039,by+.016,.139]],.0034)
 const arm=new T.Shape()
 arm.moveTo(.452,.04);arm.lineTo(.556,.122);arm.lineTo(.54,.148);arm.lineTo(.432,.065)
 mill(bridges,anglage,arm,.103,.013,.002)
 screw(bridges,.549,.138,.013,.121,-.4,true)
 const regulator=new T.Shape()
 regulator.moveTo(.381,-.137);regulator.quadraticCurveTo(.43,-.164,.49,-.139)
 regulator.lineTo(.49,-.164);regulator.quadraticCurveTo(.431,-.191,.376,-.16)
 mill(bridges,anglage,regulator,.118,.005,.001)
 for(let j=-4;j<=4;j++){
  const a=j*.075
  const mark=dot(bridges,ruthenium,bx+.169*Math.sin(a),by-.169*Math.cos(a),.002,.125,.003,8)
  mark.scale.y=j===0?5:2.9;mark.rotation.z=a
 }
 const pointer=new T.Shape()
 pointer.moveTo(.414,-.026);pointer.lineTo(.444,-.026);pointer.lineTo(.417,-.164)
 mill(bridges,blued,pointer,.13,.008,.001)
 bake(bridges)

 // Winding weight: two swept spokes, a relief-cut rim and a separate
 // bearing race. The sector extends past the spokes at both ends.
 const start=-Math.PI+.078,end=-.078
 arc(rotor,mass,.479,.661,start,end,0,.032,.004)
 arc(rotor,polished,.638,.664,start,end,.033,.008)
 arc(rotor,polished,.479,.495,start,end,.033,.009)
 for(const r of [.501,.509,.624,.631])arc(rotor,ruthenium,r,r+.002,start+.025,end-.025,.036,.002,.0003)
 for(const side of [-1,1]){
  const path=new T.Shape()
  path.moveTo(-.058,-.087)
  path.bezierCurveTo(-.208,-.118,-.279,-.333,-.439,-.284)
  path.lineTo(-.483,-.154)
  path.bezierCurveTo(-.307,-.264,-.205,-.047,-.069,.052)
  path.closePath()
  const beam=mill(rotor,mass,path,.003,.026,.005)
  if(side<0){
   // Keep front-facing winding and face normals on the mirrored spoke.
   const v=beam.geometry
   v.scale(-1,1,1)
   for(const attr of Object.values(v.attributes)){
    const row=attr.itemSize
    for(let i=0;i<attr.count;i+=3)for(let j=0;j<row;j++){
     const a=i*row+j,b=a+row,tmp=attr.array[a]
     attr.array[a]=attr.array[b];attr.array[b]=tmp
    }
   }
  }
  wire(rotor,polished,[[side*.084,-.089,.034],[side*.184,-.146,.034],[side*.315,-.252,.034],[side*.428,-.291,.034]],.0031)
  screw(rotor,side*.544,-.165,.019,.038,side*.67)
  for(let j=0;j<21;j++){
   const a=-Math.PI/2+side*(.461+j*.022)
   const line=new T.Shape()
   line.moveTo(.523,-.001);line.lineTo(.608,-.0015);line.lineTo(.608,.0015);line.lineTo(.523,.001)
   mill(rotor,j%2?polished:brass,line,.0364,.001,0).rotation.z=a
  }
 }
 ring(rotor,mass,.043,.112,.011,.046,64)
 ring(rotor,polished,.10,.115,.034,.008,64)
 dot(rotor,bearing,0,0,.096,.021,.021)
 for(let j=0;j<14;j++){
  const a=TAU*j/14
  ball(rotor,anglage,.078*Math.cos(a),.078*Math.sin(a),.013,.035)
 }
 ring(rotor,polished,.048,.065,.037,.012,56)
 dot(rotor,ruthenium,0,0,.05,.026,.027)
 screw(rotor,0,0,.032,.039,1.41,true)
 bake(rotor)
 lettering(rotor,.642,.038,[['V Ā Y U',.567,.071,Math.PI,-.104,true]])

 function update({p,tick,weight,caseColor}){
  mass.color.set(caseColor).multiplyScalar(.94)
  annulus.color.set(caseColor)
  const place=ease(p,.035,.199)
  motion.position.set(-.004*(1-place),-.254*(1-place),.103+.308*(1-place))
  motion.rotation.z=-place*2.78
  const trace=ease(p,.018,.214)
  const spin=1.76*trace+tick*TAU/60
  const beat=Math.sin(6*Math.PI*tick+p*46)*2.38
  // The train seats before the bridge and the rotor. The off-centre paths
  // fan out on the correct side of the plate, without passing through it.
  train.forEach(({g,x,y,phase,direction,n,solid},i)=>{
   const gap=solid?1-ease(p,.172,.287):1-ease(p,.014+.009*i,.181+.009*i)
   const a=[-.18,3.07,3.7,4.44,-1.11,-.45,1.34,1.99,2.56][i]
   const dist=(i===0?1.37:i===6?.88:i===3?1.05:.956)*gap
   g.position.set(x+dist*Math.cos(a),y+dist*Math.sin(a),(solid?.076:0)+gap*(solid?1.02:.34+.22*(i%3)))
   g.rotation.set(.39*Math.sin(a)*gap,.44*Math.cos(a)*gap,phase+direction*spin*52/n)
  })
  const loose=1-ease(p,.047,.235)
  oscillator.position.set(bx+loose*1.178,by+loose*.66,.054+loose*.46)
  oscillator.rotation.set(.48*loose,-.26*loose,beat)
  spring.position.copy(oscillator.position)
  spring.rotation.set(.48*loose,-.26*loose,0)
  spring.translateZ(.031);breathe(beat)
  const gap=1-ease(p,.121,.261)
  bridges.position.z=gap*.821;bridges.rotation.z=-.34*gap
  const lift=1-ease(p,.209,.32)
  rotor.position.z=.158+1.032*lift
  rotor.rotation.z=weight
 }
 return {rearGlass,update}
}
