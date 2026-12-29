import{maakOntdek,vernoemdKaart}from'./ontdek.js';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Verhalen en aantekeningen komen uit het versleutelde bestand
let X={},VL=[],VF=[],K=[];
const OA='https://www.openarchieven.nl/';
const MND=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const dat=s=>{const m=/^(?:(\d+)-)?(\d+)-(\d{4})$/.exec(s||'');return m?`${m[1]?m[1]+' ':''}${MND[m[2]-1]} ${m[3]}`:s||''};
const jr=s=>{if(!s)return'';const y=/\d{4}/.exec(s);return y?(/^vóór/.test(s)?'voor '+y:/^na/.test(s)?'na '+y:/^ca/.test(s)?'ca. '+y:y[0]):''};
const ev=e=>e?[dat(e[0]),e[1]].filter(Boolean).join(', '):'';
const jaren=p=>{const b=jr(p.b?.[0])||(jr(p.bp?.[0])&&'ged. '+jr(p.bp[0])),g=jr(p.g?.[0]),d=jr(p.d?.[0])||(g&&'begr. '+g);return b&&d?`${b} – ${d}`:b||(d?(/^begr/.test(d)?d:'overl. '+d):'')};
const roep=n=>{const m=/\(([^)]+)\)/.exec(n);return m&&n[m.index-1]===' '&&!/^de/.test(m[1])?m[1]:n.split(' ')[0]};
const kort=n=>{if(n.length<23)return n;const m=/^(\S+)\s.*?((?:(?:\(de\)|de|van|der|den|du|’t|von)\s)*\S+)$/.exec(n);const r=roep(n)+' '+(m?m[2]:'');return r.length>23?r.slice(0,22)+'…':r};
const soort={h:'Getrouwd',s:'Samenwonend',r:'Relatie',p:'Geregistreerd partnerschap'};
const ik=()=>roep(P[T].n);
let wij=[],P=[],lijn=new Set(),open=new Set(),T,S;
const op=i=>{const r=[];for(let p=P[i];p;p=P[p.p])r.push(p.i);return r};
const lat=p=>{const a=op(T),b=op(p.i),z=b.findIndex(i=>a.includes(i)),y=a.indexOf(b[z]);
 if(p.i===T)return'';if(p.i===S)return'Neef van '+ik();
 if(!z)return['','Vader','Grootvader','Overgrootvader','Betovergrootvader'][y]?['','Vader','Grootvader','Overgrootvader','Betovergrootvader'][y]+' van '+ik():`Voorvader van ${ik()}, ${y} generaties terug`;
 if(y===2&&z===2)return(p.x==='v'?'Nicht van ':'Neef of nicht van ')+ik();if(y===1)return'Broer of zus van '+ik();if(y===2&&z===1)return'Oom of tante van '+ik();
 return`Verwant aan ${ik()} via ${P[b[z]].n}${jaren(P[b[z]])?' ('+jaren(P[b[z]])+')':''}`};
