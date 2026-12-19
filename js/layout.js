/* Layout-Engine: berechnet aus Inhalt + Vorlage eine Liste von Zeichenbefehlen (in mm, DIN A5).
   Dieselben Befehle werden als SVG (Bildschirm) und auf Canvas (PDF) gezeichnet.  */
'use strict';
const LX = {PW:148, PH:210, layouts:{}, order:[]};
LX.PT = 0.3528;
LX.fonts = {sans:'"Avenir Next","Helvetica Neue",Helvetica,Arial,sans-serif', serif:'Georgia,"Times New Roman",serif', round:'"Trebuchet MS","Avenir Next",Verdana,sans-serif', hand:'"Marker Felt","Chalkboard SE","Comic Sans MS","Trebuchet MS",sans-serif'};
LX.presets = {klassisch:{head:'sans',body:'serif',hw:800},modern:{head:'sans',body:'sans',hw:800},rund:{head:'round',body:'round',hw:700}};
LX.preset = 'klassisch';
LX.palettes = {
 blau:{name:'Blau',accent:'#1f5fa8',acc2:'#e8452c',soft:'#eaf1f9',ink:'#1c2733'},
 warm:{name:'Warm',accent:'#b9432a',acc2:'#1f5fa8',soft:'#fbefe8',ink:'#2b2420'},
 natur:{name:'Natur',accent:'#2e7d4f',acc2:'#e08a1c',soft:'#eaf5ee',ink:'#1d2b23'}
};
LX.palette = 'blau';
LX.style = ()=>LX.palettes[LX.palette]||LX.palettes.blau;
LX.F = (k)=>{ const p=LX.presets[LX.preset]||LX.presets.klassisch; return LX.fonts[k==='head'?p.head:k==='hand'?'hand':p.body]; };
LX.HW = ()=> (LX.presets[LX.preset]||LX.presets.klassisch).hw;

let _mc;
LX.m = (t,sz,w,fam)=>{ if(!_mc)_mc=document.createElement('canvas').getContext('2d'); _mc.font=`${w} ${sz*20}px ${fam}`; return _mc.measureText(t).width/20; };
LX.wrap = (text,st,maxW)=>{
 const out=[]; String(text).split('\n').forEach(par=>{
  const words=par.split(/\s+/).filter(Boolean); let cur='';
  if(!words.length){ out.push(''); return; }
  words.forEach(w=>{
   const tryS = cur?cur+' '+w:w;
   if(LX.m(tryS,st.size,st.w,st.fam)<=maxW) { cur=tryS; return; }
   if(cur){ out.push(cur); cur=''; }
   if(LX.m(w,st.size,st.w,st.fam)<=maxW){ cur=w; return; }
   let piece=''; for(const ch of w){ if(LX.m(piece+ch+'-',st.size,st.w,st.fam)>maxW){ out.push(piece+'-'); piece=ch; } else piece+=ch; } cur=piece;
  });
  if(cur) out.push(cur);
 }); return out;
};
LX.esc = s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

