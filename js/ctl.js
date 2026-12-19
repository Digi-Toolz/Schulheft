/* Eingabe-Elemente für Beiträge: Texte, Listen, Umfrage-Stimmen, Sterne, Rätsel, Bilder, Zeichnen */
'use strict';
const Ctl = {consent:false};
const lab = (f,inner,hint)=>h('label',{class:'field'},h('span',{class:'l'},f.l),inner,hint?h('span',{class:'hint'},hint):null);

Ctl.field = (A,f,ch,ro)=>{
 const c=A.c, dis=ro?{disabled:true}:{};
 const set=(path,v,typing)=>{ K.set(c,path,v); ch(path,typing); };
 switch(f.t){
 case 'text': return lab(f,h('input',Object.assign({type:'text',value:c[f.k]||'',placeholder:f.ph||'',maxlength:f.max||240,oninput:e=>set(f.k,e.target.value,true)},dis)));
 case 'long': { const ta=h('textarea',Object.assign({value:c[f.k]||'',placeholder:f.ph||'',rows:f.rows||10,oninput:e=>{ set(f.k,e.target.value,true); cnt.textContent=wordCount(e.target.value)+' Wörter'; }},dis));
   const cnt=h('span',{class:'muted small'},wordCount(c[f.k])+' Wörter');
   const ins=(txt)=>{ const s=ta.selectionStart||ta.value.length; const before=ta.value.slice(0,s), after=ta.value.slice(s); const pre=before&&!before.endsWith('\n')?'\n':''; ta.value=before+pre+txt+after; ta.focus(); const p=(before+pre+txt).length; ta.setSelectionRange(p,p); set(f.k,ta.value,true); cnt.textContent=wordCount(ta.value)+' Wörter'; };
   const tools=h('div',{class:'row',style:'margin:6px 0'},f.sub?h('button',Object.assign({class:'btn sm',type:'button',onclick:()=>ins('## ')},dis),'Zwischenüberschrift einfügen'):null,h('button',Object.assign({class:'btn sm',type:'button',onclick:()=>ins('')},dis),'Neuer Absatz'),cnt);
   return h('div',{class:'field'},h('span',{class:'l'},f.l),ta,tools,f.sub?h('span',{class:'hint'},'Eine Zeile, die mit „## “ beginnt, wird eine Zwischenüberschrift. Jede neue Zeile ist ein neuer Absatz.'):null); }
 case 'select': return h('div',{class:'field'},h('span',{class:'l'},f.l),h('div',{class:'seg'},f.opts.map(([v,l])=>h('button',Object.assign({type:'button',class:String(c[f.k])===String(v)?'on':'',onclick:e=>{ const val=f.num?+v:v; set(f.k,val); if(f.tpl&&f.k==='stype'){ const empty=!(c.facts||[]).some(x=>x&&x.x); if(empty) c.facts=(K.steckTpl[val]||[]).map(t=>({t,x:''})); } Ctl.refreshAll&&Ctl.refreshAll(); }},dis),l))));
 case 'pair': { const p=c[f.k]=c[f.k]||{name:'',role:''}; return h('div',{class:'field'},h('span',{class:'l'},f.l),h('div',{class:'grid g2'},h('input',Object.assign({type:'text',value:p.name||'',placeholder:f.a.l,oninput:e=>set(f.k+'.name',e.target.value,true)},dis)),h('input',Object.assign({type:'text',value:p.role||'',placeholder:f.b.l,oninput:e=>set(f.k+'.role',e.target.value,true)},dis)))); }
 case 'box': { const b=c[f.k]=c[f.k]||{t:'',x:''}; return h('div',{class:'field'},h('span',{class:'l'},f.l),h('input',Object.assign({type:'text',value:b.t||'',placeholder:'Titel, z. B. Gut zu wissen',style:'margin-bottom:8px',oninput:e=>set(f.k+'.t',e.target.value,true)},dis)),h('textarea',Object.assign({style:'min-height:90px',placeholder:'Text für den Infokasten',value:b.x||'',oninput:e=>set(f.k+'.x',e.target.value,true)},dis))); }
 case 'list': { const box=h('div'); const arr=c[f.k]=c[f.k]||[]; const draw=()=>{ box.innerHTML=''; arr.forEach((v,i)=>{ box.appendChild(h('div',{class:'row',style:'margin-bottom:8px;flex-wrap:nowrap'},h('span',{class:'chip'},String(i+1)),(f.long?h('textarea',Object.assign({style:'min-height:70px',value:v,placeholder:f.ph||'',oninput:e=>{arr[i]=e.target.value;ch(f.k,true);}},dis)):h('input',Object.assign({type:'text',value:v,placeholder:f.ph||'',oninput:e=>{arr[i]=e.target.value;ch(f.k,true);}},dis))),ro?null:h('button',{class:'btn sm danger','aria-label':'Entfernen',onclick:()=>{ arr.splice(i,1); ch(f.k); draw(); }},'✕'))); });
   if(!ro&&arr.length<(f.max||8)) box.appendChild(h('button',{class:'btn sm',type:'button',onclick:()=>{ arr.push(''); ch(f.k); draw(); setTimeout(()=>{ const ins=box.querySelectorAll('input,textarea'); ins[ins.length-1]&&ins[ins.length-1].focus(); },30); }},'＋ Hinzufügen')); }; draw(); return h('div',{class:'field'},h('span',{class:'l'},f.l),box); }
 case 'rows': { const box=h('div'); const arr=c[f.k]=c[f.k]||[]; const draw=()=>{ box.innerHTML=''; const lim=f.count?Math.min(+c[f.count]||arr.length,arr.length||6):arr.length; while(f.count&&arr.length<(+c[f.count]||4)) arr.push({t:''});
   arr.slice(0,f.count?(+c[f.count]||4):arr.length).forEach((row,i)=>{ box.appendChild(h('div',{class:'rowbox'},h('div',{class:'top'},h('b',null,(f.fixed?(f.k==='items'&&c.items&&c.items.length===5?'Platz ':f.k==='panels'?'Bildfeld ':'Nr. '):'Nr. ')+(i+1)),(!ro&&!f.fixed)?h('button',{class:'btn sm danger',onclick:()=>{ arr.splice(i,1); ch(f.k); draw(); }},'Entfernen'):null),
    f.cols.map(col=>col.long?h('textarea',Object.assign({style:'min-height:80px',placeholder:col.l,value:row[col.k]||'',oninput:e=>{row[col.k]=e.target.value;ch(f.k,true);}},dis)):h('input',Object.assign({type:'text',placeholder:col.l,value:row[col.k]||'',oninput:e=>{row[col.k]=e.target.value;ch(f.k,true);}},dis))))); });
   if(!ro&&!f.fixed&&arr.length<(f.max||8)) box.appendChild(h('button',{class:'btn sm',type:'button',onclick:()=>{ const o={}; f.cols.forEach(k=>o[k.k]=''); arr.push(o); ch(f.k); draw(); }},'＋ '+(f.add||'Hinzufügen'))); }; draw(); return h('div',{class:'field'},h('span',{class:'l'},f.l),box); }
 case 'votes': { const box=h('div'); const arr=c[f.k]=c[f.k]||[]; const draw=()=>{ box.innerHTML=''; arr.forEach((o,i)=>{ const cnt=h('div',{class:'cnt'},String(o.v||0));
   box.appendChild(h('div',{class:'rowbox'},h('input',Object.assign({type:'text',placeholder:'Antwort '+(i+1),value:o.t||'',oninput:e=>{o.t=e.target.value;ch(f.k,true);}},dis)),h('div',{class:'row'},h('button',Object.assign({class:'btn',type:'button',onclick:()=>{ o.v=Math.max(0,(o.v||0)-1); cnt.textContent=o.v; ch(f.k); }},dis),'−1'),cnt,h('button',Object.assign({class:'btn primary',type:'button',onclick:()=>{ o.v=(o.v||0)+1; cnt.textContent=o.v; ch(f.k); }},dis),'＋1 Stimme'),ro?null:h('button',{class:'btn sm danger',onclick:()=>{ if(arr.length>2){ arr.splice(i,1); ch(f.k); draw(); } }},'✕')))); });
   if(!ro){ box.appendChild(h('div',{class:'row'},arr.length<(f.max||6)?h('button',{class:'btn sm',type:'button',onclick:()=>{ arr.push({t:'',v:0}); ch(f.k); draw(); }},'＋ Antwort hinzufügen'):null,h('button',{class:'btn primary sm',type:'button',onclick:()=>Ctl.tally(A,ch,draw)},'🗳️ Stimmen sammeln (großer Modus)'))); } }; draw(); return h('div',{class:'field'},h('span',{class:'l'},f.l),h('span',{class:'hint',style:'margin-bottom:6px'},'Frage die Kinder und tippe bei jeder Stimme auf „＋1“. Frage jedes Kind nur einmal. Schreibe keine Namen auf.'),box); }
 case 'stars': { const box=h('div'); const cands=c[f.k]=c[f.k]||[]; const draw=()=>{ box.innerHTML=''; const crit=(c.criteria||[]).map((x,i)=>x?{x,i}:null).filter(Boolean);
   if(!crit.length) box.appendChild(h('div',{class:'banner warn'},'Schreibe zuerst oben deine Kriterien auf (zum Beispiel „Radierkraft“). Dann kannst du hier Sterne vergeben.'));
   cands.forEach((cd,ci)=>{ cd.s=cd.s||[]; box.appendChild(h('div',{class:'rowbox'},h('div',{class:'top'},h('input',Object.assign({type:'text',placeholder:'Name des Kandidaten',value:cd.n||'',oninput:e=>{cd.n=e.target.value;ch(f.k,true);}},dis)),ro?null:h('button',{class:'btn sm danger',onclick:()=>{ cands.splice(ci,1); ch(f.k); draw(); }},'✕')),
     crit.map(({x,i})=>{ const stars=h('div',{class:'row',style:'gap:0'}); const paint=()=>{ stars.innerHTML=''; for(let k=1;k<=5;k++) stars.appendChild(h('button',Object.assign({type:'button',class:'star'+(k<=(cd.s[i]||0)?' on':''),'aria-label':k+' Sterne',onclick:()=>{ cd.s[i]=(cd.s[i]===k?k-1:k); ch(f.k); paint(); }},dis),'★')); }; paint(); return h('div',{class:'row sp'},h('span',{style:'font-weight:700'},x),stars); }))); });
   if(!ro){ box.appendChild(h('div',{class:'row'},cands.length<(f.max||5)?h('button',{class:'btn sm',type:'button',onclick:()=>{ cands.push({n:'',s:[0,0,0,0]}); ch(f.k); draw(); }},'＋ Kandidat hinzufügen'):null,h('button',{class:'btn sm primary',type:'button',onclick:()=>{ let best=-1,bn=''; const nc=(c.criteria||[]).filter(Boolean).length; cands.forEach(cd=>{ let t=0; (c.criteria||[]).forEach((x,i)=>{ if(x) t+=cd.s[i]||0; }); if(cd.n&&t>best){best=t;bn=cd.n;} }); if(bn){ c.winner=bn; ch('winner'); toast('Testsieger: '+bn+' (meiste Sterne)'); Ctl.refreshAll&&Ctl.refreshAll(); } else toast('Gib zuerst Namen und Sterne ein.'); }},'🏆 Testsieger bestimmen'))); } }; Ctl._starsDraw=draw; draw(); return h('div',{class:'field'},h('span',{class:'l'},f.l),box); }
 case 'puzzle': { const box=h('div'); const arr=c[f.k]=c[f.k]||[]; const draw=()=>{ box.innerHTML='';
   arr.forEach((it,i)=>{ const prev=h('div',{class:'chip',style:'margin-top:6px'}); const upd=()=>{ prev.textContent=it.t==='geheim'?('So sieht es aus: '+LX.caesar(it.q||'',+it.shift||3)):''; prev.style.display=it.t==='geheim'?'inline-flex':'none'; }; upd();
    box.appendChild(h('div',{class:'rowbox'},h('div',{class:'top'},h('b',null,'Rätsel '+(i+1)),ro?null:h('button',{class:'btn sm danger',onclick:()=>{ arr.splice(i,1); ch(f.k); draw(); }},'Entfernen')),
     h('select',Object.assign({onchange:e=>{ it.t=e.target.value; ch(f.k); draw(); }},dis),Object.entries(LX.PZ).map(([v,l])=>h('option',{value:v,selected:it.t===v},l))),
     h('input',Object.assign({type:'text',placeholder:it.t==='emoji'?'Emojis, zum Beispiel 🏫📚':it.t==='geheim'?'Wort, das verschlüsselt wird':'Frage oder Rätsel',value:it.q||'',oninput:e=>{it.q=e.target.value;upd();ch(f.k,true);}},dis)),
     h('input',Object.assign({type:'text',placeholder:'Lösung',value:it.a||'',oninput:e=>{it.a=e.target.value;ch(f.k,true);}},dis)),
     it.t==='quiz'||it.t==='scherz'||it.t==='bild'?h('input',Object.assign({type:'text',placeholder:'Kleiner Tipp (freiwillig)',value:it.hint||'',oninput:e=>{it.hint=e.target.value;ch(f.k,true);}},dis)):null,
     it.t==='geheim'?h('label',{class:'field'},h('span',{class:'l'},'Um wie viele Buchstaben verschieben? (1–25)'),h('input',Object.assign({type:'number',min:1,max:25,value:it.shift||3,oninput:e=>{it.shift=Math.max(1,Math.min(25,+e.target.value||3));upd();ch(f.k,true);}},dis)),prev):null,
     it.t==='bild'?h('label',{class:'field'},h('span',{class:'l'},'Welches Bild gehört dazu?'),h('select',Object.assign({onchange:e=>{it.img=+e.target.value;ch(f.k);}},dis),[0,1].map(k=>h('option',{value:k,selected:(it.img||0)===k},'Bild '+(k+1))))):null)); });
   if(!ro&&arr.length<(f.max||6)) box.appendChild(h('button',{class:'btn sm',type:'button',onclick:()=>{ arr.push({t:'quiz',q:'',a:'',hint:''}); ch(f.k); draw(); }},'＋ Rätsel hinzufügen')); }; draw(); return h('div',{class:'field'},h('span',{class:'l'},f.l),box); }
 case 'images': return Ctl.images(A,f,ch,ro);
 }
 return h('div');
};

