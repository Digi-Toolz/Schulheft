/* Hauptprogramm: Zustand, Router, Startseite, Themen, Aufträge, Missionen, Planung, Beiträge */
'use strict';
let S=null; const V={}; let RED=false; let SX=null; // SX = Beispielzeitung (nur lesen)
const $app=()=>document.getElementById('app');
const me=()=>S.profiles.find(p=>p.id===S.profile)||null;
const theme=id=>S.config.themes.find(t=>t.id===id)||{id,name:'Freie Wahl',color:'#6b7a89',icon:'📄',topics:[]};
const issue=()=>Store.issue(S);
const go=(hash)=>{ if(location.hash===hash) route(); else location.hash=hash; };
const statusBadge=s=>h('span',{class:'statusbadge s-'+s.replace(/ /g,'-')},(ST_ICON[s]||'')+' '+s);
const COLORS=[['Rot','#d9383a'],['Blau','#2f7fc4'],['Grün','#3f9a4a'],['Gelb','#f2c21b'],['Lila','#7e4fb8']];
const clsIcon=ic=>ic&&ic.startsWith('svg:')?h('img',{src:IMG.getUrl(ic),alt:'',style:'width:1.1em;height:1.1em;vertical-align:middle'}):h('span',null,ic||'🙂');
const avBadge=(p,big)=>{ const c=S.config.classes.find(k=>k.id===p.cls); const col=p.color||'#6b7a89'; return h('span',{class:'avb'+(big?' big':''),style:'background:'+col},c?clsIcon(c.icon):h('span',null,p.avatar||'🙂')); };
const avatars=['🦊','🐼','🦁','🐸','🐙','🦄','🐯','🐨','🦉','🐢','🐬','🦋','🚀','⚽','🎨','🌈'];

/* ----- Aufträge ----- */
function getOrder(topic,th,level){
 const base=D.orders[th.id]||D.orders.schule, ov=D.orderOverrides[topic.title]||{}, cu=S.config.orderOverrides[topic.id]||{};
 const o=Object.assign({},base,ov,cu), T=topic.title, f=s=>String(s||'').split('{T}').join(T);
 const lv=D.levels.find(l=>l.id===level)||D.levels[1], arr=x=>Array.isArray(x)?x:[];
 return {task:f(o.task),q:arr(o.q).slice(0,lv.nq),src:arr(o.src).slice(0,lv.ns),iv:arr(o.iv).slice(0,lv.ni),foto:arr(o.foto),start:arr(o.start).slice(0,level==='nach'?2:6),lay:arr(o.lay),extra:f(o.extra),
  more:level==='profi'?['Vergleiche mindestens zwei Quellen.','Finde eine Zahl oder Statistik dazu und erkläre sie in eigenen Worten.']:level==='nach'?['Du kannst auch erzählen oder ein Foto machen – das zählt genauso!']:[],all:o};
}
function topicById(id){ for(const t of S.config.themes){ const x=t.topics.find(y=>y.id===id); if(x) return {topic:x,th:t}; } return null; }
function findFreeSlot(themeId){ const is=issue(); const free=is.slots.filter(s=>s.items.length>=1&&s.items[0]===null&&s.items.length===1); return free.find(s=>s.themeId===themeId)||free.find(s=>!s.themeId)||free[0]||null; }
function startArticle(o){
 const g=D.guessKind(o.topicTitle||'',o.themeId); let kind=o.kind||g.kind, layout=o.layout||g.lay;
 if(!LX.layouts[layout]||LX.layouts[layout].kind!==kind) layout=LX.compat(kind)[0]; if(S.config.layoutsOff.includes(layout)) layout=LX.compat(kind).find(x=>!S.config.layoutsOff.includes(x))||layout;
 const a=Store.mkArticle(S,{kind,layout,themeId:o.themeId,topicId:o.topicId,topicTitle:o.topicTitle,rubric:o.rubric,owner:S.profile});
 const p=me(); if(p&&p.name&&p.name!=='Reporter') a.c.author=p.name; if(o.mission) a.mission=o.mission; if(o.c) Object.assign(a.c,o.c);
 if(o.rubric&&D.rubrics[o.rubric]&&!o.kind){ /* Rubrik legt Art fest */ }
 S.articles[a.id]=a; const slot=o.slot||findFreeSlot(o.themeId); if(slot&&slot.items.length===1&&slot.items[0]===null) slot.items[0]=a.id; else if(slot&&slot.items.includes(null)) slot.items[slot.items.indexOf(null)]=a.id;
 Store.touch(); go('#/work/'+a.id); return a;
}
const canEdit=a=>{ if(!a) return false; if(RED) return true; return a.owner===S.profile&&['In Arbeit','Bitte überarbeiten'].includes(a.status); };

