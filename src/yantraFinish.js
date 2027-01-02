import * as T from 'three'
import {surface,TAU,clamp} from './yantraDial'

// A virtual macro photography set. All surfaces reflect the same luminous
// panels, black flags and the lens opening, including while the case rotates.
export function studio(){
 const w=1024,h=512,data=new Float32Array(w*h*4)
 const strip=(p,lo,hi,s)=>clamp((p-lo)/s)*clamp((hi-p)/s)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=(i/w-.5)*TAU,t=(j/h-.5)*Math.PI
  const x=Math.cos(a)*Math.cos(t),y=Math.sin(t),z=Math.sin(a)*Math.cos(t)
  // Sweep from a black flag to the diffusion fabric across the key light.
  const left=x+.21*y-.06*z,right=x-.53*y-.04*z,up=y+.36*x
  let l=.003+.011*(1+y)
  let cool=0,warm=0
  l+=strip(left,-.96,-.57,.03)*(.26+3.6*clamp((-left-.57)*2.85)**2)*strip(y,-.68,.93,.1)
  l+=strip(left,-.56,-.517,.005)*9*strip(y,-.5,.77,.03)
  l+=strip(right,.39,.86,.014)*(.07+1.28*clamp((right-.39)*2.28)**2)*strip(y,-.48,.96,.047)
  cool+=strip(right,.883,.962,.005)*5.8
  l+=strip(up,.65,.986,.025)*(.15+4.6*clamp((.986-up)*3.24)**2)*strip(x,-.72,.96,.095)
  warm+=strip(up,-.98,-.75,.022)*(.28+2.4*clamp((up+.98)*3.9)**2)
  if(z<-.22){
   cool+=strip(y-.28*x,-.34,-.07,.037)*.86
   l+=strip(y-.28*x,.42,.46,.006)*4.4
  }
  if(z>.37){
   const board=strip(up,-.37,.58,.15)*strip(left,-.53,.39,.028)
   l+=board*(.04+1.14*clamp(.41-y-.82*x)**2)
   l*=1-.982*strip(x+.33*y,-.3,.012,.012)*strip(y,-.61,.76,.035)
   l+=strip(left,.233,.266,.008)*3.8
   l+=strip(left,.188,.202,.004)*1.65
  }
  data.set([l+.78*cool+warm,l+.94*cool+.91*warm,l+cool+.75*warm,1],(j*w+i)*4)
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
 t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t
}