/* ---- Bilder ---- */
Ctl.pick = (camera)=>new Promise(res=>{ const i=h('input',{type:'file',accept:'image/*',multiple:!camera,style:'position:fixed;left:-999px'}); if(camera) i.setAttribute('capture','environment'); i.onchange=()=>{ res([...i.files]); i.remove(); }; document.body.appendChild(i); i.click(); });
Ctl.consentHint = async()=>{ if(Ctl.consent) return true; const ok=await ask('Darf das Foto in die Zeitung?','Bevor du Fotos von Menschen benutzt: Habe ich alle gefragt, die darauf zu sehen sind? Bei Kindern müssen auch die Eltern einverstanden sein. Fotos aus dem Internet darfst du nicht einfach nehmen.','Ich habe gefragt','Abbrechen'); if(ok) Ctl.consent=true; return ok; };
Ctl.addFiles = async(A,files,ch,max)=>{ if(!files.length) return; const arr=A.c.images=A.c.images||[]; let added=0;
 for(const f of files){ if(arr.filter(Boolean).length>=max){ toast('Mehr Bilder passen nicht auf diese Vorlage.'); break; } try{ const id=await IMG.addFile(f); arr.push({id,cap:'',fx:.5,fy:.5,z:1,ok:false}); added++; }catch(e){ toast('Dieses Bild konnte nicht geladen werden.'); } }
 if(added){ ch('images'); toast(added+' Bild'+(added>1?'er':'')+' hinzugefügt'); } };