/* ----- Rahmen: Kopfzeile ----- */
function frame(title,content,opts={}){
 const p=me(); const top=h('header',{class:'top'},
  h('button',{class:'brand',onclick:()=>go('#/'),'aria-label':'Zur Startseite'},h('img',{class:'ajlogo',alt:'',src:IMG.getUrl('svg:aj')}),h('span',null,S.config.paperName||'AJ-Augenblick')),
  h('div',{class:'title'},title||''),
  opts.back?h('button',{class:'hb',onclick:()=>history.length>1?history.back():go('#/')},'← Zurück'):null,
  RED?h('button',{class:'hb',onclick:()=>go('#/red')},'🔓 Redaktion'):null,
  h('button',{class:'hb',onclick:()=>go('#/who'),'aria-label':'Wer bist du?'},p?avBadge(p):'👤',h('span',{class:'hidesm'},p?p.name:'Anmelden')));
 const main=h('main',null,content); const root=h('div',null,top,main); return root;
}
function render(node){ const a=$app(); a.innerHTML=''; a.appendChild(node); window.scrollTo(0,0); }

/* ----- Router ----- */
async function route(){
 if(!S) return; let [_,r,a,b]=(location.hash||'#/').split('/'); r=r||''; document.body.classList.remove('showregs');
 try{
  if(!me()&&!['who','help','red'].includes(r)&&!(r==='read'||r==='example')) return go('#/who');
  const f=V[r||'home']||V.home; const node=await f(decodeURIComponent(a||''),decodeURIComponent(b||'')); if(node) render(node);
 }catch(e){ console.error(e); render(frame('Hoppla',h('div',{class:'banner bad'},'Hier ist etwas schiefgegangen: '+e.message,h('button',{class:'btn sm',onclick:()=>go('#/')},'Zur Startseite')))); }
}
window.addEventListener('hashchange',route);

/* ----- Profile ----- */
V.who=()=>{
 const cl=S.config.classes; let sel=null;
 const area=h('div');
 const login=p=>{ S.profile=p.id; Store.touch(); go('#/'); };
 const drawColors=()=>{ area.innerHTML=''; if(!sel) return; const c=cl.find(k=>k.id===sel);
  const row=h('div',{class:'row',style:'gap:12px'},COLORS.map(([cn,col])=>{ const ex=S.profiles.find(p=>p.cls===sel&&p.colorName===cn);
   return h('button',{class:'colbtn',style:'background:'+col+(cn==='Gelb'?';color:#222':''),'aria-label':c.name+' '+cn,onclick:()=>{ if(ex) return login(ex); const p={id:uid('p'),name:c.name.replace('klasse','')+' '+cn,avatar:(c.icon.startsWith('svg:')?'🌊':c.icon),cls:sel,color:col,colorName:cn,level:'rep',roles:[],doneMissions:[],savedMissions:[],acceptedMissions:[],notes:[],help:true,created:Date.now()}; S.profiles.push(p); login(p); }},clsIcon(c.icon),h('span',{class:'cn'},cn),h('span',{class:'cs'},ex?'schon dabei':'neu'));}));
  area.append(h('h2',{style:'margin-top:18px'},'Welche Farbe hast du in der '+c.name+'?'),h('p',{class:'muted'},'Jedes Kind aus der Klasse hat eine eigene Farbe. Merke sie dir gut!'),row); };
 const grid=h('div',{class:'grid gauto'},cl.map(c=>h('button',{class:'tile classtile',style:'background:#2f7fc4;min-height:120px','data-c':c.id,onclick:e=>{ sel=c.id; grid.querySelectorAll('.classtile').forEach(b=>b.classList.toggle('sel',b.dataset.c===sel)); drawColors(); area.scrollIntoView({behavior:'smooth',block:'nearest'}); }},h('span',{class:'ic'},clsIcon(c.icon)),h('span',{class:'t'},c.name))));
 return frame('Wer bist du?',h('div',null,
  h('div',{class:'hero'},h('div',null,h('h1',null,'Willkommen beim '+(S.config.paperName||'AJ-Augenblick')+'!'),h('p',null,'Tippe auf das Tier deiner Klasse und such dir dann deine Farbe aus.')),h('img',{class:'herologo',alt:'',src:IMG.getUrl('svg:aj')})),
  h('h2',null,'Meine Klasse'),grid,area));
};

