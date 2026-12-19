/* Lokale Speicherung (IndexedDB), Zustand, Projektdateien (Export/Import) */
'use strict';
const ST = ['Noch frei','In Arbeit','Zur Durchsicht','Bitte überarbeiten','Fertig','Freigegeben'];
const ST_ICON = {'Noch frei':'⚪','In Arbeit':'✏️','Zur Durchsicht':'👀','Bitte überarbeiten':'↩️','Fertig':'✅','Freigegeben':'🌟'};
const DB = {db:null,mem:{},memImg:{},ok:false};
DB.open = ()=>new Promise(res=>{
 try{ const rq=indexedDB.open('reporterwerkstatt',1);
  rq.onupgradeneeded=()=>{ const d=rq.result; d.createObjectStore('kv'); d.createObjectStore('images',{keyPath:'id'}); };
  rq.onsuccess=()=>{ DB.db=rq.result; DB.ok=true; res(true); }; rq.onerror=()=>res(false); rq.onblocked=()=>res(false);
 }catch(e){ res(false); }
});
DB.tx = (store,mode,fn)=>new Promise((res,rej)=>{ const t=DB.db.transaction(store,mode), s=t.objectStore(store), r=fn(s); t.oncomplete=()=>res(r&&r.result); t.onerror=()=>rej(t.error); t.onabort=()=>rej(t.error); });
DB.get = k=>DB.ok?DB.tx('kv','readonly',s=>s.get(k)):Promise.resolve(DB.mem[k]);
DB.set = (k,v)=>{ if(!DB.ok){ DB.mem[k]=v; return Promise.resolve(); } return DB.tx('kv','readwrite',s=>s.put(v,k)); };
DB.putImage = rec=>{ if(!DB.ok){ DB.memImg[rec.id]=rec; return Promise.resolve(); } return DB.tx('images','readwrite',s=>s.put(rec)); };
DB.allImages = ()=>DB.ok?DB.tx('images','readonly',s=>s.getAll()):Promise.resolve(Object.values(DB.memImg));
DB.getImage = id=>DB.ok?DB.tx('images','readonly',s=>s.get(id)):Promise.resolve(DB.memImg[id]);
DB.clear = async()=>{ if(DB.ok){ await DB.tx('kv','readwrite',s=>s.clear()); await DB.tx('images','readwrite',s=>s.clear()); } DB.mem={}; DB.memImg={}; };