Ctl.maxImgs = A=>{ const l=LX.layouts[A.layout]; return Math.max((l&&l.max)||0,1); };
Ctl.images = (A,f,ch,ro)=>{
 const box=h('div'); const lmax=(LX.layouts[A.layout]||{}).max; const max=lmax?lmax:(f.max||1); const draw=()=>{ box.innerHTML=''; const arr=A.c.images=A.c.images||[];
  arr.forEach((im,i)=>{ if(!im||!im.id) return; const url=IMG.getUrl(im.id);
   box.appendChild(h('div',{class:'imgcard'},h('img',{src:url||'',alt:'Bild '+(i+1)}),h('div',{class:'grid',style:'gap:6px'},
    h('input',{type:'text',placeholder:'Bildunterschrift (z. B. Wer oder was ist zu sehen?)',value:im.cap||'',disabled:ro,oninput:e=>{im.cap=e.target.value;ch('images',true);}}),
    h('label',{class:'check'+(im.ok?' on':''),style:'min-height:44px;padding:6px 10px;font-size:.9rem'},h('input',{type:'checkbox',checked:!!im.ok,disabled:ro,onchange:e=>{ im.ok=e.target.checked; ch('images'); e.target.parentNode.classList.toggle('on',im.ok); }}),'Alle Menschen auf dem Bild sind einverstanden (oder es sind keine zu sehen).'),
    ro?null:h('div',{class:'row'},h('button',{class:'btn sm',onclick:()=>Ctl.crop(A,i,ch,draw)},'✂️ Zuschneiden'),h('button',{class:'btn sm',onclick:async()=>{ const fs=await Ctl.pick(false); if(fs[0]){ const id=await IMG.addFile(fs[0]); arr[i]=Object.assign(im,{id,fx:.5,fy:.5,z:1,ok:false}); ch('images'); draw(); } }},'🔄 Austauschen'),
     i>0?h('button',{class:'btn sm','aria-label':'Nach vorn',onclick:()=>{ [arr[i-1],arr[i]]=[arr[i],arr[i-1]]; ch('images'); draw(); }},'◀'):null,i<arr.length-1?h('button',{class:'btn sm','aria-label':'Nach hinten',onclick:()=>{ [arr[i+1],arr[i]]=[arr[i],arr[i+1]]; ch('images'); draw(); }},'▶'):null,
     h('button',{class:'btn sm danger',onclick:()=>{ arr.splice(i,1); ch('images'); draw(); }},'🗑️ Entfernen'))))); });
  if(!ro&&arr.filter(Boolean).length<max){ box.appendChild(h('div',{class:'row'},
   h('button',{class:'btn primary',onclick:async()=>{ if(!(await Ctl.consentHint())) return; await Ctl.addFiles(A,await Ctl.pick(false),ch,max); draw(); }},'🖼️ Bild aus Fotos wählen'),
   h('button',{class:'btn',onclick:async()=>{ if(!(await Ctl.consentHint())) return; await Ctl.addFiles(A,await Ctl.pick(true),ch,max); draw(); }},'📷 Foto aufnehmen'),
   h('button',{class:'btn',onclick:()=>Ctl.draw(A,ch,draw,max)},'✏️ Zeichnen'))); box.appendChild(h('p',{class:'hint muted small'},'Bis zu '+max+' Bild'+(max>1?'er':'')+' passen auf diese Vorlage. Die Kamera darfst du nur benutzen, wenn die Schule es erlaubt.')); }
 }; draw(); Ctl._imgDraw=draw; return h('div',{class:'field'},h('span',{class:'l'},f.l),box); };

