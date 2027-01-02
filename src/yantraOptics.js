import * as T from 'three'

// One depth-aware lens pass. Keep the movement and dial in linear HDR until
// after the sapphire, occlusion and specular highlights have been resolved.
const vertexShader=`
 varying vec2 st;
 void main(){
  st=uv;
  gl_Position=vec4(position.xy,0.,1.);
 }`
const fragmentShader=`
 varying vec2 st;
 uniform sampler2D plate;
 uniform sampler2D depths;
 uniform vec2 pixel;
 uniform vec2 centre;
 uniform float focal;
 uniform float focus;
 uniform float aperture;
 uniform float screenRadius;
 uniform vec3 centreGlass;
 uniform vec3 axis;
 uniform float radius;
 uniform float face;
 uniform vec2 planes;
 uniform float lightShift;

 float zAt(vec2 uv){
  float d=texture2D(depths,uv).r;
  return planes.x/(planes.y-d);
 }
 vec2 project(vec3 v){return centre-pixel*focal*v.xy/v.z;}
 float stripe(float u,float start,float end,float feather){
  return smoothstep(start,start+feather,u)*(1.-smoothstep(end-feather,end,u));
 }

 // Estimate the horizon from opposing depth samples. A tilted plane cancels
 // itself out, while raised indices and wheel teeth cast short, local shadows.
 float contact(vec2 uv,float depth,vec2 dir,float scale){
  float d1=depth-zAt(uv+dir*pixel);
  float d2=depth-zAt(uv-dir*pixel);
  float curvature=max(d1+d2-.0015,0.);
  float range=scale*5.+.052;
  float weight=1.-smoothstep(range,range*2.6,max(abs(d1),abs(d2)));
  return weight*curvature/(scale+curvature);
 }

 void main(){
  vec4 raw=texture2D(plate,st);
  if(raw.a<.001)discard;
  float z0=zAt(st);
  vec2 uv=st;
  vec3 shine=vec3(0.);
  vec3 transmission=vec3(1.);
  vec3 ray=vec3((st-centre)/(pixel*focal),-1.);
  float incidence=dot(axis,ray);
  if(incidence<-.12){
   float t=dot(centreGlass,axis)/incidence;
   vec3 local=ray*t-centreGlass;
   float r=length(local)/radius;
   // Do not refract occluding parts that are in front of the crystal.
   if(r<1. && t<z0+.004){
    float h=.033*(1.-r*r)+.006*(1.-pow(r,16.));
    vec3 hit=ray*(t+h/incidence);
    vec3 eye=normalize(-ray);
    vec3 normal=normalize(axis+local*(.114+.41*pow(r,19.)));
    float edge=smoothstep(.927,.998,r);
    float angle=clamp(dot(eye,normal),0.,1.);
    vec3 transmitted=refract(-eye,normal,1./1.76);
    float thickness=mix(.024,.037,face);
    vec2 bent=project(hit+transmitted*thickness/max(.25,-dot(transmitted,axis)));
    float strength=(1.-smoothstep(.65,.993,r))*smoothstep(.16,.46,angle);
    uv=mix(st,bent,strength);
    if(texture2D(plate,uv).a<.98)uv=st;
    // Front and inner interfaces pick up offset images of the diffusion panels.
    vec3 v=reflect(-eye,normal);
    float u=dot(v,vec3(-.71,.69,.085))+lightShift;
    float v2=dot(v,vec3(.47,.884,-.16));
    float soft=stripe(u,.25,.93,.082)*(1.-smoothstep(.27,.95,u));
    float lip=stripe(u,.278,.305,.012)+.20*stripe(u,.258,.287,.013);
    float reflection=stripe(u,.57,1.01,.032)*(1.-smoothstep(.61,.966,u));
    float box=stripe(v2,.61,.971,.036)*smoothstep(.46,1.,v2);
    float edgeLight=pow(abs(dot(normalize(local+.00001),vec3(-.71,.704,0.))),5.);
    float f=.028+.77*pow(1.-angle,4.);
    float rim=pow(r,22.);
    vec3 coat=mix(vec3(.4,.65,1.),vec3(.93,.973,1.),smoothstep(.22,.96,angle));
    shine=coat*(1.31*soft+.45*lip+1.35*box+1.48*reflection+.86*rim*edgeLight+.048)*f;
    shine+=vec3(.18,.27,.46)*(.068*rim+.012*stripe(u,.36,.47,.039));
    // A grazing softbox and its weaker double reflection on the
    // underside of the exhibition glass.
    float bandLight=stripe(u,-.46,-.407,.024)+.26*stripe(u,-.39,-.35,.017);
    shine+=vec3(.67,.79,1.)*(.032*bandLight+.043*rim*(.25+edgeLight));
    shine*=mix(.87,1.,face);
    transmission=vec3(1.-f*.66-.26*edge)*(1.-vec3(.034,.014,.006)*(1.-angle));
   }
  }
  vec4 sample0=texture2D(plate,uv);
  vec3 color=sample0.rgb/max(.001,sample0.a);
  float z=zAt(uv);
  float px=z/focal;
  float dist=clamp(screenRadius*.013,1.6,6.);
  float ao=contact(uv,z,vec2(dist,0.),dist*px);
  ao+=contact(uv,z,vec2(0.,dist),dist*px);
  ao+=contact(uv,z,vec2(.74,.74)*dist,dist*px);
  ao+=contact(uv,z,vec2(-.74,.74)*dist,dist*px);
  ao+=.8*contact(uv,z,vec2(.81,2.68)*dist,2.8*dist*px);
  ao+=.8*contact(uv,z,vec2(-2.68,.81)*dist,2.8*dist*px);
  float occlusion=exp(-ao*.193);
  // Focus falls off only beyond the active watch surface. Specular energy
  // from bright metal is scattered a few pixels before tone mapping.
  float blur=clamp((abs(z-focus)-.38)*aperture,0.,3.4);
  vec3 bloom=vec3(0.);
  vec3 accum=color*2.;
  float count=2.;
  vec2 q=vec2(.92388,.38268);
  for(int i=0;i<8;i++){
   vec2 offset=q*max(1.14,blur)*pixel;
   vec4 n=texture2D(plate,uv+offset);
   bloom+=max(n.rgb-vec3(1.67),vec3(0.));
   accum+=n.rgb;
   count+=n.a;
   q=mat2(.707107,.707107,-.707107,.707107)*q;
  }
  color=mix(color,accum/count,.88*smoothstep(.13,1.27,blur));
  color=color*occlusion*transmission+shine+min(bloom,vec3(23.))*.0047;
  gl_FragColor=vec4(color,raw.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb*=gl_FragColor.a;
 }`

