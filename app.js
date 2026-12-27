'use strict';
const D=window.DICTEES,E=window.EXOS,C=window.Correction,CLE='francais-b2';
const $=s=>document.querySelector(s),app=$('#app'),nav=$('#nav');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pl=(n,m)=>n+' '+m+(n>1?'s':'');
const jourISO=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const typo=s=>s.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');

let S={ex:{n:0},dic:{n:0},hist:{},revoir:[],mots:{}};
try{S={...S,...JSON.parse(localStorage.getItem(CLE)||'{}')}}catch(e){}
const sauver=()=>{try{localStorage.setItem(CLE,JSON.stringify(S))}catch(e){}};
const fait=k=>S[k].date===jourISO();
// Numéro de la séance : on avance seulement quand la précédente est terminée.
const seance=k=>fait(k)?S[k].n-1:S[k].n;

function hasard(g){return()=>{g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function melange(a,g){a=a.slice();const r=hasard(g);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const ORDRE={};for(const k of 'qtov')ORDRE[k]=melange(E[k].map((_,i)=>k+i),7);
function serie(n){
  const prend=(k,c)=>Array.from({length:c},(_,i)=>ORDRE[k][(n*c+i)%ORDRE[k].length]);
  const q=prend('q',3),t=prend('t',2),o=prend('o',1),v=prend('v',2);
  return[q[0],v[0],t[0],q[1],o[0],v[1],t[1],q[2]]}

let onglet='jour';
function peindre(html,seul){app.innerHTML=html;nav.hidden=!!seul;scrollTo(0,0);
  nav.querySelectorAll('button').forEach(b=>b.dataset.tab===onglet?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}
nav.onclick=e=>{const b=e.target.closest('button');if(b){onglet=b.dataset.tab;accueil()}};
function accueil(){stop();({jour,fiches,progres})[onglet]()}

function serieJours(){let n=0,d=new Date();if(!S.hist[jourISO(d)])d.setDate(d.getDate()-1);
  while(S.hist[jourISO(d)]){n++;d.setDate(d.getDate()-1)}return n}
function semaine(){const a=new Date(),l=(a.getDay()+6)%7;return'<div class="week card">'+['L','M','M','J','V','S','D'].map((j,i)=>{
  const d=new Date(a);d.setDate(a.getDate()-l+i);const h=S.hist[jourISO(d)]||{};const c=h.ex!=null&&h.dic!=null?'full':h.ex!=null||h.dic!=null?'half':'';
  return`<div class="${i===l?'now':''}">${j}<i class="${c}"></i></div>`}).join('')+'</div>'}

function jour(){
  const d=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}),fe=fait('ex'),fd=fait('dic'),h=S.hist[jourISO()]||{};
  const nd=seance('dic'),installee=navigator.standalone||matchMedia('(display-mode: standalone)').matches,iphone=/iPhone|iPad/.test(navigator.userAgent);
  const enCours=S.ex.cours&&S.ex.cours.i>0;
  peindre(`<div class="stack"><div><p class="soft">${d}</p><h1>${fe&&fd?'Bravo, c’est fini pour aujourd’hui.':'À vous de jouer'}</h1></div>
  ${iphone&&!installee?`<div class="card"><b>Installez l’application d’abord</b><p class="soft">Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ». Ouvrez-la ensuite depuis son icône : vos progrès y seront conservés.</p></div>`:''}
  ${semaine()}
  <button class="card task ${fe?'done':''}" id="ex"><span class="tick">${fe?'✓':'1'}</span><span><b>Exercices du jour</b><span class="soft">${fe?h.ex+' % de bonnes réponses. Touchez pour recommencer.':enCours?'Reprendre où vous en étiez':'Grammaire, conjugaison, vocabulaire · 5 à 10 min'}</span></span></button>
  <button class="card task ${fd?'done':''}" id="dic"><span class="tick">${fd?'✓':'2'}</span><span><b>Dictée du jour</b><span class="soft">${esc(D[nd%D.length].t)}${fd?' · '+pl(h.dic,'faute')+'. Touchez pour recommencer.':' · 10 min'}</span></span></button></div>`);
  $('#ex').onclick=lancerExos;$('#dic').onclick=lancerDictee}

/* ---------- Exercices ---------- */
let X;
function lancerExos(){
  const n=seance('ex');
  if(!S.ex.cours||S.ex.cours.n!==n||S.ex.cours.fini)S.ex.cours={n,l:[...S.revoir.slice(0,2),...serie(n)].filter((x,i,a)=>a.indexOf(x)===i),i:0,ok:0};
  X=S.ex.cours;sauver();exo()}
function tete(i,n){return`<div class="top"><button class="close" id="quit" aria-label="Fermer">×</button><div class="bar"><i style="width:${100*i/n}%"></i></div><span class="soft">${Math.min(i+1,n)}/${n}</span></div>`}
const phrase=s=>typo(esc(s)).replace(/___/g,'<span class="gap">&nbsp;</span>');
function exo(){
  if(X.i>=X.l.length)return finExos();
  const id=X.l[X.i],k=id[0],n=+id.slice(1),e=E[k][n],g=X.n*100+X.i;
  const consigne={q:'Choisissez la bonne réponse',t:'Écrivez le verbe à la bonne forme',o:'Remettez la phrase dans l’ordre',v:'Quel mot correspond à cette définition ?'}[k];
  const debut=tete(X.i,X.l.length)+`<p class="soft">${S.revoir.includes(id)?'À revoir · ':''}${consigne}</p>`;
  if(k==='q'||k==='v'){
    const bon=k==='q'?e[1].split('|')[0]:e[0];
    const autres=k==='q'?e[1].split('|').slice(1):melange(E.v.filter(x=>x[2]===e[2]&&x!==e).map(x=>x[0]),g).slice(0,3);
    const op=melange([bon,...autres],g+1);
    peindre(`<div class="stack">${debut}<p class="q">${phrase(k==='q'?e[0]:e[1])}</p><div>${op.map(o=>`<button class="opt">${typo(esc(o))}</button>`).join('')}</div><div id="fb"></div></div>`,1);
    const bs=[...app.querySelectorAll('.opt')];
    bs.forEach((b,i)=>b.onclick=()=>{bs.forEach((c,j)=>{c.disabled=true;if(op[j]===bon)c.classList.add('ok')});const ok=op[i]===bon;if(!ok)b.classList.add('ko');
      retour(id,ok,k==='q'?e[2]:'« '+e[0]+' » : '+e[1].toLowerCase()+'.',bon)})
  }else if(k==='t'){
    peindre(`<form class="stack">${debut}<p class="q">${phrase(e[0])}</p><input id="r" aria-label="Votre réponse" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done"><button class="btn">Vérifier</button><div id="fb"></div></form>`,1);
    $('form').onsubmit=ev=>{ev.preventDefault();const r=$('#r');if(!r.value.trim()||r.disabled)return;r.disabled=true;r.blur();$('form .btn').remove();
      const sol=e[1].split('|'),v=C.norme(r.value),ok=sol.some(s=>C.norme(s)===v),acc=!ok&&sol.some(s=>C.sansAccent(C.norme(s))===C.sansAccent(v));
      retour(id,ok,(acc?'Presque : vérifiez les accents. ':'')+e[2],sol[0])}
  }else{
    const m=e.split(' / ');let ordre=melange(m.map((_,i)=>i),g);if(ordre.every((x,i)=>x===i))ordre.reverse();let pris=[];
    peindre(`<div class="stack">${debut}<div class="chips zone" id="z" aria-label="Votre phrase"></div><div class="chips" id="p"></div><button class="btn" id="v" disabled>Vérifier</button><div id="fb"></div></div>`,1);
    const chip=i=>`<button class="chip" data-i="${i}">${typo(esc(m[i]))}</button>`;
    const maj=()=>{$('#z').innerHTML=pris.map(chip).join('');$('#p').innerHTML=ordre.filter(i=>!pris.includes(i)).map(chip).join('');$('#v').disabled=pris.length<m.length};
    $('#p').onclick=ev=>{const b=ev.target.closest('.chip');if(b){pris.push(+b.dataset.i);maj()}};
    $('#z').onclick=ev=>{const b=ev.target.closest('.chip');if(b&&$('#v')){pris=pris.filter(i=>i!==+b.dataset.i);maj()}};
    $('#v').onclick=()=>{$('#v').remove();const ok=pris.map(i=>m[i]).join(' ')===m.join(' ');retour(id,ok,ok?'Une tournure à retenir pour vos textes.':'Relisez la phrase à voix haute pour la mémoriser.',m.join(' '))};
    maj()}
  $('#quit').onclick=accueil}
function retour(id,ok,expl,bon){
  // La réponse est enregistrée tout de suite, même si l'application est fermée ici.
  X.i++;S.revoir=S.revoir.filter(x=>x!==id);if(ok)X.ok++;else S.revoir.push(id);sauver();
  const f=$('#fb');f.innerHTML=`<div class="stack"><div class="fb ${ok?'ok':'ko'}" role="status"><b>${ok?'Exact':'Bonne réponse : '+typo(esc(bon))}</b><p>${typo(esc(expl))}</p></div><button type="button" class="btn" id="s">Continuer</button></div>`;
  $('#s').onclick=exo;$('#s').scrollIntoView({block:'end',behavior:'smooth'})}
function finir(k,val){const j=jourISO();if(!fait(k)){S[k].n++;S[k].date=j}(S.hist[j]=S.hist[j]||{})[k]=val;sauver()}
function finExos(){
  const p=Math.round(100*X.ok/X.l.length);X.fini=true;finir('ex',p);
  peindre(`<div class="stack"><p class="soft">Exercices terminés</p><p class="score">${X.ok} sur ${X.l.length}</p><h2>${p>=80?'Très beau résultat.':p>=50?'Bon travail, continuez.':'C’est en se trompant qu’on apprend.'}</h2>${X.ok<X.l.length?'<p>Les questions manquées reviendront dans vos prochaines séances.</p>':''}
  ${fait('dic')?'':'<button class="btn" id="d">Passer à la dictée</button>'}<button class="btn alt" id="a">Retour à l’accueil</button></div>`,1);
  if($('#d'))$('#d').onclick=lancerDictee;$('#a').onclick=accueil}

/* ---------- Dictée ---------- */
const son=new Audio();let file=[],vit=1,urls={},P;
son.preservesPitch=true;son.webkitPreservesPitch=true;
function stop(){file=[];son.pause()}
const nom=(n,k)=>`audio/d${String(n%D.length+1).padStart(2,'0')}-${k+1}.mp3`;
function charger(n){D[n%D.length].s.forEach((_,k)=>{const u=nom(n,k);if(!urls[u])fetch(u).then(r=>r.ok?r.blob():0).then(b=>{if(b)urls[u]=URL.createObjectURL(b)}).catch(()=>{})})}
function suivant(){const u=file.shift();if(!u)return;son.src=urls[u]||u;son.defaultPlaybackRate=vit;son.playbackRate=vit;
  son.play().catch(e=>{if(e.name==='AbortError')return;const m=$('#err');if(m)m.textContent='Le son ne se lance pas. Vérifiez la connexion, puis touchez de nouveau « Écouter ».'})}
son.onended=()=>{if(file.length)setTimeout(suivant,450)};
function lire(l,v=1){stop();const m=$('#err');if(m)m.textContent='';vit=v;file=l.slice();suivant()}
function lancerDictee(){
  const n=seance('dic');if(!S.dic.cours||S.dic.cours.n!==n||S.dic.cours.fini)S.dic.cours={n,i:-1,r:[]};
  P=S.dic.cours;sauver();charger(n);etape()}
function etape(){
  stop();const d=D[P.n%D.length],N=d.s.length;
  if(P.i<0){
    peindre(`<div class="stack">${tete(0,N+1).replace(/<span class="soft">.*?<\/span>/,'')}<p class="soft">Dictée du jour</p><h1>${esc(d.t)}</h1><div class="card"><ul><li>Écoutez d’abord le texte entier, sans écrire.</li><li>Écrivez ensuite phrase par phrase. Vous pouvez réécouter autant que vous voulez.</li><li>La ponctuation et les majuscules ne comptent pas, les accents oui.</li></ul></div><button class="btn alt" id="e">Écouter le texte entier</button><p class="soft" id="err" role="status"></p><button class="btn" id="c">Commencer à écrire</button></div>`,1);
    $('#e').onclick=()=>lire(d.s.map((_,k)=>nom(P.n,k)));$('#c').onclick=()=>{P.i=0;sauver();etape()};
  }else if(P.i<N){
    const u=nom(P.n,P.i);
    peindre(`<div class="stack">${tete(P.i,N)}<h2>Phrase ${P.i+1}</h2><div class="row"><button class="btn" id="e">Écouter</button><button class="btn alt" id="l">Plus lent</button></div><p class="soft" id="err" role="status"></p><textarea class="cahier" id="r" rows="4" aria-label="Écrivez la phrase" placeholder="Écrivez ici…" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false">${esc(P.r[P.i]||'')}</textarea><div class="row">${P.i?'<button class="btn alt" id="b">Précédente</button>':''}<button class="btn" id="c">${P.i<N-1?'Phrase suivante':'Corriger'}</button></div></div>`,1);
    $('#e').onclick=()=>lire([u]);$('#l').onclick=()=>lire([u],.72);
    $('#r').oninput=e=>{P.r[P.i]=e.target.value;sauver()};
    if(P.i)$('#b').onclick=()=>{P.i--;sauver();etape()};
    $('#c').onclick=()=>{P.i++;sauver();etape()};
    lire([u]);
  }else return corriger(d);
  $('#quit').onclick=accueil}
function rendu(c){let h='',p=0;const t=c.texte;c.ops.forEach(o=>{
  if(!o.a){h+=` <del>${esc(o.b.w)}</del> `;return}
  h+=esc(t.slice(p,o.a.d));p=o.a.f;h+=o.ok?esc(o.a.w):(o.b?`<del>${esc(o.b.w)}</del> `:'')+`<ins>${esc(o.a.w)}</ins>`});
  return typo(h+esc(t.slice(p)))}
function corriger(d){
  const cs=d.s.map((s,k)=>C.meilleure([s,...(d.a&&d.a[k]?[d.a[k]]:[])],P.r[k]||'')),F=cs.flatMap(c=>c.fautes),tot=cs.reduce((a,c)=>a+c.total,0);
  P.fini=true;F.forEach(f=>{if(f.attendu&&f.ecrit){const w=f.attendu.toLowerCase();S.mots[w]=(S.mots[w]||0)+1}});
  finir('dic',F.length);
  const rates=new Set(F.filter(f=>f.attendu).map(f=>C.norme(f.attendu)));
  const touche=x=>x[0].split(' ').some(w=>C.mots(w).some(m=>rates.has(m.n)));
  const notes=[...d.n].sort((a,b)=>touche(b)-touche(a));
  const types={};F.forEach(f=>types[f.type]=(types[f.type]||0)+1);
  peindre(`<div class="stack"><p class="soft">Correction · ${esc(d.t)}</p><p class="score">${F.length?pl(F.length,'faute'):'Zéro faute !'}</p><p class="soft">sur ${tot} mots${F.length?' · '+Object.entries(types).map(([t,n])=>t+' : '+n).join(', '):''}</p>
  <div class="card">${cs.map(c=>`<p class="corr">${rendu(c)}</p>`).join('')}</div>${F.length?'<p class="soft">Barré en rouge : ce que vous avez écrit. En vert : la bonne forme.</p>':''}
  <button class="btn alt" id="e">Réécouter en lisant</button><p class="soft" id="err" role="status"></p>
  <h2>À retenir</h2><div class="card"><ul>${notes.map(x=>`<li>${touche(x)?'<b>À revoir. </b>':''}${typo(esc(x[1]))}</li>`).join('')}</ul></div>
  <button class="btn" id="a">Terminer</button></div>`,1);
  $('#e').onclick=()=>lire(d.s.map((_,k)=>nom(P.n,k)));$('#a').onclick=accueil}

/* ---------- Fiches et progrès ---------- */
const FICHES=[
["Ouvrir un message",["Je viens de lire votre message et je tiens à réagir.","Ce sujet me tient particulièrement à cœur.","Je ne partage pas tout à fait votre point de vue."]],
["Donner son avis",["À mes yeux, … / Selon moi, … / D'après moi, …","En ce qui me concerne, je suis persuadé(e) que … (+ indicatif)","Il me semble que … (+ indicatif)","Je ne crois pas que … (+ subjonctif)","Je trouve dommage / essentiel que … (+ subjonctif)"]],
["Exprimer le doute ou la certitude",["J'en doute. / Cela me laisse perplexe.","Il se pourrait que … (+ subjonctif)","J'ai la conviction que … (+ indicatif)","C'est hors de question."]],
["Construire ses arguments",["Tout d'abord, … / En premier lieu, …","De plus, … / En outre, … / Par ailleurs, …","D'une part, …, d'autre part, …","En effet, … / car … / puisque …","Par exemple, … / tel que …","Par conséquent, … / C'est pourquoi …"]],
["Nuancer et s'opposer",["Certes, … Pourtant, …","Bien que … (+ subjonctif)","Même si … (+ indicatif)","En revanche, … / Néanmoins, … / Toutefois, …","Il n'en reste pas moins que …"]],
["Exprimer le but",["afin de / dans le but de / en vue de (+ infinitif)","pour que / afin que (+ subjonctif)","Il faudrait faire en sorte que … (+ subjonctif)","Cette mesure vise à … (+ infinitif)"]],
["Reformuler et conclure",["Autrement dit, … / En d'autres termes, …","En bref, … / Pour résumer, …","En définitive, je reste persuadé(e) que …","Et vous, qu'en pensez-vous ?"]]];
function fiches(){peindre(`<div class="stack"><h1>Fiches</h1><p class="soft">Des tournures valables pour tous les sujets. Remplacez « … » par votre idée.</p>${FICHES.map((f,i)=>`<details ${i?'':'open'}><summary>${esc(f[0])}</summary><ul>${f[1].map(x=>`<li>${typo(esc(x))}</li>`).join('')}</ul></details>`).join('')}</div>`)}
function progres(){
  const h=Object.entries(S.hist).sort().reverse(),di=h.filter(x=>x[1].dic!=null),mots=Object.entries(S.mots).sort((a,b)=>b[1]-a[1]).slice(0,20);
  const s=serieJours();
  peindre(`<div class="stack"><h1>Progrès</h1><div class="stats"><div class="card"><strong>${s}</strong><span>${s>1?'jours':'jour'} de suite</span></div><div class="card"><strong>${di.length}</strong><span>${di.length>1?'dictées':'dictée'}</span></div><div class="card"><strong>${S.revoir.length}</strong><span>${S.revoir.length>1?'questions':'question'} à revoir</span></div></div>
  ${h.length?`<h2>Derniers jours</h2><div class="card"><ul>${h.slice(0,10).map(([d,v])=>`<li>${new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'})} : ${[v.ex!=null&&'exercices '+v.ex+' %',v.dic!=null&&'dictée '+pl(v.dic,'faute')].filter(Boolean).join(', ')}</li>`).join('')}</ul></div>`:'<p>Vos résultats apparaîtront ici après votre première séance.</p>'}
  ${mots.length?`<h2>Mots à surveiller</h2><div class="card"><p>${mots.map(m=>esc(m[0])).join(' · ')}</p></div>`:''}
  <p class="soft">Vos progrès restent sur ce téléphone. Voix : modèle Piper « siwis », d’après le corpus SIWIS (CC BY 4.0).</p></div>`)}

let vu=jourISO();document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(vu!==jourISO()){vu=jourISO();if(!nav.hidden)accueil()}});
accueil();
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker.register('sw.js').catch(()=>{});