const kaart=i=>{const p=P[i],x=X[p.s]||{},o=P[p.p],br=o?o.c.filter(c=>c!==i):[],row=(a,b)=>b?`<dt>${a}</dt><dd>${esc(b)}</dd>`:'';
 const li=c=>`<button class="l" data-i="${c}"><b>${esc(P[c].n)}</b><small>${esc(jaren(P[c])||'geen jaartal bekend')}</small></button>`;
 const mo=o&&p.u>=0?o.m[p.u].n:'';
 $('d').innerHTML=`<h2 id="dn">${esc(p.n)}</h2><p class="v">${esc(lat(p))}</p><dl>${row('Generatie',p.g_)}${row('Bekend als',x.k)}${row('Geboren',ev(p.b))}${row('Gedoopt',ev(p.bp))}${row('Overleden',p.d?ev(p.d)+(p.a?` (${p.a.replace(/^geen.*/,'jonger dan een jaar')}${/^geen/.test(p.a)?'':' oud'})`:''):p.dd?'datum onbekend':'')}${row('Oorzaak',p.o)}${row('Begraven',ev(p.g))}${row('Gecremeerd',ev(p.cr))}${row('Bijzonder',p.ad?'geadopteerd':'')}</dl><button id="toon" data-t="${i}">Toon in de hele boom</button>`
 +[...VL,...VF.flatMap(g=>g[1])].filter(v=>v[0]===i).map(v=>`<h3>${esc(v[1])}</h3><p>${esc(v[2])}</p>${voet(v)}`).join('')
 +(x.a?`<h3>Akten</h3>${x.a.map(a=>`<a class="a" href="${OA+a[1]}">${esc(a[0])}</a>`).join('')}`:'')
 +vernoemdKaart(p)
 +(o?`<h3>Ouder uit de familie</h3>${li(o.i)}${mo?`<div class="m">Andere ouder: <b>${esc(mo)}</b></div>`:''}`:'')
 +(p.m?`<h3>${p.m.length>1?'Partners':'Partner'}</h3>${p.m.map(q=>`<div class="m"><b>${esc(q.n)}</b><small>${esc([soort[q.k]+(q.w?' '+ev(q.w):''),q.z&&'ontbonden '+dat(q.z),q.b&&'geboren '+ev(q.b),!q.b?.[0]&&q.bp&&'gedoopt '+ev(q.bp),q.d&&'overleden '+ev(q.d),q.o&&'ouder(s): '+q.o].filter(Boolean).join(' · '))}</small></div>`).join('')}`:'')
 +(p.c.length?`<h3>${p.c.length===1?'Kind':p.c.length+' kinderen'}</h3>${p.c.map(li).join('')}`:'')
 +(br.length?`<h3>Broers en zussen</h3>${br.map(li).join('')}`:'');
 if(!$('dlg').open){$('dlg').showModal();history.pushState({kaart:1},'')}$('dlg').scrollTop=0};
const maakLijn=()=>{const top=op(T),t=$('tree'),krt=(i,c)=>`<button class="hoofd" data-i="${i}"><b>${esc(c?roep(P[i].n):P[i].n)}</b><small>${c?'generatie '+P[i].g_:esc(ev(P[i].b))}</small></button>`,ouders=[P[T].p,P[S].p];
 t.insertAdjacentHTML('beforeend',`<div class="kr top">${ouders.map(o=>`<div class="tak">${wij.filter(i=>P[i].p===o).map(i=>krt(i,1)).join('')}</div>`).join('')}</div><div class="kr">${ouders.map(o=>krt(o,0)).join('')}</div>`+top.slice(2).map((i,k)=>{const p=P[i],ch=P[top[k+1]],q=p.m?.[ch.u],o=P[p.p],br=o?o.c.filter(c=>c!==i):[];
 return`<div class="r"><button class="wie" data-i="${i}"><b>${esc(p.n)}</b><span>${esc(jaren(p)||'jaartallen onbekend')}</span>${q?`<span>met ${esc(q.n)}${jr(q.w?.[0])?', '+jr(q.w[0]):''}</span>`:''}${X[p.s]?`<span class="vh">${esc(X[p.s].k)}</span>`:''}</button><div class="no" title="Generatie ${p.g_}">${p.g_}</div><div class="bl">${br.length?`<small>${br.length} ${br.length===1?'broer of zus':'broers en zussen'}</small>`+br.map(c=>`<button data-i="${c}" title="${esc(P[c].n+' '+jaren(P[c]))}">${esc(/^Levenloos/.test(P[c].n)?'levenloos geboren':roep(P[c].n))}</button>`).join(''):''}</div></div>`}).join(''));
 new ResizeObserver(teken).observe(t)};
