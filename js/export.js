/* Export: PDF (A5-Seiten, Doppelseiten, Broschüre A4 quer), einzelne Artikel, Blätterzeitung, ZIP */
'use strict';
const Exp = {};
Exp.progress = (title)=>{ const t=h('p',null,'Einen Moment …'); const m=modal({title,body:t,noClose:true}); return {set:s=>t.textContent=s,close:m.close}; };
Exp.crcT=(()=>{ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
Exp.crc=b=>{ let c=0xFFFFFFFF; for(let i=0;i<b.length;i++) c=Exp.crcT[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; };
Exp.zip=(files)=>{ const enc=new TextEncoder(), parts=[], cen=[]; let off=0; const u16=n=>[n&255,(n>>8)&255], u32=n=>[n&255,(n>>8)&255,(n>>16)&255,(n>>>24)&255];
 files.forEach(f=>{ const nm=enc.encode(f.name), d=f.data, crc=Exp.crc(d); const lh=Uint8Array.from([0x50,0x4b,3,4,20,0,0,8,0,0,0,0,0x21,0,...u32(crc),...u32(d.length),...u32(d.length),...u16(nm.length),0,0]); parts.push(lh,nm,d);
  cen.push(Uint8Array.from([0x50,0x4b,1,2,20,0,20,0,0,8,0,0,0,0,0x21,0,...u32(crc),...u32(d.length),...u32(d.length),...u16(nm.length),0,0,0,0,0,0,0,0,0,0,0,0,...u32(off)]),nm); off+=lh.length+nm.length+d.length; });
 const cs=cen.reduce((a,b)=>a+b.length,0); parts.push(...cen,Uint8Array.from([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(cs),...u32(off),0,0])); return new Blob(parts,{type:'application/zip'}); };

Exp.check = (S,issue)=>{
 const pages=PAGE.renderAll(S,issue,'print'), res={pages,total:pages.length,unreleased:[],overflow:[],noConsent:[],free:[],noHead:[]};
 PAGE.layoutPages(S,issue).forEach(({slot,first})=>{ slot.items.forEach(id=>{ const a=id&&S.articles[id]; if(!a){ res.free.push(first); return; } if(!SYS.includes(a.kind)&&a.status!=='Freigegeben') res.unreleased.push({page:first,title:a.c.headline||a.topicTitle||'(ohne Titel)',status:a.status});
  (a.c.images||[]).forEach(im=>{ if(im&&im.id&&!im.ok&&!im.id.startsWith('svg:')&&!SYS.includes(a.kind)) res.noConsent.push({page:first,title:a.c.headline||a.topicTitle||'Beitrag'}); }); }); });
 pages.forEach(p=>{ if(p&&p.overflow) res.overflow.push(p.pageNo); }); res.noConsent=res.noConsent.filter((x,i,a)=>a.findIndex(y=>y.page===x.page)===i);
 return res; };
Exp.warnings = (r)=>{ const w=[]; if(r.overflow.length) w.push({lvl:'bad',t:'Zu langer Inhalt: Auf Seite '+r.overflow.join(', ')+' passt nicht der ganze Text. Es würden Inhalte fehlen.'});
 if(r.unreleased.length) w.push({lvl:'warn',t:r.unreleased.length+' Beitrag/Beiträge nicht freigegeben: '+r.unreleased.map(x=>`S. ${x.page} „${x.title}“ (${x.status})`).join('; ')});
 if(r.free.length) w.push({lvl:'warn',t:'Noch freie Seiten ohne Beitrag: '+r.free.join(', ')});
 if(r.noConsent.length) w.push({lvl:'warn',t:'Bilder ohne bestätigte Einwilligung/Bildrechte auf Seite '+r.noConsent.map(x=>x.page).join(', ')+'.'});
 return w; };
Exp.gate = async(S,issue,{strict=false,label='Exportieren'}={})=>{
 const r=Exp.check(S,issue), w=Exp.warnings(r); if(!w.length) return r;
 const ok=await new Promise(res=>{ let d=false; modal({title:'Bitte vorher prüfen',body:h('div',null,w.map(x=>h('div',{class:'banner '+x.lvl},x.t)),h('p',null,strict?'Nicht freigegebene Seiten werden durch eine Platzhalterseite ersetzt.':'Du kannst trotzdem fortfahren.')),actions:[{label:'Abbrechen',onClick:()=>{d=true;res(false);}},{label:label+' – trotzdem',cls:'accent',onClick:()=>{d=true;res(true);}}],onClose:()=>{ if(!d) res(false); }}); });
 return ok?r:null; };

const blankPage=()=>({p:[]});
const placeholderPage=(S)=>({p:[{t:'rect',x:0,y:0,w:148,h:210,fill:'#f2f5f8'},{t:'text',x:74,y:100,s:'Hier erscheint bald',size:6,w:800,fam:LX.F('head'),fill:'#6b7a89',anchor:'middle'},{t:'text',x:74,y:109,s:'ein neuer Beitrag.',size:6,w:800,fam:LX.F('head'),fill:'#6b7a89',anchor:'middle'},{t:'text',x:74,y:200,s:S.config.paperName||'',size:3,fam:LX.F('head'),fill:'#9aa7b4',anchor:'middle'}]});

Exp.sheetJpeg = async(pL,pR,dpi=200)=>{ const k=dpi/25.4, W=Math.round(297*k), Hh=Math.round(210*k); const cv=document.createElement('canvas'); cv.width=W; cv.height=Hh; const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,W,Hh);
 for(const [pg,ox] of [[pL,0.5],[pR,148.5]]){ if(!pg) continue; await IMG.ensure(pg.p.filter(p=>p.t==='img').map(p=>p.id)); c.save(); c.scale(k,k); c.translate(ox,0); c.beginPath(); c.rect(0,0,148,210); c.clip(); drawPrims(c,pg.p); c.restore(); }
 const j=await toJpeg(cv); return {jpg:j,wpx:W,hpx:Hh,wmm:297,hmm:210}; };
Exp.pageJpeg = async(pg,dpi=200)=>{ const cv=await pageCanvas(pg,dpi); const j=await toJpeg(cv); return {jpg:j,wpx:cv.width,hpx:cv.height,wmm:148,hmm:210}; };
Exp.collect = (S,issue,{strict=false}={})=>{ const pages=PAGE.renderAll(S,issue,'print'); if(!strict) return pages;
 const lp=PAGE.layoutPages(S,issue); const out=[]; lp.forEach(({slot,first,count})=>{ const bad=slot.items.some(id=>{ const a=id&&S.articles[id]; return a&&!SYS.includes(a.kind)&&a.status!=='Freigegeben'; }); for(let i=0;i<count;i++) out.push(bad?placeholderPage(S):pages[first-1+i]); }); return out; };
Exp.run = async(title,fn)=>{ const pr=Exp.progress(title); try{ return await fn(pr.set); }catch(e){ console.error(e); toast('Das hat leider nicht geklappt: '+e.message,5000); }finally{ pr.close(); } };
Exp.out = async(blob,name)=>{ const shared=await Util.share(blob,name); toast(shared?'Gesendet/gesichert':'Datei wurde heruntergeladen: '+name); };

Exp.pdfA5 = (S,issue)=>Exp.run('PDF mit einzelnen A5-Seiten',async set=>{ const pages=Exp.collect(S,issue); const out=[]; for(let i=0;i<pages.length;i++){ set(`Seite ${i+1} von ${pages.length} …`); out.push(await Exp.pageJpeg(pages[i])); } return buildPDF(out,issue.title); });
Exp.pdfSpreads = (S,issue)=>Exp.run('PDF mit Doppelseiten',async set=>{ const pages=Exp.collect(S,issue); const n=pages.length, sp=[[null,pages[0]]]; for(let i=1;i<n;i+=2) sp.push([pages[i],pages[i+1]||null]); const out=[]; for(let i=0;i<sp.length;i++){ set(`Doppelseite ${i+1} von ${sp.length} …`); out.push(await Exp.sheetJpeg(sp[i][0],sp[i][1])); } return buildPDF(out,issue.title); });
Exp.bookletPlan = (S,issue)=>{ const pages=Exp.collect(S,issue); const list=pages.map((p,i)=>Object.assign({pg:p},{isBack:i===pages.length-1&&(S.articles[(PAGE.layoutPages(S,issue).slice(-1)[0].slot.items[0])]||{}).kind==='back'})); const padded=padPages(list.map(x=>x)); return {padded,added:padded.filter(x=>!x).length}; };
Exp.pdfBooklet = (S,issue)=>Exp.run('Broschüren-PDF (A4 quer)',async set=>{ const {padded}=Exp.bookletPlan(S,issue); const sheets=bookletSheets(padded.length), out=[]; for(let i=0;i<sheets.length;i++){ set(`Druckseite ${i+1} von ${sheets.length} …`); const [l,r]=sheets[i]; out.push(await Exp.sheetJpeg(padded[l-1]?padded[l-1].pg:blankPage(),padded[r-1]?padded[r-1].pg:blankPage())); } return buildPDF(out,issue.title+' (Broschüre)'); });
Exp.articlePDF = (S,art)=>Exp.run('Artikel als PDF',async set=>{ const tmp={id:'tmp',slots:[{id:'tmps',themeId:art.themeId,items:[art.id]}]}; const pages=PAGE.renderAll(S,tmp,'print'); const out=[]; for(let i=0;i<pages.length;i++){ set(`Seite ${i+1} …`); out.push(await Exp.pageJpeg(pages[i])); } return buildPDF(out,art.c.headline||'Beitrag'); });
Exp.flipbook = (S,issue)=>Exp.run('Digitale Blätterzeitung',async set=>{ const pages=Exp.collect(S,issue,{strict:true}), imgs=[]; for(let i=0;i<pages.length;i++){ set(`Seite ${i+1} von ${pages.length} …`); const cv=await pageCanvas(pages[i],130); imgs.push(cv.toDataURL('image/jpeg',.8)); }
 const ctx=PAGE.context(S,issue), toc=ctx.entries.map(e=>({page:e.page,title:e.title}));
 const html=`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${LX.esc(S.config.paperName)} – ${LX.esc(issue.title)}</title><style>html,body{margin:0;height:100%}</style></head><body><div id="app"></div><script>const images=${JSON.stringify(imgs)};${mountReader.toString()};mountReader(document.getElementById('app'),images,{title:${JSON.stringify(S.config.paperName)},sub:${JSON.stringify((S.config.schoolName||'')+' · '+(issue.title||''))},toc:${JSON.stringify(toc)}});<\/script></body></html>`;
 return new Blob([html],{type:'text/html'}); });
Exp.articleFiles = (S,issue)=>Exp.run('Einzelne Artikeldateien',async set=>{ const files=[], enc=new TextEncoder(); const arts=[]; issue.slots.forEach(s=>s.items.forEach(id=>{ const a=id&&S.articles[id]; if(a&&!SYS.includes(a.kind)) arts.push(a); })); let i=0;
 for(const a of arts){ set(`Artikel ${++i} von ${arts.length} …`); const blob=await Store.exportFile('article',{article:a}); files.push({name:`${String(i).padStart(2,'0')}-${Util.safe(a.c.headline||a.topicTitle||'beitrag')}.reporter.json`,data:new Uint8Array(await blob.arrayBuffer())}); }
 return Exp.zip(files); });
Exp.certificate = async(S,prof)=>{ const st=LX.style(); const p=[{t:'rect',x:0,y:0,w:148,h:210,fill:'#fff'},{t:'rect',x:8,y:8,w:132,h:194,fill:'none',stroke:st.accent,sw:1.6,r:6},{t:'rect',x:12,y:12,w:124,h:186,fill:'none',stroke:'#e0a81b',sw:.6,r:4}];
 const T=(y,s,size,w,fill,fam)=>p.push({t:'text',x:74,y,s,size,w,fam:fam||LX.F('head'),fill:fill||st.ink,anchor:'middle'});
 T(52,'REPORTERURKUNDE',9,900,st.accent); T(75,'Diese Urkunde bekommt',4.4,400,'#51606f',LX.F('body')); T(100,prof.name||'Reporter',12,900,st.acc2); T(122,'weil '+(prof.name?'sie oder er':'du')+' neugierig war,',4.4,400,'#51606f',LX.F('body')); T(131,'Fragen gestellt hat und eigene Geschichten erzählt.',4.4,400,'#51606f',LX.F('body'));
 const roles=(prof.roles||[]).map(r=>(D.roles.find(x=>x.id===r)||{}).name).filter(Boolean); if(roles.length) T(148,'Rollen: '+roles.join(', '),3.8,700,st.ink);
 T(185,S.config.paperName+' · '+S.config.schoolName,3.4,700,'#6b7a89'); T(193,new Date().toLocaleDateString('de-DE'),3.2,400,'#6b7a89',LX.F('body'));
 const j=await Exp.pageJpeg({p}); return buildPDF([j],'Reporterurkunde'); };
