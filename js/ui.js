/* Kleine UI-Helfer: Elemente erzeugen, Dialoge, Hinweise */
'use strict';
function h(tag,attrs,...kids){
 const el=document.createElement(tag); attrs=attrs||{};
 for(const [k,v] of Object.entries(attrs)){
  if(v==null||v===false) continue;
  if(k==='class') el.className=v; else if(k==='html') el.innerHTML=v; else if(k==='style') el.style.cssText=v;
  else if(k.startsWith('on')&&typeof v==='function') el.addEventListener(k.slice(2),v);
  else if(k==='value') el.value=v; else if(k==='checked') el.checked=!!v; else if(v===true) el.setAttribute(k,''); else el.setAttribute(k,v);
 }
 const add=x=>{ if(x==null||x===false) return; if(Array.isArray(x)) return x.forEach(add); el.appendChild(x.nodeType?x:document.createTextNode(x)); };
 kids.forEach(add); return el;
}
const $ = (s,r)=>(r||document).querySelector(s);
function toast(msg,ms=2600){ document.querySelectorAll('.toast').forEach(t=>t.remove()); const t=h('div',{class:'toast',role:'status'},msg); document.body.appendChild(t); setTimeout(()=>t.remove(),ms); }
function modal({title,body,actions=[],wide,onClose,noClose}){
 const ov=h('div',{class:'ov',role:'dialog','aria-modal':'true'});
 const close=()=>{ ov.remove(); document.removeEventListener('keydown',esc); if(onClose) onClose(); };
 const esc=e=>{ if(e.key==='Escape'&&!noClose) close(); };
 const sheet=h('div',{class:'sheet'+(wide?' wide':'')},
  h('div',{class:'hd'},h('h2',null,title||''),noClose?null:h('button',{class:'btn sm ghost','aria-label':'Schließen',onclick:close},'✕')),
  h('div',{class:'bd'},body),
  actions.length?h('div',{class:'ft'},actions.map(a=>h('button',{class:'btn '+(a.cls||(a.primary?'primary':'')),onclick:async()=>{ if(a.onClick){ const r=await a.onClick(close); if(r===false) return; } if(!a.keep) close(); }},a.label))):null);
 ov.appendChild(sheet); if(!noClose) ov.addEventListener('pointerdown',e=>{ if(e.target===ov) close(); });
 document.addEventListener('keydown',esc); document.body.appendChild(ov); return {close,el:ov,sheet};
}
function ask(title,text,ok='Ja',cancel='Abbrechen',cls='primary'){ return new Promise(res=>{ let done=false; const m=modal({title,body:h('p',null,text),actions:[{label:cancel,onClick:()=>{done=true;res(false);}},{label:ok,cls,onClick:()=>{done=true;res(true);}}],onClose:()=>{ if(!done) res(false); }}); }); }
function info(title,body){ return modal({title,body:typeof body==='string'?h('p',null,body):body,actions:[{label:'Okay',primary:true}]}); }
function promptText(title,label,value='',opts={}){ return new Promise(res=>{ let done=false; const inp=opts.long?h('textarea',{value,placeholder:opts.ph||''}):h('input',{type:opts.type||'text',value,placeholder:opts.ph||'',enterkeyhint:'done'});
 const m=modal({title,body:h('label',{class:'field'},h('span',{class:'l'},label),inp),actions:[{label:'Abbrechen',onClick:()=>{done=true;res(null);}},{label:opts.ok||'Fertig',primary:true,onClick:()=>{done=true;res(inp.value);}}],onClose:()=>{ if(!done) res(null); }}); setTimeout(()=>inp.focus(),80); if(!opts.long) inp.addEventListener('keydown',e=>{ if(e.key==='Enter'){ done=true; res(inp.value); m.close(); } }); }); }
const fmtDate = t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const debounce=(fn,ms)=>{ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a),ms); }; };
const wordCount = s=>(String(s||'').trim().match(/\S+/g)||[]).length;
const pick = a=>a[Math.floor(Math.random()*a.length)];
function pageEl(pg,cls){ const d=h('div',{class:'pg'+(cls?' '+cls:'')}); d.innerHTML=pageSVG(pg); return d; }
