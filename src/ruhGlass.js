// Analytic ray tracing in bottle coordinates. Convex cuts give a thick base,
// polished shoulders and bevels with stable edges even on very small screens.
const vertex=`#version 300 es
out vec2 uv;
void main(){
 vec2 xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=xy;gl_Position=vec4(2.*xy-1.,0.,1.);
}`
const fragment=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 frag;
uniform sampler2D printMap;
uniform vec4 pose;
uniform vec4 setLight;
uniform vec2 delta;
const float PI=3.14159265;
const vec3 gold=vec3(1.,.586,.222);
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 world(vec3 v){
 v.xz=rot(-pose.x)*v.xz;v.yz=rot(pose.z)*v.yz;v.xy=rot(pose.y)*v.xy;return v;
}
vec3 local(vec3 v){
 v.xy=rot(-pose.y)*v.xy;v.yz=rot(-pose.z)*v.yz;v.xz=rot(pose.x)*v.xz;return v;
}
float band(float x,float a,float b,float k){return smoothstep(a,a+k,x)*(1.-smoothstep(b-k,b,x));}
float sq(float x){return x*x;}
float noise(vec2 v){return fract(52.982*fract(dot(floor(v),vec2(.06711056,.00583715))));}
vec3 studio(vec3 v){
 v=world(v);
 float l=v.x+.11*v.y+.13*setLight.y;
 float y=v.y-.095*v.x;
 float front=smoothstep(-.26,.29,v.z);
 float key=band(l,-.94,-.44,.045)*(.15+2.55*sq((l+.44)*2.));
 key+=band(l,-.445,-.402,.009)*4.6+band(l,-.98,-.953,.008)*4.8;
 float bounce=band(l,.33,.85,.086)*(.13+1.48*smoothstep(.47,.87,l));
 float rim=band(l,.871,.972,.018)*4.8+band(l,.018,.092,.035)*.4;
 float top=band(y,.67,1.17,.057)*1.66+band(y,-1.12,-.72,.12)*.63;
 vec3 c=vec3(.009,.008,.013);
 c+=(key*vec3(1.,.92,.82)+bounce*vec3(.91,.94,1.)+rim+top)*(.78+.22*front);
 c+=vec3(1.4,1.1,.84)*band(y,.24,.31,.025)*(1.-front);
 return c*mix(vec3(1.),vec3(.73,.78,1.13),setLight.x*.76);
}
struct RayHit {float a;float b;vec3 n;vec3 m;};
void clipPlane(inout RayHit h,vec3 o,vec3 d,vec3 n,float s){
 float v=dot(d,n);
 float t=(s-dot(o,n))/(abs(v)<.00001?.00001:v);
 if(v<0.){if(t>h.a){h.a=t;h.n=n;}}
 else if(t<h.b){h.b=t;h.m=n;}
}
RayHit vessel(vec3 o,vec3 d,float inner){
 RayHit h=RayHit(-50.,50.,vec3(0),vec3(0));
 float w=.985-.101*inner,z=.502-.085*inner;
 float foot=1.433-.244*inner;
 float top=.535-.089*inner;
 clipPlane(h,o,d,vec3(0,1,0),top);
 clipPlane(h,o,d,vec3(0,-1,0),foot);
 for(int i=0;i<2;++i){
  float u=i==0?-1.:1.;
  clipPlane(h,o,d,vec3(u,0,0),w);
  clipPlane(h,o,d,vec3(0,0,u),z);
  clipPlane(h,o,d,vec3(u,.84,0),w+.84*top-.203);
  clipPlane(h,o,d,vec3(u,.295,0),w+.295*top-.092);
  clipPlane(h,o,d,vec3(u,2.35,0),w+2.35*top-.37);
  clipPlane(h,o,d,vec3(0,1,u),z+top-.114);
  clipPlane(h,o,d,vec3(u,-1,0),w+foot-.062);
  clipPlane(h,o,d,vec3(0,-1,u),z+foot-.047);
  for(int j=0;j<2;++j){
   float v=j==0?-1.:1.;
   clipPlane(h,o,d,vec3(u,0,v),w+z-.139);
   clipPlane(h,o,d,vec3(.38*u,0,v),.38*w+z-.071);
   clipPlane(h,o,d,vec3(u,0,.38*v),w+.38*z-.074);
   clipPlane(h,o,d,vec3(u,1.,v),w+z+top-.432);
  }
 }
 return h;
}
vec3 glassNormal(vec3 p, vec3 n){
 n=normalize(n);
 vec3 r=abs(p);
 float side=smoothstep(.70,.82,r.x);
 // Fluting on the shoulders and a rippled punt along the glass floor.
 float flutes=.044*sin(p.x*218.)*side;
 n.x+=p.x*.021+flutes+sign(p.x)*smoothstep(.747,.81,r.x)*.061;
 n.y+=.018*(p.y+.39)+.19*smoothstep(.22,.53,p.y)-.028*smoothstep(1.22,1.42,-p.y);
 n.z+=.11*p.z;
 return normalize(n);
}
vec3 behind(vec3 dir,vec3 p){
 vec3 v=world(dir);
 float lo=smoothstep(-.64,.42,v.y+.39*p.y);
 vec3 bg=mix(vec3(1.18,.81,.68),vec3(.58,.47,.71),lo);
 bg=mix(bg,vec3(.19,.12,.37)+.87*vec3(1.,.60,.38)*(1.-lo),setLight.x);
 return mix(bg,studio(dir)*.94+.009,.97*smoothstep(-.95,-.33,v.z));
}
vec3 glass(vec3 ro,vec3 rd,RayHit h){
 vec3 start=ro+rd*h.a;
 vec3 n=glassNormal(start,h.n);
 float f=.036+.964*pow(1.-clamp(dot(-rd,n),0.,1.),5.);
 vec3 outCol=studio(reflect(rd,n))*f;
 vec3 ray=refract(rd,n,1./1.517);
 vec3 p=start+.00045*ray;
 float weight=1.-f;
 for(int k=0;k<3;k++){
  RayHit through=vessel(p,ray,0.);
  float t=through.b;
  if(t<=0.)break;
  vec3 exitPoint=p+ray*t;
  vec3 wall=glassNormal(exitPoint,through.m);
  vec3 outRay=refract(ray,-wall,1.517);
  float exitF=dot(outRay,outRay)<.01?1.:.042+.958*pow(1.-clamp(dot(ray,wall),0.,1.),4.);
  RayHit inside=vessel(p,ray,1.);
  float lo=max(0.,inside.a),hi=min(inside.b,t);
  vec3 mid=p+ray*(lo+hi)*.5;
  vec3 pos=world(mid);
  float level=.383-pos.y+.073*sin(pose.y)*pos.x;
  float fill=smoothstep(-.016,.003,level);
  float path=max(hi-lo,0.)*fill;
  vec3 trans=exp(-vec3(.076,.097,.034)*t);
  vec3 scatter=vec3(0.);
  if(path>.0001){
   float pool=clamp(.49-.46*pos.y-.35*pos.x,0.,1.);
   float ember=pow(pool,5.);
   float caustic=pow(clamp(1.-abs(mid.y+1.08)*6.3,0.,1.),2.);
   vec3 extinction=mix(vec3(5.4,5.24,3.44),vec3(2.63,3.63,1.58),pool);
   extinction-=vec3(1.49,.60,.0)*ember;
   trans*=exp(-extinction*path);
   scatter=vec3(.006,.003,.018)+vec3(.09,.033,.155)*sq(ember)+vec3(.125,.043,.117)*caustic;
   float ridge=band(abs(mid.x),.70,.872,.024);
   scatter+=vec3(.033,.017,.09)*ridge;
   scatter*=smoothstep(0.,.15,path);
   if(level<.019)scatter+=vec3(.2,.136,.34)*.8;
  }
  vec3 transmitted=behind(outRay,exitPoint)*(1.-exitF);
  float bounce=band(start.y,-1.426,-1.17,.071);
  vec3 ink=mix(vec3(.99,.995,1.),vec3(.56,.46,.95),.45*bounce+.31*abs(start.x));
  outCol+=weight*(trans*transmitted*ink+scatter);
  weight*=exitF*max(max(trans.r,trans.g),trans.b);
  if(weight<.008)break;
  ray=reflect(ray,wall);p=exitPoint+ray*.0006;
 }
 // Fine polished bevels frame the front panel.
 float x=abs(start.x),y=start.y;
 float edge=max(x-.773,max(y-.395,-y-1.365));
 float line=1.-smoothstep(.001,.007,abs(edge));
 outCol+=vec3(.43,.38,.535)*line*max(.08,.61-.47*start.x)*smoothstep(.372,.493,abs(start.z));
 if(y< -1.186){
  float fade=band(y,-1.427,-1.184,.045);
  outCol*=.85+.061*sin(y*213.+2.*x)+.14*fade;
  outCol+=vec3(.22,.19,.36)*fade*(.48+.4*cos(x*11.));
 }
 if(start.z>.499&&x<.76){
  vec2 t=vec2(start.x/1.52+.5,(start.y+.426)/1.52+.5);
  if(t.y>0.&&t.y<1.){
   float lettering=texture(printMap,t).a;
   float a=.5+.5*sin(start.x*5.2+y*3.3+pose.x*3.8);
   vec3 leaf=mix(vec3(.59,.317,.108),vec3(1.8,1.39,.71),.25+.75*a);
   outCol=mix(outCol,leaf,lettering);
  }
 }
 return outCol;
}