// Machining follows the object's local coordinates. The two directions for the
// finishing tool are concentric (wheel, case) and lengthwise (satin hardware).
export function finish(m,type){
 const metal=['turned','brushed','geneva','rotor','circular'].includes(type)
 const satin=type==='brushed'||type==='geneva'
 m.customProgramCacheKey=()=>type
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vyLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvyLocal=position;')
  shader.fragmentShader='varying vec3 vyLocal;\n'+shader.fragmentShader.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 xy=vyLocal.xy;
   float rad=length(xy);
   vec2 dir=xy/max(.0001,rad);
   vec3 refl=reflect(-normalize(vViewPosition),normal);
   float contact=getShadowMask();
   float grain=fract(52.982*fract(dot(floor(vyLocal.xy*1369.),vec2(.06711056,.00583715))));
   ${metal?`
    float face=abs(normal.z);
    float coord=${satin?'xy.x+.095*xy.y':'rad'};
    float lines=sin(coord*976.+sin(coord*127.)*1.67)*sin(1733.*coord);
    float brush=1.+(grain-.5)*${satin?'.19':'.1'}+lines*.13*(1.-smoothstep(.7,3.,fwidth(coord)*424.));
    float sweep=dot(dir,normalize(vec2(-.61,.83)+refl.xy*.82));
    float flash=pow(abs(sweep),32.);
    float soft=pow(abs(sweep),4.);
    float bounce=smoothstep(-.4,.93,xy.x+.55*xy.y);
    float roll=.5+.5*cos(5.4*xy.x-2.7*xy.y+2.45*refl.y);
    float variation=${satin?'(.35+.52*roll+.27*bounce+.19*soft)':'(.56+.45*roll+.37*soft)'};
    outgoingLight*=mix(.85,variation,face*face)*brush;
    outgoingLight+=diffuseColor.rgb*(.005+.034*soft+flash*${satin?'.092':'.30'})*brush;
    outgoingLight*=.34+.66*contact;
    ${type==='rotor'||type==='circular'?`
     float groove=sin(1017.*rad+1.4*sin(101.*rad));
     float radial=dot(dir,normalize(vec2(.61,.74)+refl.xy*.46));
     float streak=pow(abs(radial),12.);
     float bands=pow(1.-abs(radial),4.);
     float shine=.08+.26*streak+.22*bands+.035*groove;
     outgoingLight=outgoingLight*.72+diffuseColor.rgb*shine*(.89+.2*grain)*(.25+.75*contact);
    `:''}
    ${type==='geneva'?`
     float tracks=(xy.x-.26*xy.y)*10.3;
     float wave=fract(tracks+.05*sin(xy.y*4.7));
     float milling=.79+.42*wave+.092*sin(wave*4.8+refl.y*3.);
     float feather=sin(wave*183.)*.058*(1.-smoothstep(.4,2.,fwidth(tracks)*25.));
     outgoingLight=outgoingLight*(milling+feather)*.85+diffuseColor.rgb*(.077+.082*wave)*contact;
     outgoingLight+=diffuseColor.rgb*.055*pow(wave,5.);
    `:''}
   `:type==='enamel'?`
    float flash=dot(dir,normalize(vec2(-.58,.78)+refl.xy*.6));
    float streak=pow(abs(flash),10.);
    float roll=pow(abs(flash),2.);
    float radial=1.-smoothstep(.47,.82,rad)*.78;
    float sun=pow(abs(dot(dir,normalize(vec2(.51,.76)+refl.xy*.72))),38.);
    float grainLine=sin(atan(dir.y,dir.x)*848.)*(.05+.065*grain)*(1.-smoothstep(.002,.006,length(fwidth(dir))));
    outgoingLight*=1.+grainLine*smoothstep(.07,.51,rad);
    float shadow=1.-smoothstep(.735,.827,rad)*.79;
    float rimTrack=smoothstep(.721,.735,rad);
    outgoingLight*=mix(.135+.315*roll+.52*streak,.45,rimTrack);
    outgoingLight+=diffuseColor.rgb*(.04+.12*streak+.092*sun)+vec3(.004,.007,.011)*pow(abs(flash),44.);
    outgoingLight=mix(outgoingLight*radial*shadow,diffuseColor.rgb*(.48+.23*roll),rimTrack*.91)*(.34+.66*contact)*(.935+.13*grain);
   `:type==='register'?`
    float graze=dot(dir,normalize(vec2(.86,.27)+refl.xy*.44));
    // Reconstruct the subdial's centre from its location on the complete dial.
    vec2 well=abs(xy.x)>abs(xy.y)?vec2(sign(xy.x)*.336072,0.):vec2(0.,-.341088);
    float radius=length(xy-well);
    graze=dot(normalize(xy-well+vec2(.00001)),normalize(vec2(.91,-.42)+refl.xy*.58));
    float groove=sin(radius*915.)*.235*(1.-smoothstep(.45,1.4,fwidth(radius)*236.));
    float depth=1.-smoothstep(.156,.214,radius)*.44;
    outgoingLight*=depth*mix(.79+.29*abs(graze),1.04,smoothstep(.098,.108,radius));
    outgoingLight*=(.56+.46*pow(abs(graze),7.)+groove)*(.97+.08*grain)*(.25+.75*contact);
   `:`
    float along=clamp((abs(xy.y)-1.)*.95,0.,1.);
    float darken=.35+.65*smoothstep(.988,1.19,length(xy));
    float pores=.86+.28*grain;
    float creases=sin(xy.y*67.+sin(xy.x*8.)*.85+2.3*sin(xy.y*23.+xy.x*5.));
    pores*=1.-.14*pow(max(0.,creases),9.)*smoothstep(.27,.44,abs(xy.x));
    outgoingLight*=darken*pores*(.25+.75*contact)*(.74+.26*along);
   `}
   #include <opaque_fragment>
  `)
 }
 return m
}

// Domed crystal. The anti-reflection coating stays clear at normal incidence
// and picks up the blue edge of the light tent at grazing angles.
export function crystal(r,depth){
 const geo=new T.RingGeometry(.00001,r,144,12)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,.028*(1-(pos.getX(i)**2+pos.getY(i)**2)/(r*r)))
 const g=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{strength:{value:depth}},
  vertexShader:`
    varying vec2 q;
    varying vec3 viewNormal;
    varying vec3 eye;
    void main(){
     q=uv*2.-1.;
     eye=-(modelViewMatrix*vec4(position,1.)).xyz;
     viewNormal=normalMatrix*vec3(q*(.16+pow(length(q),20.)*.37),1.);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform float strength;
    varying vec3 eye;
    varying vec2 q;
    varying vec3 viewNormal;
    void main(){
     float radius=length(q);
     vec3 n=normalize(viewNormal);
     vec3 r=reflect(-normalize(eye),n);
     float fres=pow(1.-abs(dot(n,normalize(eye))),3.);
     float light=dot(r,vec3(-.61,.74,.12));
     float strip=smoothstep(.485,.505,light)*(1.-smoothstep(.51,.86,light));
     float sky=smoothstep(.62,.68,r.y+.42*r.x)*(1.-smoothstep(.69,.93,r.y+.42*r.x));
     float rim=pow(min(1.,radius),19.);
     float glint=pow(max(0.,dot(normalize(q+vec2(.00001)),normalize(vec2(-.63,.92)+r.xy*.6))),8.);
     float alpha=.002+.064*strip+.041*sky+.29*rim*glint+.28*fres;
     gl_FragColor=vec4(mix(vec3(.27,.52,.78),vec3(.92,.96,1.),strip+glint*.5),alpha*strength);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
 })
 const pane=new T.Mesh(geo,g);pane.renderOrder=10;return pane
}