LX.parseBody = (s)=>{ const out=[]; String(s||'').split('\n').forEach(l=>{ const t=l.trim(); if(!t)return; if(/^##\s*/.test(t)) out.push({st:'h',text:t.replace(/^##\s*/,'')}); else out.push({st:'p',text:t}); }); return out; };
LX.starPath = (cx,cy,r)=>{ let d=''; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*0.42:r; d+=(i?'L':'M')+(cx+Math.cos(a)*rr).toFixed(2)+' '+(cy+Math.sin(a)*rr).toFixed(2); } return d+'Z'; };

/* ---- Textfluss in Spalten ---- */
LX.flow = (blocks, cols, size, o={})=>{
 const lh=size*(o.lh||1.4), gap=size*0.6, P={size,w:400,fam:LX.F('body')}, H={size:size*1.12,w:LX.HW(),fam:LX.F('head')}, Q={size,w:700,fam:LX.F('body')};
 const ac=(LX.style().accent), ink=LX.style().ink;
 const placed=[], queue=blocks.map(b=>Object.assign({},b)); let ci=0, y=cols[0]?cols[0].y:0; const bottoms=cols.map(c=>c.y);
 let guard=0;
 while(queue.length && ci<cols.length && guard++<2000){
  const b=queue[0], col=cols[ci], st=b.st==='h'?H:b.st==='q'?Q:P, blh=st.size*(o.lh||1.4);
  const atTop=y<=col.y+0.01, gapTop=atTop?0:(b.st==='h'?gap*1.5:b.cont?0:b.st==='q'?gap*1.1:gap);
  const lines=LX.wrap(b.text,st,col.w-(b.indent||0));
  const avail=col.y+col.h-(y+gapTop); let n=Math.floor((avail+0.01)/blh);
  if(b.st==='h' && avail<lines.length*blh+2*lh) n=0;
  if(b.st==='q' && avail<lines.length*blh+2*lh) n=0;
  if(n>0 && n<lines.length && n===1 && !atTop) n=0;
  if(n>0 && n<lines.length && lines.length-n===1 && n>=3) n--;
  if(n<=0 && atTop && lines.length && col.h>=blh) n=1;
  if(n<=0){ ci++; y=cols[ci]?cols[ci].y:0; continue; }
  const take=Math.min(n,lines.length), color=b.col||(b.st==='h'?ink:b.st==='q'?ac:ink);
  for(let i=0;i<take;i++) placed.push({t:'text',x:col.x+(b.indent||0),y:y+gapTop+i*blh+(blh-st.size)/2+st.size*0.82,s:lines[i],size:st.size,w:st.w,fam:st.fam,fill:color,sp:b.sp});
  if(b.mark && !b.cont){ placed.push({t:'text',x:col.x,y:y+gapTop+(blh-st.size)/2+st.size*0.82,s:b.mark,size:st.size,w:700,fam:st.fam,fill:b.markCol||ac}); }
  y+=gapTop+take*blh; bottoms[ci]=Math.max(bottoms[ci],y);
  if(take<lines.length){ queue[0]=Object.assign({},b,{text:lines.slice(take).join(' '),cont:true,mark:null}); ci++; y=cols[ci]?cols[ci].y:0; } else queue.shift();
 }
 return {placed,rest:queue,fits:queue.length===0,bottoms};
};
LX.colsOf = (x,y,w,h,n,gut=4.5)=>{ const cw=(w-gut*(n-1))/n; return Array.from({length:n},(_,i)=>({x:x+i*(cw+gut),y,w:cw,h})); };
LX.SIZES = [13,12.5,12,11.5,11,10.5,10,9.5,9].map(p=>p*LX.PT);   // Schriftgrößen von groß nach klein (mind. 9 pt)
LX.SIZES_L = [15,14].map(p=>p*LX.PT).concat(LX.SIZES);
LX.SIZES_10 = LX.SIZES.slice(0,7);   // Schriftgrößen von groß nach klein (mind. 9 pt)

/* Passt Text in die erste Variante, die passt: größte Schrift zuerst, dann große Bildflächen zuerst. */
LX.fit = (blocks, variants, sizes=LX.SIZES, o={})=>{
 for(const s of sizes) for(let v=0; v<variants.length; v++){
  const r=LX.flow(blocks, variants[v].cols, s, o); if(r.fits) return Object.assign(r,{size:s,v,vr:variants[v]});
 }
 const last=variants[variants.length-1], s=sizes[sizes.length-1], r=LX.flow(blocks,last.cols,s,o);
 return Object.assign(r,{size:s,v:variants.length-1,vr:last,overflow:true});
};

/* ---- Zeichen-Helfer ---- */
class Pg {
 constructor(cx){ this.cx=cx; this.p=[]; this.reg=[]; }
 rect(x,y,w,h,fill,o={}){ this.p.push(Object.assign({t:'rect',x,y,w,h,fill},o)); return this; }
 text(x,y,s,o){ this.p.push(Object.assign({t:'text',x,y,s,size:3.5,w:400,fam:LX.F('body'),fill:LX.style().ink},o)); }
 path(d,o){ this.p.push(Object.assign({t:'path',d},o)); }
 line(x1,y1,x2,y2,o){ this.p.push(Object.assign({t:'line',x1,y1,x2,y2,stroke:LX.style().ink,sw:0.3},o)); }
 add(arr){ arr.forEach(a=>this.p.push(a)); }
 region(x,y,w,h,path,type,label){ if(this.cx.mode==='work') this.reg.push({x,y,w,h,path,type,label}); }
 img(idx,r,o={}){
  const cx=this.cx, im=(cx.c.images||[])[idx];
  if(im&&im.id){
   this.p.push({t:'img',x:r.x,y:r.y,w:r.w,h:r.h,id:im.id,fx:im.fx==null?.5:im.fx,fy:im.fy==null?.5:im.fy,z:im.z||1,r:o.r==null?1.5:o.r});
   if(im.cap && !o.nocap){ const sz=2.9, ls=LX.wrap(im.cap,{size:sz,w:400,fam:LX.F('body')},r.w-3).slice(0,2), hh=ls.length*sz*1.25+2;
    this.p.push({t:'rect',x:r.x,y:r.y+r.h-hh,w:r.w,h:hh,fill:'#000',op:.55,r:0,clipBottom:o.r==null?1.5:o.r});
    ls.forEach((l,i)=>this.p.push({t:'text',x:r.x+1.5,y:r.y+r.h-hh+1.2+(i+1)*sz*1.25-0.5,s:l,size:sz,w:400,fam:LX.F('body'),fill:'#fff'})); }
   this.region(r.x,r.y,r.w,r.h,'images.'+idx,'image','Bild ändern');
  } else if(cx.mode==='work'){
   const th=cx.col; this.rect(r.x,r.y,r.w,r.h,th,{op:.1,r:1.5,stroke:th,sw:0.5,dash:'2 1.5'});
   this.text(r.x+r.w/2,r.y+r.h/2+1,'＋ Foto oder Zeichnung',{size:3.6,anchor:'middle',fill:th,w:700,fam:LX.F('head')});
   this.region(r.x,r.y,r.w,r.h,'images.'+idx,'image','Bild einfügen');
  }
 }
}
LX.imgRects = (n,r,g=2)=>{
 if(n<=1) return [r];
 const {x,y,w,h}=r;
 if(n===2) return w/h>=1.1?[{x,y,w:(w-g)/2,h},{x:x+(w+g)/2,y,w:(w-g)/2,h}]:[{x,y,w,h:(h-g)/2},{x,y:y+(h+g)/2,w,h:(h-g)/2}];
 if(n===3){ const lw=w*0.58; return [{x,y,w:lw,h},{x:x+lw+g,y,w:w-lw-g,h:(h-g)/2},{x:x+lw+g,y:y+(h+g)/2,w:w-lw-g,h:(h-g)/2}]; }
 const cols=n===4?2:3, rows=Math.ceil(n/cols), cw=(w-g*(cols-1))/cols, rh=(h-g*(rows-1))/rows, out=[];
 for(let i=0;i<n;i++){ const rr=Math.floor(i/cols), cc=i%cols; out.push({x:x+cc*(cw+g),y:y+rr*(rh+g),w:cw,h:rh}); } return out;
};
LX.nImg = (cx,max)=>Math.min(max,(cx.c.images||[]).filter(i=>i&&i.id).length);
/* Platzhalter-Chip „+ Bild“ in der Arbeitsansicht, wenn noch Bilder möglich sind */
LX.addChip = (B,max,x,y)=>{
 const cx=B.cx; if(cx.mode!=='work') return; const n=(cx.c.images||[]).filter(i=>i&&i.id).length; if(n>=max) return;
 B.rect(x-27,y,27,6.2,cx.col,{r:3.1}); B.text(x-13.5,y+4.2,'＋ Bild',{size:3.4,anchor:'middle',fill:'#fff',w:700,fam:LX.F('head')});
 B.region(x-27,y,27,6.2,'images.'+n,'image','Bild einfügen');
};

/* Wert oder Platzhalter (Arbeitsansicht) */
LX.val = (cx,key,field)=>{
 const v=K.get(cx.c,key); if(v&&String(v).trim()) return {t:String(v),ph:false};
 if(cx.mode==='work'){ const sp=(K.kinds[cx.kind].fields.find(f=>f.k===key)||{}); return {t:field||sp.ph||sp.l||'',ph:true}; }
 return {t:'',ph:false};
};
/* Kicker + Überschrift + Unterüberschrift + Name. Liefert neue y-Position */
LX.head = (B,y,o={})=>{
 const cx=B.cx, f=cx.f, st=LX.style(); let yy=y;
 const kick=cx.rubric||cx.themeName;
 if(kick && !o.nokick){ const sz=3.2, w=LX.m(kick.toUpperCase(),sz,700,LX.F('head'))+6; const col=cx.mode==='work'?cx.col:st.accent;
  B.rect(f.x,yy,Math.min(w,f.w),5.2,col,{r:2.6}); B.text(f.x+3,yy+3.7,kick.toUpperCase(),{size:sz,w:700,fam:LX.F('head'),fill:'#fff',sp:0.2}); yy+=8; }
 const h=LX.val(cx,'headline'); const maxW=o.w||f.w;
 if(h.t){
  let size=(o.size||9.2), lines; const maxL=o.maxLines||3;
  for(;size>=4.8;size-=0.4){ lines=LX.wrap(h.t,{size,w:LX.HW(),fam:LX.F('head')},maxW); if(lines.length<=maxL) break; }
  const lh=size*1.12; const top=yy;
  lines.forEach((l,i)=>B.text(o.x||f.x,yy+(i+1)*lh-size*0.12,l,{size,w:LX.HW(),fam:LX.F('head'),fill:o.fill||(h.ph?'#9aa7b4':st.ink),anchor:o.anchor,op:h.ph?.9:1}));
  yy+=lines.length*lh+1.6; B.region(f.x,top,f.w,yy-top,'headline','text','Überschrift ändern');
 }
 const s=LX.val(cx,'sub'); if(s.t && !o.nosub){
  const sz=4.0, ls=LX.wrap(s.t,{size:sz,w:400,fam:LX.F('body')},maxW).slice(0,2), top=yy;
  ls.forEach((l,i)=>B.text(o.x||f.x,yy+(i+1)*sz*1.3-0.6,l,{size:sz,w:400,fam:LX.F('body'),fill:o.subfill||(s.ph?'#9aa7b4':'#51606f'),anchor:o.anchor}));
  yy+=ls.length*sz*1.3+1.4; B.region(f.x,top,f.w,yy-top,'sub','text','Unterüberschrift');
 }
 const a=LX.val(cx,'author',cx.mode==='work'?'Dein Vorname':''); if(a.t && !o.noby){
  B.text(o.x||f.x,yy+3.2,'Von '+a.t,{size:3.1,w:700,fam:LX.F('head'),fill:a.ph?'#9aa7b4':st.accent,anchor:o.anchor,sp:0.1}); B.region(f.x,yy,Math.min(60,f.w),5,'author','text','Reportername'); yy+=6;
 }
 return yy+1.5;
};
LX.bodyBlocks = (cx)=>{ const b=LX.parseBody(cx.c.body); if(cx.restBlocks) return cx.restBlocks; if(b.length) return b; if(cx.mode==='work'){ return [{st:'p',text:K.kinds[cx.kind].fields.find(f=>f.k==='body')?.ph||'Tippe hier, um zu schreiben …',col:'#9aa7b4'}]; } return []; };
LX.drawText = (B,res,path)=>{ B.add(res.placed); };
LX.bodyRegion = (B,x,y,w,h)=>B.region(x,y,w,h,'body','long','Text schreiben');

/* Zitat- und Infokasten-Reservierung: gibt {area, draw()} zurück */
LX.extras = (B,area,o={})=>{
 const cx=B.cx, c=cx.c, st=LX.style(); let {x,y,w,h}=area; const draws=[];
 const q=(c.quote||'').trim();
 if(q && !o.noQuote && !cx.restBlocks){ const sz=4.3, ls=LX.wrap('„'+q+'“',{size:sz,w:700,fam:LX.F('head')},w-8), hh=ls.length*sz*1.28+5, y0=y;
  draws.push(()=>{ B.rect(x,y0,1.6,hh,st.acc2); ls.forEach((l,i)=>B.text(x+5,y0+3.2+(i+1)*sz*1.28-1.4,l,{size:sz,w:700,fam:LX.F('head'),fill:st.accent,i:1})); B.region(x,y0,w,hh,'quote','text','Zitat ändern'); });
  y+=hh+2.5; h-=hh+2.5; }
 const bx=c.box||{}; if((bx.t||bx.x) && !o.noBox && !cx.restBlocks){ const sz=3.4, ls=LX.wrap(bx.x||'',{size:sz,w:400,fam:LX.F('body')},w-7), hh=ls.length*sz*1.35+(bx.t?7:3.5)+3; const y0=y+h-hh;
  draws.push(()=>{ B.rect(x,y0,w,hh,st.soft,{r:2,stroke:st.accent,sw:0.35}); if(bx.t) B.text(x+3.5,y0+5,bx.t,{size:3.7,w:800,fam:LX.F('head'),fill:st.accent}); ls.forEach((l,i)=>B.text(x+3.5,y0+(bx.t?7.4:3.6)+(i+1)*sz*1.35-0.8,l,{size:sz,fill:st.ink})); B.region(x,y0,w,hh,'box','box','Infokasten'); });
  h-=hh+3; }
 return {area:{x,y,w,h},draw:()=>draws.forEach(d=>d())};
};

/* ---- Anordnung Bild + Text (Bericht, Zwei Spalten, Freie Seite) ---- */
LX.imgText = (B,y,o)=>{
 const cx=B.cx, f=cx.f, n=LX.nImg(cx,o.max||2), pos=cx.c.imagePos||o.pos||'top', blocks=LX.bodyBlocks(cx);
 const ex=LX.extras(B,{x:f.x,y,w:f.w,h:f.y+f.h-y}); const A=ex.area, g=3, side=(pos==='left'||pos==='right');
 const mk=fr=>{
  let ir=null, tx=A.x,ty=A.y,tw=A.w,th=A.h, ncol=o.cols;
  if(n){
   if(pos==='top'){ const ih=A.h*fr; ir={x:A.x,y:A.y,w:A.w,h:ih}; ty=A.y+ih+g; th=A.h-ih-g; }
   else if(pos==='bottom'){ const ih=A.h*fr; ir={x:A.x,y:A.y+A.h-ih,w:A.w,h:ih}; th=A.h-ih-g; }
   else { const iw=A.w*fr; ncol=1; ir=pos==='left'?{x:A.x,y:A.y,w:iw,h:Math.min(A.h,iw*1.5)}:{x:A.x+A.w-iw,y:A.y,w:iw,h:Math.min(A.h,iw*1.5)}; tw=A.w-iw-g; tx=pos==='left'?A.x+iw+g:A.x; }
  }
  return {ir,cols:LX.colsOf(tx,ty,tw,th,ncol),tx,ty,tw,th};
 };
 const frs=n?(side?[.46,.4,.34,.28]:[.52,.44,.37,.3,.24,.2]):[0];
 let r=LX.fit(blocks,frs.map(mk),o.sizes||LX.SIZES_L);
 if(n&&!r.overflow&&!side){ let fr=frs[r.v]; for(let k=0;k<8;k++){ const f2=fr+0.04; if(f2>.64)break; const v2=mk(f2), t=LX.flow(blocks,v2.cols,r.size); if(!t.fits)break; fr=f2; r=Object.assign(t,{size:r.size,v:r.v,vr:v2}); } }
 const vr=r.vr;
 if(vr.ir){ LX.imgRects(n,vr.ir).forEach((rr,i)=>B.img(i,rr)); }
 B.add(r.placed); ex.draw(); LX.bodyRegion(B,vr.tx,vr.ty,vr.tw,vr.th);
 LX.addChip(B,o.max||2,f.x+f.w,y-6.5>f.y?y-6.5:f.y);
 return r;
};

/* ---- Layout-Registry ---- */
LX.def = (id,name,kind,fn,o={})=>{ LX.layouts[id]=Object.assign({id,name,kind,fn,max:0,half:false},o); LX.order.push(id); };

LX.def('classic','Klassischer Zeitungsartikel','text',(B)=>{ const y=LX.head(B,B.cx.f.y); return LX.imgText(B,y,{cols:1,max:2}); },{half:true,max:2,icon:'📰'});
LX.def('twocol','Artikel mit zwei Textspalten','text',(B)=>{ const y=LX.head(B,B.cx.f.y); return LX.imgText(B,y,{cols:B.cx.f.h<120?2:2,max:2}); },{half:true,max:2,icon:'📑'});
LX.def('free','Freie Seite','text',(B)=>{ const y=LX.head(B,B.cx.f.y,{size:8}); return LX.imgText(B,y,{cols:2,max:4,pos:'bottom'}); },{half:true,max:4,icon:'🗒️'});
LX.def('reportage','Reportage mit großem Foto','text',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,1),bleed=cx.full&&f.y<16;
 const run=(T,fr,sizes)=>{
  let y;
  if(n){
   const ph=Math.min(f.h*fr,92), ry=bleed?0:f.y, rh=bleed?ph+f.y:ph, rx=bleed?0:f.x, rw=bleed?LX.PW:f.w;
   T.img(0,{x:rx,y:ry,w:rw,h:rh},{r:0,nocap:true});
   const kick=cx.rubric||cx.themeName, hv=LX.val(cx,'headline'); let size=7.6;
   let lines=LX.wrap(hv.t||' ',{size,w:LX.HW(),fam:LX.F('head')},f.w-4); while(lines.length>3&&size>5){size-=.4;lines=LX.wrap(hv.t,{size,w:LX.HW(),fam:LX.F('head')},f.w-4);}
   const hh=lines.length*size*1.12+(kick?9:4);
   T.rect(rx,ry+rh-hh-3,rw,hh+3,'#10202e',{op:.62}); let yy=ry+rh-hh;
   if(kick){ T.rect(f.x,yy-.6,LX.m(kick.toUpperCase(),3.1,700,LX.F('head'))+6,5,cx.mode==='work'?cx.col:st.acc2,{r:2.5}); T.text(f.x+3,yy+3,kick.toUpperCase(),{size:3.1,w:700,fam:LX.F('head'),fill:'#fff'}); yy+=7.4; }
   lines.forEach((l,i)=>T.text(f.x+1,yy+(i+1)*size*1.12-size*.12,l,{size,w:LX.HW(),fam:LX.F('head'),fill:hv.ph?'#d6dee6':'#fff'}));
   T.region(f.x,ry+rh-hh,f.w,hh,'headline','text','Überschrift ändern');
   const cap=(cx.c.images[0]||{}).cap; y=ry+rh+3;
   if(cap){ T.text(f.x,y+2.4,cap,{size:2.9,fill:'#6b7a89',i:1}); y+=5; }
   const s=LX.val(cx,'sub'); if(s.t){ const sz=4.1,ls=LX.wrap(s.t,{size:sz,w:400,fam:LX.F('body')},f.w).slice(0,2); ls.forEach((l,i)=>T.text(f.x,y+(i+1)*sz*1.3,l,{size:sz,fill:'#51606f'})); T.region(f.x,y,f.w,ls.length*sz*1.3+1,'sub','text','Unterüberschrift'); y+=ls.length*sz*1.3+2; }
   const a=LX.val(cx,'author'); if(a.t){ T.text(f.x,y+3,'Von '+a.t,{size:3.1,w:700,fam:LX.F('head'),fill:st.accent}); T.region(f.x,y,60,5,'author','text','Reportername'); y+=6; }
   y+=1.5;
  } else { y=LX.head(T,f.y); }
  const ex=LX.extras(T,{x:f.x,y,w:f.w,h:f.y+f.h-y}), A=ex.area;
  const r=LX.fit(LX.bodyBlocks(cx),[{cols:LX.colsOf(A.x,A.y,A.w,A.h,2)}],sizes); T.add(r.placed); ex.draw(); LX.bodyRegion(T,A.x,A.y,A.w,A.h);
  if(!n) LX.addChip(T,1,f.x+f.w,y-6.5>f.y?y-6.5:f.y); return r;
 };
 const frs=n?[.46,.4,.34,.28,.22,.17]:[0]; let T,r;
 for(let i=0;i<frs.length;i++){ T=new Pg(cx); r=run(T,frs[i],i<frs.length-1?LX.SIZES_10:LX.SIZES); if(r.fits||i===frs.length-1) break; }
 B.add(T.p); T.reg.forEach(g=>B.reg.push(g)); return r;
},{max:1,icon:'🖼️'});

LX.def('picturestory','Bilderbericht mit mehreren Fotos','text',(B)=>{
 const cx=B.cx,f=cx.f,n=Math.max(LX.nImg(cx,6),0), y=LX.head(B,f.y,{size:8.4}), blocks=LX.bodyBlocks(cx);
 const area={x:f.x,y,w:f.w,h:f.y+f.h-y}, variants=[];
 (n?[.64,.58,.5,.42,.34]:[0]).forEach(fr=>{ const ih=area.h*fr, ty=area.y+(n?ih+3:0); variants.push({ir:n?{x:area.x,y:area.y,w:area.w,h:ih}:null,cols:LX.colsOf(area.x,ty,area.w,area.h-(n?ih+3:0),2)}); });
 const r=LX.fit(blocks,variants,LX.SIZES.slice(2)); if(r.vr.ir) LX.imgRects(n,r.vr.ir,2.5).forEach((rr,i)=>B.img(i,rr)); B.add(r.placed);
 const t=r.vr.cols[0]; LX.bodyRegion(B,t.x,t.y,area.w,t.h); LX.addChip(B,6,f.x+f.w,y-6.5>f.y?y-6.5:f.y); return r;
},{max:6,icon:'📸'});

LX.def('creative','Kreativseite','text',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,3);
 B.rect(f.x-3,f.y-2,f.w+6,f.h+4,st.soft,{r:5});
 const y=LX.head(B,f.y+2,{anchor:'middle',x:f.x+f.w/2,size:9.6,maxLines:2,fill:st.accent});
 const area={x:f.x+3,y,w:f.w-6,h:f.y+f.h-y-2}, variants=[];
 (n?[.55,.46,.38,.3,.24]:[0]).forEach(fr=>{ const ih=area.h*fr; variants.push({ir:n?{x:area.x,y:area.y,w:area.w,h:ih}:null,cols:LX.colsOf(area.x,area.y+(n?ih+3:0),area.w,area.h-(n?ih+3:0),1)}); });
 const r=LX.fit(LX.bodyBlocks(cx),variants,[15,14,13,12,11,10.5,10,9.5,9].map(p=>p*LX.PT));
 if(r.vr.ir) LX.imgRects(n,r.vr.ir).forEach((rr,i)=>B.img(i,rr,{r:3})); B.add(r.placed); const c0=r.vr.cols[0]; LX.bodyRegion(B,c0.x,c0.y,c0.w,c0.h);
 LX.addChip(B,3,f.x+f.w-2,f.y+f.h-9); return r;
},{max:3,half:true,icon:'🎨'});

