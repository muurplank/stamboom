// Tabblad Ontdek (tijdmachine, kaart, levens, cirkel, namen), de dagstrook boven de familielijn en 'Vernoemd' op de persoonskaart.
// Namen en plaatsen komen uit het versleutelde bestand; hier staan alleen de rekenregels.
import{NL,VS}from'./grenzen.js';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const MD=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const nu=new Date(),NU=nu.getFullYear();
const jaar=e=>/^(vóór|na)/.test(e?.[0]||'')?0:+(/\d{4}/.exec(e?.[0]||'')||0);
const dag=e=>{const m=/^(\d+)-(\d+)-(\d{4})$/.exec(e?.[0]||'');return m&&{d:+m[1],m:m[2]-1,j:+m[3]}};
const geb=p=>jaar(p.b)||jaar(p.bp),dood=p=>jaar(p.d)||jaar(p.g),weg=p=>!!(p.d||p.dd||p.g||p.cr);
const vn=n=>n.split(' ')[0],echt=p=>!/^Levenloos/.test(p.n);
let P,Z,lijn,wij,op,jaren,roep;
const roepn=p=>roep(p.n),en=a=>a.join(', ').replace(/, ([^,]*)$/,' en $1');
const chip=(p,t,z)=>`<button data-i="${p.i}" title="${esc(p.n+' '+jaren(p))}"${z?' class="z"':''}>${esc(t)}</button>`;

// ---- Vandaag in de familie
const maakDag=()=>{
 const E=new Map(),bij=(e,p,s,q)=>{const x=dag(e);if(!x)return;const k=x.m*100+x.d;E.has(k)||E.set(k,[]);E.get(k).push({p,s,q,j:x.j})};
 for(const p of P){if(echt(p))bij(p.b,p,'b');bij(p.d,p,'d');for(const q of p.m||[])if(q.k==='h')bij(q.w,p,'h',q)}
 let t=new Date(NU,nu.getMonth(),nu.getDate());
 const zin=(e,y)=>{const n=y-e.j;if(e.s==='b')return!weg(e.p)&&n<100?(n?`wordt ${n}`:'geboren'):`geboren in ${e.j}, ${n} jaar geleden`;
  if(e.s==='d')return`overleden in ${e.j}, ${n} jaar geleden`;
  return`getrouwd met ${e.q.n} in ${e.j}, ${n} jaar geleden`};
 const toon=()=>{const y=t.getFullYear(),van=t.toDateString()===nu.toDateString(),L=(E.get(t.getMonth()*100+t.getDate())||[]).filter(e=>e.j<=y).sort((a,b)=>a.j-b.j);
  $('dgt').textContent=`${van?'Vandaag, ':''}${t.getDate()} ${MD[t.getMonth()]}${van?'':y===NU?'':' '+y}`;$('dgn').hidden=van;
  $('dgl').innerHTML=L.length?L.map(e=>`<li><button class="wv" data-i="${e.p.i}">${esc(e.p.n)}</button> <span>${esc(zin(e,y))}</span></li>`).join(''):'<li>Op deze dag is er niets bekend. Blader naar een andere dag.</li>'};
 const stap=n=>{t=new Date(t.getFullYear(),t.getMonth(),t.getDate()+n);toon()};
 $('dgv').onclick=()=>stap(-1);$('dgo').onclick=()=>stap(1);$('dgn').onclick=()=>{t=new Date(NU,nu.getMonth(),nu.getDate());toon()};toon()};