export function macroLens(renderer){
 const gl=renderer.getContext()
 if(!gl.getExtension('EXT_color_buffer_float'))return null
 const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
 if(!samples?.length||samples[0]<2)return null
 const depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const target=new T.WebGLRenderTarget(1,1,{
  type:T.HalfFloatType,depthTexture,samples:Math.min(samples[0],4),generateMipmaps:false
 })
 const u={
  plate:{value:target.texture},depths:{value:depthTexture},
  centre:{value:new T.Vector2()},pixel:{value:new T.Vector2()},
  planes:{value:new T.Vector2()},focal:{value:1},focus:{value:1},
  screenRadius:{value:1},aperture:{value:1},lightShift:{value:0},
  centreGlass:{value:new T.Vector3()},axis:{value:new T.Vector3()},radius:{value:1},face:{value:1}
 }
 const scene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const shader=new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,depthTest:false,depthWrite:false})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader);quad.frustumCulled=false
 scene.add(quad)
 const dims=new T.Vector2()
 let checked=false
 function draw(source,cam,root,front,rear,scale,explode,shift){
  renderer.getDrawingBufferSize(dims)
  const w=dims.x,h=dims.y
  if(target.width!==w||target.height!==h){target.setSize(w,h);checked=false}
  renderer.setRenderTarget(target)
  try{
   if(!checked){
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return false
    checked=true
   }
   renderer.render(source,cam)
  }finally{renderer.setRenderTarget(null)}
  const matrix=cam.projectionMatrix.elements
  u.focal.value=h*matrix[5]*.5
  u.planes.value.set(cam.near*cam.far/(cam.far-cam.near),cam.far/(cam.far-cam.near))
  u.centre.value.set(.5-.5*matrix[8],.5-.5*matrix[9])
  u.pixel.value.set(1/w,1/h)
  const axis=u.axis.value.set(0,0,1).applyQuaternion(root.quaternion)
  const face=axis.z>0
  if(!face)axis.negate()
  const pane=face?front:rear
  const c=u.centreGlass.value.setFromMatrixPosition(pane.matrixWorld).sub(cam.position)
  u.face.value=face?1:0;u.radius.value=face?.819:.712
  u.lightShift.value=shift
  u.focus.value=-c.z-.06+(face?.31:0)*explode
  u.aperture.value=Math.min(1.45,scale*.0047)*(.49+.51*explode)
  u.screenRadius.value=scale
  renderer.render(scene,eye)
  return true
 }
 return {draw,dispose(){target.dispose();shader.dispose();quad.geometry.dispose()}}
}