LX.def('knowledge','Wissensseite mit Faktenkästen','text',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,2); const y=LX.head(B,f.y);
 const facts=(cx.c.facts||[]).filter(x=>x&&(x.t||x.x)); const shown=facts.length?facts:(cx.mode==='work'?[{t:'Faktenkasten',x:'Tippe hier und schreibe eine erstaunliche Zahl oder einen Rekord auf.'}]:[]);
 const fcols=2, fg=3, fw=(f.w-fg)/2, sz=3.3, fh=[]; shown.slice(0,4).forEach(x=>{ fh.push(LX.wrap(x.x||'',{size:sz,w:400,fam:LX.F('body')},fw-6).length*sz*1.32+8.5); });
 const rows=Math.ceil(fh.length/fcols), rowH=[]; for(let i=0;i<rows;i++) rowH.push(Math.max(fh[i*2]||0,fh[i*2+1]||0));
 const fAreaH=fh.length?rowH.reduce((a,b)=>a+b,0)+(rows-1)*fg+3:0;
 const ex=LX.extras(B,{x:f.x,y,w:f.w,h:f.y+f.h-y-fAreaH},{noBox:1}), A=ex.area, variants=[];
 (n?[.4,.32,.26,.2]:[0]).forEach(fr=>{ const ih=A.h*fr; variants.push({ir:n?{x:A.x,y:A.y,w:A.w,h:ih}:null,cols:LX.colsOf(A.x,A.y+(n?ih+3:0),A.w,A.h-(n?ih+3:0),2)}); });
 const r=LX.fit(LX.bodyBlocks(cx),variants); if(r.vr.ir) LX.imgRects(n,r.vr.ir).forEach((rr,i)=>B.img(i,rr)); B.add(r.placed); ex.draw();
 const c0=r.vr.cols[0]; LX.bodyRegion(B,c0.x,c0.y,A.w,c0.h);
 const tint=[st.soft,'#fdf3dc','#e9f6ec','#fbe9ee']; let yy=f.y+f.h-fAreaH+3;
 for(let ri=0;ri<rows;ri++){ for(let ci=0;ci<fcols;ci++){ const i=ri*2+ci, x=shown[i]; if(!x||i>3)continue; const bx=f.x+ci*(fw+fg);
   B.rect(bx,yy,fw,rowH[ri],tint[i%4],{r:2,stroke:st.accent,sw:.3}); B.text(bx+3,yy+5.2,x.t||'Wusstest du?',{size:3.7,w:800,fam:LX.F('head'),fill:st.accent});
   LX.wrap(x.x||'',{size:sz,w:400,fam:LX.F('body')},fw-6).forEach((l,li)=>B.text(bx+3,yy+8.4+li*sz*1.32,l,{size:sz}));
   B.region(bx,yy,fw,rowH[ri],'facts.'+i,'rows','Faktenkasten'); } yy+=rowH[ri]+fg; }
 if(cx.mode==='work' && facts.length<4){ B.rect(f.x+f.w-33,f.y+f.h-fAreaH-8,33,6.2,cx.col,{r:3.1}); B.text(f.x+f.w-16.5,f.y+f.h-fAreaH-3.8,'＋ Kasten',{size:3.3,anchor:'middle',fill:'#fff',w:700,fam:LX.F('head')}); B.region(f.x+f.w-33,f.y+f.h-fAreaH-8,33,6.2,'facts','rows','Faktenkasten'); }
 return r;
},{max:2,icon:'💡'});