const NIV=['','Goed onderbouwd','Aannemelijk','Onzeker'];
const voet=v=>`<div class="bt b${v[3]}"><b>${NIV[v[3]]}</b><span>${esc(v[4])}</span></div><p class="br">Bron: ${v[5].map(b=>b[1]?`<a href="${esc(b[1])}">${esc(b[0])}</a>`:esc(b[0])).join(', ')}</p>`;
const art=v=>{const p=P[v[0]];return`<article><h4>${esc(v[1])}</h4><button class="wv" data-i="${v[0]}">${esc(p.n)}${jaren(p)?' ('+esc(jaren(p))+')':''}</button><p style="margin-top:2px">${esc(v[2])}</p>${voet(v)}</article>`};
const maakVerhalen=()=>{for(const g of VF)for(const v of g[1])if(isNaN(v[0]))v[0]=P.find(p=>p.s===v[0]).i;
 $('vl').innerHTML=VL.map(art).join('');$('vfl').innerHTML=VF.map(g=>`<h3>${esc(g[0])}</h3><div class="vg">${g[1].map(art).join('')}</div>`).join('');
 document.querySelectorAll('[data-n]').forEach(a=>a.onclick=e=>{e.preventDefault();$(a.dataset.n).scrollIntoView()})};
const teken=()=>{const t=$('tree'),R=t.getBoundingClientRect();if(!R.width)return;const c=e=>{const r=e.getBoundingClientRect();return{x:r.left-R.left+r.width/2,y:r.top-R.top+r.height/2,t:r.top-R.top,b:r.bottom-R.top,l:r.left-R.left}};
 const KT=[...t.querySelectorAll('.top .tak')].map(e=>[...e.children].map(c)),K=[...t.querySelectorAll('.kr:not(.top) .hoofd')].map(c),N=[...t.querySelectorAll('.no')].map(c),n=N.length,x=N[0].x,y0=N[0].y-14,y1=N[n-1].y+40,br=(a,b,w)=>`<path d="M${a.x},${a.b-2} C${a.x},${(a.b+b.y)/2} ${b.x},${(a.b+b.y)/2} ${b.x},${b.y}" fill="none" stroke="var(--bark)" stroke-width="${w}" stroke-linecap="round"/>`;
 let L='',Q='';N.forEach((q,k)=>{const f=k/(n-1),w=6+f*10,s=k%2?2:-2;L+=` L${q.x-w+s},${q.y}`;Q=` L${q.x+w+s},${q.y}`+Q});
 let h=KT.map((a,n)=>a.map(q=>br(q,{x:K[n].x,y:K[n].t+2},6)).join('')).join('')+K.map(q=>br(q,{x,y:y0+6},9)).join('')+`<path fill="var(--bark)" d="M${x-5},${y0}${L} Q${x-17},${y1-10} ${x-44},${y1+6} Q${x-14},${y1} ${x},${y1+14} Q${x+16},${y1} ${x+44},${y1+6} Q${x+17},${y1-10} ${Q.slice(2)} L${x+5},${y0}Z"/>`;
 t.querySelectorAll('.r').forEach((r,k)=>{const b=r.querySelector('.bl button');if(!b)return;const q=c(b),g=c(r.querySelector('.bl'));h+=`<path d="M${N[k].x+8},${N[k].y+(R.width<620?26:12)} Q${(N[k].x+g.l)/2+6},${q.y} ${q.l+3},${q.y}" fill="none" stroke="var(--bark)" stroke-width="3" stroke-linecap="round"/>`});
 t.querySelector('svg').innerHTML=h};
// hele boom
let V={x:0,y:0,k:1},pos={},hit=-1;
const CW=236,RH=50,BW=190,vak=$('vak');
const zet=()=>$('g').setAttribute('transform',`translate(${V.x} ${V.y}) scale(${V.k})`);
const boom=()=>{let r=0;pos={};const loop=i=>{const p=P[i],k=open.has(i)?p.c:[];k.forEach(loop);pos[i]={x:(p.g_-1)*CW,y:k.length?(pos[k[0]].y+pos[k[k.length-1]].y)/2:r++*RH}};loop(0);
 let e='',h='';for(const i in pos){const p=P[i],a=pos[i];if(open.has(+i))for(const c of p.c){const b=pos[c],m=a.x+BW+(CW-BW)/2+8;e+=`<path class="e${lijn.has(c)?' p':''}" d="M${a.x+BW},${a.y+20} C${m},${a.y+20} ${m-10},${b.y+20} ${b.x},${b.y+20}"/>`}
 h+=`<g class="n${lijn.has(+i)?' p':''}${wij.includes(+i)?' ik':''}${+i===hit?' hit':''}" data-i="${i}" transform="translate(${a.x} ${a.y})"><title>${esc(p.n)}</title><rect width="${BW}" height="40" rx="7"/><text x="10" y="17">${esc(kort(p.n))}</text><text class="j" x="10" y="33">${esc(jaren(p))}</text></g>`;
 if(p.c.length)h+=`<g class="k" data-k="${i}" transform="translate(${a.x+BW} ${a.y+20})"><circle class="tik" r="22"/><circle r="${open.has(+i)?9:14}"/><text y="4">${open.has(+i)?'−':p.t_}</text></g>`}
 $('g').innerHTML=e+h;zet()};