// ---- Tijdmachine
const maakTijd=()=>{let alles=false;const r=$('tj');r.max=NU;r.value=1866;
 const f=()=>{const y=+r.value,L=P.filter(p=>{const b=geb(p),d=dood(p);return echt(p)&&b&&b<=y&&(d?d>=y:!weg(p)&&b>=NU-100)}).sort((a,b)=>geb(a)-geb(b)||a.i-b.i);
  const nw=L.filter(p=>geb(p)===y).length,tr=P.reduce((n,p)=>n+(p.m||[]).filter(q=>q.k==='h'&&jaar(q.w)===y).length,0),ov=P.filter(p=>echt(p)&&dood(p)===y).length;
  $('tjj').textContent=y;r.setAttribute('aria-valuetext',`${y}, ${L.length} familieleden`);
  $('tjt').textContent=L.length?`${L.length} ${L.length===1?'familielid':'familieleden'} van wie we weten dat ze toen leefden. In dat jaar: ${nw} geboren, ${tr} getrouwd, ${ov} overleden.`:'Van niemand weten we zeker dat die toen leefde.';
  const M=alles?L:L.slice(0,24);$('tjc').innerHTML=M.map(p=>chip(p,`${roepn(p)}, ${y-geb(p)}`,lijn.has(p.i))).join('');
  $('tja').hidden=L.length<=24;$('tja').textContent=alles?'Toon alleen de oudste 24':`Toon alle ${L.length}`};
 r.oninput=f;$('tja').onclick=()=>{alles=!alles;f()};$('tjm').onclick=()=>{r.stepDown();f()};$('tjp').onclick=()=>{r.stepUp();f()};f()};