LX.def('news','Mehrere kurze Nachrichten','news',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,1); let y=LX.head(B,f.y,{noby:true,size:8.8,maxLines:2});
 let items=(cx.c.items||[]).filter(i=>i&&(i.t||i.x)); if(!items.length&&cx.mode==='work') items=[{t:'Tippe hier für die erste Meldung',x:'Schreibe in zwei bis drei Sätzen, was passiert ist.'}];
 const blocks=[]; items.forEach((i,k)=>{ if(i.t) blocks.push({st:'h',text:i.t,col:st.accent,mark:null}); if(i.x) blocks.push({st:'p',text:i.x}); });
 const A={x:f.x,y,w:f.w,h:f.y+f.h-y-(cx.c.author?5:0)}, variants=[];
 (n?[.3,.24,.18]:[0]).forEach(fr=>{ const ih=A.h*fr; variants.push({ir:n?{x:A.x,y:A.y,w:A.w,h:ih}:null,cols:LX.colsOf(A.x,A.y+(n?ih+3:0),A.w,A.h-(n?ih+3:0),items.length>=4?2:1)}); });
 const r=LX.fit(blocks,variants); if(r.vr.ir) B.img(0,r.vr.ir); B.add(r.placed);
 const c0=r.vr.cols[0]; B.region(c0.x,c0.y,A.w,c0.h,'items','rows','Meldungen bearbeiten'); LX.addChip(B,1,f.x+f.w,f.y>y-6.5?f.y:y-6.5); return r;
},{max:1,half:true,icon:'🗞️'});

LX.def('interview','Interview','interview',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,1); let y=LX.head(B,f.y,{noby:true});
 const p=cx.c.partner||{}, pn=(p.name||'').trim(), pr=(p.role||'').trim(); const ph=!(pn||pr)&&cx.mode==='work';
 const ch=n?30:14; B.rect(f.x,y,f.w,ch,st.soft,{r:2.5});
 let tx=f.x+4; if(n){ B.img(0,{x:f.x+2,y:y+2,w:26,h:26},{r:2,nocap:true}); tx=f.x+32; }
 if(pn||pr||ph){ B.text(tx,y+(n?10:6.2),(pn||'Name der Person'),{size:5.2,w:800,fam:LX.F('head'),fill:ph?'#9aa7b4':st.ink}); B.text(tx,y+(n?16:11.5),(pr||'Wer ist das?'),{size:3.6,fill:ph?'#9aa7b4':st.accent,w:700,fam:LX.F('head')}); B.region(f.x,y,f.w,ch,'partner','pair','Interviewpartner'); }
 const a=LX.val(cx,'author'); if(a.t) B.text(tx,y+(n?24:ch-2),'Interview: '+a.t,{size:3.1,fill:'#51606f'});
 y+=ch+3;
 const ex=LX.extras(B,{x:f.x,y,w:f.w,h:f.y+f.h-y},{noBox:1}), A=ex.area; let qa=(cx.c.qa||[]).filter(x=>x&&(x.q||x.a));
 if(!qa.length&&cx.mode==='work') qa=[{q:'Tippe hier und schreibe deine erste Frage.',a:'Hier steht die Antwort.'}];
 const blocks=[]; qa.forEach(x=>{ if(x.q) blocks.push({st:'q',text:x.q,col:st.accent}); if(x.a) blocks.push({st:'p',text:x.a}); });
 const r=LX.fit(blocks,[{cols:LX.colsOf(A.x,A.y,A.w,A.h,A.w>100&&qa.length>5?2:1)}],LX.SIZES_L); B.add(r.placed); ex.draw(); B.region(A.x,A.y,A.w,A.h,'qa','rows','Fragen bearbeiten');
 LX.addChip(B,1,f.x+f.w,f.y); return r;
},{max:1,icon:'🎤'});

LX.def('survey','Umfrageseite','survey',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,1); let y=LX.head(B,f.y,{noby:true});
 const q=LX.val(cx,'question'); const qs=LX.wrap(q.t||' ',{size:5,w:800,fam:LX.F('head')},f.w-8), qh=qs.length*6.2+5;
 B.rect(f.x,y,f.w,qh,st.accent,{r:3}); qs.forEach((l,i)=>B.text(f.x+4,y+4.5+i*6.2+1,l,{size:5,w:800,fam:LX.F('head'),fill:q.ph?'#c7d6ea':'#fff'})); B.region(f.x,y,f.w,qh,'question','text','Frage'); y+=qh+4;
 let opts=(cx.c.options||[]).filter(o=>o&&(o.t||o.v)); if(!opts.length&&cx.mode==='work') opts=[{t:'Antwort A',v:5},{t:'Antwort B',v:3}];
 const total=opts.reduce((a,o)=>a+(+o.v||0),0), pal=[st.accent,st.acc2,'#e0a81b','#2e9a62','#8a5bc0','#17a2a0'];
 const chartH=cx.c.chart==='pie'?58:Math.min(opts.length*11+4,70);
 if(cx.c.chart==='pie'&&total>0){
  const R=22, cxx=f.x+R+4, cyy=y+R+2; let a0=-Math.PI/2;
  opts.forEach((o,i)=>{ const frac=(+o.v||0)/total; if(frac<=0)return; const a1=a0+frac*Math.PI*2; const large=frac>.5?1:0;
   const d=frac>=.9999?`M${cxx-R} ${cyy}A${R} ${R} 0 1 1 ${cxx+R} ${cyy}A${R} ${R} 0 1 1 ${cxx-R} ${cyy}Z`:`M${cxx} ${cyy}L${(cxx+R*Math.cos(a0)).toFixed(2)} ${(cyy+R*Math.sin(a0)).toFixed(2)}A${R} ${R} 0 ${large} 1 ${(cxx+R*Math.cos(a1)).toFixed(2)} ${(cyy+R*Math.sin(a1)).toFixed(2)}Z`;
   B.path(d,{fill:pal[i%6],stroke:'#fff',sw:.8}); a0=a1; });
  opts.forEach((o,i)=>{ const ly=y+4+i*8; B.rect(f.x+R*2+10,ly,4.5,4.5,pal[i%6],{r:1}); const pc=Math.round((+o.v||0)/total*100);
   B.text(f.x+R*2+16.5,ly+3.6,(o.t||'?')+' – '+(+o.v||0)+' ('+pc+' %)',{size:3.7,fill:st.ink}); });
 } else {
  const lw=f.w*.34, bw=f.w-lw-14, mx=Math.max(1,...opts.map(o=>+o.v||0));
  opts.forEach((o,i)=>{ const by=y+i*11; const ls=LX.wrap(o.t||'?',{size:3.6,w:700,fam:LX.F('head')},lw-2).slice(0,2);
   ls.forEach((l,k)=>B.text(f.x,by+4.2+k*4-(ls.length>1?2:0)+1,l,{size:3.6,w:700,fam:LX.F('head')}));
   const w=bw*((+o.v||0)/mx); B.rect(f.x+lw,by,Math.max(w,.6),8,pal[i%6],{r:1.5}); B.text(f.x+lw+Math.max(w,.6)+2,by+5.6,String(+o.v||0)+(total?' ('+Math.round((+o.v||0)/total*100)+' %)':''),{size:3.6,w:700,fam:LX.F('head'),fill:st.ink}); });
 }
 B.region(f.x,y,f.w,chartH,'options','votes','Stimmen ändern'); y+=chartH+2;
 B.text(f.x,y+3.2,total?`Befragt wurden ${total} Kinder.`:'',{size:3.2,fill:'#51606f',i:1}); y+=6;
 const A={x:f.x,y,w:f.w,h:f.y+f.h-y}, variants=[]; (n?[.38,.3,.22]:[0]).forEach(fr=>{ const ih=A.h*fr; variants.push({ir:n?{x:A.x+A.w-ih*1.35,y:A.y,w:ih*1.35,h:ih}:null,cols:LX.colsOf(A.x,A.y+(n?ih+3:0),A.w,A.h-(n?ih+3:0),1)}); });
 const r=LX.fit(LX.bodyBlocks(cx),variants); if(r.vr.ir) B.img(0,r.vr.ir); B.add(r.placed); const c0=r.vr.cols[0]; LX.bodyRegion(B,c0.x,c0.y,c0.w,c0.h); LX.addChip(B,1,f.x+f.w,f.y); return r;
},{max:1,half:true,icon:'📊'});