const naar=(i,k)=>{V.k=k||V.k;const a=pos[i];V.x=vak.clientWidth/2-(a.x+BW/2)*V.k;V.y=vak.clientHeight/2-(a.y+20)*V.k;zet()};
const naarOns=()=>{V.k=Math.max(.78,Math.min(1,vak.clientWidth/(CW*3+10)));const a=pos[T],b=pos[S];V.x=vak.clientWidth-(a.x+BW+18)*V.k;V.y=vak.clientHeight/2-((a.y+b.y)/2+20)*V.k;zet()};
const toon=i=>{op(i).slice(1).forEach(j=>open.add(j));hit=i;ga('boom');boom();naar(i,Math.max(V.k,.85))};
const zoom=(f,x=vak.clientWidth/2,y=vak.clientHeight/2)=>{const k=Math.min(2.2,Math.max(.12,V.k*f));V.x=x-(x-V.x)*k/V.k;V.y=y-(y-V.y)*k/V.k;V.k=k;zet()};
const reset=()=>{open=new Set([...lijn].filter(i=>!wij.includes(i)));hit=-1};
let eerst=true;
const ga=(v,h=true)=>{for(const n of['lijn','verhalen','cijfers','boom','ontdek']){$(n).hidden=n!==v;$('t-'+n).setAttribute('aria-selected',n===v)}if(h)try{history.replaceState(null,'','#'+v)}catch{}if(v==='boom'&&eerst){eerst=false;boom();naarOns()}if(v==='lijn')teken()};
const ptr=new Map();let mv=0,dd=0;
vak.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);mv=0;dd=0});
addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];mv+=Math.abs(dx)+Math.abs(dy);ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptr.size===1){V.x+=dx;V.y+=dy;zet()}else{const[a,b]=[...ptr.values()],r=vak.getBoundingClientRect(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);V.x+=dx/2;V.y+=dy/2;if(dd)zoom(d/dd,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);dd=d}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{ptr.delete(e.pointerId);dd=0});
vak.addEventListener('wheel',e=>{e.preventDefault();const r=vak.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*.008),e.clientX-r.left,e.clientY-r.top);else{V.x-=e.deltaX;V.y-=e.deltaY;zet()}},{passive:false});
vak.addEventListener('click',e=>{if(mv>8)return;const k=e.target.closest('[data-k]');if(k){const i=+k.dataset.k,a=pos[i],sx=a.x*V.k+V.x,sy=a.y*V.k+V.y;open.has(i)?open.delete(i):open.add(i);boom();V.x=sx-pos[i].x*V.k;V.y=sy-pos[i].y*V.k;zet()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b&&!(vak.contains(b)&&mv>8)){$('res').hidden=true;kaart(+b.dataset.i)}else if(e.target.dataset?.t){$('dlg').close();toon(+e.target.dataset.t);vak.scrollIntoView({block:'center'})}else if(!e.target.closest('.zoek'))$('res').hidden=true});
// Terugknop van de telefoon sluit de persoonskaart
$('dlg').addEventListener('close',()=>{if(history.state?.kaart)history.back()});addEventListener('popstate',()=>{if($('dlg').open)$('dlg').close()});
$('x').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
$('t-lijn').onclick=()=>ga('lijn');$('t-boom').onclick=()=>ga('boom');$('t-verhalen').onclick=()=>ga('verhalen');$('t-cijfers').onclick=()=>ga('cijfers');$('t-ontdek').onclick=()=>ga('ontdek');
$('b-in').onclick=()=>zoom(1.3);$('b-uit').onclick=()=>zoom(1/1.3);
$('b-ik').onclick=()=>{op(T).concat(op(S)).forEach(i=>!wij.includes(i)&&open.add(i));boom();naarOns()};$('b-0').onclick=()=>{naar(0,.9);V.x=20;zet()};
$('b-op').onclick=()=>{P.forEach(p=>open.add(p.i));boom();naarOns()};$('b-dicht').onclick=()=>{reset();boom();naarOns()};
const vl=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
$('q').oninput=()=>{const w=vl($('q').value).split(/\s+/).filter(Boolean),r=$('res');if(!w.length){r.hidden=true;return}
 const f=P.filter(p=>w.every(s=>p.z_.includes(s))).sort((a,b)=>w.every(s=>vl(b.n).includes(s))-w.every(s=>vl(a.n).includes(s)));r.hidden=false;
 r.innerHTML=f.length?f.slice(0,40).map(p=>`<button data-i="${p.i}">${esc(p.n)}<small>${esc([jaren(p),p.m&&'met '+p.m.map(q=>q.n).join(' en ')].filter(Boolean).join(' · '))}</small></button>`).join('')+(f.length>40?`<p style="padding:8px 10px">Nog ${f.length-40} meer. Typ verder om te verfijnen.</p>`:''):'<p style="padding:10px">Niemand gevonden. Probeer een andere spelling, zoals Baars in plaats van Beers.</p>'};
