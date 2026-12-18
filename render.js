/* Bilder, SVG-/Canvas-Renderer, Seitenaufbau (Ausgabe → physische Seiten) und PDF-Writer */
'use strict';
const uid = (p='id')=>p+'_'+Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const IMG = {meta:{}, url:{}, el:{}, svg:{}, store:null};
IMG.getUrl = id=>{
 if(IMG.url[id]) return IMG.url[id];
 if(id&&id.startsWith('svg:')&&IMG.svg[id.slice(4)]){ IMG.meta[id]={w:1000,h:700}; return IMG.url[id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(IMG.svg[id.slice(4)]); }
 return null;
};
IMG.metaOf = id=>{ IMG.getUrl(id); return IMG.meta[id]||{w:1000,h:700}; };
IMG.ensure = (ids)=>Promise.all([...new Set(ids)].filter(Boolean).map(id=>{
 if(IMG.el[id]) return IMG.el[id]; const url=IMG.getUrl(id); if(!url) return null;
 return IMG.el[id]=new Promise(res=>{ const im=new Image(); im.onload=()=>{ if(!IMG.meta[id]||IMG.meta[id].w==null) IMG.meta[id]={w:im.naturalWidth,h:im.naturalHeight}; IMG.el[id]=im; res(im); }; im.onerror=()=>{ delete IMG.el[id]; res(null); }; im.src=url; });
}));
IMG.fromBlob = async (blob,id,w,h)=>{ IMG.url[id]=URL.createObjectURL(blob); IMG.meta[id]={w,h}; };
IMG.addFile = async (file,maxSide=1600)=>{
 const url=URL.createObjectURL(file);
 const im=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error('Bild konnte nicht gelesen werden')); i.src=url; });
 let w=im.naturalWidth,h=im.naturalHeight; const s=Math.min(1,maxSide/Math.max(w,h)); w=Math.round(w*s); h=Math.round(h*s);
 const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,w,h); c.drawImage(im,0,0,w,h); URL.revokeObjectURL(url);
 const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.86)); const id=uid('img');
 await IMG.fromBlob(blob,id,w,h); await DB.putImage({id,blob,w,h,name:file.name||'Bild'}); return id;
};
IMG.toDataURL = async id=>{ const u=IMG.getUrl(id); if(!u) return null; if(u.startsWith('data:')) return u; const b=await (await fetch(u)).blob(); return await new Promise(r=>{ const fr=new FileReader(); fr.onload=()=>r(fr.result); fr.readAsDataURL(b); }); };
IMG.cropRect = (meta,r,fx,fy,z,contain)=>{ const s=(contain?Math.min(r.w/meta.w,r.h/meta.h):Math.max(r.w/meta.w,r.h/meta.h))*(contain?1:z); const dw=meta.w*s, dh=meta.h*s; return contain?{x:r.x+(r.w-dw)/2,y:r.y+(r.h-dh)/2,w:dw,h:dh}:{x:r.x+(r.w-dw)*fx,y:r.y+(r.h-dh)*fy,w:dw,h:dh}; };