LX.def('steckbrief','Steckbrief','steckbrief',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,1);
 const label={tier:'Tier',beruf:'Beruf',person:'Person',land:'Land',sport:'Sportart',buch:'Buch',fantasie:'Fantasiefigur'}[cx.c.stype||'tier'];
 B.rect(f.x,f.y,f.w,24,st.accent,{r:3}); B.text(f.x+5,f.y+6.5,'STECKBRIEF · '+label.toUpperCase(),{size:3.2,w:700,fam:LX.F('head'),fill:'#ffd9a8',sp:.3});
 const h=LX.val(cx,'headline'); let sz=9; let ls=LX.wrap(h.t||' ',{size:sz,w:LX.HW(),fam:LX.F('head')},f.w-10); while(ls.length>2&&sz>5){sz-=.4;ls=LX.wrap(h.t,{size:sz,w:LX.HW(),fam:LX.F('head')},f.w-10);}
 ls.forEach((l,i)=>B.text(f.x+5,f.y+12+i*sz*1.1+sz*.6,l,{size:sz,w:LX.HW(),fam:LX.F('head'),fill:h.ph?'#b4c8e4':'#fff'})); B.region(f.x,f.y,f.w,24,'headline','text','Name');
 let y=f.y+28; const a=LX.val(cx,'author'); if(a.t){ B.text(f.x,y+1.5,'Von '+a.t,{size:3.1,w:700,fam:LX.F('head'),fill:st.accent}); B.region(f.x,y-2,60,5,'author','text','Reportername'); y+=5; }
 const iw=n?Math.min(f.w*.42,52):0; if(n){ B.img(0,{x:f.x,y,w:iw,h:iw*1.15}); }
 let facts=(cx.c.facts||[]).filter(x=>x&&(x.t||x.x)); if(!facts.length&&cx.mode==='work') facts=(K.steckTpl[cx.c.stype||'tier']||[]).map(t=>({t,x:'…'}));
 const tx=f.x+(n?iw+4:0), tw=f.w-(n?iw+4:0), sz2=3.5; let ty=y; const rowsH=[];
 facts.forEach((x,i)=>{ const v=LX.wrap(x.x||'',{size:sz2,w:400,fam:LX.F('body')},tw-4), hh=Math.max(1,v.length)*sz2*1.3+7.2; rowsH.push(hh);
  B.rect(tx,ty,tw,hh-.8,i%2?'#fff':st.soft,{r:1.2}); B.text(tx+2,ty+3.8,(x.t||'').toUpperCase(),{size:2.7,w:700,fam:LX.F('head'),fill:st.accent,sp:.2}); v.forEach((l,k)=>B.text(tx+2,ty+7.4+k*sz2*1.3-.6,l,{size:sz2})); ty+=hh; });
 B.region(tx,y,tw,Math.max(10,ty-y),'facts','rows','Angaben');
 const ey=Math.max(ty,n?y+iw*1.15:y)+3, A={x:f.x,y:ey,w:f.w,h:f.y+f.h-ey};
 let r={fits:true,rest:[]}; if(A.h>12){ if(LX.parseBody(cx.c.body).length||cx.mode==='work'){ B.text(A.x,A.y+3,'DAS IST BESONDERS',{size:2.9,w:800,fam:LX.F('head'),fill:st.acc2,sp:.3}); r=LX.fit(LX.bodyBlocks(cx),[{cols:LX.colsOf(A.x,A.y+5,A.w,A.h-5,A.w>100?2:1)}],LX.SIZES.slice(2)); B.add(r.placed); LX.bodyRegion(B,A.x,A.y,A.w,A.h);} }
 else if(LX.parseBody(cx.c.body).length) r={fits:false,rest:[1],overflow:true};
 if(ty>f.y+f.h) r={fits:false,rest:[1],overflow:true};
 LX.addChip(B,1,f.x+f.w,f.y+30); return r;
},{max:1,icon:'🪪'});

LX.def('test','Testbericht','test',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,1); let y=LX.head(B,f.y,{noby:false});
 const crit=(cx.c.criteria||[]).filter(Boolean).slice(0,4); const cands=(cx.c.cands||[]).filter(c=>c&&c.n); const nc=Math.max(1,crit.length);
 const nameW=f.w-nc*21-2, starS=2.3;
 B.rect(f.x,y,f.w,9.5,st.accent,{r:2}); B.text(f.x+2,y+6,'Kandidat',{size:3.1,w:700,fam:LX.F('head'),fill:'#fff'});
 (crit.length?crit:(cx.mode==='work'?['Kriterium']:[])).forEach((c,i)=>{ const cx0=f.x+nameW+i*21; const ls=LX.wrap(c,{size:2.9,w:700,fam:LX.F('head')},20).slice(0,2); ls.forEach((l,k)=>B.text(cx0+10.5,y+(ls.length>1?4+k*3.4:6),l,{size:2.9,w:700,fam:LX.F('head'),fill:'#fff',anchor:'middle'})); });
 B.region(f.x,y,f.w,9.5,'criteria','list','Kriterien'); y+=10.5;
 const rowH=8.4; let best=-1,bi=-1; cands.forEach((c,i)=>{ const tot=(c.s||[]).slice(0,nc).reduce((a,b)=>a+(+b||0),0); if(tot>best){best=tot;bi=i;} });
 const rows=cands.length?cands:(cx.mode==='work'?[{n:'Kandidat 1',s:[3,3,3]}]:[]);
 rows.forEach((c,i)=>{ const win=cx.c.winner&&c.n&&c.n.trim().toLowerCase()===cx.c.winner.trim().toLowerCase();
  B.rect(f.x,y,f.w,rowH-.8,win?'#fff3c4':(i%2?'#fff':st.soft),{r:1.5,stroke:win?'#e0a81b':null,sw:.5}); 
  B.text(f.x+2,y+5.4,LX.wrap(c.n,{size:3.7,w:700,fam:LX.F('head')},nameW-3)[0]||'',{size:3.7,w:700,fam:LX.F('head')});
  for(let k=0;k<nc;k++){ const s=Math.max(0,Math.min(5,+(c.s||[])[k]||0)); for(let j=0;j<5;j++){ B.path(LX.starPath(f.x+nameW+k*21+2.2+j*3.8,y+4.2,1.75),{fill:j<s?'#f2b01b':'#e1e5ea',stroke:j<s?'#c78a07':null,sw:.15}); } }
  y+=rowH; });
 B.region(f.x,y-rowH*rows.length,f.w,rowH*rows.length,'cands','stars','Sterne vergeben'); y+=2;
 const wv=LX.val(cx,'winner'); if(wv.t){ B.rect(f.x,y,f.w,10,st.acc2,{r:2.5}); B.text(f.x+4,y+6.6,'TESTSIEGER: '+wv.t,{size:4.6,w:800,fam:LX.F('head'),fill:wv.ph?'#ffd6cd':'#fff'}); B.region(f.x,y,f.w,10,'winner','text','Testsieger'); y+=13; }
 const A={x:f.x,y,w:f.w,h:f.y+f.h-y}, variants=[]; (n?[.34,.26,.2]:[0]).forEach(fr=>{ const ih=A.h*fr; variants.push({ir:n?{x:A.x,y:A.y,w:A.w,h:ih}:null,cols:LX.colsOf(A.x,A.y+(n?ih+3:0),A.w,A.h-(n?ih+3:0),1)}); });
 const r=LX.fit(LX.bodyBlocks(cx),variants,LX.SIZES.slice(2)); if(r.vr.ir) B.img(0,r.vr.ir); B.add(r.placed); const c0=r.vr.cols[0]; LX.bodyRegion(B,c0.x,c0.y,c0.w,c0.h); LX.addChip(B,1,f.x+f.w,f.y); return r;
},{max:1,icon:'⭐'});

LX.def('proscon','Pro-und-Kontra-Seite','proscon',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(); let y=LX.head(B,f.y);
 const mk=(arr,ph)=>{ let a=(arr||[]).filter(Boolean); if(!a.length&&cx.mode==='work') a=[ph]; return a.map(t=>({st:'p',text:t,indent:5,mark:'•'})); };
 const gw=(f.w-5)/2, fh=(cx.c.body||cx.mode==='work')?34:0, ah=f.h-(y-f.y)-fh-12;
 [['pro','+  PRO','#2e9a62'],['con','−  KONTRA','#d9383a']].forEach(([k,lab,col],i)=>{ const x=f.x+i*(gw+5);
  B.rect(x,y,gw,8,col,{r:2}); B.text(x+gw/2,y+5.6,lab,{size:4.2,w:800,fam:LX.F('head'),fill:'#fff',anchor:'middle',sp:.3}); });
 const blocks1=mk(cx.c.pro,'Tippe hier und schreibe einen Grund dafür.'), blocks2=mk(cx.c.con,'Tippe hier und schreibe einen Grund dagegen.'); let used=null,ov=false;
 for(const s of LX.SIZES){ const A=LX.flow(blocks1,[{x:f.x,y:y+11,w:gw,h:ah}],s), Bb=LX.flow(blocks2,[{x:f.x+gw+5,y:y+11,w:gw,h:ah}],s); if(A.fits&&Bb.fits){ used={A,Bb}; break; } }
 if(!used){ const s=LX.SIZES[LX.SIZES.length-1]; used={A:LX.flow(blocks1,[{x:f.x,y:y+11,w:gw,h:ah}],s),Bb:LX.flow(blocks2,[{x:f.x+gw+5,y:y+11,w:gw,h:ah}],s)}; ov=true; }
 B.add(used.A.placed); B.add(used.Bb.placed); B.region(f.x,y+8,gw,ah+3,'pro','list','Pro-Gründe'); B.region(f.x+gw+5,y+8,gw,ah+3,'con','list','Kontra-Gründe');
 const fy=f.y+f.h-fh; let r={fits:!ov,rest:ov?[1]:[],overflow:ov};
 if(fh){ B.rect(f.x,fy,f.w,fh-2,st.soft,{r:3,stroke:st.accent,sw:.4}); B.text(f.x+4,fy+6,'MEINE MEINUNG',{size:3,w:800,fam:LX.F('head'),fill:st.accent,sp:.3});
  const rr=LX.fit(LX.bodyBlocks(cx),[{cols:LX.colsOf(f.x+4,fy+8,f.w-8,fh-12,1)}],LX.SIZES.slice(2)); B.add(rr.placed); LX.bodyRegion(B,f.x,fy,f.w,fh); if(!rr.fits) r={fits:false,rest:rr.rest,overflow:true}; }
 return r;
},{icon:'⚖️'});