Ctl.crop = (A,i,ch,after)=>{
 const im=A.c.images[i]; const meta=IMG.metaOf(im.id); const W=520;
 const asp=Ctl.aspectOf(A,i)||1.4; const vw=Math.min(W,window.innerWidth-70), vh=vw/asp, cv=h('canvas',{width:Math.round(vw*2),height:Math.round(vh*2),style:`width:${vw}px;height:${vh}px;border-radius:12px;background:#ddd;touch-action:none;display:block;margin:auto`});
 const c=cv.getContext('2d'); const st={fx:im.fx==null?.5:im.fx,fy:im.fy==null?.5:im.fy,z:im.z||1};
 const paint=async()=>{ await IMG.ensure([im.id]); const el=IMG.el[im.id]; c.clearRect(0,0,cv.width,cv.height); const d=IMG.cropRect(meta,{x:0,y:0,w:cv.width,h:cv.height},st.fx,st.fy,st.z); if(el&&el.naturalWidth) c.drawImage(el,d.x,d.y,d.w,d.h); };
 let drag=null; cv.addEventListener('pointerdown',e=>{ drag={x:e.clientX,y:e.clientY,fx:st.fx,fy:st.fy}; cv.setPointerCapture(e.pointerId); });
 cv.addEventListener('pointermove',e=>{ if(!drag) return; const s=Math.max(vw/meta.w,vh/meta.h)*st.z, dw=meta.w*s-vw, dh=meta.h*s-vh; if(dw>0.5) st.fx=Math.max(0,Math.min(1,drag.fx-(e.clientX-drag.x)/dw)); if(dh>0.5) st.fy=Math.max(0,Math.min(1,drag.fy-(e.clientY-drag.y)/dh)); paint(); });
 cv.addEventListener('pointerup',()=>drag=null);
 const zr=h('input',{type:'range',min:1,max:3,step:.05,value:st.z,style:'width:100%;min-height:44px',oninput:e=>{ st.z=+e.target.value; paint(); }});
 modal({title:'Bild zuschneiden',body:h('div',null,h('p',{class:'muted'},'Ziehe das Bild mit dem Finger. Mit dem Regler vergrößerst du den Ausschnitt.'),cv,h('label',{class:'field',style:'margin-top:10px'},h('span',{class:'l'},'Ausschnitt vergrößern'),zr)),actions:[{label:'Abbrechen'},{label:'Fertig',primary:true,onClick:()=>{ Object.assign(im,st); ch('images'); after&&after(); }}]}); paint();
};
Ctl.aspectOf = (A,i)=>{ try{ const hostIssue=Ctl.pageHost&&Ctl.pageHost(); if(!hostIssue) return null; const pages=hostIssue(); for(const pg of pages){ const pr=pg.p.filter(p=>p.t==='img'&&p.id===A.c.images[i].id); if(pr[0]) return pr[0].w/pr[0].h; } }catch(e){} return null; };