/* ----- Startseite ----- */
V.home=()=>{
 const p=me(); const tiles=[
  ['📰','Meine Zeitung','Alle Seiten auf einen Blick','#1f5fa8','#/paper'],['🧭','Neues Thema entdecken','Finde dein Thema','#2f9a4a','#/themes'],
  ['🎯','Meine Reporter-Mission','Ziehe eine Mission','#e8452c','#/mission'],['✏️','Zeitung gestalten','Seiten und Vorlagen','#7e4fb8','#/layouts'],
  ['📁','Meine gespeicherten Beiträge','Weiterarbeiten & sichern','#d98a1c','#/mine'],['👀','Beispielzeitung ansehen','So kann es aussehen','#12a3a0','#/example'],
  ['🧰','Reporter-Werkzeugkiste','Umfrage, Interview, Comic …','#5b7d99','#/tools'],['❓','Hilfe','Kurz erklärt','#a98355','#/help']];
 const open=Object.values(S.articles).filter(a=>a.owner===S.profile&&['In Arbeit','Bitte überarbeiten'].includes(a.status)).sort((a,b)=>b.updated-a.updated)[0];
 const hist=S.articles; const rework=Object.values(hist).filter(a=>a.owner===S.profile&&a.status==='Bitte überarbeiten').length;
 return frame('Startseite',h('div',null,
  h('div',{class:'hero'},h('div',null,h('h1',null,'Hallo '+(p&&p.name?p.name:'Reporter')+'! 👋'),h('p',null,'Was möchtest du heute tun?')),open?h('button',{class:'btn',style:'background:#fff',onclick:()=>go('#/work/'+open.id)},'✏️ Weiterschreiben: ',(open.c.headline||open.topicTitle||'Mein Beitrag').slice(0,32)):null),
  rework?h('div',{class:'banner warn'},'↩️ '+rework+' Beitrag/Beiträge möchten noch einmal überarbeitet werden. Schau in „Meine gespeicherten Beiträge“.'):null,
  h('div',{class:'grid g4'},tiles.map(([ic,t,d,col,href])=>h('button',{class:'tile',style:'background:'+col,onclick:()=>go(href)},h('span',{class:'ic'},ic),h('span',{class:'t'},t),h('span',{class:'d'},d)))),
  h('div',{class:'row',style:'margin-top:22px'},h('button',{class:'btn',onclick:()=>go('#/read')},'📖 Zeitung lesen'),h('button',{class:'btn',onclick:()=>go('#/pass')},'🪪 Mein Reporterpass'),h('button',{class:'btn ghost',onclick:()=>go('#/red')},'🔒 Redaktion (für Erwachsene)'))));
};