LX.def('top5','Top-5-Seite','top5',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,1); let y=LX.head(B,f.y); const imgH=n?Math.min(36,f.h*.2):0; if(n){ B.img(0,{x:f.x,y,w:f.w,h:imgH}); y+=imgH+3; }
 const items=(cx.c.items||[]).slice(0,5); while(items.length<5) items.push({t:'',x:''}); const rowH=(f.y+f.h-y)/5; let ov=false;
 items.forEach((it,i)=>{ const ry=y+i*rowH; B.rect(f.x,ry+1,f.w,rowH-2,i%2?'#fff':st.soft,{r:2}); B.rect(f.x+2,ry+rowH/2-6,12,12,[st.acc2,st.accent,'#e0a81b','#2e9a62','#8a5bc0'][i],{r:6}); B.text(f.x+8,ry+rowH/2+3.6,String(i+1),{size:8,w:900,fam:LX.F('head'),fill:'#fff',anchor:'middle'});
  const empty=!(it.t||it.x); const tt=it.t||(cx.mode==='work'?`Platz ${i+1}`:''), xx=it.x||(cx.mode==='work'&&empty?'Tippe hier und schreibe, warum.':'');
  let sz=3.7; let lines; for(;sz>=2.9;sz-=.2){ lines=LX.wrap(xx,{size:sz,w:400,fam:LX.F('body')},f.w-22); if(lines.length*sz*1.3+(tt?6.5:0)<=rowH-3) break; } if(lines.length*sz*1.3+(tt?6.5:0)>rowH-3) ov=true;
  const ty=ry+(rowH-(lines.length*sz*1.3+(tt?6.5:0)))/2;
  if(tt) B.text(f.x+18,ty+4.6,tt,{size:4.6,w:800,fam:LX.F('head'),fill:empty?'#9aa7b4':st.ink});
  lines.forEach((l,k)=>B.text(f.x+18,ty+(tt?10:4)+k*sz*1.3,l,{size:sz,fill:empty?'#9aa7b4':st.ink})); B.region(f.x,ry,f.w,rowH,'items.'+i,'rows','Platz '+(i+1)); });
 LX.addChip(B,1,f.x+f.w,f.y); return {fits:!ov,rest:ov?[1]:[],overflow:ov};
},{max:1,half:true,icon:'🏆'});

LX.def('recipe','Rezeptseite','recipe',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,1); let y=LX.head(B,f.y,{w:n?f.w-48:f.w,maxLines:2,noby:false});
 const hy=y; if(n){ B.img(0,{x:f.x+f.w-45,y:f.y,w:45,h:Math.max(34,y-f.y)}); y=Math.max(y,f.y+36); }
 const por=cx.c.portions, tm=cx.c.time; let cxp=f.x; [[por?`🍽 ${por} Portionen`:(cx.mode==='work'?'Portionen':''),'portions'],[tm?`⏱ ${tm}`:(cx.mode==='work'?'Dauer':''),'time']].forEach(([s,k])=>{ if(!s)return; const w=LX.m(s,3.4,700,LX.F('head'))+6; B.rect(cxp,y,w,6,st.soft,{r:3,stroke:st.accent,sw:.3}); B.text(cxp+3,y+4.2,s,{size:3.4,w:700,fam:LX.F('head'),fill:st.accent}); B.region(cxp,y,w,6,k,'text',k==='time'?'Dauer':'Portionen'); cxp+=w+3; });
 y+=9; const hintH=14, safeH=11, A={x:f.x,y,w:f.w,h:f.y+f.h-y-hintH-safeH-3}, lw=f.w*.4;
 let ing=(cx.c.ingredients||[]).filter(Boolean), steps=(cx.c.steps||[]).filter(Boolean); if(cx.mode==='work'){ if(!ing.length) ing=['Tippe hier und schreibe die Zutaten auf.']; if(!steps.length) steps=['Tippe hier und beschreibe den ersten Schritt.']; }
 const b1=ing.map(t=>({st:'p',text:t,indent:4,mark:'•'})), b2=steps.map((t,i)=>({st:'p',text:t,indent:6,mark:(i+1)+'.'})); let res=null,ov=false;
 for(const s of LX.SIZES.slice(1)){ const c1={x:A.x+3,y:A.y+8,w:lw-6,h:A.h-10}, c2={x:A.x+lw+3,y:A.y+8,w:A.w-lw-3,h:A.h-10}; const r1=LX.flow(b1,[c1],s), r2=LX.flow(b2,[c2],s); if(r1.fits&&r2.fits){res=[r1,r2];break;} }
 if(!res){ const s=LX.SIZES[LX.SIZES.length-1]; res=[LX.flow(b1,[{x:A.x+3,y:A.y+8,w:lw-6,h:A.h-10}],s),LX.flow(b2,[{x:A.x+lw+3,y:A.y+8,w:A.w-lw-3,h:A.h-10}],s)]; ov=true; }
 B.rect(A.x,A.y,lw,A.h,st.soft,{r:2.5}); B.text(A.x+3,A.y+5.5,'ZUTATEN',{size:3,w:800,fam:LX.F('head'),fill:st.accent,sp:.3}); B.add(res[0].placed); B.region(A.x,A.y,lw,A.h,'ingredients','list','Zutaten');
 B.text(A.x+lw+3,A.y+5.5,'ZUBEREITUNG',{size:3,w:800,fam:LX.F('head'),fill:st.accent,sp:.3}); B.add(res[1].placed); B.region(A.x+lw,A.y,A.w-lw,A.h,'steps','list','Zubereitung');
 let yy=A.y+A.h+3; const hint=LX.val(cx,'hint','Dein Tipp'); if(hint.t){ B.rect(f.x,yy,f.w,hintH-2,'#fff3c4',{r:2.5}); const ls=LX.wrap('Tipp: '+hint.t,{size:3.5,w:700,fam:LX.F('head')},f.w-8).slice(0,3); ls.forEach((l,i)=>B.text(f.x+4,yy+5.4+i*4.4,l,{size:3.5,w:700,fam:LX.F('head'),fill:'#7a5a00'})); B.region(f.x,yy,f.w,hintH-2,'hint','text','Tipp'); } yy+=hintH;
 B.rect(f.x,yy,f.w,safeH-1,'#fde6e3',{r:2.5}); B.text(f.x+f.w/2,yy+6.8,'Achtung: Koche und backe nur zusammen mit einer erwachsenen Person!',{size:3.3,w:800,fam:LX.F('head'),fill:'#a8271c',anchor:'middle'});
 LX.addChip(B,1,f.x+f.w,y-6.5); return {fits:!ov,rest:ov?[1]:[],overflow:ov};
},{max:1,icon:'🍪'});

