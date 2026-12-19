/* Digitale Blätterzeitung. mountReader ist eigenständig (wird auch in die exportierte HTML-Datei kopiert). */
function mountReader(root, images, o){
 o=o||{}; const n=images.length; let sp=0, busy=false, zoom=1, single=false;
 const css=`.rd{font:16px system-ui,sans-serif;color:#1c2733;background:#e8edf1;min-height:100%;display:flex;flex-direction:column;user-select:none;-webkit-user-select:none}
 .rd.full{position:fixed;inset:0;z-index:300}.rd-top{background:#1f5fa8;color:#fff;padding:10px 16px;border-bottom:4px solid #e8452c}.rd-top b{display:block;font-size:1.15rem}.rd-top small{opacity:.9}
 .rd-nav{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:10px}.rd-nav button,.rd-nav select{font:inherit;min-height:48px;padding:6px 16px;border-radius:12px;border:2px solid #b6c4d1;background:#fff;color:#173c60;cursor:pointer;font-weight:700}.rd-nav button:disabled{opacity:.35}
 .rd-stage{flex:1;overflow:auto;padding:14px;display:flex;justify-content:center;align-items:flex-start;-webkit-overflow-scrolling:touch}
 .rd-book{position:relative;display:flex;perspective:2200px;transform-origin:top center;touch-action:pan-y}.rd-pg{flex:none;background:#fff;position:relative;box-shadow:0 6px 24px #20304040}.rd-pg img{display:block;width:100%;height:100%}.rd-pg.l:after,.rd-pg.r:after{content:'';position:absolute;inset:0;pointer-events:none}.rd-pg.l:after{background:linear-gradient(90deg,transparent 94%,#0003)}.rd-pg.r:after{background:linear-gradient(90deg,#0003,transparent 6%)}
 .rd-blank{background:transparent;box-shadow:none}
 .rd-leaf{position:absolute;top:0;z-index:5;transition:transform .6s ease-in-out;transform-style:preserve-3d;pointer-events:none}.rd-leaf>div{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#fff;box-shadow:0 6px 24px #20304040}.rd-leaf>div img{display:block;width:100%;height:100%}.rd-leaf .bk{transform:rotateY(180deg)}
 .rd-hint{text-align:center;font-size:.85rem;color:#526577;margin:4px 12px 14px}@media(prefers-reduced-motion:reduce){.rd-leaf{transition:none}}`;
 root.innerHTML='<style>'+css+'</style><div class="rd"><div class="rd-top"><b></b><small></small></div><div class="rd-nav"></div><div class="rd-stage"><div class="rd-book"></div></div><p class="rd-hint">Zum Blättern auf die Seiten tippen, wischen oder die Pfeiltasten verwenden.</p></div>';
 const rd=root.querySelector('.rd'), top=rd.querySelector('.rd-top'), nav=rd.querySelector('.rd-nav'), stage=rd.querySelector('.rd-stage'), book=rd.querySelector('.rd-book');
 top.querySelector('b').textContent=o.title||'Schülerzeitung'; top.querySelector('small').textContent=o.sub||'';
 const spreads=()=>{ const s=[]; if(single){ for(let i=1;i<=n;i++) s.push([i]); return s; } s.push([null,1]); for(let i=2;i<=n;i+=2) s.push([i,i+1<=n?i+1:null]); return s; };
 const mk=(label,fn,t)=>{ const b=document.createElement('button'); b.textContent=label; b.title=t||''; b.setAttribute('aria-label',t||label); b.onclick=fn; return b; };
 const bFirst=mk('|‹',()=>go(0),'Zum Titel'), bPrev=mk('‹ Zurück',()=>step(-1)), st=document.createElement('span'), bNext=mk('Weiter ›',()=>step(1)), bLast=mk('›|',()=>go(spreads().length-1),'Zur letzten Seite');
 const sel=document.createElement('select'); sel.setAttribute('aria-label','Inhaltsverzeichnis'); sel.onchange=()=>{ const p=+sel.value; go(spreads().findIndex(s=>s.includes(p))); };
 const bPlus=mk('＋',()=>{zoom=Math.min(2.2,zoom+.2);fit();},'Vergrößern'), bMinus=mk('−',()=>{zoom=Math.max(.5,zoom-.2);fit();},'Verkleinern'), bFull=mk('Vollbild',()=>{ rd.classList.toggle('full'); const f=rd.classList.contains('full'); try{ if(f&&rd.requestFullscreen) rd.requestFullscreen().catch(()=>{}); else if(!f&&document.fullscreenElement) document.exitFullscreen(); }catch(e){} setTimeout(fit,80); });
 st.style.cssText='min-width:110px;text-align:center;font-weight:700'; nav.append(bFirst,bPrev,st,bNext,bLast); if(o.toc&&o.toc.length){ const d=document.createElement('option'); d.textContent='Inhalt …'; d.value=''; sel.appendChild(d); o.toc.forEach(t=>{ const op=document.createElement('option'); op.value=t.page; op.textContent='S. '+t.page+' – '+t.title; sel.appendChild(op); }); nav.appendChild(sel); } nav.append(bMinus,bPlus,bFull);
 let pw=300, ph=424;
 const pageDiv=(i,cls)=>{ const d=document.createElement('div'); d.className='rd-pg '+cls; d.style.width=pw+'px'; d.style.height=ph+'px'; if(i){ const im=new Image(); im.src=images[i-1]; im.alt='Seite '+i; im.draggable=false; d.appendChild(im); } else d.classList.add('rd-blank'); return d; };
 function draw(){ book.innerHTML=''; const s=spreads()[sp]; if(single){ book.appendChild(pageDiv(s[0],'r')); } else { book.appendChild(pageDiv(s[0],'l')); book.appendChild(pageDiv(s[1],'r')); }
  st.textContent=single?('Seite '+s[0]+' von '+n):(s[0]&&s[1]?'Seiten '+s[0]+'/'+s[1]:'Seite '+(s[0]||s[1])+' von '+n); bFirst.disabled=bPrev.disabled=sp===0; bNext.disabled=bLast.disabled=sp>=spreads().length-1; if(sel.options.length){ const cur=s.find(x=>x); for(let k=0;k<sel.options.length;k++){ if(+sel.options[k].value<=cur) sel.selectedIndex=k; } } }
 function fit(){ single=root.clientWidth<720; const all=spreads(); if(sp>=all.length) sp=all.length-1; const availW=Math.max(260,stage.clientWidth-28), availH=Math.max(300,(window.innerHeight||800)-(rd.classList.contains('full')?150:250)); const cols=single?1:2; let w=Math.min(availW/cols,availH*148/210,520); w*=zoom; pw=Math.round(w); ph=Math.round(w*210/148); book.style.width=(pw*cols)+'px'; book.style.height=ph+'px'; draw(); }
 function go(i){ sp=Math.max(0,Math.min(spreads().length-1,i)); draw(); }
 function step(d){ if(busy) return; const all=spreads(), ni=sp+d; if(ni<0||ni>=all.length) return;
  if(single||window.matchMedia('(prefers-reduced-motion:reduce)').matches){ sp=ni; draw(); return; }
  busy=true; const cur=all[sp], nx=all[ni]; draw(); const leaf=document.createElement('div'); leaf.className='rd-leaf'; leaf.style.width=pw+'px'; leaf.style.height=ph+'px';
  const front=document.createElement('div'), back=document.createElement('div'); back.className='bk';
  const addImg=(el,i)=>{ if(i){ const im=new Image(); im.src=images[i-1]; im.draggable=false; el.appendChild(im); } };
  if(d>0){ leaf.style.left=pw+'px'; leaf.style.transformOrigin='left center'; addImg(front,cur[1]); addImg(back,nx[0]); } else { leaf.style.left='0'; leaf.style.transformOrigin='right center'; addImg(front,cur[0]); addImg(back,nx[1]); }
  leaf.append(front,back); book.appendChild(leaf);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ leaf.style.transform=d>0?'rotateY(-180deg)':'rotateY(180deg)'; }));
  setTimeout(()=>{ sp=ni; busy=false; draw(); },640); }
 let sx=null; book.addEventListener('pointerdown',e=>{ sx=e.clientX; }); book.addEventListener('pointerup',e=>{ if(sx==null) return; const dx=e.clientX-sx; sx=null; if(Math.abs(dx)>40) step(dx<0?1:-1); else { const r=book.getBoundingClientRect(); step((e.clientX-r.left)>r.width/2?1:-1); } });
 rd.tabIndex=0; rd.addEventListener('keydown',e=>{ if(e.key==='ArrowRight') step(1); if(e.key==='ArrowLeft') step(-1); if(e.key==='Escape'&&rd.classList.contains('full')){ rd.classList.remove('full'); fit(); } });
 window.addEventListener('resize',fit); fit(); return {go,fit,destroy(){ window.removeEventListener('resize',fit); }};
}