/* ---------- SVG ---------- */
let _cid=0;
const R3 = n=>Math.round(n*100)/100;
function primSVG(p){
 const dash=p.dash?` stroke-dasharray="${p.dash}"`:'', op=p.op!=null&&p.op!==1?` opacity="${p.op}"`:'';
 if(p.t==='rect'){ const fill=p.fill&&p.fill!=='none'?p.fill:'none'; return `<rect x="${R3(p.x)}" y="${R3(p.y)}" width="${R3(p.w)}" height="${R3(p.h)}" rx="${p.r||0}" fill="${fill}"${op}${p.stroke?` stroke="${p.stroke}" stroke-width="${p.sw||.3}"`:''}${dash}/>`; }
 if(p.t==='text'){ if(!p.s) return ''; return `<text x="${R3(p.x)}" y="${R3(p.y)}" font-size="${R3(p.size)}" font-weight="${p.w||400}" font-family="${LX.esc(p.fam).replace(/&quot;/g,"'")}" fill="${p.fill}"${p.anchor?` text-anchor="${p.anchor}"`:''}${p.i?' font-style="italic"':''}${op}>${LX.esc(p.s)}</text>`; }
 if(p.t==='path') return `<path d="${p.d}" fill="${p.fill||'none'}"${p.stroke?` stroke="${p.stroke}" stroke-width="${p.sw||.3}" stroke-linejoin="round"`:''}${op}/>`;
 if(p.t==='line') return `<line x1="${R3(p.x1)}" y1="${R3(p.y1)}" x2="${R3(p.x2)}" y2="${R3(p.y2)}" stroke="${p.stroke}" stroke-width="${p.sw}"${dash}/>`;
 if(p.t==='img'){ const url=IMG.getUrl(p.id); if(!url) return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="#dfe6ec"/>`;
  const m=IMG.metaOf(p.id), d=IMG.cropRect(m,p,p.fx,p.fy,p.z,p.contain), id='c'+(++_cid);
  return `<clipPath id="${id}"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.r||0}"/></clipPath><image href="${url}" x="${R3(d.x)}" y="${R3(d.y)}" width="${R3(d.w)}" height="${R3(d.h)}" preserveAspectRatio="none" clip-path="url(#${id})"/>`; }
 return '';
}
function pageSVG(pg,o={}){
 const regs=(pg.reg||[]).map((r,i)=>`<rect class="reg" data-i="${i}" x="${R3(r.x)}" y="${R3(r.y)}" width="${R3(r.w)}" height="${R3(r.h)}" rx="1.5"><title>${LX.esc(r.label||'')}</title></rect>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pg.w||148} ${pg.h||210}" class="pagesvg" role="img" aria-label="${LX.esc(o.label||'Zeitungsseite')}"><rect width="148" height="210" fill="#fff"/>${pg.p.map(primSVG).join('')}${regs}</svg>`;
}

/* ---------- Canvas ---------- */
function rrect(c,x,y,w,h,r){ r=Math.min(r,w/2,h/2); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function drawPrims(c,prims){
 for(const p of prims){
  c.save(); if(p.op!=null) c.globalAlpha=p.op; c.setLineDash(p.dash?p.dash.split(' ').map(Number):[]);
  if(p.t==='rect'){ rrect(c,p.x,p.y,p.w,p.h,p.r||0); if(p.fill&&p.fill!=='none'){ c.fillStyle=p.fill; c.fill(); } if(p.stroke){ c.lineWidth=p.sw||.3; c.strokeStyle=p.stroke; c.stroke(); } }
  else if(p.t==='text'){ if(p.s){ c.font=`${p.i?'italic ':''}${p.w||400} ${p.size*10}px ${p.fam}`; c.fillStyle=p.fill; c.textAlign=p.anchor==='middle'?'center':p.anchor==='end'?'right':'left'; c.textBaseline='alphabetic'; c.save(); c.scale(.1,.1); c.fillText(p.s,p.x*10,p.y*10); c.restore(); } }
  else if(p.t==='path'){ const P=new Path2D(p.d); if(p.fill&&p.fill!=='none'){ c.fillStyle=p.fill; c.fill(P); } if(p.stroke){ c.lineWidth=p.sw||.3; c.strokeStyle=p.stroke; c.lineJoin='round'; c.stroke(P); } }
  else if(p.t==='line'){ c.beginPath(); c.moveTo(p.x1,p.y1); c.lineTo(p.x2,p.y2); c.strokeStyle=p.stroke; c.lineWidth=p.sw; c.stroke(); }
  else if(p.t==='img'){ const im=IMG.el[p.id]; if(im&&im.naturalWidth){ rrect(c,p.x,p.y,p.w,p.h,p.r||0); c.clip(); const d=IMG.cropRect(IMG.metaOf(p.id),p,p.fx,p.fy,p.z,p.contain); c.drawImage(im,d.x,d.y,d.w,d.h); } else { c.fillStyle='#dfe6ec'; c.fillRect(p.x,p.y,p.w,p.h); } }
  c.restore();
 }
}
async function pageCanvas(pg,dpi=200){
 await IMG.ensure(pg.p.filter(p=>p.t==='img').map(p=>p.id));
 const k=dpi/25.4, cv=document.createElement('canvas'); cv.width=Math.round(148*k); cv.height=Math.round(210*k);
 const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,cv.width,cv.height); c.scale(k,k); drawPrims(c,[{t:'rect',x:0,y:0,w:148,h:210,fill:'#fff'}].concat(pg.p)); return cv;
}
const toJpeg = (cv,q=.88)=>new Promise(r=>cv.toBlob(async b=>r(new Uint8Array(await b.arrayBuffer())),'image/jpeg',q));

/* ---------- PDF-Writer (Bilder pro Seite, exakte Maße in Punkt) ---------- */
const MM = 72/25.4;
function buildPDF(pages /* {jpg:Uint8Array,wpx,hpx,wmm,hmm} */, title='Schülerzeitung'){
 const enc=new TextEncoder(), parts=[], offs=[]; let len=0;
 const push=(d)=>{ const b=typeof d==='string'?enc.encode(d):d; parts.push(b); len+=b.length; };
 const obj=(n,fn)=>{ offs[n]=len; push(`${n} 0 obj\n`); fn(); push('\nendobj\n'); };
 push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); const n=pages.length;
 obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,()=>push(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')}] >>`));
 pages.forEach((p,i)=>{ const po=3+i*3, co=po+1, io=po+2, W=(p.wmm*MM).toFixed(3), H=(p.hmm*MM).toFixed(3), cs=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  obj(po,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${io} 0 R >> >> /Contents ${co} 0 R >>`));
  obj(co,()=>push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
  obj(io,()=>{ push(`<< /Type /XObject /Subtype /Image /Width ${p.wpx} /Height ${p.hpx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`); push(p.jpg); push('\nendstream'); }); });
 const info=3+n*3; obj(info,()=>push(`<< /Title <${[...('\uFEFF'+title)].map(ch=>ch.charCodeAt(0).toString(16).padStart(4,'0')).join('')}> /Producer (Reporterwerkstatt) >>`));
 const xr=len; push(`xref\n0 ${info+1}\n0000000000 65535 f \n`); for(let i=1;i<=info;i++) push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
 push(`trailer\n<< /Size ${info+1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xr}\n%%EOF`);
 const out=new Uint8Array(len); let o=0; parts.forEach(b=>{ out.set(b,o); o+=b.length; }); return new Blob([out],{type:'application/pdf'});
}
/* Reihenfolge für den Broschürendruck (Falz-/Heftbogen): Seitenzahl muss Vielfaches von 4 sein; 0 = Leerseite */
function bookletSheets(n){ const sheets=[]; for(let k=0;k<n/4;k++){ sheets.push([n-2*k,2*k+1]); sheets.push([2*k+2,n-2*k-1]); } return sheets; }
function padPages(list){ const out=list.slice(); while(out.length%4){ const back=out[out.length-1]&&out[out.length-1].isBack; out.splice(back?out.length-1:out.length,0,null); } return out; }

/* ---------- Seitenaufbau ---------- */
const SYS = ['cover','toc','team','impressum','back','solutions'];
const PAGE = {};
PAGE.theme = (cfg,id)=>(cfg.themes||D.themes).find(t=>t.id===id)||{name:'',color:'#6b7a89',icon:'📄'};
PAGE.slotArts = (S,slot)=>slot.items.map(id=>id?S.articles[id]:null);
PAGE.count = (S,slot)=>{ const a=slot.items[0]&&S.articles[slot.items[0]]; return a&&slot.items.length===1&&a.kind==='text'?1+(a.extra||0):1; };
PAGE.layoutPages = (S,issue)=>{ let no=1; return issue.slots.map(s=>{ const first=no; no+=PAGE.count(S,s); return {slot:s,first,count:no-first}; }); };

PAGE.context = (S,issue)=>{
 const lp=PAGE.layoutPages(S,issue), entries=[], sols=[], teasers=[], team=[], seen={};
 lp.forEach(({slot,first})=>{ slot.items.forEach((id,idx)=>{ const a=id&&S.articles[id]; if(!a||SYS.includes(a.kind)) return;
  const title=a.c.headline||a.topicTitle||a.rubric||'(ohne Titel)'; entries.push({page:first,title,by:a.c.author?'von '+a.c.author:''}); if(teasers.length<4&&a.c.headline) teasers.push(a.c.headline);
  if(a.kind==='puzzle'&&a.c.sol!=='here'){ const it=(a.c.items||[]).filter(i=>i&&i.a).map(i=>i.a); if(it.length) sols.push({page:first,title,items:it}); }
  const prof=S.profiles.find(p=>p.id===a.owner), nm=a.c.author||(prof&&prof.name); if(nm&&!seen[nm]){ seen[nm]=1; const role=prof&&prof.roles&&prof.roles[0]?D.roles.find(r=>r.id===prof.roles[0]):null; team.push({t:nm,x:role?role.name:'Reporter'}); } }); });
 return {entries,sols,autoTeasers:teasers,autoTeam:team};
};

PAGE.render = (S,issue,pageNo,mode,ctx)=>{
 const lp=PAGE.layoutPages(S,issue).find(x=>pageNo>=x.first&&pageNo<x.first+x.count); if(!lp) return null;
 const part=pageNo-lp.first, slot=lp.slot, cfg=S.config, arts=PAGE.slotArts(S,slot);
 const out={p:[{t:'rect',x:0,y:0,w:148,h:210,fill:'#fff'}],reg:[],overflow:false,rest:null,slot,part,pageNo,arts};
 const full=slot.items.length===1; const base=LX.frameFor(pageNo,full);
 let sysKind=null;
 arts.forEach((a,i)=>{
  const th=PAGE.theme(cfg,a?a.themeId:slot.themeId);
  if(!a){ if(mode==='work'||mode==='plan'){ const fr=full?base:{x:base.x,y:base.y+i*(base.h/2+1.5),w:base.w,h:base.h/2-1.5}; out.p.push({t:'rect',x:fr.x,y:fr.y,w:fr.w,h:fr.h,fill:th.color,op:.12,r:3,stroke:th.color,sw:.5,dash:'3 2'}); } return; }
  const frame=full?base:{x:base.x,y:base.y+i*(base.h/2+1.5),w:base.w,h:base.h/2-1.5};
  const o={mode:mode==='plan'?'print':mode,frame,col:th.color,themeName:th.name,issue,cfg:{paperName:cfg.paperName,schoolName:cfg.schoolName,logo:cfg.logo,motto:cfg.motto},full};
  if(a.kind==='cover'||a.kind==='toc'||a.kind==='team'||a.kind==='back'||a.kind==='solutions') Object.assign(o,ctx);
  if(part>0){ o.cont=true; const prev=PAGE._rest&&PAGE._rest[a.id+':'+(part-1)]; o.restBlocks=prev||LX.parseBody(a.c.body); }
  const _pal=LX.palette; if(a.variant&&LX.palettes[a.variant]) LX.palette=a.variant; let r; try{ r=LX.renderItem(a,o); } finally { LX.palette=_pal; } if(SYS.includes(a.kind)) sysKind=a.kind;
  if(r.rest&&LX.layouts[a.layout].kind==='text'&&full){ PAGE._rest=PAGE._rest||{}; PAGE._rest[a.id+':'+part]=r.rest; }
  const lastAllowed=part>=(a.extra||0); out.overflow=out.overflow||(r.overflow&&(lastAllowed||!full)); if(r.rest) out.rest=r.rest; if(r.overflow&&full&&LX.layouts[a.layout].kind==='text') out.needMore=true;
  out.p.push(...r.p); r.reg.forEach(g=>out.reg.push(Object.assign({art:a.id,slotItem:i},g)));
  if(!full&&i===0) out.p.push({t:'line',x1:base.x,y1:base.y+base.h/2,x2:base.x+base.w,y2:base.y+base.h/2,stroke:'#9fb0c0',sw:.3,dash:'1 1'});
 });
 if(mode==='work'||mode==='plan'){ const th=PAGE.theme(cfg,(arts[0]||{}).themeId||slot.themeId); out.p.push({t:'rect',x:0,y:0,w:148,h:3,fill:th.color},{t:'rect',x:0,y:207,w:148,h:3,fill:th.color}); }
 if(!['cover','back'].includes(sysKind)){ const left=pageNo%2===0, st=LX.style();
  out.p.push({t:'line',x1:base.x,y1:196,x2:base.x+base.w,y2:196,stroke:'#c4cfda',sw:.25});
  out.p.push({t:'text',x:left?base.x:base.x+base.w,y:201.5,s:String(pageNo),size:3.6,w:800,fam:LX.F('head'),fill:st.accent,anchor:left?'start':'end'});
  out.p.push({t:'text',x:left?base.x+8:base.x+base.w-8,y:201.5,s:cfg.paperName||'',size:2.9,w:400,fam:LX.F('head'),fill:'#6b7a89',anchor:left?'start':'end'}); }
 return out;
};
PAGE.renderAll = (S,issue,mode)=>{ PAGE._rest={}; const ctx=PAGE.context(S,issue), n=PAGE.layoutPages(S,issue).reduce((a,x)=>a+x.count,0), pages=[]; for(let i=1;i<=n;i++) pages.push(PAGE.render(S,issue,i,mode,ctx)); return pages; };

/* Rendert alle Seiten eines Slots (inkl. Fortsetzungsseiten) in richtiger Reihenfolge */
PAGE.renderSlot = (S,issue,slot,mode,ctx)=>{
 PAGE._rest={}; ctx=ctx||PAGE.context(S,issue); const lp=PAGE.layoutPages(S,issue).find(x=>x.slot===slot||x.slot.id===slot.id); if(!lp) return [];
 const out=[]; for(let i=0;i<lp.count;i++) out.push(PAGE.render(S,issue,lp.first+i,mode,ctx)); return out;
};