LX.caesar = (s,k)=>String(s).split('').map(ch=>{ const u=ch.toUpperCase(),c=u.charCodeAt(0); if(c>=65&&c<=90) return String.fromCharCode((c-65+k)%26+65); return ch; }).join('');
LX.PZ = {quiz:'Quizfrage',scherz:'Scherzfrage',emoji:'Emoji-Rätsel',geheim:'Geheimschrift',bild:'Bilderrätsel'};
LX.def('puzzle','Rätselseite','puzzle',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(); let y=LX.head(B,f.y,{size:8.6,maxLines:2});
 let items=(cx.c.items||[]).filter(i=>i&&(i.q||i.a)); if(!items.length&&cx.mode==='work') items=[{t:'quiz',q:'Tippe hier und erfinde dein erstes Rätsel.',a:''}];
 const A={x:f.x,y,w:f.w,h:f.y+f.h-y}; let best=null, ov=false;
 const build=(s)=>{ const cards=[]; let tot=0; items.forEach((it,i)=>{ const big=it.t==='emoji', iw=it.t==='bild'?32:0, tw=f.w-14-iw;
   const ql=it.t==='geheim'?[LX.caesar(it.q||'',+it.shift||3)]:LX.wrap(it.q||'',{size:big?s*2.1:s,w:big?400:700,fam:LX.F(big?'body':'head')},tw);
   const hint=it.hint?LX.wrap('Tipp: '+it.hint,{size:s*.85,w:400,fam:LX.F('body')},tw):[]; const sol=cx.c.sol==='here'&&it.a?1:0;
   const h=Math.max(iw?24:0,5+ql.length*(big?s*2.4:s*1.35)+hint.length*s*1.15+(it.t==='geheim'?s*1.3:0)+7+sol*5)+1.5; cards.push({it,ql,hint,h,big,iw,s,sol}); tot+=h+2.2; }); return {cards,tot}; };
 for(const s of [4.3,4.0,3.7,3.4,3.2]){ const r=build(s); if(r.tot<=A.h){ best=r; break; } } if(!best){ best=build(3.2); ov=best.tot>A.h; }
 let yy=A.y; best.cards.forEach((c,i)=>{ const it=c.it, s=c.s; B.rect(f.x,yy,f.w,c.h,i%2?'#fff':st.soft,{r:2.5,stroke:st.accent,sw:.25}); B.rect(f.x+2,yy+2,7,7,st.acc2,{r:3.5}); B.text(f.x+5.5,yy+7.4,String(i+1),{size:4.2,w:900,fam:LX.F('head'),fill:'#fff',anchor:'middle'});
  B.text(f.x+11.5,yy+3.8,(LX.PZ[it.t]||'Rätsel').toUpperCase(),{size:2.4,w:800,fam:LX.F('head'),fill:st.accent,sp:.25}); let ty=yy+6.2;
  c.ql.forEach(l=>{ const sz=c.big?s*2.1:s; B.text(f.x+11.5,ty+sz*.9,l,{size:sz,w:c.big?400:(it.t==='geheim'?800:700),fam:LX.F(c.big?'body':'head'),sp:it.t==='geheim'?.5:0}); ty+=c.big?s*2.4:s*1.35; });
  if(it.t==='geheim') { B.text(f.x+11.5,ty+s*.8,`Jeder Buchstabe wurde um ${+it.shift||3} verschoben.`,{size:s*.8,fill:'#51606f',i:1}); ty+=s*1.1; }
  c.hint.forEach(l=>{ B.text(f.x+11.5,ty+s*.8,l,{size:s*.85,fill:'#51606f',i:1}); ty+=s*1.15; });
  if(c.sol) B.text(f.x+11.5,ty+s,'Lösung: '+it.a,{size:s*.9,w:700,fam:LX.F('head'),fill:'#2e7d4f'}); else B.line(f.x+11.5,yy+c.h-3,f.x+f.w-3-c.iw,yy+c.h-3,{stroke:'#9fb0c0',sw:.3,dash:'1.2 1.2'});
  if(!c.sol) B.text(f.x+11.5,yy+c.h-3.6,'Lösung:',{size:2.8,fill:'#8696a6'});
  if(c.iw){ const bi=(it.img!=null?+it.img:0); B.img(bi,{x:f.x+f.w-c.iw-2,y:yy+3,w:c.iw,h:c.h-6},{nocap:true}); }
  B.region(f.x,yy,f.w,c.h,'items.'+i,'puzzle','Rätsel bearbeiten'); yy+=c.h+2.2; });
 if(cx.c.sol!=='here'&&items.some(i=>i.a)) B.text(f.x+f.w,f.y+f.h-1,'Lösungen siehe Lösungsseite',{size:2.9,fill:'#6b7a89',anchor:'end',i:1});
 return {fits:!ov,rest:ov?[1]:[],overflow:ov};
},{max:2,icon:'🧩'});

LX.def('comic','Comicseite','comic',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(); const n=+cx.c.n||4; let y=LX.head(B,f.y,{size:8,maxLines:1,nosub:true,noby:true,nokick:false});
 const a=LX.val(cx,'author'); const A={x:f.x,y,w:f.w,h:f.y+f.h-y-(a.t?5:0)}; const g=3; let rects;
 if(n===2) rects=[{x:A.x,y:A.y,w:A.w,h:(A.h-g)/2},{x:A.x,y:A.y+(A.h+g)/2,w:A.w,h:(A.h-g)/2}];
 else if(n===3){ const h1=(A.h-2*g)/3; rects=[0,1,2].map(i=>({x:A.x,y:A.y+i*(h1+g),w:A.w,h:h1})); }
 else if(n===4){ const w=(A.w-g)/2,h=(A.h-g)/2; rects=[0,1,2,3].map(i=>({x:A.x+(i%2)*(w+g),y:A.y+Math.floor(i/2)*(h+g),w,h})); }
 else { const w=(A.w-g)/2,h=(A.h-2*g)/3; rects=[0,1,2,3,4,5].map(i=>({x:A.x+(i%2)*(w+g),y:A.y+Math.floor(i/2)*(h+g),w,h})); }
 const pc=['#fff3c4','#dff0ff','#fde3ea','#e4f5e6','#efe6fb','#ffe9d2'];
 rects.forEach((r,i)=>{ const im=(cx.c.images||[])[i]; if(im&&im.id) B.img(i,r,{r:1.5,nocap:true}); else B.rect(r.x,r.y,r.w,r.h,pc[i],{r:1.5});
  B.rect(r.x,r.y,r.w,r.h,'none',{stroke:'#1c2733',sw:.7,r:1.5}); const t=((cx.c.panels||[])[i]||{}).t||'';
  if(!(im&&im.id)&&cx.mode==='work') B.text(r.x+r.w/2,r.y+r.h/2+1,'＋ Bild '+(i+1),{size:3.6,w:700,fam:LX.F('head'),fill:cx.col,anchor:'middle'});
  if(!(im&&im.id)) B.region(r.x,r.y,r.w,r.h,'images.'+i,'image','Bild '+(i+1));
  if(t||cx.mode==='work'){ const s=3.5, txt=t||'Sprechblase …', ls=LX.wrap(txt,{size:s,w:700,fam:LX.F('hand')},r.w*.62-4).slice(0,5), bw=Math.min(r.w-6,Math.max(...ls.map(l=>LX.m(l,s,700,LX.F('hand'))))+6), bh=ls.length*s*1.25+4;
   B.rect(r.x+3,r.y+3,bw,bh,'#fff',{r:3,stroke:'#1c2733',sw:.5}); B.path(`M${r.x+8} ${r.y+3+bh-.3}L${r.x+6} ${r.y+3+bh+3.5}L${r.x+12} ${r.y+3+bh-.3}Z`,{fill:'#fff',stroke:'#1c2733',sw:.5});
   B.rect(r.x+7.6,r.y+3+bh-1,4.6,1.6,'#fff'); ls.forEach((l,k)=>B.text(r.x+6,r.y+3+2.6+(k+1)*s*1.25-.8,l,{size:s,w:700,fam:LX.F('hand'),fill:t?'#1c2733':'#9aa7b4'})); B.region(r.x,r.y,r.w,r.h*.5,'panels','rows','Sprechblasen'); } });
 if(a.t) B.text(f.x,f.y+f.h-1,'Comic von '+a.t,{size:3.1,w:700,fam:LX.F('head'),fill:st.accent});
 return {fits:true,rest:[]};
},{max:6,icon:'💬'});

LX.def('collage','Fotocollage','collage',(B)=>{
 const cx=B.cx,f=cx.f,n=LX.nImg(cx,6); let y=LX.head(B,f.y,{size:8.4,maxLines:2}); const s=LX.val(cx,'sub');
 const A={x:f.x,y,w:f.w,h:f.y+f.h-y}; const rects=LX.imgRects(Math.max(n,0),A,3);
 if(n===0 && cx.mode==='work'){ B.img(0,A); } else rects.forEach((r,i)=>{ B.rect(r.x-.8,r.y-.8,r.w+1.6,r.h+1.6,'#fff',{r:2,stroke:'#d5dde5',sw:.3}); B.img(i,r,{r:1.2}); });
 LX.addChip(B,6,f.x+f.w,f.y); return {fits:true,rest:[]};
},{max:6,icon:'🖼️'});