/* ---- Stimmen sammeln: großer Modus ---- */
Ctl.tally = (A,ch,after)=>{
 const arr=A.c.options; const pal=['#1f5fa8','#e8452c','#e0a81b','#2e9a62','#8a5bc0','#17a2a0']; const box=h('div'); const tot=h('p',{class:'muted',style:'font-weight:700'});
 const draw=()=>{ box.innerHTML=''; tot.textContent='Bisher abgegebene Stimmen: '+arr.reduce((a,o)=>a+(o.v||0),0); arr.forEach((o,i)=>{ box.appendChild(h('div',{class:'tally'},h('button',{class:'big',style:'background:'+pal[i%6],onclick:()=>{ o.v=(o.v||0)+1; ch('options'); draw(); }},(o.t||('Antwort '+(i+1)))),h('div',{class:'cnt'},String(o.v||0)),h('button',{class:'btn',onclick:()=>{ o.v=Math.max(0,(o.v||0)-1); ch('options'); draw(); }},'−1'))); }); };
 draw(); modal({title:'Stimmen sammeln',wide:true,body:h('div',null,h('p',null,'Gib das iPad weiter oder frage laut. Tippe bei jeder Stimme genau einmal auf die Antwort.'),tot,box),actions:[{label:'Fertig',primary:true,onClick:()=>after&&after()}]});
};