/* ----- Themen ----- */
V.themes=()=>{
 const ths=S.config.themes.filter(t=>!t.off);
 return frame('Neues Thema entdecken',h('div',null,h('div',{class:'crumb'},h('h1',null,'Worüber möchtest du berichten?')),
  h('p',{class:'muted'},'Tippe auf eine Themenwelt. Dort findest du viele Ideen – oder du schlägst dein eigenes Thema vor.'),
  h('div',{class:'grid gauto'},ths.map(t=>h('button',{class:'theme',style:'background:'+t.color,onclick:()=>go('#/theme/'+t.id)},h('span',{class:'ic'},t.icon),h('span',{class:'t'},t.name),h('span',{class:'d'},t.topics.filter(x=>!x.off).length+' Ideen')))),
  h('div',{class:'row',style:'margin-top:18px'},h('button',{class:'btn',onclick:()=>{ const all=ths.flatMap(t=>t.topics.filter(x=>!x.off).map(x=>({t,x}))); const r=pick(all); go('#/topic/'+r.x.id); }},'🎲 Überrasch mich!'),h('button',{class:'btn',onclick:()=>go('#/mission')},'🎯 Lieber eine Mission'))),{back:false});
};
V.theme=(id)=>{
 const t=theme(id); const list=h('div',{class:'grid',style:'gap:10px'},t.topics.filter(x=>!x.off).map(x=>h('button',{class:'topic',style:'border-left-color:'+t.color,onclick:()=>go('#/topic/'+x.id)},h('span',{style:'font-size:1.6rem'},K.kinds[D.guessKind(x.title,t.id).kind].icon),h('span',{style:'flex:1'},x.title,x.proposed?h('span',{class:'pill'},'Vorschlag'):null),h('span',{style:'color:'+t.color},'➜'))));
 const sug=()=>promptText('Eigenes Thema vorschlagen','Welches Thema möchtest du in „'+t.name+'“ vorschlagen?','',{ph:'Zum Beispiel: Mein Lieblingsbuch',ok:'Vorschlagen'}).then(v=>{ v=(v||'').trim(); if(!v) return; const x={id:t.id+'-u'+Date.now().toString(36),title:v,off:false,proposed:true,by:S.profile}; t.topics.push(x); Store.touch(); toast('Danke! Dein Thema ist da.'); go('#/topic/'+x.id); });
 return frame(t.name,h('div',null,h('div',{class:'hero',style:'background:'+t.color},h('div',null,h('h1',null,t.icon+' '+t.name),h('p',null,'Such dir ein Thema aus.')),h('button',{class:'btn',onclick:()=>go('#/themes')},'← Alle Themenwelten')),list,
  h('div',{class:'row',style:'margin-top:16px'},h('button',{class:'btn primary',onclick:sug},'💡 Eigenes Thema vorschlagen'),h('button',{class:'btn',onclick:()=>{ const x=pick(t.topics.filter(y=>!y.off)); go('#/topic/'+x.id); }},'🎲 Zufallsthema'))));
};

/* ----- Reporterauftrag ----- */
V.topic=(id)=>{
 const f=topicById(id); if(!f) return V.themes(); const {topic,th}=f; const p=me(); const level=p.level||'rep', help=p.help!==false;
 const guess=D.guessKind(topic.title,th.id); let ord=getOrder(topic,th,level);
 const body=h('div'); const levelSeg=h('div',{class:'seg'},D.levels.map(l=>h('button',{class:l.id===level?'on':'',title:l.d,onclick:()=>{ p.level=l.id; Store.touch(); route(); }},l.icon+' '+l.name)));
 const lay=ord.lay.filter(x=>LX.layouts[x]&&!S.config.layoutsOff.includes(x));
 body.append(
  h('div',{class:'hero',style:'background:'+th.color},h('div',null,h('div',{class:'chip',style:'background:#fff3'},th.icon+' '+th.name),h('h1',{style:'margin-top:8px'},topic.title),h('p',null,'Dein Reporterauftrag')),h('button',{class:'btn',onclick:()=>go('#/theme/'+th.id)},'← '+th.name)),
  h('div',{class:'card',style:'font-size:1.15rem;font-weight:700;margin-bottom:12px'},'🎯 ',ord.task),
  h('div',{class:'row sp',style:'margin-bottom:10px'},h('div',null,h('div',{class:'small muted',style:'font-weight:800;margin-bottom:4px'},'So viel Unterstützung möchte ich:'),levelSeg),h('label',{class:'check',style:'min-height:48px;margin:0'},h('input',{type:'checkbox',checked:help,onchange:e=>{ p.help=e.target.checked; Store.touch(); route(); }}),'Hilfen anzeigen')),
  h('p',{class:'small muted'},D.levels.find(l=>l.id===level).d+' Du kannst jederzeit wechseln – das sagt nichts über dich aus.'));
 const fold=(ic,t,items,open,tap)=>items&&items.length?h('details',{class:'fold',open},h('summary',null,ic+' '+t),h('div',{class:'in'},tap?items.map(x=>h('div',{class:'tapline',style:'cursor:default'},x)):h('ul',null,items.map(x=>h('li',null,x))))):null;
 if(help){ body.append(fold('❓','Diese Fragen helfen dir',ord.q,true),fold('🔎','So kannst du Informationen sammeln',ord.src,true),fold('🎤','Mögliche Interviewfragen',ord.iv),fold('📷','Ideen für Fotos und Zeichnungen',ord.foto),fold('✍️','So könntest du anfangen',ord.start,false),ord.more.length?fold('⭐','Tipp für dich',ord.more,true):null);
  body.append(h('details',{class:'fold'},h('summary',null,'🖼️ Wie könnte ein fertiger Beitrag aussehen?'),h('div',{class:'in'},h('div',{class:'row',style:'align-items:flex-start'},lay.map(l=>{ const pg=LX.demoPage(l,'example',th.color,S.config); return h('div',{style:'width:190px'},pageEl(pg),h('div',{class:'small',style:'font-weight:700;margin-top:4px'},LX.layouts[l].name)); })))),
  h('details',{class:'fold'},h('summary',null,'✅ Meine Checkliste'),h('div',{class:'in'},h('ul',null,(D.checklists[guess.kind]||D.checklists.base).map(x=>h('li',null,x))))),
  ord.extra?h('div',{class:'card',style:'background:#fff9e0;border-color:#f0cf5a;margin:10px 0'},h('b',null,'⭐ Deine freiwillige Zusatzmission: '),ord.extra):null); }
 const actions=h('div',{class:'row',style:'margin:18px 0'},h('button',{class:'btn primary',style:'font-size:1.15rem',onclick:()=>startArticle({themeId:th.id,topicId:topic.id,topicTitle:topic.title,kind:guess.kind,layout:lay[0]||guess.lay})},'✏️ Auftrag übernehmen und loslegen'),h('button',{class:'btn',onclick:()=>go('#/theme/'+th.id)},'Anderes Thema'),
  h('button',{class:'btn',onclick:()=>{ p.savedMissions=p.savedMissions||[]; p.savedTopics=p.savedTopics||[]; if(!p.savedTopics.includes(topic.id)){ p.savedTopics.push(topic.id); Store.touch(); } toast('Thema gemerkt'); }},'📌 Merken'));
 body.append(actions); return frame(topic.title,body);
};