/* ---- Systemseiten ---- */
LX.def('cover','Titelseite','cover',(B)=>{
 const cx=B.cx,st=LX.style(),W=LX.PW,H=LX.PH,is=cx.issue||{},cf=cx.cfg||{}; const n=LX.nImg(cx,1);
 B.rect(0,0,W,H,'#fff'); B.rect(0,0,W,78,st.accent); B.rect(0,78,W,3,st.acc2);
 const lg=!!cf.logo; if(lg){ B.p.push({t:'img',x:W/2-24,y:3,w:48,h:33.6,id:cf.logo,fx:.5,fy:.5,z:1,r:2,contain:1}); }
 const title=(cx.c.headline||cf.paperName||'Schülerzeitung'); let sz=lg?9:15; let ls=LX.wrap(title,{size:sz,w:900,fam:LX.F('head')},W-24); while(ls.length>2&&sz>7){sz-=.5;ls=LX.wrap(title,{size:sz,w:900,fam:LX.F('head')},W-24);}
 ls.forEach((l,i)=>B.text(W/2,(lg?50:36)+i*sz*1.1,l,{size:sz,w:900,fam:LX.F('head'),fill:'#fff',anchor:'middle'})); B.region(10,lg?40:28,W-20,lg?22:40,'headline','text','Zeitungsname');
 B.text(W/2,66,((cx.c.sub)||('Ausgabe '+(is.number||'01')+' · '+(is.date||''))),{size:4.2,fill:'#dfe9f5',anchor:'middle',w:700,fam:LX.F('head')}); B.region(10,60,W-20,10,'sub','text','Untertitel');
 B.text(W/2,74.2,cf.schoolName||'',{size:3.4,fill:'#bcd0e8',anchor:'middle'});
 const ty=H-52, ih=ty-92; if(n){ B.img(0,{x:12,y:90,w:W-24,h:ih},{r:3,nocap:true}); } else if(cx.mode==='work') B.img(0,{x:12,y:90,w:W-24,h:ih});
 const teas=(cx.c.teasers&&cx.c.teasers.filter(Boolean).length)?cx.c.teasers.filter(Boolean):(cx.autoTeasers||[]);
 B.text(12,ty+8,'IN DIESER AUSGABE',{size:3.2,w:800,fam:LX.F('head'),fill:st.acc2,sp:.4}); teas.slice(0,4).forEach((t,i)=>{ LX.wrap(t,{size:4.4,w:700,fam:LX.F('head')},W-34).slice(0,1).forEach(l=>{ B.rect(12,ty+13.6+i*8-3.2,2.4,2.4,st.acc2,{r:1.2}); B.text(17,ty+13.6+i*8,l,{size:4.4,w:700,fam:LX.F('head')}); }); });
 B.region(10,ty,W-20,48,'teasers','list','Schlagzeilen'); return {fits:true,rest:[]};
},{icon:'📕',sys:1,full:1});
LX.def('toc','Inhaltsverzeichnis','toc',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(); let y=LX.head(B,f.y,{nokick:true,size:9.5,maxLines:1});
 const bl=LX.parseBody(cx.c.body); if(bl.length){ const r=LX.flow(bl,[{x:f.x,y,w:f.w,h:22}],3.6); B.add(r.placed); y+=Math.max(...r.bottoms)-y+4; B.region(f.x,y-20,f.w,20,'body','long','Begrüßung'); }
 const e=cx.entries||[]; const lh=Math.min(10.5,(f.y+f.h-y)/Math.max(e.length,1)); const sz=Math.min(4.3,lh*.42);
 e.forEach((en,i)=>{ const yy=y+i*lh+lh*.6; B.text(f.x+f.w,yy,String(en.page),{size:sz*1.15,w:800,fam:LX.F('head'),fill:st.accent,anchor:'end'});
  const t=LX.wrap(en.title,{size:sz,w:700,fam:LX.F('head')},f.w-18)[0]||''; B.text(f.x,yy,t,{size:sz,w:700,fam:LX.F('head')}); if(en.by) B.text(f.x,yy+sz*.9,en.by,{size:sz*.68,fill:'#6b7a89'});
  const tw=LX.m(t,sz,700,LX.F('head')); B.line(f.x+tw+2,yy,f.x+f.w-LX.m(String(en.page),sz*1.15,800,LX.F('head'))-2,yy,{stroke:'#aab8c6',sw:.3,dash:'.4 1.2'}); });
 return {fits:true,rest:[]};
},{icon:'📑',sys:1});
LX.def('team','Redaktionsteam','team',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(),n=LX.nImg(cx,1); let y=LX.head(B,f.y,{nokick:true,size:8.6,maxLines:1});
 if(n){ B.img(0,{x:f.x,y,w:f.w,h:Math.min(f.h*.28,50)}); y+=Math.min(f.h*.28,50)+3; }
 const mem=(cx.c.members&&cx.c.members.filter(m=>m&&m.t).length)?cx.c.members.filter(m=>m&&m.t):(cx.autoTeam||[]);
 const colsN=2, w=(f.w-3)/2, rowH=Math.min(13,(f.y+f.h-y-(cx.c.body?22:0))/Math.max(1,Math.ceil(mem.length/2)));
 mem.slice(0,12).forEach((m,i)=>{ const x=f.x+(i%2)*(w+3), yy=y+Math.floor(i/2)*rowH; B.rect(x,yy,w,rowH-1.5,st.soft,{r:2.5}); B.rect(x+2,yy+(rowH-1.5)/2-4,8,8,st.accent,{r:4}); B.text(x+6,yy+(rowH-1.5)/2+2.2,(m.t||'?')[0].toUpperCase(),{size:4.6,w:800,fam:LX.F('head'),fill:'#fff',anchor:'middle'}); B.text(x+12,yy+4.6,m.t,{size:3.8,w:800,fam:LX.F('head')}); if(m.x) B.text(x+12,yy+8.6,m.x,{size:2.9,fill:'#51606f'}); });
 B.region(f.x,y,f.w,rowH*Math.ceil(mem.length/2),'members','rows','Mitglieder'); y+=rowH*Math.ceil(mem.length/2)+2;
 if(cx.c.body){ const r=LX.fit(LX.parseBody(cx.c.body),[{cols:LX.colsOf(f.x,y,f.w,f.y+f.h-y,1)}],LX.SIZES.slice(3)); B.add(r.placed); B.region(f.x,y,f.w,f.y+f.h-y,'body','long','Text'); }
 return {fits:true,rest:[]};
},{icon:'👥',sys:1,half:true});
LX.def('impressum','Impressum','impressum',(B)=>{
 const cx=B.cx,f=cx.f; let y=LX.head(B,f.y,{nokick:true,size:8,maxLines:1}); const r=LX.fit(LX.parseBody((cx.c.body||'').replace(/\n/g,'\n')),[{cols:LX.colsOf(f.x,y,f.w,f.y+f.h-y,1)}],[10,9.5,9,8.5].map(p=>p*LX.PT),{lh:1.35}); B.add(r.placed); B.region(f.x,y,f.w,f.y+f.h-y,'body','long','Angaben'); return r;
},{icon:'ℹ️',sys:1,half:true});
LX.def('back','Rückseite','back',(B)=>{
 const cx=B.cx,st=LX.style(),W=LX.PW,H=LX.PH,cf=cx.cfg||{}; B.rect(0,0,W,H,st.accent); B.rect(0,H-60,W,60,'#0d3a6e',{op:.35});
 const h=LX.val(cx,'headline'); let sz=9.4; let ls=LX.wrap(h.t||cf.motto||'',{size:sz,w:900,fam:LX.F('head')},W-30); ls.forEach((l,i)=>B.text(W/2,56+i*sz*1.2,l,{size:sz,w:900,fam:LX.F('head'),fill:'#fff',anchor:'middle'})); B.region(14,40,W-28,40,'headline','text','Spruch');
 const n=LX.nImg(cx,1); if(n) B.img(0,{x:24,y:92,w:W-48,h:52},{r:4,nocap:true});
 const r=LX.flow(LX.parseBody(cx.c.body),[{x:20,y:n?152:100,w:W-40,h:34}],3.8); r.placed.forEach(p=>{p.fill='#fff';p.x=W/2;p.anchor='middle';}); B.add(r.placed); B.region(20,n?152:100,W-40,34,'body','long','Text');
 B.text(W/2,H-12,(cf.paperName||'')+(cf.schoolName?' · '+cf.schoolName:''),{size:3.3,fill:'#bcd0e8',anchor:'middle',w:700,fam:LX.F('head')}); return {fits:true,rest:[]};
},{icon:'📘',sys:1,full:1});
LX.def('solutions','Lösungsseite','solutions',(B)=>{
 const cx=B.cx,f=cx.f,st=LX.style(); let y=LX.head(B,f.y,{nokick:true,size:8.6,maxLines:1}); const blocks=[];
 (cx.sols||[]).forEach(s=>{ blocks.push({st:'h',text:`Seite ${s.page}: ${s.title}`,col:st.accent}); s.items.forEach((a,i)=>blocks.push({st:'p',text:`${i+1}. ${a}`})); });
 const r=LX.fit(blocks.length?blocks:[{st:'p',text:'Hier erscheinen die Lösungen aller Rätsel dieser Ausgabe.'}],[{cols:LX.colsOf(f.x,y,f.w,f.y+f.h-y,2)}],[11,10.5,10,9.5,9].map(p=>p*LX.PT)); B.add(r.placed); return r;
},{icon:'🔑',sys:1});

/* ---- Fortsetzungsseite ---- */
LX.cont = (B)=>{ const cx=B.cx,f=cx.f,st=LX.style(); const h=(cx.c.headline||'Fortsetzung');
 B.text(f.x,f.y+5,'FORTSETZUNG',{size:3,w:800,fam:LX.F('head'),fill:st.acc2,sp:.35}); B.text(f.x,f.y+12,LX.wrap(h,{size:6,w:LX.HW(),fam:LX.F('head')},f.w)[0],{size:6,w:LX.HW(),fam:LX.F('head')});
 const A={x:f.x,y:f.y+17,w:f.w,h:f.h-17}; const r=LX.fit(cx.restBlocks||[],[{cols:LX.colsOf(A.x,A.y,A.w,A.h,2)}]); B.add(r.placed); B.region(A.x,A.y,A.w,A.h,'body','long','Text'); return r; };

/* ---- Seite zusammensetzen ---- */
LX.frameFor = (pageNo,full=true)=>{ const left=pageNo%2===0, inner=17, outer=11; return {x:left?outer:inner,y:12,w:LX.PW-inner-outer,h:178}; };
LX.compat = (kind)=>LX.order.filter(id=>LX.layouts[id].kind===kind && !LX.layouts[id].sys);

/* Rendert ein Element (Artikel) in einen Rahmen. Gibt {p,reg,rest,overflow} zurück */
LX.renderItem = (art, o)=>{
 const kind=art.kind, lay=LX.layouts[art.layout]||LX.layouts[LX.compat(kind)[0]||'classic'];
 let c=art.c, mode=o.mode;
 if(o.sample){ c=Object.assign({},K.sample[lay.kind]||{}); }
 const cx={a:art,c,kind:lay.kind,f:o.frame,mode:o.sample?(o.mode==='template'?'template':'example'):mode,col:o.col||'#3f9a4a',themeName:o.themeName||'',rubric:art.rubric||'',issue:o.issue,cfg:o.cfg,full:o.full,restBlocks:o.restBlocks,entries:o.entries,autoTeasers:o.autoTeasers,autoTeam:o.autoTeam,sols:o.sols};
 const B=new Pg(cx); let res;
 if(o.cont) res=LX.cont(B); else res=lay.fn(B)||{fits:true,rest:[]};
 let p=B.p;
 if(cx.mode==='template'){ p=p.map(x=>{ if(x.t==='text') return Object.assign({},x,{fill:cx.col,op:.45}); if(x.t==='img') return {t:'rect',x:x.x,y:x.y,w:x.w,h:x.h,fill:cx.col,op:.14,r:x.r,stroke:cx.col,sw:.4,dash:'2 1.5'}; return x; }); }
 return {p,reg:B.reg,rest:res.rest&&res.rest.length&&!res.fits?res.rest:null,overflow:!!(res.overflow||(res.rest&&res.rest.length&&!res.fits))};
};