const clone = o=>JSON.parse(JSON.stringify(o));
const Store = {S:null,saveT:null,dirty:false,lastSaved:0,listeners:[]};
Store.defaultConfig = ()=>({
 schoolName:'Arnold-Jansen-Schule', paperName:'AJ-Augenblick', logo:'svg:aj', classes:[{id:'k0',name:'Waschbärenklasse',icon:'🦝'},{id:'k1',name:'Pandaklasse',icon:'🐼'},{id:'k2',name:'Seepferdchenklasse',icon:'svg:seahorse'},{id:'k3',name:'Otterklasse',icon:'🦦'},{id:'k4',name:'Drachenklasse',icon:'🐉'},{id:'k5',name:'Koalaklasse',icon:'🐨'},{id:'k6',name:'Fuchsklasse',icon:'🦊'},{id:'k7',name:'Walklasse',icon:'🐋'}], motto:'Von Kindern. Für Kinder. Durch Kinderaugen.', palette:'blau', fontPreset:'klassisch', pinHash:null,
 themes:D.themes.map(t=>({id:t.id,name:t.name,color:t.color,icon:t.icon,off:false,topics:t.topics.map((x,i)=>({id:t.id+'-'+i,title:x,off:false}))})),
 missions:D.missions.map(m=>({id:m.id,text:m.text,off:false})), layoutsOff:[], orderOverrides:{}, rubricsOff:[]
});
Store.newState = ()=>{ const S={v:1,config:Store.defaultConfig(),profiles:[],articles:{},issues:[],currentIssue:null,profile:null,created:Date.now()}; return S; };
Store.mkArticle = (S,o)=>{
 const kind=o.kind||'text', lay=o.layout||(LX.compat(kind)[0]||'classic');
 const a={id:uid('art'),kind,layout:lay,c:o.c||K.empty(kind),themeId:o.themeId||null,topicId:o.topicId||null,topicTitle:o.topicTitle||'',rubric:o.rubric||'',owner:o.owner||null,status:o.status||'In Arbeit',extra:0,variant:null,notes:{info:'',qs:[],src:{}},check:{},comments:[],versions:[],skip:{},seen:{},created:Date.now(),updated:Date.now()};
 return a;
};
Store.newIssue = (S,{title,number,date})=>{
 const mk=(kind,layout,themeId)=>{ const a=Store.mkArticle(S,{kind,layout,themeId,status:'In Arbeit'}); a.c=clone(K.sample[kind]||K.empty(kind)); if(kind==='cover'){a.c.headline=S.config.paperName; a.c.sub=''; a.c.images=[]; a.c.teasers=[];} if(kind==='toc'){a.c.headline='Das steht drin';a.c.body='';} if(kind==='team'){a.c.members=[];a.c.body='';a.c.images=[];a.c.headline='Unser Redaktionsteam';} if(kind==='impressum'){a.c.headline='Impressum';a.c.body='Herausgeber: Schülerzeitungs-AG\nSchule: '+S.config.schoolName+'\nRedaktionsleitung: \nAuflage: \nBilder: Alle Bilder wurden von Kindern gezeichnet oder mit Einwilligung fotografiert.\nVeröffentlicht erst nach Freigabe durch die Redaktionsleitung.';} if(kind==='back'){a.c.headline=S.config.motto;a.c.body='Nächste Ausgabe im Frühling. Habt ihr Ideen? Schreibt uns!';a.c.images=[];} S.articles[a.id]=a; return a.id; };
 const slots=[]; const sl=(items,themeId)=>({id:uid('slot'),themeId:themeId||null,items});
 slots.push(sl([mk('cover','cover')])); slots.push(sl([mk('toc','toc')]));
 S.config.themes.forEach(t=>slots.push(sl([null],t.id))); slots.push(sl([null],null)); slots.push(sl([null],null));
 slots.push(sl([mk('team','team'),mk('impressum','impressum')])); slots.push(sl([mk('back','back')]));
 const is={id:uid('issue'),title:title||'Neue Ausgabe',number:number||'01',date:date||new Date().toLocaleDateString('de-DE',{month:'long',year:'numeric'}),slots,created:Date.now()};
 S.issues.push(is); S.currentIssue=is.id; return is;
};
Store.issue = (S)=>S.issues.find(i=>i.id===S.currentIssue)||S.issues[0];
Store.save = async()=>{ clearTimeout(Store.saveT); Store.dirty=false; try{ await DB.set('state',JSON.stringify(Store.S)); Store.lastSaved=Date.now(); Store.listeners.forEach(f=>f('saved')); return true; }catch(e){ console.error(e); Store.listeners.forEach(f=>f('error')); return false; } };
Store.touch = ()=>{ Store.dirty=true; Store.listeners.forEach(f=>f('dirty')); clearTimeout(Store.saveT); Store.saveT=setTimeout(Store.save,500); };
Store.load = async()=>{
 const ok=await DB.open(); let raw=ok?await DB.get('state'):null; let S=null;
 if(raw){ try{ S=JSON.parse(raw); }catch(e){ S=null; } }
 if(!S){ S=Store.newState(); } Store.S=S;
 // Migration / Ergänzung fehlender Felder
 const dc=Store.defaultConfig(); S.config=Object.assign({},dc,S.config); if(S.config.paperName==='Die Reporterwerkstatt') S.config.paperName='AJ-Augenblick'; if(S.config.schoolName==='Unsere Grundschule') S.config.schoolName='Arnold-Jansen-Schule'; if(!S.config.logo&&!S.config._logoSet) S.config.logo='svg:aj'; S.profiles=S.profiles||[]; S.articles=S.articles||{}; S.issues=S.issues||[];
 if(!S.issues.length) Store.newIssue(S,{title:'Ausgabe 1',number:'01'});
 const imgs=await DB.allImages(); imgs.forEach(r=>IMG.fromBlob(r.blob,r.id,r.w,r.h));
 Store.apply(); return S;
};
Store.apply = ()=>{ const c=Store.S.config; LX.preset=c.fontPreset||'klassisch'; LX.palette=c.palette||'blau'; };