/* ----- Missionen ----- */
V.mission=()=>{
 const p=me(); p.savedMissions=p.savedMissions||[]; p.acceptedMissions=p.acceptedMissions||[]; p.doneMissions=p.doneMissions||[]; const pool=S.config.missions.filter(m=>!m.off);
 let cur=pool.find(m=>m.id===p._cur)||null; const card=h('div',{class:'card',style:'font-size:1.5rem;font-weight:800;min-height:150px;display:flex;align-items:center;justify-content:center;text-align:center;background:linear-gradient(135deg,#fff,#ffe9e5);border-color:#f3b7ad;padding:28px'});
 const acts=h('div',{class:'row',style:'margin-top:14px'});
 const show=()=>{ card.textContent=cur?cur.text:'Tippe auf „Mission ziehen“!'; acts.innerHTML=''; if(cur){ acts.append(h('button',{class:'btn primary',onclick:()=>{ if(!p.acceptedMissions.includes(cur.id)) p.acceptedMissions.push(cur.id); const g=D.guessKind(cur.text,'spass'); const isOpen=/foto|bilderr/i.test(cur.text); startArticle({themeId:null,topicTitle:cur.text,mission:cur.id,kind:/comic/i.test(cur.text)?'comic':/top-5/i.test(cur.text)?'top5':/rätsel/i.test(cur.text)?'puzzle':/teste/i.test(cur.text)?'test':/interview/i.test(cur.text)?'interview':'text',layout:undefined}); }},'✅ Mission annehmen'),h('button',{class:'btn',onclick:()=>{ if(!p.savedMissions.includes(cur.id)) p.savedMissions.push(cur.id); Store.touch(); toast('Mission gespeichert'); V._mrefresh(); }},'📌 Speichern')); } acts.append(h('button',{class:'btn accent',style:'font-size:1.15rem',onclick:()=>{ let n=0; const iv=setInterval(()=>{ cur=pick(pool); card.textContent=cur.text; if(++n>9){ clearInterval(iv); p._cur=cur.id; show(); } },70); }},'🎲 '+(cur?'Neue Mission ziehen':'Mission ziehen'))); };
 const listBox=h('div'); V._mrefresh=()=>{ listBox.innerHTML=''; const mk=(t,ids,ic)=>{ const ms=ids.map(id=>S.config.missions.find(m=>m.id===id)).filter(Boolean); if(!ms.length) return; listBox.append(h('h3',{style:'margin-top:18px'},t),ms.map(m=>h('div',{class:'row',style:'margin-bottom:6px'},h('div',{class:'card',style:'flex:1;padding:10px 14px'},ic+' '+m.text),h('button',{class:'btn sm',onclick:()=>{ cur=m; p._cur=m.id; show(); window.scrollTo(0,0); }},'Ansehen'),h('button',{class:'btn sm ghost',onclick:()=>{ if(ids===p.savedMissions) p.savedMissions=p.savedMissions.filter(x=>x!==m.id); Store.touch(); V._mrefresh(); }},'✕')))); }; mk('📌 Gespeicherte Missionen',p.savedMissions,'📌'); mk('✅ Abgeschlossene Missionen',p.doneMissions,'✅'); }; V._mrefresh(); show();
 return frame('Meine Reporter-Mission',h('div',null,h('div',{class:'hero',style:'background:linear-gradient(135deg,#e8452c,#f08a3c)'},h('div',null,h('h1',null,'🎯 Reporter-Mission'),h('p',null,'Noch keine Idee? Ziehe eine Mission! Du kannst sie annehmen, speichern oder eine neue ziehen.'))),card,acts,listBox));
};