// Turned fittings and an independent stopper, in the same depth test as glass.
void fitting(vec3 ro,vec3 rd,float y,float h,float r,int kind,inout float nearT,inout vec3 color){
 vec3 o=ro-vec3(0,y,0);
 float a=max(.00001,dot(rd.xz,rd.xz)),b=dot(o.xz,rd.xz);
 float disc=b*b-a*(dot(o.xz,o.xz)-r*r);
 if(disc<0.)return;
 vec2 walls=(-b+vec2(-1.,1.)*sqrt(disc))/a;
 vec2 ends=(vec2(-h,h)-o.y)/(abs(rd.y)<.00001?.00001:rd.y);
 float t=max(walls.x,min(ends.x,ends.y));
 if(t<0.||t>nearT||t>min(walls.y,max(ends.x,ends.y)))return;
 nearT=t;
 vec3 p=o+rd*t;
 float az=atan(p.z,p.x),rou=length(p.xz);
 vec3 n=normalize(vec3(p.x,0.,p.z));
 float bevel=kind==3?.035:.009;
 float bend=smoothstep(h-bevel,h,abs(p.y));
 if(rou<r-.0001)bend=1.;
 vec3 endNormal=vec3(0.,sign(p.y),0.);
 float f=1.;
 bool ribs=kind==3&&abs(p.y)<h-.059&&rou>r-.001;
 if(ribs){
  float cut=cos(az*76.);
  f=.37+.61*smoothstep(-1.,.72,cut);
  n.xz=rot(.094*sin(az*76.))*n.xz;
 }
 n=normalize(mix(n,endNormal,bend));
 vec3 reflected=reflect(rd,n);
 if(kind>=3){
  reflected.xy=rot(-pose.w*.36)*reflected.xy;
  reflected.yz=rot(-pose.w*.29)*reflected.yz;
 }
 vec3 env=studio(reflected);
 float grain=noise(vec2(az*643.,p.y*1165.))-.5;
 vec3 alloy=gold*(.065+env*.93)*(.91+.12*grain+.058*sin(p.y*1120.))*f;
 if(kind==1){
  float rad=length(p.xy);
  if(p.z>.04&&rad<.082)alloy=rad<.027?vec3(.003):vec3(.09,.049,.027)+.6*env*band(rad,.051,.079,.009);
 }
 if(kind==3){
  if(abs(p.y)>h-.052)alloy*=.26+band(abs(p.y),h-.044,h,.007)*.94;
  if(rou<r-.046)alloy=vec3(.014,.006,.033)+.19*env+.016*grain;
  if(rou<r-.06&&rou>r-.076)alloy=gold*(env+.24);
 }
 if(kind==4)alloy=vec3(.009,.005,.023)+.13*env;
 color=alloy;
}
void main(){
 vec2 screen=(uv+delta-.5)*vec2(3.66,5.2)+vec2(0.,.20);
 vec3 ro=local(vec3(0.,0.,11.));
 vec3 rd=local(normalize(vec3(screen,-11.)));
 RayHit hit=vessel(ro,rd,0.);
 bool body=hit.a<hit.b;
 float nearest=body?hit.a:60.;
 vec3 color=vec3(0.);
 fitting(ro,rd,.546,.048,.40,2,nearest,color);
 fitting(ro,rd,.602,.023,.363,4,nearest,color);
 fitting(ro,rd,.661,.056,.318,2,nearest,color);
 fitting(ro,rd,.732,.018,.306,2,nearest,color);
 fitting(ro,rd,.814,.089,.114,2,nearest,color);
 fitting(ro,rd,.978-setLight.z*.05,.145,.204,1,nearest,color);
 fitting(ro,rd,1.119-setLight.z*.05,.013,.19,2,nearest,color);
 vec3 co=ro-vec3(.185*pose.w,1.035+pose.w*.94,0.);
 vec3 cd=rd;
 co.xy=rot(.36*pose.w)*co.xy;cd.xy=rot(.36*pose.w)*cd.xy;
 co.yz=rot(.29*pose.w)*co.yz;cd.yz=rot(.29*pose.w)*cd.yz;
 fitting(co,cd,0.,.356,.485,3,nearest,color);
 fitting(co,cd,-.359,.018,.461,4,nearest,color);
 fitting(co,cd,-.38,.01,.466,3,nearest,color);
 if(nearest>50.){frag=vec4(0);return;}
 if(body&&nearest==hit.a)color=glass(ro,rd,hit);
 vec3 c=color*(1.0+.12*setLight.x);
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
 frag=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}`

function makeFoil(){
 const label=document.createElement('canvas')
 label.width=label.height=1024
 const c=label.getContext('2d')
 c.translate(512,512);c.fillStyle=c.strokeStyle='#fff';c.textAlign='center'
 function write(value,y,size,space,serif=false){
  c.font=(serif?'500 ':'600 ')+size+'px '+(serif?'RuhDisplay,Georgia,serif':'RuhText,Arial,sans-serif')
  c.letterSpacing=space+'px';c.fillText(value,space*.5,y)
 }
 c.lineWidth=2.6

 c.save();c.translate(0,-299)
 for(let i=0;i<12;i++){
  c.rotate(Math.PI/6);c.beginPath();c.ellipse(0,-36,16,42,0,0,Math.PI*2);c.stroke()
 }
 c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.fill();c.restore()
 write('Raat',70,267,0,true)
 write('RŪH',-107,68,22,true)
 write('EAU DE PARFUM',207,30,9)
 write('50 ML    ·    1.7 FL OZ',398,24,5)
 for(const i of [-1,1]){
  c.beginPath();c.moveTo(i*125,289);c.lineTo(i*20,289);c.stroke()
 }
 c.translate(0,289);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14)
 return label
}

const vs=(gl,type,source)=>{
 const s=gl.createShader(type)
 gl.shaderSource(s,source);gl.compileShader(s);return s
}
export async function createFlacon(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,preserveDrawingBuffer:true,premultipliedAlpha:true})
 if(!gl)return null
 const prog=gl.createProgram()
 for(const shader of [vs(gl,gl.VERTEX_SHADER,vertex),vs(gl,gl.FRAGMENT_SHADER,fragment)]){
  gl.attachShader(prog,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(prog)
 const parallel=gl.getExtension('KHR_parallel_shader_compile')
 while(parallel&&!gl.getProgramParameter(prog,parallel.COMPLETION_STATUS_KHR))await new Promise(resolve=>requestAnimationFrame(resolve))
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){
  console.warn(gl.getProgramInfoLog(prog),gl.getAttachedShaders(prog)?.map(s=>gl.getShaderInfoLog(s)))
  gl.deleteProgram(prog);return null
 }
 gl.useProgram(prog)
 const tex=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 const lettering=()=>{
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,makeFoil())
  gl.generateMipmap(gl.TEXTURE_2D)
 }
 lettering()
 const [pose,light,delta]=['pose','setLight','delta'].map(n=>gl.getUniformLocation(prog,n))
 let size=0
 function draw(state,quality=1){
  const {s,turn,roll,tilt,lift,night,glint,push}=state
  const requested=Math.round(Math.min(quality===1?480:170,Math.max(64,s*quality*Math.min(2.1,Math.max(quality===1?2:1.44,devicePixelRatio))))/8)*8
  if(requested!==size){
   size=requested;canvas.width=Math.round(size*3.66);canvas.height=Math.round(size*5.2)
   gl.viewport(0,0,canvas.width,canvas.height)
  }
  gl.uniform4f(pose,turn,roll,tilt,lift)
  gl.uniform4f(light,night,glint,push,0)
  gl.uniform2f(delta,0,0)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 return {draw,lettering,dispose(){gl.deleteTexture(tex);gl.deleteProgram(prog)}}
}