// ---- Kaart
const maakKaart=()=>{
 const zoek=s=>{if(!s)return null;const k=s.replace(/\s*(RK kerk|RK statie|\?|\(\?\))$/,'').trim();return Z[s]||Z[k]||null};
 const net=s=>s.replace(/\s*(RK kerk|RK statie|\(\?\)|\?)$/,'').split(/[,(]/)[0].trim();
 const B={nh:[4.4,5.42,52.2,53.02],nl:[3.3,7.3,50.7,53.6],vs:[-116.5,-89,40,49.5]};
 const punten=[],mist=new Map();for(const p of P){const s=p.b?.[1]||p.bp?.[1];if(!s)continue;const c=zoek(s);c?punten.push({c,s:net(s),j:geb(p),g:p.g_}):mist.set(s,(mist.get(s)||0)+1)}
 const vad=op(wij[0]).slice(1).reverse().map(i=>P[i]);
 // route: per voorvader de geboorteplaats, de trouwplaats(en) en de plaats van overlijden, in die volgorde
 const stops=vad.map(p=>{const a=[p.b?.[1]||p.bp?.[1],...(p.m||[]).map(q=>q.w?.[1]),p.d?.[1]||p.g?.[1]].map(s=>({s,c:zoek(s)})).filter(x=>x.c);return a.filter((x,k)=>!k||x.c.join()!==a[k-1].c.join())});
 let zicht='nh',g=vad.length,klok=0;const svg=$('krs'),r=$('krg');r.max=g;r.value=g;
 const teken=()=>{const w=svg.clientWidth;if(!w)return;const[a,b,c,d]=B[zicht],cs=Math.cos((c+d)/2*Math.PI/180),h=Math.min(w*(d-c)/((b-a)*cs),innerHeight*.8),k=Math.min(w/((b-a)*cs),h/(d-c)),ox=(w-(b-a)*cs*k)/2;
  const X=(la,lo)=>[ox+(lo-a)*cs*k,(d-la)*k],pad=R=>'M'+R.map(q=>X(q[1],q[0]).map(n=>n.toFixed(1)).join()).join('L')+'Z';svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.style.height=h+'px';
  const vs=zicht==='vs',land=(vs?VS.flatMap(s=>s[1]):NL).map(R=>`<path d="${pad(R)}"/>`).join('');
  const inB=q=>q[0]>=c&&q[0]<=d&&q[1]>=a&&q[1]<=b,M=new Map();for(const q of punten)if(q.g<=g&&inB(q.c)){const s=q.c.join();M.has(s)||M.set(s,{...q,n:0});M.get(s).n++}
  const D=[...M.values()].sort((x,y)=>y.n-x.n),vak=[],vrij=o=>o[0]>2&&o[2]<w-2&&o[1]>2&&o[3]<h-2&&vak.every(v=>o[2]<v[0]||o[0]>v[2]||o[3]<v[1]||o[1]>v[3]);
  const rad=n=>3+Math.sqrt(n)*(w<500?1.3:1.8);
  const route=vs?[]:stops.slice(0,g).flat().map(x=>x.c).filter((q,i,l)=>!i||q.join()!==l[i-1].join()),hier=vs?[]:stops[g-1]||[];
  // namen wijken uit voor elkaar en voor de stippen
  for(const q of D){const[x,y]=X(...q.c),m=rad(q.n)*.7;vak.push([x-m,y-m,x+m,y+m])}
  let tekst='';const label=(q,s,dik)=>{const[x,y]=X(...q.c),m=rad(q.n||1)+4,l=s.length*7.4;for(const[tx,ty]of[[x+m,y+5],[x-m-l,y+5],[x-l/2,y-m-2],[x-l/2,y+m+12]]){const o=[tx,ty-12,tx+l,ty+4];if(vrij(o)){vak.push(o);tekst+=`<text x="${tx}" y="${ty}"${dik?' class="dik"':''}>${esc(s)}</text>`;return}}};
  if(vs)for(const[n,R]of VS){const q=R[0].map(e=>X(e[1],e[0])),x=(Math.min(...q.map(e=>e[0]))+Math.max(...q.map(e=>e[0])))/2,y=(Math.min(...q.map(e=>e[1]))+Math.max(...q.map(e=>e[1])))/2;if(x>30&&x<w-30&&y<h-10)tekst+=`<text class="st" x="${x}" y="${y}" text-anchor="middle">${n}</text>`}
  hier.forEach(x=>label({c:x.c,n:20},net(x.s),1));D.slice(0,w<500?12:24).forEach(q=>{if(!hier.some(x=>x.c.join()===q.c.join()))label(q,q.s)});
  svg.innerHTML=`<g class="land">${land}</g>${D.map(q=>{const[x,y]=X(...q.c);return`<circle class="st1" cx="${x}" cy="${y}" r="${rad(q.n)}"><title>${esc(q.s)}: ${q.n}</title></circle>`}).join('')}${route.length>1?`<polyline points="${route.map(q=>X(...q).join()).join(' ')}"/>`:''}${hier.map(x=>{const[m,n]=X(...x.c);return`<circle class="hier" cx="${m}" cy="${n}" r="7"/>`}).join('')}${tekst}`;
  const p=vad[g-1],pl=[...new Set(hier.map(x=>net(x.s)))],n=D.reduce((s,q)=>s+q.n,0);
  $('krt').innerHTML=vs?`<p>Tot en met generatie ${g} zijn ${n} familieleden geboren op een plek die we in deze Amerikaanse staten kunnen aanwijzen.</p>`:`<p><button class="wv" data-i="${p.i}">${esc(p.n)}</button><br>Generatie ${g}${jaren(p)?', '+esc(jaren(p)):''}. ${pl.length?'Plaatsen in zijn leven: '+esc(en(pl))+'.':'Van hem is geen plaats bekend.'}</p>`;
  document.querySelectorAll('#krz button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.z===zicht))};
 const stop=()=>{clearInterval(klok);klok=0;$('krp').textContent='Speel af'};
 r.oninput=()=>{stop();g=+r.value;teken()};
 $('krp').onclick=()=>{if(klok)return stop();if(g>=vad.length)g=0;const v=()=>{g++;r.value=g;teken();if(g>=vad.length)stop()};klok=setInterval(v,1600);$('krp').textContent='Pauze';v()};
 $('krz').onclick=e=>{const b=e.target.closest('[data-z]');if(b){zicht=b.dataset.z;teken()}};
 const z=[...mist.values()].reduce((a,b)=>a+b,0);$('krm').textContent=`Hoe groter de stip, hoe meer geboorten en dopen. De rode lijn volgt onze voorvaders. ${z?`${z} personen staan niet op de kaart, omdat hun geboorteplaats te vaag of niet te vinden is. `:''}Grenzen: CBS, Kadaster en US Census Bureau.`;
 new ResizeObserver(teken).observe(svg.parentElement)};

// ---- Levens naast de geschiedenis
const G=[[1740,'een van de koudste winters ooit gemeten'],[1775,'een zware stormvloed trof de kust'],[1795,'de Fransen kwamen en de Republiek viel'],[1825,'een groot deel van Waterland liep onder'],[1852,'de Haarlemmermeer viel droog'],[1876,'het Noordzeekanaal ging open'],[1918,'de Spaanse griep ging rond'],[1940,'de oorlog begon'],[1969,'de eerste mens liep op de maan']];
const maakLevens=()=>{const a0=1705,x=y=>(y-a0)/(NU+4-a0)*100,L=[...lijn].filter(i=>!wij.includes(i)).map(i=>P[i]).filter(p=>geb(p)>=a0&&(dood(p)||!weg(p))).sort((a,b)=>geb(a)-geb(b)),eind=p=>dood(p)||NU;
 $('lvk').innerHTML=G.map((g,k)=>`<button data-g="${k}">${g[0]}</button>`).join('');$('lva').innerHTML=[1750,1800,1850,1900,1950,2000].map(y=>`<span style="left:${x(y)}%">${y}</span>`).join('');
 const f=k=>{const[y,t]=G[k];[...$('lvk').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
  $('lv').innerHTML=L.map(p=>{const b=geb(p),d=eind(p),links=x(d)>60;return`<button data-i="${p.i}" title="${esc(p.n)}"><i class="${b<=y&&d>=y?'nu':''}" style="left:${x(b)}%;width:${x(d)-x(b)}%"></i><b style="${links?`right:${101-x(b)}%`:`left:${x(d)+1}%`}">${esc(roepn(p))} ${b}–${dood(p)||''}</b></button>`}).join('')+`<span class="nl" style="left:${x(y)}%"></span>`;
  const w=L.filter(p=>geb(p)<=y&&eind(p)>=y);$('lvt').textContent=`${y}: ${t}. ${w.length?en(w.map(p=>`${roepn(p)} ${y-geb(p)<1?'werd dat jaar geboren':`was ongeveer ${y-geb(p)}`}`))+'.':'Geen van deze voorvaders leefde toen.'}`};
 $('lvk').onclick=e=>{const b=e.target.closest('[data-g]');if(b)f(+b.dataset.g)};f(4)};

// ---- Cirkel
const maakCirkel=()=>{const bl=P.map(()=>1);const tel=i=>bl[i]=P[i].c.length?P[i].c.reduce((s,c)=>s+tel(c),0):1;tel(0);let w=0,kz=0;
 const teken=()=>{const diep=i=>1+Math.max(0,...P[i].c.map(diep)),R=265/(diep(w)-.35),c=270,pt=(r,a)=>`${(c+r*Math.sin(a)).toFixed(2)},${(c-r*Math.cos(a)).toFixed(2)}`,kl=i=>lijn.has(i)?'var(--red)':`color-mix(in oklab,var(--bark) ${Math.max(15,100-P[i].g_*6)}%,var(--leaf))`,ti=i=>`<title>${esc(P[i].n+' '+jaren(P[i]))}</title>`;
  let h=`<circle data-c="${w}" class="${kz===w?'kz':''}" cx="${c}" cy="${c}" r="${R*.65}" fill="${kl(w)}">${ti(w)}</circle>`;
  const loop=(i,a,b,g)=>{if(g){const r=(g-.35)*R,q=r+R,v=b-a>=2*Math.PI-1e-6,l=b-a>Math.PI?1:0,cl=kz===i?'kz':'';
    h+=v?`<path data-c="${i}" class="${cl}" fill="${kl(i)}" fill-rule="evenodd" d="${[r,q].map(s=>`M${c-s},${c}a${s},${s} 0 1 1 ${2*s},0a${s},${s} 0 1 1 ${-2*s},0Z`).join('')}">${ti(i)}</path>`:`<path data-c="${i}" class="${cl}" fill="${kl(i)}" d="M${pt(r,a)}A${r},${r} 0 ${l} 1 ${pt(r,b)}L${pt(q,b)}A${q},${q} 0 ${l} 0 ${pt(q,a)}Z">${ti(i)}</path>`}
   let s=a;for(const k of P[i].c){const o=(b-a)*bl[k]/bl[i];loop(k,s,s+o,g+1);s+=o}};
  loop(w,0,2*Math.PI,0);$('cis').innerHTML=h;const p=P[kz];
  $('cit').innerHTML=`<p class="gr">${esc(p.n)}</p><p>${esc(['generatie '+p.g_,jaren(p),p.t_?`${p.t_} ${p.t_===1?'nakomeling':'nakomelingen'}`:'geen nakomelingen bekend'].filter(Boolean).join(' · '))}</p><div class="kn"><button data-i="${kz}">Persoonskaart</button>${p.c.length&&kz!==w?'<button id="cin">Zoom in op deze tak</button>':''}${w?'<button id="cop">Een generatie terug</button><button id="cal">Hele cirkel</button>':''}</div>`;
  const zet=(id,n)=>{if($(id))$(id).onclick=()=>{w=kz=n();teken()}};zet('cin',()=>kz);zet('cop',()=>P[w].p);zet('cal',()=>0)};
 $('cis').onclick=e=>{const b=e.target.closest('[data-c]');if(b){kz=+b.dataset.c;teken()}};teken()};

// ---- Vernoemd: dezelfde eerste voornaam als een (over)grootouder, of als een eerder overleden broer of zus
const ouderNamen=p=>{const o=P[p.p],q=o&&p.u>=0?o.m?.[p.u]:null;return q?.o?q.o.split(' en ').map(s=>s.trim()):[]};
const vernoemd=p=>{if(!echt(p)||p.p==null)return[];const n=vn(p.n),r=[],o=P[p.p];
 const v=op(p.i).slice(2).findIndex(i=>vn(P[i].n)===n);if(v>=0){const q=P[op(p.i)[v+2]],m=['grootouder','overgrootouder','betovergrootouder'][v];r.push({i:q.i,n:q.n,t:m||`voorouder, ${v+2} generaties terug`})}
 for(const s of ouderNamen(p))if(vn(s)===n)r.push({n:s,t:'grootouder van de andere kant'});
 const a=dag(p.b)||dag(p.bp),D=x=>x&&Date.UTC(x.j,x.m,x.d);for(const c of o.c){const q=P[c],d=dag(q.d)||dag(q.g);if(c!==p.i&&vn(q.n)===n&&a&&d&&D(d)<=D(a))r.push({i:c,n:q.n,t:'eerder overleden broer of zus'})}
 return r};
export const vernoemdKaart=p=>{const r=vernoemd(p);return r.length?`<h3>Mogelijk vernoemd naar</h3>${r.map(x=>x.i==null?`<div class="m"><b>${esc(x.n)}</b><small>${esc(x.t)}</small></div>`:`<button class="l" data-i="${x.i}"><b>${esc(x.n)}</b><small>${esc(x.t+(jaren(P[x.i])?' · '+jaren(P[x.i]):''))}</small></button>`).join('')}`:''};
const maakNamen=()=>{const met=P.filter(p=>echt(p)&&P[p.p]?.p!=null),go=met.filter(p=>vernoemd(p).some(x=>x.t.startsWith('grootouder'))),bz=P.filter(p=>vernoemd(p).some(x=>x.t.startsWith('eerder')));
 $('nmt').textContent=`${go.length} van de ${met.length} kleinkinderen heten naar een grootouder`;$('nmu').textContent=`Gekeken is naar de eerste voornaam, precies zo geschreven. ${bz.length} kinderen kregen de naam van een broer of zus die eerder was overleden. Het blijft een vermoeden: de reden van een naam staat bijna nooit opgeschreven.`;
 const z=new Set();$('nmc').innerHTML=op(wij[0]).reverse().map(i=>{const p=P[i],h=z.has(vn(p.n));z.add(vn(p.n));return chip(p,vn(p.n),h)}).join('');
 // langste reeksen waarin een naam telkens een generatie overslaat
 const keten=p=>{const r=[p];for(let q=p;(q=P[P[q.p]?.p])&&vn(q.n)===vn(p.n);)r.push(q);return r},K=P.filter(echt).map(keten).sort((a,b)=>b.length-a.length||b[0].g_-a[0].g_),top=[],in_=new Set();
 for(const k of K){if(k.length<3||top.length>4)break;if(k.slice(0,-1).some(p=>in_.has(p.i)))continue;k.forEach(p=>in_.add(p.i));top.push(k.reverse())}
 $('nmk').innerHTML=top.map(k=>`<li><b>${esc(vn(k[0].n))}, ${k.length} keer</b><div class="ch">${k.map(p=>chip(p,geb(p)||jaren(p)||'gen. '+p.g_,lijn.has(p.i))).join('')}</div></li>`).join('')};

export const maakOntdek=d=>{({P,Z,lijn,wij,op,jaren,roep}=d);for(const f of[maakDag,maakTijd,maakKaart,maakLevens,maakCirkel,maakNamen])try{f()}catch(e){console.error(f.name,e)}};