/* ----- Planung: „Meine Zeitung“ ----- */
function planNode(Sx,is,{readonly=false}={}){
 const lp=PAGE.layoutPages(Sx,is); const spreads=[]; lp.forEach(l=>{ for(let i=0;i<l.count;i++) spreads.push({l,part:i,no:l.first+i}); });
 const total=spreads.length; const arts=[]; is.slots.forEach(s=>s.items.forEach(id=>{ if(id&&Sx.articles[id]&&!SYS.includes(Sx.articles[id].kind)) arts.push(Sx.articles[id]); }));
 const doneN=arts.filter(a=>['Fertig','Freigegeben'].includes(a.status)).length, freeN=is.slots.filter(s=>s.items.some(x=>!x)).length;
 const slotEl=(sp)=>{ const {l,part,no}=sp, s=l.slot, th=theme(s.themeId), arts=s.items.map(id=>id?Sx.articles[id]:null);
  const col=(arts[0]&&arts[0].themeId?theme(arts[0].themeId).color:th.color)||'#6b7a89';
  const half=(a,i)=>{ if(!a){ const t=theme(s.themeId); return h('div',{class:'half'},h('div',{class:'th'},t.icon+' '+(s.themeId?t.name:'Freie Wahl')),h('div',{class:'ti',style:'opacity:.7'},'Noch frei'),h('div',{class:'st'},readonly?'':'👆 Tippe zum Übernehmen')); }
   const sys=SYS.includes(a.kind), t=theme(a.themeId), owner=Sx.profiles.find(p=>p.id===a.owner);
   return h('div',{class:'half'},h('div',{class:'th'},sys?K.kinds[a.kind].icon+' '+K.kinds[a.kind].name:t.icon+' '+(a.rubric||t.name)),h('div',{class:'ti'},part?'Fortsetzung':(a.c.headline||a.topicTitle||'(noch ohne Überschrift)')),!sys?h('div',{class:'small muted'},owner?owner.avatar+' '+owner.name:''):null,!sys?h('div',{class:'st'},statusBadge(a.status)):null); };
  const btn=h('button',{class:'slot'+(s.items.every(x=>!x)?' ph':''),style:'--c:'+col,'aria-label':'Seite '+no,onclick:()=>onSlot(Sx,is,s,readonly)},arts.map((a,i)=>half(a,i)),h('span',{class:'sn',style:no%2?'right:10px':'left:10px'},'S. '+no)); return btn; };
 const wrap=h('div',null); let i=0;
 const first=spreads[0]; const rows=[[null,first]]; for(i=1;i<spreads.length;i+=2) rows.push([spreads[i],spreads[i+1]||null]);
 rows.forEach(r=>wrap.appendChild(h('div',{class:'spread'},r[0]?slotEl(r[0]):h('div',{class:'slot',style:'visibility:hidden'}),r[1]?slotEl(r[1]):null)));
 const legend=h('div',{class:'row',style:'margin-bottom:12px'},ST.slice(1).map(s=>statusBadge(s)),h('span',{class:'chip'},'⚪ gestrichelt = noch frei'));
 return h('div',null,h('div',{class:'card',style:'margin-bottom:12px'},h('div',{class:'row sp'},h('div',null,h('b',null,is.title+' · '+total+' Seiten')),h('span',null,doneN+' von '+arts.length+' Beiträgen fertig'+(freeN?' · '+freeN+' Seiten noch frei':''))),h('div',{class:'progress',style:'margin:8px 0 0'},h('i',{style:'width:'+(arts.length?Math.round(doneN/arts.length*100):0)+'%'}))),legend,wrap);
}
async function onSlot(Sx,is,slot,readonly){
 const arts=slot.items.map(id=>id?Sx.articles[id]:null); const first=arts.find(Boolean);
 if(!first){ if(readonly) return; return claimSlot(slot); }
 if(!readonly&&arts.length===1&&canEdit(first)) return go('#/work/'+first.id);
 const pages=PAGE.renderSlot(Sx,is,slot,'print'); const body=h('div',null,pages.map(pg=>h('div',{style:'max-width:380px;margin:0 auto 12px'},pageEl(pg))),
  !readonly&&arts.length>1?h('p',{class:'muted'},'Auf dieser Seite teilen sich zwei Beiträge den Platz.'):null,
  !readonly&&first&&first.comments&&first.comments.length?h('div',{class:'banner info'},'💬 '+first.comments.slice(-1)[0].t):null);
 const acts=[{label:'Schließen'}]; if(!readonly&&RED) acts.push({label:'Bearbeiten',primary:true,onClick:()=>go('#/work/'+first.id)});
 if(!readonly&&arts.length===1&&first.owner===S.profile&&first.status==='Zur Durchsicht') acts.push({label:'Zurückholen und weiterschreiben',primary:true,onClick:()=>{ first.status='In Arbeit'; Store.touch(); go('#/work/'+first.id); }});
 modal({title:first.c.headline||first.topicTitle||'Seite',body,actions:acts,wide:true});
}
function claimSlot(slot){
 const body=h('div'); const pickTheme=(thId)=>{ body.innerHTML=''; const t=theme(thId); body.append(h('p',null,'Welches Thema möchtest du übernehmen?'),h('div',{class:'grid',style:'gap:8px'},t.topics.filter(x=>!x.off).map(x=>h('button',{class:'topic',style:'border-left-color:'+t.color,onclick:()=>{ m.close(); startArticle({themeId:t.id,topicId:x.id,topicTitle:x.title,slot}); }},x.title))),h('button',{class:'btn',style:'margin-top:10px',onclick:()=>{ m.close(); startArticle({themeId:t.id,topicTitle:'',slot}); }},'💡 Eigenes Thema'),!slot.themeId?h('button',{class:'btn ghost',onclick:chooseTheme},'← Andere Themenwelt'):null); };
 const chooseTheme=()=>{ body.innerHTML=''; body.append(h('p',null,'In welche Themenwelt gehört dein Beitrag?'),h('div',{class:'grid gauto'},S.config.themes.filter(t=>!t.off).map(t=>h('button',{class:'theme',style:'background:'+t.color+';min-height:90px',onclick:()=>pickTheme(t.id)},h('span',{class:'ic'},t.icon),h('span',{class:'t'},t.name)))),
  h('h3',{style:'margin-top:16px'},'Oder eine feste Rubrik'),h('div',{class:'row'},Object.keys(D.rubrics).filter(r=>!S.config.rubricsOff.includes(r)).map(r=>h('button',{class:'btn sm',onclick:()=>{ m.close(); const d=D.rubrics[r]; startArticle({themeId:slot.themeId,topicTitle:r,rubric:r,kind:d.kind,layout:d.lay,slot}); }},r)))); };
 const m=modal({title:'Diese Seite übernehmen',body,actions:[{label:'Abbrechen'}],wide:true}); if(slot.themeId) pickTheme(slot.themeId); else chooseTheme();
}
V.paper=()=>frame('Meine Zeitung',h('div',null,h('div',{class:'crumb'},h('h1',null,'📰 Meine Zeitung')),h('p',{class:'muted'},'Jedes Feld ist eine Seite. Die Farbe zeigt die Themenwelt. Tippe auf ein Feld, um dort zu arbeiten.'),planNode(S,issue())));

