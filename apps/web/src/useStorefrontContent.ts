import {useEffect,useState} from 'react';
import {defaultStorefrontContent,loadStorefrontContent} from './storefrontContentApi';
export function useStorefrontContent(base:string){
  const [content,setContent]=useState(defaultStorefrontContent);
  useEffect(()=>{
    let disposed=false,busy=false;let controller:AbortController|undefined;
    const refresh=async()=>{
      if(disposed||busy||document.visibilityState==='hidden')return;
      busy=true;controller=new AbortController();const timeout=window.setTimeout(()=>controller?.abort(),10000);
      try{const row=await loadStorefrontContent(base,controller.signal);if(!disposed)setContent(row);}catch{/* Preserve the last confirmed website settings. */}finally{window.clearTimeout(timeout);busy=false;}
    };
    void refresh();const interval=window.setInterval(()=>void refresh(),60000),resume=()=>void refresh();document.addEventListener('visibilitychange',resume);
    return()=>{disposed=true;controller?.abort();window.clearInterval(interval);document.removeEventListener('visibilitychange',resume);};
  },[base]);
  return content;
}