export function mapped(canvas,color=true){
 const map=new T.CanvasTexture(canvas)
 if(color)map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4;return map
}

// Irregular grain cut into calfskin. Cell boundaries and pores drive height
// independently of the dye, so all strap colours have the same relief.
function hide(){
 const w=512,h=1536,c=surface(w,h),ctx=c.getContext('2d')
 const buf=ctx.createImageData(w,h),data=buf.data
 let seed=1337
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const px=new Float32Array(112*320),py=px.slice()
 for(let i=0;i<px.length;i++){px[i]=rand();py[i]=rand()}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const thread=Math.sin(x*.042+y*.031)+.46*Math.sin(.135*x-.017*y)
  const ripple=Math.sin(.038*y+.005*x+thread*.46)
  const u=x/(6.7+Math.sin(.014*x)*.27)+ripple*.48+.10*Math.sin(y*.435)
  const v=y/5.61+thread*.35+.15*Math.sin(x*.34)+.87*Math.sin(.021*x+y*.008)
  let a=10,b=10
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const l=Math.floor(u)+i,k=Math.floor(v)+j,id=l+3+(k+3)*112
   const d=(u-l-px[id])**2+(v-k-py[id])**2
   if(d<a){b=a;a=d}else if(d<b)b=d
  }
  const n=clamp((Math.sqrt(b)-Math.sqrt(a))/.26)
  // Creases flow across the padding, intersecting the finer grain irregularly.
  const crease=Math.sin(y*.16+2.8*Math.sin(y*.027)+thread*.75+x*.035)
  const wear=.33+.29*Math.sin(.022*x+.06*y)+.33*Math.cos(.11*x-y*.016)
  const valley=Math.max(0,crease-.63)*wear
  const k=(x+y*w)*4
  const tone=135+70*n+rand()*40-21*a+10*ripple+6*thread-77*valley
  data[k]=data[k+1]=data[k+2]=tone
  data[k+3]=255
 }
 ctx.putImageData(buf,0,0)
 return c
}
export function leatherSet(){
 const height=hide(),c=surface(height.width,height.height),ctx=c.getContext('2d')
 ctx.drawImage(height,0,0)
 ctx.globalCompositeOperation='multiply'
 const shade=ctx.createLinearGradient(0,0,c.width,0)
 for(const [x,s] of [[0,85],[.036,150],[.06,100],[.08,200],[.15,241],[.34,254],[.72,244],[.91,208],[.94,107],[.97,168],[1,85]])shade.addColorStop(x,'rgb('+s+','+s+','+s+')')
 ctx.fillStyle=shade;ctx.fillRect(0,0,c.width,c.height)
 ctx.globalCompositeOperation='source-over'
 for(const x of [32,480])for(let j=0;j<24;j++){
  const y=j*c.height/24
  ctx.fillStyle='#170e0ae3';ctx.beginPath();ctx.ellipse(x,y,7.1,10.5,.22,0,TAU);ctx.fill()
 }
 const mat=new T.MeshStandardMaterial({map:mapped(c),bumpMap:mapped(height,false),bumpScale:.061,roughness:.39,side:T.DoubleSide})
 return finish(mat,'hide')
}

// Debossing in the lining follows the curved strap via the same UVs as the grain.
export function lineLeather(material,tail){
 const c=surface(512,1536),ctx=c.getContext('2d')
 ctx.drawImage(material.bumpMap.image,0,0)
 ctx.globalCompositeOperation='screen'
 ctx.fillStyle='#96938f';ctx.fillRect(0,0,512,1536)
 ctx.globalCompositeOperation='multiply'
 const shade=ctx.createLinearGradient(0,0,c.width,0)
 for(const [x,v] of [[0,92],[.062,173],[.17,239],[.56,255],[.87,241],[.945,162],[1,87]])shade.addColorStop(x,'rgb('+v+','+v+','+v+')')
 ctx.fillStyle=shade;ctx.fillRect(0,0,512,1536)
 const seat=ctx.createLinearGradient(0,0,0,174)
 seat.addColorStop(0,'#392924');seat.addColorStop(.27,'#b59485');seat.addColorStop(1,'white')
 ctx.fillStyle=seat;ctx.fillRect(0,0,512,174)
 ctx.fillStyle='#281c16b8'
 for(let x of [32,480])for(let i=1;i<24;i++){
  ctx.beginPath();ctx.ellipse(x,i*64,7,9,.24,0,TAU);ctx.fill()
 }
 ctx.globalCompositeOperation='source-over'
 ctx.translate(256,tail?290:349)
 ctx.scale(tail?1:-1,tail?1:-1)
 ctx.font=tail?'bold 38px Arial':'62px Georgia'
 ctx.textAlign='center'
 const title=tail?'2 0     /     1 8':'V Ā Y U'
 ctx.fillStyle='#fff7d460';ctx.fillText(title,1,3)
 ctx.fillStyle='#3614088a';ctx.fillText(title,0,0)
 material.map=mapped(c)
 material.bumpScale=.017
 material.roughness=.61
}
