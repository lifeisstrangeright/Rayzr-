import * as T from 'three'
import {surface,TAU,clamp} from './yantraDial'

// Neutral tabletop studio with long scrims, narrow strip lights and negative fill.
// Store radiance above 1 so the highlights keep their colour until tone mapping.
export function studio(){
 const w=768,h=384,data=new Float32Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=(i/w-.5)*TAU,t=(j/h-.5)*Math.PI
  const x=Math.cos(a)*Math.cos(t),y=Math.sin(t),z=Math.sin(a)*Math.cos(t)
  const panel=(v,lo,hi,soft)=>clamp((v-lo)/soft)*clamp((hi-v)/soft)
  const left=x+.34*y,right=x-.45*y,up=y+.29*x
  let l=.009+.016*(1+y)
  l+=panel(left,-.91,-.46,.046)*(1.65+2.8*(y+.35)**2)
  l+=panel(left,-.39,-.34,.008)*8.5
  l+=panel(right,.33,.82,.057)*(1.18+y)
  l+=panel(right,.85,.94,.009)*7.2
  l+=panel(up,.67,1.15,.027)*(.54+3.7*(up-.62))
  l+=panel(up,-.94,-.65,.12)*.62
  l+=panel(z+.14*x,-.16,-.11,.006)*6
  if(z<-.26)l+=panel(y-.16*x,.18,.63,.04)*1.65
  if(z>.7)l+=panel(left,-.14,.075,.046)*(.35+.66*(y+.38)**2)
  data.set([l*(1-.056*x),l,l*(1+.12*x),1],(j*w+i)*4)
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
 t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t
}

// The highlights and machining lines travel with the surface, including on the
// small flat parts where a single reflected room colour would hide the shape.
export function finish(m,type){
 m.customProgramCacheKey=()=>type
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vyLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvyLocal=position;')
  shader.fragmentShader='varying vec3 vyLocal;\n'+shader.fragmentShader.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
  const metal=type==='turned'||type==='brushed'
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 xy=vyLocal.xy;
   float rad=length(xy);
   vec2 dir=xy/max(.0001,rad);
   float contact=getShadowMask();
   vec3 refl=reflect(vec3(0.,0.,-1.),normal);
   ${metal?`
    float broad=dot(dir,normalize(vec2(-.71,.52)+refl.xy*.54));
    float sheen=pow(abs(broad),12.);
    float satin=${type==='brushed'?'1.':'0.'};
    float coord=mix(rad,xy.x+.135*xy.y,satin*.82);
    float lines=sin(coord*1742.0+sin(coord*258.0)*2.4);
    float grain=fract(52.982*fract(dot(floor(vyLocal.xy*861.),vec2(.06711056,.00583715))));
    float face=abs(normal.z);
    float brush=(grain-.5)*.14+lines*.073*(1.-smoothstep(.8,3.,fwidth(coord)*381.));
    float axial=dot(dir,normalize(vec2(.35,1.)+refl.xy*.45));
    float rolloff=.5+.5*cos(6.0*xy.x-3.0*xy.y+2.3*refl.y);
    float variation=(.21+.54*abs(axial)+sheen*1.53+.44*pow(abs(axial),12.))*(.53+.66*rolloff);
    variation*=mix(1.,.46+1.05*smoothstep(-.7,.64,xy.x+.55*xy.y),satin*.72);
    float flank=.58+.85*smoothstep(-.6,.75,normal.x-.42*normal.y);
    outgoingLight*=mix(flank,variation,face*face)*(1.+brush);
    outgoingLight+=diffuseColor.rgb*(.017+.29*sheen+.21*pow(abs(axial),36.));
    outgoingLight*=.38+.62*contact;
   `:type==='enamel'?`
    float flash=pow(abs(dot(dir,normalize(vec2(.51,.86)+refl.xy*.48))),10.);
    outgoingLight*=.63+.29*flash;
    outgoingLight+=vec3(.003,.004,.005)*flash;
    outgoingLight*=.58+.42*contact;
   `:`outgoingLight*=.54+.46*contact;`}
   #include <opaque_fragment>
  `)
 }
 return m
}

// Domed crystal. The anti-reflection coating stays clear at normal incidence
// and picks up the blue edge of the light tent at grazing angles.
export function crystal(r,depth){
 const geo=new T.CircleGeometry(r,160)
 const g=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{strength:{value:depth}},
  vertexShader:`
    varying vec2 q;
    varying vec3 viewNormal;
    void main(){
     q=uv*2.-1.;
     viewNormal=normalMatrix*vec3(.21*q,1.);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform float strength;
    varying vec2 q;
    varying vec3 viewNormal;
    void main(){
     float radius=length(q);
     vec3 n=normalize(viewNormal);
     vec3 r=reflect(vec3(0.,0.,-1.),n);
     float fres=pow(1.-abs(n.z),3.);
     float light=dot(r,vec3(-.69,.67,.26));
     float strip=smoothstep(.45,.49,light)*(1.-smoothstep(.51,.81,light));
     float rim=pow(min(1.,radius),24.);
     float glint=pow(max(0.,dot(normalize(q+vec2(.00001)),normalize(vec2(-.63,.92)+r.xy*.6))),10.);
     float alpha=.003+.050*strip+.21*rim*glint+.17*fres;
     gl_FragColor=vec4(mix(vec3(.41,.61,.84),vec3(.87,.95,1.),strip+glint*.5),alpha*strength);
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
 const w=384,h=1024,c=surface(w,h),ctx=c.getContext('2d')
 const buf=ctx.createImageData(w,h),data=buf.data
 let seed=1337
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const px=new Float32Array(96*180),py=px.slice()
 for(let i=0;i<px.length;i++){px[i]=rand();py[i]=rand()}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/7.6+Math.sin(y*.073)*.24+.075*Math.sin(y*.44)
  const v=y/6.5+Math.cos(x*.073)*.3+.09*Math.sin(x*.51)
  let a=10,b=10
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const l=Math.floor(u)+i,k=Math.floor(v)+j,id=l+3+(k+3)*96
   const d=(u-l-px[id])**2+(v-k-py[id])**2
   if(d<a){b=a;a=d}else if(d<b)b=d
  }
  const n=clamp((Math.sqrt(b)-Math.sqrt(a))/.26)
  // Larger irregular scales pressed into the leather, with a fine pebble grain.
  const U=x/110+.08*Math.sin(y*.039)+.017*Math.cos(y*.12)
  const V=y/52+.06*Math.cos(x*.043)+.026*Math.sin(x*.082+y*.16)
  const row=Math.floor(V),X=U+.31*Math.sin(row*13.48)
  const ax=Math.abs(X-Math.floor(X)-.5),ay=Math.abs(V-row-.5)
  const edge=Math.pow(ax**5+ay**5,.2)
  const ridge=clamp((.499-edge)*23)
  const grain=clamp((edge-.32)*6)
  const k=(x+y*w)*4
  data[k]=data[k+1]=data[k+2]=66+50*n+rand()*30-10*a+10*Math.sin(x*.065+Math.cos(.025*y))+ridge*60-grain*24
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
 for(const x of [24,360])for(let j=0;j<24;j++){
  const y=j*c.height/24
  ctx.fillStyle='#170e0ae3';ctx.beginPath();ctx.ellipse(x,y,5.2,6.5,.22,0,TAU);ctx.fill()
 }
 const mat=new T.MeshStandardMaterial({map:mapped(c,false),bumpMap:mapped(height,false),bumpScale:.0065,roughness:.52,side:T.DoubleSide})
 return finish(mat,'hide')
}