/* ---------- Projektdateien ---------- */
Store.collectImages = (arts,extra=[])=>{ const ids=new Set(extra); arts.forEach(a=>{ ((a.c&&a.c.images)||[]).forEach(i=>i&&i.id&&ids.add(i.id)); }); return [...ids].filter(id=>id&&!id.startsWith('svg:')); };
Store.exportFile = async(scope,opts={})=>{ // scope: 'all' | 'article'
 const S=Store.S; let pack={format:'reporterwerkstatt',version:1,scope,exported:new Date().toISOString()};
 let arts;
 if(scope==='article'){ arts=[opts.article]; pack.articles={[opts.article.id]:opts.article}; }
 else { pack.config=S.config; pack.profiles=S.profiles; pack.issues=S.issues; pack.articles=S.articles; pack.currentIssue=S.currentIssue; arts=Object.values(S.articles); }
 const ids=Store.collectImages(arts,scope==='all'&&S.config.logo?[S.config.logo]:[]); pack.images={};
 for(const id of ids){ const d=await IMG.toDataURL(id); if(d) pack.images[id]={d,w:IMG.metaOf(id).w,h:IMG.metaOf(id).h}; }
 return new Blob([JSON.stringify(pack)],{type:'application/json'});
};
Store.importImages = async(images)=>{ for(const [id,o] of Object.entries(images||{})){ if(IMG.url[id]) continue; const b=await (await fetch(o.d)).blob(); await IMG.fromBlob(b,id,o.w,o.h); await DB.putImage({id,blob:b,w:o.w,h:o.h,name:'Import'}); } };
Store.importFile = async(text,mode)=>{ // mode: 'merge' (als neue Inhalte) | 'replace'
 const pack=JSON.parse(text); if(pack.format!=='reporterwerkstatt') throw new Error('Das ist keine Datei der Reporterwerkstatt.');
 await Store.importImages(pack.images); const S=Store.S; const report={articles:0,issues:0};
 if(pack.scope==='article'){ const a=Object.values(pack.articles)[0]; if(S.articles[a.id]) a.id=uid('art'); a.owner=S.profile||a.owner; S.articles[a.id]=a; report.articles=1; }
 else if(mode==='replace'){ Object.assign(S,{config:pack.config,profiles:pack.profiles,issues:pack.issues,articles:pack.articles,currentIssue:pack.currentIssue}); report.issues=pack.issues.length; report.articles=Object.keys(pack.articles).length; }
 else { const map={}; for(const [id,a] of Object.entries(pack.articles)){ const nid=S.articles[id]?uid('art'):id; map[id]=nid; a.id=nid; S.articles[nid]=a; report.articles++; }
  (pack.issues||[]).forEach(is=>{ is.id=S.issues.find(x=>x.id===is.id)?uid('issue'):is.id; is.title=is.title+' (importiert)'; is.slots.forEach(s=>{ s.items=s.items.map(i=>i?map[i]:i); }); S.issues.push(is); report.issues++; });
  (pack.profiles||[]).forEach(p=>{ if(!S.profiles.find(x=>x.id===p.id)) S.profiles.push(p); }); }
 Store.apply(); await Store.save(); return report;
};
const Util = {
 download:(blob,name)=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },4000); },
 share:async(blob,name)=>{ const file=new File([blob],name,{type:blob.type}); if(navigator.canShare&&navigator.canShare({files:[file]})){ try{ await navigator.share({files:[file],title:name}); return true; }catch(e){ if(e.name==='AbortError') return true; } } Util.download(blob,name); return false; },
 safe:s=>String(s||'datei').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().replace(/\s+/g,'-').slice(0,60)||'datei',
 hash:async s=>{ const data=new TextEncoder().encode('rw1:'+s); if(window.crypto&&crypto.subtle){ try{ const b=await crypto.subtle.digest('SHA-256',data); return 's'+[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); }catch(e){} } let a=0x811c9dc5,b2=0x1b873593; for(const x of data){ a=Math.imul(a^x,16777619)>>>0; b2=Math.imul(b2+x,2246822519)>>>0; b2^=b2>>>13; } return 'f'+a.toString(16)+b2.toString(16); }
};