$('q').onfocus=()=>{if($('q').value)$('q').oninput()};$('q').onkeydown=e=>{if(e.key==='Escape')$('res').hidden=true;if(e.key==='Enter'){e.preventDefault();$('res').querySelector('button')?.click()}};
// ---- Cijfers
const maakCijfers=()=>{
 // alleen volledige datums (d-m-jjjj), als [jaar, maand, dag]
 const D=s=>{const m=/^(\d+)-(\d+)-(\d{4})$/.exec(s||'');return m&&[+m[3],+m[2],+m[1]]};
 const jarenTussen=(a,b)=>b[0]-a[0]-(b[1]<a[1]||b[1]===a[1]&&b[2]<a[2]?1:0);
 const dagen=(a,b)=>(Date.UTC(b[0],b[1]-1,b[2])-Date.UTC(a[0],a[1]-1,a[2]))/864e5;
 const jaar=p=>{const s=p.b?.[0]||p.bp?.[0]||'';return/^(vóór|na)/.test(s)?0:+(/\d{4}/.exec(s)||0)};
 const plaats=p=>(p.b?.[1]||p.bp?.[1]||'').replace(/\s+RK kerk$/i,'');
 const echt=P.filter(p=>!/^Levenloos/.test(p.n)),gem=a=>a.reduce((s,x)=>s+x,0)/a.length;
 const tel=a=>{const m=new Map;a.filter(Boolean).forEach(x=>m.set(x,(m.get(x)||0)+1));return[...m].sort((x,y)=>y[1]-x[1])};
 const hoogste=(a,f)=>a.reduce((x,y)=>f(y)>f(x)?y:x);
 const leven=echt.map(p=>({p,g:D(p.b?.[0])||D(p.bp?.[0]),d:D(p.d?.[0])})).filter(x=>x.g&&x.d).map(x=>({...x,l:jarenTussen(x.g,x.d)}));
 const oud=hoogste(leven,x=>dagen(x.g,x.d)),gezin=hoogste(P,p=>p.c.length);
 // duur van een huwelijk: tot scheiding of het eerste overlijden, alleen als dat einde bekend is
 const trouw=P.flatMap(p=>(p.m||[]).filter(q=>q.k==='h'&&D(q.w?.[0])).map(q=>({p,q,w:D(q.w[0])})));
 const duur=trouw.filter(x=>D(x.p.d?.[0])&&D(x.q.d?.[0])).map(x=>({...x,e:[x.p.d[0],x.q.d[0],x.q.z].map(D).filter(Boolean).reduce((a,b)=>dagen(a,b)<0?b:a)})).map(x=>({...x,l:jarenTussen(x.w,x.e),n:dagen(x.w,x.e)}));
 const lang=hoogste(duur,x=>x.n),jong=hoogste(trouw.filter(x=>D(x.p.b?.[0])),x=>-dagen(D(x.p.b[0]),x.w));
 const sprong=P.filter(p=>p.p!=null&&jaar(p)&&jaar(P[p.p])).map(p=>jaar(p)-jaar(P[p.p]));
 const meer=P.reduce((n,o)=>n+tel(o.c.map(c=>D(P[c].b?.[0])&&P[c].b[0])).filter(x=>x[1]>1).length,0);
 const tegel=(k,g,e,i,t)=>`<div class="tl"><span>${k}</span><b>${g} <small>${e}</small></b>${i==null?`<p>${esc(t)}</p>`:`<button class="wv" data-i="${i}">${esc(t)}</button>`}</div>`;
 $('tg').innerHTML=tegel('Oudst geworden',oud.l,'jaar',oud.p.i,oud.p.n)+tegel('Grootste gezin',gezin.c.length,'kinderen',gezin.i,gezin.n)
  +tegel('Langste huwelijk',lang.l,'jaar',lang.p.i,`${lang.p.n} en ${lang.q.n}`)+tegel('Jongst getrouwd',jarenTussen(D(jong.p.b[0]),jong.w),'jaar',jong.p.i,`${jong.p.n}, in ${jong.w[0]}`)
  +tegel('Tussen ouder en kind',Math.round(gem(sprong)),'jaar',null,'gemiddeld leeftijdsverschil')+tegel('Meerlingen',meer,'keer',null,'broers en zussen met dezelfde geboortedag');
 const graf=(titel,uitleg,rijen,eenheid='')=>{const mx=Math.max(...rijen.map(r=>r[1]));return`<section><h3>${esc(titel)}</h3><p>${esc(uitleg)}</p><div class="gen">${rijen.map(r=>`<div class="g1 g2">${r[2]==null?`<span>${esc(r[0])}</span>`:`<button data-i="${r[2]}" title="${esc(P[r[2]].n)}">${esc(r[0])}</button>`}<i style="--v:${r[1]/mx*100}%">${r[1]}${eenheid}</i></div>`).join('')}</div></section>`};
 // eigen lijn: de voorvaders van de jongste generatie, van oud naar jong
 const VV=[...lijn].filter(i=>!wij.includes(i)).map(i=>P[i]).sort((a,b)=>a.g_-b.g_||jaar(a)-jaar(b)),inVV=new Set(VV);
 const naam=p=>`${roep(p.n)}, ${jaar(p)||'gen. '+p.g_}`;
 const lv=leven.filter(x=>inVV.has(x.p)),lo=hoogste(lv,x=>dagen(x.g,x.d)),lg=hoogste(VV,p=>p.c.length),lh=hoogste(duur.filter(x=>inVV.has(x.p)),x=>x.n);
 // leeftijd van de vader bij de geboorte van de volgende in de lijn (bij meer dan een: de oudste)
 const geb=p=>D(p.b?.[0])||D(p.bp?.[0]);
 const va=VV.map(p=>{const k=p.c.filter(c=>lijn.has(c)).map(c=>geb(P[c])).filter(Boolean).sort((a,b)=>dagen(b,a))[0];return geb(p)&&k&&[naam(p),jarenTussen(geb(p),k),p.i]}).filter(Boolean);
 const vroeg=new Set(leven.filter(x=>x.l<5).map(x=>x.p.i));
 $('tgl').innerHTML=tegel('Voorvaders in beeld',VV.length,'mannen',null,`in ${VV[VV.length-1].g_} generaties`)+tegel('Oudst geworden',lo.l,'jaar',lo.p.i,lo.p.n)+tegel('Grootste gezin',lg.c.length,'kinderen',lg.i,lg.n)
  +tegel('Langste huwelijk',lh.l,'jaar',lh.p.i,`${lh.p.n} en ${lh.q.n}`)+tegel('Kinderen samen',VV.reduce((n,p)=>n+p.c.length,0),'',null,'in al deze gezinnen')
  +tegel('Tussen vader en kind',Math.round(gem(va.map(x=>x[1]))),'jaar',null,`gemiddeld in onze lijn; in de hele familie ${Math.round(gem(sprong))}`);
 $('cgl').innerHTML=graf('Hoe oud werden onze voorvaders?','Leeftijd bij overlijden, voor zover beide datums bekend zijn',lv.sort((a,b)=>a.p.g_-b.p.g_).map(x=>[naam(x.p),x.l,x.p.i]),' jaar')
  +graf('Vader van de volgende generatie','Leeftijd bij de geboorte van het kind dat onze lijn voortzet',va,' jaar')
  +graf('Kinderen per gezin','Aantal bekende kinderen van elke voorvader, uit alle huwelijken samen',VV.map(p=>[naam(p),p.c.length,p.i]))
  +graf('Kinderen die jong stierven','Aantal dat vóór de vijfde verjaardag overleed, per vader, voor zover beide datums bekend zijn',VV.filter(p=>p.c.some(c=>vroeg.has(c))).map(p=>[naam(p),p.c.filter(c=>vroeg.has(c)).length,p.i]));
 const per=[];for(const p of P){const y=jaar(p);if(y>=1700){const k=Math.floor((y-1700)/25);per[k]=(per[k]||0)+1}}
 const namen=tel(echt.map(p=>p.n.split(' ')[0])).slice(0,10),plek=tel(P.map(plaats)).slice(0,10);
 const mnd=Array(12).fill(0);echt.forEach(p=>{const d=D(p.b?.[0]);if(d)mnd[d[1]-1]++});
 const MN=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
 // na 1924 leven te veel mensen nog: dan zou het gemiddelde te laag uitvallen
 const vak5=[[1700,1749],[1750,1799],[1800,1849],[1850,1899],[1900,1924]].map(([a,b])=>[a+'–'+b,leven.filter(x=>x.g[0]>=a&&x.g[0]<=b)]);
 $('cg').innerHTML=graf(`${namen[0][0]} is de populairste voornaam`,'Aantal personen met deze eerste voornaam',namen)
  +graf(`De meesten zijn geboren in ${plek[0][0]}`,'Aantal geboorten of dopen per plaats, de tien grootste',plek)
  +graf('Geboorten door de eeuwen heen','Aantal per kwart eeuw, vanaf 1700',Array.from(per,(n,k)=>[`${1700+k*25}–${1724+k*25}`,n||0]))
  +graf(`${MN[mnd.indexOf(Math.max(...mnd))].replace(/^./,c=>c.toUpperCase())} is de drukste verjaardagsmaand`,'Aantal geboorten per maand',MN.map((m,k)=>[m,mnd[k]]))
  +graf('Hoe oud werden volwassenen?','Gemiddelde leeftijd van wie 18 of ouder werd, per geboorteperiode',vak5.map(([n,v])=>[n,Math.round(gem(v.filter(x=>x.l>=18).map(x=>x.l)))]),' jaar')
  +graf('Jong gestorven kinderen','Deel dat vóór de vijfde verjaardag overleed, per geboorteperiode, van wie beide datums bekend zijn',vak5.map(([n,v])=>[n,Math.round(v.filter(x=>x.l<5).length/v.length*100)]),'%');
};
const start=d=>{P=d.personen;X=d.kort;VL=d.lijn;VF=d.familie;K=d.controle;P.forEach(p=>{p.g_=p.p==null?1:P[p.p].g_+1;p.t_=0});P.forEach(p=>{if(p.p!=null)for(const i of op(p.p))P[i].t_++});
 P.forEach(p=>p.z_=vl([p.n,...['b','bp','d','g'].map(k=>p[k]?.join(' ')),jr(p.b?.[0]),...(p.m||[]).map(q=>q.n+' '+(q.w||[]).join(' '))].filter(Boolean).join(' ')));
 wij=d.wij;[T,S]=wij;lijn=new Set(wij.flatMap(op));reset();
 $('tel').textContent=P.length;$('telp').textContent=P.reduce((a,p)=>a+(p.m?.length||0),0);document.querySelectorAll('.wij').forEach(e=>e.textContent=wij.map(i=>roep(P[i].n)).join(', ').replace(/, ([^,]*)$/,' en $1'));maakLijn();maakVerhalen();maakCijfers();maakOntdek({P,Z:d.plaatsen||{},lijn,wij,op,jaren,roep});
 const G=[];P.forEach(p=>{const g=G[p.g_-1]??={n:0,a:9999,b:0};g.n++;const y=+(/\d{4}/.exec(p.b?.[0]||p.bp?.[0]||'')||0);if(y&&!/^v/.test(p.b?.[0]||'')){g.a=Math.min(g.a,y);g.b=Math.max(g.b,y)}});const mx=Math.max(...G.map(g=>g.n));
 $('gt').textContent=`Generatie ${G.findIndex(g=>g.n===mx)+1} is met ${mx} personen de grootste`;
 $('gen').innerHTML=G.map((g,i)=>`<div class="g1${i===14?' z':''}"><b>${i+1}</b><span>${g.b?(g.a===g.b?g.a:g.a+'–'+g.b):'onbekend'}</span><i style="--v:${g.n/mx*100}%">${g.n}</i></div>`).join('');
 $('chk').innerHTML=K.map(k=>`<li><button data-i="${k[0]}">${esc(P[k[0]].n)}</button><br>${esc(k[1])}</li>`).join('');
 const h=()=>ga(['#boom','#verhalen','#cijfers','#ontdek'].includes(location.hash)?location.hash.slice(1):'lijn',false);addEventListener('hashchange',h);h();document.fonts?.ready.then(teken)};

