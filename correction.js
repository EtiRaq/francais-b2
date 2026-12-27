// Comparaison mot à mot d'une réponse avec le texte attendu.
(function(root){
const RECTIF={coute:'coûte',gout:'goût',disparaitront:'disparaîtront',connait:'connaît',connaissait:'connaissait',parait:'paraît',entrainez:'entraînez'};
function propre(s){return s.normalize('NFC').toLowerCase().replace(/[’‘`´]/g,"'").replace(/œ/g,'oe').replace(/[‐‑–—]/g,'-').replace(/[\u00a0\u202f]/g,' ')}
function sansAccent(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function norme(s){const p=propre(s).replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'').trim();return RECTIF[p]||p}
// Découpe en mots en gardant la forme affichée et la ponctuation autour.
function mots(s){
  const r=[];const t=s.normalize('NFC').replace(/[’‘`´]/g,"'").replace(/[‐‑–—]/g,'-');
  const re=/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*'?/gu;let m;
  while((m=re.exec(t)))r.push({w:m[0],n:norme(m[0]),d:m.index,f:m.index+m[0].length});
  return r}
function dist(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
function cout(a,b){if(a===b)return 0;const x=sansAccent(a),y=sansAccent(b);if(x===y)return .5;return dist(x,y)/Math.max(x.length,y.length)<=.5?.9:1.7}
function genre(a,b){
  if(!a)return'mot oublié';if(!b)return'mot en trop';
  if(sansAccent(a)===sansAccent(b))return'accent';
  const fin=/(ées|ée|és|er|ez|é|es|ent|s|e|x|t|ts)$/;
  const[c,l]=a.length<b.length?[a,b]:[b,a];
  if(a.length>3&&(a.replace(fin,'')===b.replace(fin,'')||l.startsWith(c)&&/^(e|s|es|t|nt|x)$/.test(l.slice(c.length))))return'terminaison ou accord';
  return'orthographe'}
function comparer(attendu,ecrit){
  const A=mots(attendu),B=mots(ecrit),n=A.length,m=B.length;
  const D=Array.from({length:n+1},()=>Array(m+1).fill(0));
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){if(!i||!j){D[i][j]=i+j;continue}
    D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+cout(A[i-1].n,B[j-1].n))}
  const ops=[];let i=n,j=m;
  while(i||j){
    if(i&&j&&Math.abs(D[i][j]-D[i-1][j-1]-cout(A[i-1].n,B[j-1].n))<1e-9){i--;j--;ops.unshift({a:A[i],b:B[j],ok:A[i].n===B[j].n})}
    else if(i&&Math.abs(D[i][j]-D[i-1][j]-1)<1e-9){i--;ops.unshift({a:A[i],ok:false})}
    else{j--;ops.unshift({b:B[j],ok:false})}}
  const fautes=ops.filter(o=>!o.ok).map(o=>({attendu:o.a&&o.a.w,ecrit:o.b&&o.b.w,type:genre(o.a&&o.a.n,o.b&&o.b.n)}));
  return{ops,fautes,total:n,justes:ops.filter(o=>o.ok).length}}
function meilleure(variantes,ecrit){return variantes.map(v=>({texte:v,...comparer(v,ecrit)})).sort((x,y)=>x.fautes.length-y.fautes.length)[0]}
root.Correction={comparer,meilleure,norme,sansAccent,mots};
})(typeof window!=='undefined'?window:globalThis);