/* ---- Zeichnen ---- */
Ctl.draw = (A,ch,after,max)=>{
 const cv=h('canvas',{class:'drawcv',width:1200,height:840}), c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,1200,840); c.lineCap='round'; c.lineJoin='round';
 let col='#1c2733', size=8, eraser=false, drawing=false, last=null; const hist=[];
 const snap=()=>{ hist.push(c.getImageData(0,0,1200,840)); if(hist.length>25) hist.shift(); };
 const pos=e=>{ const r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)*1200/r.width,y:(e.clientY-r.top)*840/r.height}; };
 cv.addEventListener('pointerdown',e=>{ e.preventDefault(); cv.setPointerCapture(e.pointerId); snap(); drawing=true; last=pos(e); c.beginPath(); c.fillStyle=eraser?'#fff':col; c.arc(last.x,last.y,size/2,0,7); c.fill(); });
 cv.addEventListener('pointermove',e=>{ if(!drawing) return; const p=pos(e); c.strokeStyle=eraser?'#fff':col; c.lineWidth=size*(e.pointerType==='pen'&&e.pressure?0.4+e.pressure:1); c.beginPath(); c.moveTo(last.x,last.y); c.lineTo(p.x,p.y); c.stroke(); last=p; });
 ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>drawing=false));
 const cols=['#1c2733','#e8452c','#f2a31b','#f2d21b','#2e9a62','#1f5fa8','#8a5bc0','#a0643a'];
 const sw=cols.map(k=>h('button',{class:'swatch'+(k===col?' on':''),style:'background:'+k,'aria-label':'Farbe',onclick:e=>{ col=k; eraser=false; sw.forEach(s=>s.classList.remove('on')); e.currentTarget.classList.add('on'); }}));
 modal({title:'Zeichnen',wide:true,body:h('div',null,h('div',{class:'row',style:'margin-bottom:8px'},sw,h('div',{class:'seg',style:'flex:none'},[['dünn',4],['mittel',8],['dick',18]].map(([l,s])=>h('button',{class:s===8?'on':'',onclick:e=>{ size=s; e.currentTarget.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on')); e.currentTarget.classList.add('on'); }},l))),h('button',{class:'btn sm',onclick:()=>{ eraser=!eraser; toast(eraser?'Radierer an':'Stift an'); }},'🧽 Radierer'),h('button',{class:'btn sm',onclick:()=>{ const s=hist.pop(); if(s) c.putImageData(s,0,0); }},'↩️ Rückgängig'),h('button',{class:'btn sm danger',onclick:()=>{ snap(); c.fillStyle='#fff'; c.fillRect(0,0,1200,840); }},'Alles löschen')),cv),
  actions:[{label:'Abbrechen'},{label:'Als Bild einfügen',primary:true,onClick:async()=>{ const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9)); const id=uid('img'); await IMG.fromBlob(blob,id,1200,840); await DB.putImage({id,blob,w:1200,h:840,name:'Zeichnung'}); (A.c.images=A.c.images||[]).push({id,cap:'',fx:.5,fy:.5,z:1,ok:true}); ch('images'); after&&after(); toast('Zeichnung eingefügt'); }}]});
};
