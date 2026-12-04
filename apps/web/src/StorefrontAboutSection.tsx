import React from 'react';
import {storefrontAboutImage,type StorefrontContent} from './storefrontContentApi';
export function StorefrontAboutSection({base,onAsk,content}:{base:string;onAsk:()=>void;content:StorefrontContent}){
  const about=content.about;
  return <section id="negocio" className="store-about store-container">
    <div className="store-about-image"><img key={content.imageVersion} src={storefrontAboutImage(base,content.imageVersion)} alt={about.imageAlt} width="1100" height="1100" loading="lazy"/>{about.imageCaption&&<small>{about.imageCaption}</small>}</div>
    <div className="store-about-copy"><p className="store-eyebrow">{about.eyebrow}</p><h2>{about.title} {about.accent&&<em>{about.accent}</em>}</h2><p>{about.text}</p>{about.secondaryText&&<p>{about.secondaryText}</p>}<button type="button" onClick={onAsk}>{about.buttonText}</button></div>
  </section>;
}
