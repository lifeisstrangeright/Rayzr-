import * as T from 'three'

export const ease=(v:number,a=0,b=1)=>T.MathUtils.smoothstep(v,a,b)
export function stage(host:HTMLElement){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(40,1,.045,170)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 renderer.domElement.setAttribute('aria-hidden','true')
 host.append(renderer.domElement)
 let width=0,height=0
 function resize(){
  const w=host.clientWidth||1,h=host.clientHeight||1
  if(w===width&&h===height)return
  width=w;height=h
  camera.aspect=w/h
  renderer.setSize(w,h,false)
 }
 function destroy(){
  const disposed=new Set<any>()
  function release(res:any){if(res&&!disposed.has(res)){disposed.add(res);res.dispose()}}
  scene.traverse(obj=>{
   if(obj instanceof T.Mesh){
    release(obj.geometry)
    for(const mat of [obj.material].flat()){
     for(const t of Object.values(mat))if(t instanceof T.Texture)release(t)
     release(mat)
    }
   }
   if(obj instanceof T.Light)obj.dispose()
  })
  release(scene.environment)
  renderer.dispose()
  renderer.domElement.remove()
 }
 return {renderer,scene,camera,resize,destroy}
}
export function texture(w:number,h:number,draw:(ctx:CanvasRenderingContext2D)=>void){
 const c=document.createElement('canvas')
 c.width=w;c.height=h;draw(c.getContext('2d')!)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
export function seed(initial:number){
 let s=initial
 return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
}
