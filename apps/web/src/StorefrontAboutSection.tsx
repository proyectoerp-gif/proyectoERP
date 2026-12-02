import React,{useEffect,useState} from 'react';
import {defaultStorefrontContent,loadStorefrontContent,storefrontAboutImage} from './storefrontContentApi';
export function StorefrontAboutSection({base,onAsk}:{base:string;onAsk:()=>void}){
  const [content,setContent]=useState(defaultStorefrontContent);
  useEffect(()=>{
    let disposed=false,busy=false;let controller:AbortController|undefined;
    const refresh=async()=>{if(disposed||busy||document.visibilityState==='hidden')return;busy=true;controller=new AbortController();const timeout=setTimeout(()=>controller?.abort(),10000);try{const row=await loadStorefrontContent(base,controller.signal);if(!disposed)setContent(row);}catch{/* Preserve the last confirmed content. */}finally{clearTimeout(timeout);busy=false;}};
    void refresh();const timer=window.setInterval(()=>void refresh(),60000);const resume=()=>void refresh();document.addEventListener('visibilitychange',resume);
    return()=>{disposed=true;controller?.abort();window.clearInterval(timer);document.removeEventListener('visibilitychange',resume);};
  },[base]);
  const about=content.about;
  return <section id="negocio" className="store-about store-container">
    <div className="store-about-image"><img key={content.imageVersion} src={storefrontAboutImage(base,content.imageVersion)} alt={about.imageAlt} width="1100" height="1100" loading="lazy"/>{about.imageCaption&&<small>{about.imageCaption}</small>}</div>
    <div className="store-about-copy"><p className="store-eyebrow">{about.eyebrow}</p><h2>{about.title} {about.accent&&<em>{about.accent}</em>}</h2><p>{about.text}</p>{about.secondaryText&&<p>{about.secondaryText}</p>}<button type="button" onClick={onAsk}>{about.buttonText}</button></div>
  </section>;
}