// ---- Slot: het databestand is versleuteld met AES-256-GCM, de sleutel komt uit het wachtwoord
const SL='stamboom-wachtwoord',norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let kluis;
const ontsleutel=async w=>{
 kluis??=await fetch('data/stamboom.enc.json').then(r=>{if(!r.ok)throw new Error('laden');return r.json()});
 const basis=await crypto.subtle.importKey('raw',new TextEncoder().encode(norm(w)),'PBKDF2',false,['deriveKey']);
 const sleutel=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes(kluis.zout),iterations:kluis.rondes},basis,{name:'AES-GCM',length:256},false,['decrypt']);
 const zip=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(kluis.iv)},sleutel,bytes(kluis.data));
 return new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).json()};
const opslag={lees(){try{return localStorage.getItem(SL)}catch{return null}},zet(w){try{localStorage.setItem(SL,w)}catch{}},wis(){try{localStorage.removeItem(SL)}catch{}}};
const openen=async(w,bewaar)=>{
 const b=$('ga');b.disabled=true;b.textContent='Bezig met openen…';$('fout').textContent='';
 try{const d=await ontsleutel(w);if(bewaar)opslag.zet(norm(w));$('poort').hidden=true;$('app').hidden=false;start(d)}
 catch(e){const mis=e.name==='OperationError';if(mis)opslag.wis();else console.error(e);
  $('poort').hidden=false;$('app').hidden=true;
  $('fout').textContent=mis?'Dit wachtwoord klopt niet. Kijk het nog eens na.':'De stamboom kon niet worden geladen. Controleer je verbinding en probeer het opnieuw.';
  b.disabled=false;b.textContent='Open de stamboom';if(mis)$('ww').select()}};
$('login').onsubmit=e=>{e.preventDefault();openen($('ww').value,$('onthoud').checked)};
$('oog').onclick=()=>{const t=$('ww').type==='password';$('ww').type=t?'text':'password';$('oog').textContent=t?'Verberg':'Toon';$('oog').setAttribute('aria-pressed',t)};
$('uit').onclick=()=>{opslag.wis();location.reload()};
if(opslag.lees())openen(opslag.lees(),false);