/* ----- Meine Beiträge ----- */
V.mine=()=>{
 const mine=Object.values(S.articles).filter(a=>a.owner===S.profile&&!SYS.includes(a.kind)).sort((a,b)=>b.updated-a.updated);
 const imp=async()=>{ const fs=await Ctl.pick(false); };
 const file=h('input',{type:'file',accept:'.json,application/json',class:'hide',onchange:async e=>{ const f=e.target.files[0]; if(!f) return; try{ const txt=await f.text(); const pack=JSON.parse(txt); let mode='merge'; if(pack.scope==='all'){ const rep=await ask('Projektdatei öffnen','Diese Datei enthält eine ganze Ausgabe. Soll sie als neue Ausgabe zusätzlich hinzugefügt werden? (Sicherer Weg – nichts wird überschrieben.)','Ja, hinzufügen','Abbrechen'); if(!rep) return; } const r=await Store.importFile(txt,mode); toast('Importiert: '+r.articles+' Beitrag/Beiträge'); route(); }catch(err){ toast('Die Datei konnte nicht geöffnet werden: '+err.message,5000); } e.target.value=''; }});
 const cards=mine.map(a=>{ const th=theme(a.themeId); const tmp={id:'t',slots:[{id:'s',themeId:a.themeId,items:[a.id]}]}; const pg=PAGE.renderSlot(S,tmp,tmp.slots[0],'print')[0];
  return h('div',{class:'card',style:'display:grid;grid-template-columns:110px 1fr;gap:14px;border-left:10px solid '+th.color},h('div',{class:'thumb',style:'width:110px'},pageEl(pg)),h('div',{class:'grid',style:'gap:6px;align-content:start'},h('div',{style:'font-weight:800;font-size:1.1rem'},a.c.headline||a.topicTitle||'(ohne Überschrift)'),h('div',{class:'row'},statusBadge(a.status),h('span',{class:'chip'},th.icon+' '+(a.rubric||th.name)),h('span',{class:'muted small'},'zuletzt '+fmtDate(a.updated))),
   a.comments&&a.comments.length&&a.status==='Bitte überarbeiten'?h('div',{class:'banner warn',style:'margin:4px 0'},'💬 '+a.comments.slice(-1)[0].t):null,
   h('div',{class:'row'},h('button',{class:'btn primary sm',onclick:()=>go('#/work/'+a.id)},canEdit(a)?'✏️ Weiterarbeiten':'👀 Ansehen'),h('button',{class:'btn sm',onclick:async()=>Exp.out(await Store.exportFile('article',{article:a}),Util.safe(a.c.headline||'beitrag')+'.reporter.json')},'💾 Sichern'),h('button',{class:'btn sm',onclick:async()=>{ const b=await Exp.articlePDF(S,a); if(b) Exp.out(b,Util.safe(a.c.headline||'beitrag')+'.pdf'); }},'📄 PDF'),
   ['In Arbeit','Bitte überarbeiten'].includes(a.status)?h('button',{class:'btn sm danger',onclick:async()=>{ if(await ask('Beitrag löschen?','„'+(a.c.headline||a.topicTitle||'Beitrag')+'“ wird gelöscht. Das kannst du nicht rückgängig machen.','Löschen','Behalten','accent')){ issue().slots.forEach(s=>s.items=s.items.map(x=>x===a.id?null:x)); delete S.articles[a.id]; Store.touch(); route(); } }},'🗑️'):null)));});
 return frame('Meine gespeicherten Beiträge',h('div',null,h('div',{class:'crumb'},h('h1',null,'📁 Meine gespeicherten Beiträge')),
  h('div',{class:'banner info'},'💡 Deine Beiträge werden automatisch auf diesem iPad gespeichert. Mit „Sichern“ legst du zusätzlich eine Datei in der Dateien-App ab – dann ist alles auch sicher, wenn Browserdaten gelöscht werden.'),
  h('div',{class:'row',style:'margin-bottom:14px'},h('button',{class:'btn',onclick:async()=>{ const b=await Store.exportFile('all'); Exp.out(b,'Reporterwerkstatt-Sicherung-'+new Date().toISOString().slice(0,10)+'.reporter.json'); }},'💾 Alles sichern (Dateien-App)'),h('button',{class:'btn',onclick:()=>file.click()},'📂 Datei öffnen'),file,h('button',{class:'btn primary',onclick:()=>go('#/themes')},'➕ Neuer Beitrag')),
  cards.length?h('div',{class:'grid g2'},cards):h('div',{class:'card'},'Du hast noch keinen Beitrag. Such dir ein Thema aus – dann geht es los!')));
};
