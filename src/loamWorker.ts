import {crops} from './loamCrops'
self.onmessage=({data})=>{crops((key,img,offset)=>self.postMessage({key,img,offset},{transfer:[img]}),new AbortController().signal,data.dpr,data.compact).catch(()=>self.postMessage({error:true}))}
