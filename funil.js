/* =====================================================================
   Funil Terça (LIVE YOUTUBE) · casca padrão Scale (mesmo motor visual da
   dash do Hermann): menu lateral, topbar fixa com período, heatmaps,
   seleção de campanha/conjunto/anúncio que filtra a ABA INTEIRA.
   Dados: window.POMPEU.live.grain (1 linha = dia × plataforma × anúncio).
   Meta já vem com imposto ×1,1385 no build; o toggle do topo tira.
   As abas Metas & Plano, Entrada nos Grupos e Visão das Páginas são
   renderizadas pelo app.js (POMPEU_APP.show) dentro de #pompeuRoot.
===================================================================== */
(function(){
'use strict';
const D=window.POMPEU||{}, NM=D.names||{c:[],s:[],a:[]};
/* funis da dash: terça (live) e segunda (seg2). Cada um tem seu grain, metas e ciclo semanal. */
const FUNNELS={
  ter:{grain:(D.live||{}).grain||[], metas:(window.METAS_TERCA||[]).slice(), ws:3, wsTxt:'qua→ter', title:'Funil Terça', name:'terça'},
  seg:{grain:(D.seg2||{}).grain||[], metas:(window.METAS_SEGUNDA||[]).slice(), ws:2, wsTxt:'ter→seg', title:'Funil Segunda', name:'segunda'},
  /* 22/12: Segunda S2 = só leads da tag WBN-2026-SEMANAL-SEG-2, gasto e leads a partir do dia em que a tag virou */
  s2:{grain:(D.seg2s2||{}).grain||[], metas:(window.METAS_SEGUNDA||[]).filter(m=>m.to>=(D.seg2s2From||'9999')&&m.from>=(D.seg2s2From||'9999')&&!(D.seg2s3From&&m.from>D.seg2s3From)),   /* só a meta da S2 (nem S1, nem S3) */
      ws:2, wsTxt:'ter→seg', title:'Funil Segunda · S2', name:'segunda', def:'todo'},
  /* 29/12: Segunda S3 = só leads da tag WBN-2026-SEMANAL-SEG-3, desde a virada (a S2 fecha nesse dia) */
  s3:{grain:(D.seg2s3||{}).grain||[], metas:(window.METAS_SEGUNDA||[]).filter(m=>m.to>=(D.seg2s3From||'9999')&&m.from>=(D.seg2s3From||'9999')),
      ws:2, wsTxt:'ter→seg', title:'Funil Segunda · S3', name:'segunda', def:'todo'},
};
let FK='ter', GRAIN=FUNNELS.ter.grain;
const TAX=D.taxMultiplier||1.1385;
let METAS=FUNNELS.ter.metas;

/* ---------------- format ---------------- */
const nf0=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0});
const nf1=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
const nf2=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const ok=v=>v!=null&&isFinite(v);
const brl=v=>!ok(v)?'-':'R$ '+nf2.format(v);
const brl0=v=>!ok(v)?'-':'R$ '+nf0.format(v);
const pct=v=>!ok(v)?'-':nf2.format(v*100)+'%';
const pct1=v=>!ok(v)?'-':nf1.format(v*100)+'%';
const intf=v=>!ok(v)?'-':nf0.format(v);
const numf=v=>!ok(v)?'-':nf1.format(v);
const roasf=v=>!ok(v)?'-':nf2.format(v)+'x';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>(s==null?'':String(s)).normalize('NFKD').replace(/[̀-ͯ]/g,'').trim().toLowerCase();
const brdate=d=>{ if(!d) return '-'; const p=d.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; };
const WD=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const weekday=d=>{ const dt=new Date(d+'T00:00:00'); return isNaN(dt)?'':WD[dt.getDay()]; };
function pad(n){return String(n).padStart(2,'0');}
function dstr(dt){return dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate());}
function addDays(s,n){const dt=new Date(s+'T00:00:00');dt.setDate(dt.getDate()+n);return dstr(dt);}
const ndays=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000)+1;

/* ---------------- dados ---------------- */
let DMIN=null, DMAX=null, TODAY=null;
Object.values(FUNNELS).forEach(F=>F.grain.forEach(r=>{ if(r.d&&(!TODAY||r.d>TODAY)) TODAY=r.d; }));
TODAY=TODAY||dstr(new Date());
/* 30/12: UTM trocada. Quando um anúncio tem leads numa campanha onde ele NÃO tem gasto nenhum (a utm_campaign do
   anúncio aponta pra outra campanha, ex. AD_690 roda na 11-11 3ADS_B/B1 mas a UTM diz 06-11 V3), os leads vão para as
   campanhas/conjuntos onde o MESMO anúncio gastou naquele dia (proporcional ao gasto; sem gasto no dia, usa até 7 dias
   em volta). Linhas movidas ficam com r.fix=1 e a contagem em UTM_FIX. */
const UTM_FIX={};
function fixUtm(k,G){
  if(!G||G._fixed) return; G._fixed=true;
  const spPCA={}, byPA={};
  G.forEach(r=>{ const k1=r.p+'|'+r.c+'|'+r.a; spPCA[k1]=(spPCA[k1]||0)+(r.sp||0);
    if(r.sp>0){ const k2=r.p+'|'+r.a; (byPA[k2]=byPA[k2]||[]).push(r); } });
  let moved=0; const det={}; const add=[];
  G.forEach(r=>{ if(!r.ld||r.p==='o'||spPCA[r.p+'|'+r.c+'|'+r.a]>0) return;
    const T=byPA[r.p+'|'+r.a]; if(!T) return;
    let tg=[]; const dd=x=>Math.abs(new Date(x.d+'T00:00:00')-new Date(r.d+'T00:00:00'))/864e5;
    for(let w=0;w<=7&&!tg.length;w++) tg=T.filter(x=>dd(x)<=w&&x.c!==r.c);
    if(!tg.length) return;
    const tot=tg.reduce((s,x)=>s+x.sp,0); let left=r.ld;
    const parts=tg.map(x=>({x,q:r.ld*x.sp/tot})).sort((a,b)=>(b.q%1)-(a.q%1));
    parts.forEach(o=>o.n=Math.floor(o.q)); let rest=r.ld-parts.reduce((s,o)=>s+o.n,0); parts.forEach(o=>{ if(rest>0){ o.n++; rest--; } });
    parts.forEach(o=>{ if(!o.n) return; add.push({d:r.d,p:r.p,c:o.x.c,s:o.x.s,cs:o.x.c+'.'+o.x.s,a:r.a,sp:0,im:0,ck:0,lp:0,ld:o.n,fix:1}); left-=o.n; });
    const key=nameA(r.a)+' → UTM "'+nameC(r.c)+'"'; det[key]=(det[key]||0)+r.ld; moved+=r.ld; r.ld=0; r.fixFrom=1; });
  add.forEach(x=>G.push(x));
  UTM_FIX[k]={moved,det};
}
/* 30/12: conjunto = campanha + conjunto (r.cs). No Google todo conjunto se chama "40_ANOS" e no Meta o mesmo nome de
   conjunto aparece em mais de uma campanha -> agrupar só pelo nome juntava 28 campanhas numa linha e, ao clicar,
   os criativos de outras campanhas apareciam dentro do conjunto errado. */
function useFunnel(k){ FK=k; const F=FUNNELS[k]; GRAIN=F.grain; METAS=F.metas; DMIN=null; DMAX=null;
  GRAIN.forEach(r=>{ if(r.cs==null) r.cs=r.c+'.'+r.s; });
  GRAIN.forEach(r=>{ if(!r.d) return; if(!DMIN||r.d<DMIN) DMIN=r.d; if(!DMAX||r.d>DMAX) DMAX=r.d; });
  if(!DMIN){ DMIN=TODAY; DMAX=TODAY; } }
useFunnel('ter');
const nameC=i=>NM.c[i]||('#'+i), nameS=i=>NM.s[i]||('#'+i), nameA=i=>NM.a[i]||('#'+i);
const shortCamp=n=>String(n).replace(/^WBN-DIARIO_2026_E0-ONG_ALL_P4-FRIO_YT_/,'').replace(/^WBN-DIARIO \| E\d-[A-Z]+ \| (ALL \| )?P\d-FRIO \| [A-Z]+ \| /,'');
const nameCS=k=>{ const p=String(k).split('.'); return nameS(+p[1])+'  ·  campanha: '+shortCamp(nameC(+p[0])); };
Object.keys(FUNNELS).forEach(k=>fixUtm(k,FUNNELS[k].grain));   /* depois de nameC/nameA (usados no detalhe) */
/* semana do webinar: quarta → terça */
function weekStart(ds){ const dt=new Date(ds+'T00:00:00'); const back=(dt.getDay()-FUNNELS[FK].ws+7)%7; return addDays(ds,-back); }

/* ---------------- metas (metas.js) ---------------- */
function weekOf(d){ return METAS.find(w=>d>=w.from&&d<=w.to)||null; }
/* plano do dia [Google, Meta] (Meta c/ imposto) */
/* Replanejamento automático: a meta de cada plataforma na semana é fixa. De HOJE em diante, o plano do dia =
   (total da plataforma − gasto real até ontem) dividido pelos dias que faltam, no peso do plano original.
   Se gastou acima do plano, os próximos dias diminuem; se gastou abaixo, aumentam. Dias passados mantêm o plano original. */
const REPLAN={};
function replanWeek(w){
  const ck=FK+'|'+w.key; if(REPLAN[ck]) return REPLAN[ck];
  const real={}; GRAIN.forEach(r=>{ if(r.d>=w.from&&r.d<TODAY&&r.d<=w.to){ const k=r.p==='m'?'m':'g'; real[k]=(real[k]||0)+(r.sp||0); } });
  const out=w.plan.map(p=>[p[0]||0,p[1]||0]);
  [0,1].forEach(pi=>{ let tot=0,W=0; w.plan.forEach((p,i)=>{ tot+=p[pi]||0; if(addDays(w.from,i)>=TODAY) W+=p[pi]||0; });
    const left=Math.max(0,tot-(real[pi?'m':'g']||0));
    w.plan.forEach((p,i)=>{ if(addDays(w.from,i)>=TODAY) out[i][pi]=W>0?left*(p[pi]||0)/W:0; }); });
  return REPLAN[ck]=out;
}
function planOf(d){ const w=weekOf(d); if(!w||!w.plan) return null; const i=ndays(w.from,d)-1, p=w.plan[i]; if(!p) return null;
  if(d>=TODAY&&w.from<TODAY){ const a=replanWeek(w)[i]; return {g:a[0],m:a[1],w,adj:true,og:p[0]||0,om:p[1]||0}; }
  return {g:p[0]||0,m:p[1]||0,w}; }
function weekGoal(w){ let g=0,m=0; (w.plan||[]).forEach(p=>{g+=p[0]||0;m+=p[1]||0;}); const goal=w.goal||(g+m);
  if(!(g+m)){ return {goal,g:0,m:0}; } return {goal,g:goal*g/(g+m),m:goal*m/(g+m)}; }
/* soma das metas das semanas que encostam no período + plano/gasto acumulado até hoje */
function goalFor(from,to){
  const ws=METAS.filter(w=>!(to<w.from||from>w.to));
  const o={goal:0,g:0,m:0,labels:ws.map(w=>w.label.replace(/^(Webinar|Segunda) /,'')).join(' + '),planToDate:0,spToDate:0,weeks:ws};
  ws.forEach(w=>{ const k=weekGoal(w); o.goal+=k.goal; o.g+=k.g; o.m+=k.m;
    (w.plan||[]).forEach((p,i)=>{ const d=addDays(w.from,i); if(d<=TODAY&&d>=from&&d<=to) o.planToDate+=(p[0]||0)+(p[1]||0); }); });
  GRAIN.forEach(r=>{ if(r.d>=from&&r.d<=to&&r.d<=TODAY&&weekOf(r.d)&&o.weeks.includes(weekOf(r.d))) o.spToDate+=r.sp||0; });
  if(STATE.plat==='g'){ o.goal=o.g; } else if(STATE.plat==='m'){ o.goal=o.m; }
  return o;
}

/* ---------------- STATE ---------------- */
const STATE={
  page:'funil', from:null, to:null, preset:'semana', tax:true, plat:'all', temp:'all',
  selDays:new Set(), selC:new Set(), selA:new Set(), selAd:new Set(),
  sort:{}, colw:JSON.parse(localStorage.getItem('pf_colw')||'{}'),
};
function dateActive(d){
  if(!d) return false;
  if(STATE.selDays.size) return STATE.selDays.has(d);
  return (!STATE.from||d>=STATE.from)&&(!STATE.to||d<=STATE.to);
}
const inRange=(d,a,b)=>d&&d>=a&&d<=b;
/* temperatura pelo nome da campanha (igual à L23): QUENTE -> quente, FRIO -> frio; sem nenhum dos dois só aparece em "Todos" */
const TEMP_C={};
const tempOf=ci=>{ if(TEMP_C[ci]==null){ const n=norm(nameC(ci)).toUpperCase(); TEMP_C[ci]=/QUENTE/.test(n)?'q':/FRIO/.test(n)?'f':'x'; } return TEMP_C[ci]; };
const platOk=r=>(STATE.plat==='all'||r.p===STATE.plat)&&(STATE.temp==='all'||tempOf(r.c)===STATE.temp);
/* ex = dimensão que NÃO filtra (a própria tabela continua mostrando todas as opções) */
function scope(ex, rows){
  let f=(rows||GRAIN).filter(platOk);
  if(ex!=='C'&&STATE.selC.size) f=f.filter(r=>STATE.selC.has(String(r.c)));
  if(ex!=='A'&&STATE.selA.size) f=f.filter(r=>STATE.selA.has(String(r.cs)));
  if(ex!=='D'&&STATE.selAd.size) f=f.filter(r=>STATE.selAd.has(String(r.a)));
  return f;
}
const active=ex=>scope(ex).filter(r=>dateActive(r.d));

/* ---------------- agregação ---------------- */
function newB(){return {spG:0,spM:0,im:0,ck:0,lp:0,vis:0,ld:0,ldG:0,ldM:0,la:0,lb:0,lc:0,rs:0,sales:0,rev:0,n:0};}
function add(a,r){
  if(r.p==='m'){ a.spM+=r.sp||0; a.ldM+=r.ld||0; a.vis+=r.lp||0; }
  else { a.spG+=r.sp||0; a.ldG+=r.ld||0; a.vis+=r.ck||0; }
  a.im+=r.im||0; a.ck+=r.ck||0; a.lp+=r.lp||0; a.ld+=r.ld||0;
  a.la+=r.la||0; a.lb+=r.lb||0; a.lc+=r.lc||0; a.rs+=r.rs||0; a.sales+=r.sales||0; a.rev+=r.rev||0; a.n++;
  return a;
}
const mf=()=>STATE.tax?1:1/TAX;              /* Meta: dado já com imposto */
function derive(a){
  const g=a.spG+a.spM*mf(), gG=a.spG, gM=a.spM*mf();
  const sc=a.la+a.lb+a.lc, fa=sc?a.la/sc:null, estA=fa!=null?a.ld*fa:null;
  return {gasto:g, gG, gM, im:a.im, ck:a.ck, vis:a.vis, ld:a.ld, rs:a.rs, vendas:a.sales, fat:a.rev,
    cpm:a.im?g/a.im*1000:null, ctr:a.im?a.ck/a.im:null, cpc:a.ck?g/a.ck:null,
    cpv:a.vis?g/a.vis:null, cr:a.ck?a.vis/a.ck:null,
    cpl:a.ld?g/a.ld:null, conv:a.vis?a.ld/a.vis:null,
    cplG:a.ldG?gG/a.ldG:null, cplM:a.ldM?gM/a.ldM:null,
    lda:estA, pa:fa, cpla:estA?g/estA:null, sc,
    tr:a.ld?a.rs/a.ld:null,
    cac:a.sales?g/a.sales:null, roas:g?a.rev/g:null, ticket:a.sales?a.rev/a.sales:null,
    tv:a.ld?a.sales/a.ld:null};
}
function totals(rows){ const a=newB(); rows.forEach(r=>add(a,r)); return a; }
function daily(rows){
  const m={}; rows.forEach(r=>{ if(!r.d) return; add(m[r.d]||(m[r.d]=Object.assign(newB(),{d:r.d})),r); });
  return Object.values(m).sort((a,b)=>a.d<b.d?-1:1);
}
function aggBy(rows,key){
  const m={}; rows.forEach(r=>{ const k=String(r[key]); const a=m[k]||(m[k]=Object.assign(newB(),{pg:0,pm:0})); add(a,r); if(r.p==='g') a.pg++; else a.pm++; });
  return m;
}

/* ---------------- tabela interativa (motor do Hermann) ---------------- */
function colWidth(cfg,c){ const s=(STATE.colw[cfg.id]||{})[c.key]; if(s) return s; if(c.w) return c.w;
  if(c.type==='date') return 96; if(c.type==='dim') return c.big?300:150; return 88; }
const FMTT={brl:brl,pct:pct,int:intf,num:numf,roas:roasf,date:brdate};
function fmtCell(t,v){ if(t==='html') return v==null?'':v; const f=FMTT[t]; return f?f(v):esc(v==null?'-':v); }
function renderTable(cfg){
  const table=document.getElementById(cfg.id); if(!table) return;
  const ss=STATE.sort[cfg.id]; let rows=cfg.rows.slice();
  if(ss){ const c=cfg.cols.find(x=>x.key===ss.key);
    rows.sort((a,b)=>{ let va=a.cells[ss.key], vb=b.cells[ss.key];
      if(c&&(c.type==='dim'||c.type==='html')){ va=a.sort&&a.sort[ss.key]!=null?a.sort[ss.key]:va; vb=b.sort&&b.sort[ss.key]!=null?b.sort[ss.key]:vb;
        if(typeof va==='number'||typeof vb==='number'){ va=ok(va)?va:-Infinity; vb=ok(vb)?vb:-Infinity; return ss.dir==='asc'?va-vb:vb-va; }
        va=norm(va); vb=norm(vb); return ss.dir==='asc'?(va<vb?-1:va>vb?1:0):(va>vb?-1:va<vb?1:0); }
      va=ok(va)?va:-Infinity; vb=ok(vb)?vb:-Infinity; return ss.dir==='asc'?va-vb:vb-va; }); }
  const ext={};
  cfg.cols.forEach(c=>{ if(c.heat){ const vs=rows.map(r=>r.cells[c.key]).filter(ok); ext[c.key]=vs.length?[Math.min(...vs),Math.max(...vs)]:null; }});
  const widths=cfg.cols.map(c=>colWidth(cfg,c)), totalW=widths.reduce((a,b)=>a+b,0);
  const colgroup='<colgroup>'+cfg.cols.map((c,i)=>`<col style="width:${widths[i]}px">`).join('')+'</colgroup>';
  const thead='<thead><tr>'+cfg.cols.map((c,i)=>{
    const sc=ss&&ss.key===c.key?(ss.dir==='asc'?'sorted-asc':'sorted-desc'):'';
    return `<th class="${c.type==='dim'?'dim ':''}${sc}" data-k="${c.key}" data-ci="${i}"${c.tip?` title="${esc(c.tip)}"`:''}>${c.label}<span class="rsz"></span></th>`;
  }).join('')+'</tr></thead>';
  const tbody='<tbody>'+(rows.length?rows.map(r=>{
    const sel=cfg.selSet&&cfg.selSet.has(r.k);
    const tds=cfg.cols.map(c=>{ const v=r.cells[c.key]; let bg='';
      if(c.heat==='cpl') bg=`background:${heatCpl(v)}`;
      else if(c.heat&&ext[c.key]) bg=`background:${heat(v,ext[c.key][0],ext[c.key][1],c.heat)}`;
      const t=c.type==='dim'?` title="${esc(v)}"`:'';
      const star=c.heat==='cpl'&&ok(v)&&v>0&&v<CPL_EXC?'<span class="cpl-star" title="CPL abaixo de R$ 5">★</span>':'';
      return `<td class="${c.type==='dim'?'dim':''}${c.type==='html'?' tg':''}" style="${bg}"${t}>${star}${fmtCell(c.type,v)}</td>`; }).join('');
    return `<tr class="${sel?'sel':''}" data-k="${encodeURIComponent(r.k)}">${tds}</tr>`;
  }).join(''):`<tr><td class="dim" colspan="${cfg.cols.length}" style="color:var(--muted)">Sem dados no período/filtro.</td></tr>`)+'</tbody>';
  let tfoot='';
  if(cfg.total) tfoot='<tfoot><tr>'+cfg.cols.map((c,i)=>{ const v=cfg.total[c.key];
    return `<td class="${c.type==='dim'?'dim':''}">${i===0&&v==null?'Total Geral':fmtCell(c.type,v)}</td>`; }).join('')+'</tr></tfoot>';
  table.style.width=totalW+'px';
  table.innerHTML=colgroup+thead+tbody+tfoot;
  const cols=table.querySelector('colgroup').children;
  table.querySelectorAll('thead th').forEach(th=>th.addEventListener('click',e=>{
    if(e.target.classList.contains('rsz')) return;
    const k=th.dataset.k, cur=STATE.sort[cfg.id];
    if(!cur||cur.key!==k) STATE.sort[cfg.id]={key:k,dir:'desc'};
    else if(cur.dir==='desc') STATE.sort[cfg.id]={key:k,dir:'asc'};
    else delete STATE.sort[cfg.id];
    renderTable(cfg);
  }));
  table.querySelectorAll('thead th .rsz').forEach(g=>g.addEventListener('mousedown',e=>{
    e.preventDefault(); e.stopPropagation();
    const th=g.parentElement, k=th.dataset.k, ci=+th.dataset.ci, x0=e.clientX, w0=cols[ci].offsetWidth, tw0=table.offsetWidth;
    document.body.style.userSelect='none';
    const mv=ev=>{ const nw=Math.max(56,w0+(ev.clientX-x0)); cols[ci].style.width=nw+'px'; table.style.width=(tw0-w0+nw)+'px';
      (STATE.colw[cfg.id]=STATE.colw[cfg.id]||{})[k]=nw; };
    const up=()=>{ document.removeEventListener('mousemove',mv); document.removeEventListener('mouseup',up); document.body.style.userSelect=''; localStorage.setItem('pf_colw',JSON.stringify(STATE.colw)); };
    document.addEventListener('mousemove',mv); document.addEventListener('mouseup',up);
  }));
  if(cfg.onSelect) table.querySelectorAll('tbody tr[data-k]').forEach(tr=>tr.addEventListener('click',e=>cfg.onSelect(decodeURIComponent(tr.dataset.k),e)));
}
/* CPL: escala FIXA. Excelente <= R$ 5 (verde forte; abaixo de R$ 5 ganha estrelinha),
   muito bom <= R$ 5,50, bom <= R$ 6 (verde fraco). Acima de R$ 6 = vermelho, mais forte até R$ 10. */
const CPL_EXC=5, CPL_MB=5.5, CPL_BOM=6, CPL_BAD=10;
function heatCpl(v){
  if(!ok(v)||v<=0) return 'transparent';
  let kind, a;
  if(v<=CPL_EXC){ kind='--heat-fat'; a=0.62; }
  else if(v<=CPL_MB){ kind='--heat-fat'; a=0.40; }
  else if(v<=CPL_BOM){ kind='--heat-fat'; a=0.20; }
  else { kind='--heat-gasto'; a=0.12+0.48*Math.min(1,(v-CPL_BOM)/(CPL_BAD-CPL_BOM)); }
  const c=hx2rgb(cvar(kind));
  return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
}
const HEAT_HUE={gasto:'--heat-gasto',fat:'--heat-fat',roas:'--heat-roas'};
function heat(v,lo,hi,kind){
  if(!ok(v)||hi===lo||!HEAT_HUE[kind]) return 'transparent';
  const t=Math.max(0,Math.min(1,(v-lo)/(hi-lo))), c=hx2rgb(cvar(HEAT_HUE[kind]));
  return `rgba(${c[0]},${c[1]},${c[2]},${(0.06+0.5*t).toFixed(3)})`;
}
function toggleSet(set,key,ctrl){
  if(ctrl){ set.has(key)?set.delete(key):set.add(key); }
  else { const only=set.has(key)&&set.size===1; set.clear(); if(!only) set.add(key); }
}

/* ---------------- gráficos ---------------- */
const charts={};
const cvar=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const hx2rgb=h=>{h=(h||'').replace('#','').trim();if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h||'888888',16);return [(n>>16)&255,(n>>8)&255,n&255];};
const PALV=['--cc1','--cc2','--cc3','--cc4','--cc5','--cc6','--cc7','--cc8','--cc9','--cc10'];
const pal=()=>PALV.map(v=>cvar(v)||'#888');
const cmuted=()=>cvar('--muted')||'#6B7280', cink=()=>cvar('--ink')||'#1A1D2E', cgrid=()=>cvar('--grid')||'#EEF0F5';
const colG=()=>cvar('--c1')||'#4285F4', colM=()=>cvar('--c4')||'#7C5CFF';
function destroy(id){ if(charts[id]){ charts[id].destroy(); delete charts[id]; } }
const FMT={brl:brl,pct:pct,num:numf,int:intf,roas:roasf};
const hasChart=()=>typeof window.Chart!=='undefined';
const lbl=d=>d.slice(8,10)+'/'+d.slice(5,7);

function comboChart(id,dd){
  destroy(id); const el=document.getElementById(id); if(!el||!hasChart()) return;
  const mut=cmuted(), gr=cgrid();
  const sp=x=>x.spG+x.spM*mf();
  charts[id]=new Chart(el,{data:{labels:dd.map(x=>lbl(x.d)),datasets:[
      {type:'bar',label:'Leads Google',data:dd.map(x=>x.ldG),backgroundColor:colG(),stack:'l',yAxisID:'y',borderRadius:2,order:4},
      {type:'bar',label:'Leads Meta',data:dd.map(x=>x.ldM),backgroundColor:colM(),stack:'l',yAxisID:'y',borderRadius:2,order:4},
      {type:'line',label:'Gasto',data:dd.map(x=>+sp(x).toFixed(2)),borderColor:cvar('--chart-gasto'),backgroundColor:cvar('--chart-gasto'),yAxisID:'y1',borderWidth:2,pointRadius:2,tension:.25,order:2},
      {type:'line',label:'CPL',data:dd.map(x=>x.ld?+(sp(x)/x.ld).toFixed(2):null),borderColor:cink(),backgroundColor:cink(),yAxisID:'y2',borderWidth:2,pointRadius:2,spanGaps:true,tension:.25,order:0},
      {type:'line',label:'Plano do dia',data:dd.map(x=>{const p=planOf(x.d);if(!p)return null;const v=STATE.plat==='g'?p.g:STATE.plat==='m'?p.m*mf():p.g+p.m*mf();return +v.toFixed(2);}),borderColor:cmuted(),backgroundColor:cmuted(),borderDash:[5,4],yAxisID:'y1',borderWidth:2,pointRadius:0,spanGaps:true,tension:0,order:1},
    ]},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
      plugins:{legend:{labels:{color:cink(),boxWidth:10,usePointStyle:true,font:{size:11}}},
        tooltip:{callbacks:{label:c=>{const v=c.raw,ax=c.dataset.yAxisID;return c.dataset.label+': '+(ax==='y'?intf(v):brl(v));}}}},
      scales:{x:{stacked:true,ticks:{color:mut,font:{size:10}},grid:{display:false}},
        y:{stacked:true,position:'left',beginAtZero:true,ticks:{color:mut,font:{size:10}},grid:{color:gr},title:{display:true,text:'Leads',color:mut,font:{size:10}}},
        y1:{position:'right',beginAtZero:true,ticks:{color:mut,font:{size:10},callback:v=>brl0(v)},grid:{display:false},title:{display:true,text:'Gasto',color:mut,font:{size:10}}},
        y2:{position:'right',beginAtZero:true,ticks:{color:mut,font:{size:10},callback:v=>'R$'+nf0.format(v)},grid:{display:false},title:{display:true,text:'CPL',color:mut,font:{size:10}}}
}}});
}
function multiLine(id,dd,series,opts){
  destroy(id); const el=document.getElementById(id); if(!el||!hasChart()) return;
  const mut=cmuted(), useR=series.some(s=>s.axis==='R');
  const datasets=series.map(s=>({label:s.label,data:dd.map(s.fn),borderColor:s.color,backgroundColor:s.color,yAxisID:s.axis==='R'?'y1':'y',borderDash:s.dash?[5,4]:[],
    borderWidth:2,pointRadius:2,spanGaps:true,tension:.25,_fmt:FMT[s.fmt]||numf}));
  const scales={x:{ticks:{color:mut,font:{size:9}},grid:{display:false}},
    y:{position:'left',beginAtZero:true,ticks:{color:mut,font:{size:9},callback:v=>(FMT[opts.L.fmt]||numf)(v)},grid:{color:cgrid()}}};
  if(useR) scales.y1={position:'right',beginAtZero:true,grid:{display:false},ticks:{color:mut,font:{size:9},callback:v=>(FMT[opts.R.fmt]||numf)(v)}};
  charts[id]=new Chart(el,{type:'line',data:{labels:dd.map(x=>lbl(x.d)),datasets},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
      plugins:{legend:{labels:{color:cink(),boxWidth:10,usePointStyle:true,font:{size:10}}},tooltip:{callbacks:{label:c=>c.dataset.label+': '+(c.dataset._fmt||numf)(c.raw)}}},
      scales}});
}
/* CPL por dia, 1 linha por item (top 6 por gasto) — segue a mesma seleção da tabela acima */
function cplDimChart(id,rows,key,nameFn){
  destroy(id); const el=document.getElementById(id); if(!el||!hasChart()) return;
  const spT={}; rows.forEach(r=>{ spT[r[key]]=(spT[r[key]]||0)+(r.sp||0)*(r.p==='m'?mf():1); });
  let items=Object.keys(spT).sort((a,b)=>spT[b]-spT[a]);
  const sel={c:STATE.selC,s:STATE.selA,cs:STATE.selA,a:STATE.selAd}[key];
  if(sel&&sel.size) items=items.filter(k=>sel.has(String(k)));
  items=items.slice(0,6);
  const days=[...new Set(rows.map(r=>r.d).filter(Boolean))].sort();
  const K=(c,d)=>c+'|'+d, sp={}, ld={};
  rows.forEach(r=>{ const k=K(r[key],r.d); sp[k]=(sp[k]||0)+(r.sp||0)*(r.p==='m'?mf():1); ld[k]=(ld[k]||0)+(r.ld||0); });
  const P=pal();
  const ds=items.map((c,i)=>{ const nm=nameFn(c); return {label:nm,
    data:days.map(d=>{const l=ld[K(c,d)]||0; return l?+((sp[K(c,d)]||0)/l).toFixed(2):null;}),
    borderColor:P[i%P.length],backgroundColor:P[i%P.length],borderWidth:2,pointRadius:1.5,spanGaps:true,tension:.25}; });
  const mut=cmuted();
  charts[id]=new Chart(el,{type:'line',data:{labels:days.map(lbl),datasets:ds},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
      plugins:{legend:{labels:{color:cink(),boxWidth:8,font:{size:9},generateLabels:ch=>Chart.defaults.plugins.legend.labels.generateLabels(ch).map(l=>Object.assign(l,{text:l.text.length>34?'…'+l.text.slice(-33):l.text}))}},tooltip:{callbacks:{label:c=>c.dataset.label+': '+brl(c.raw)}}},
      scales:{x:{ticks:{color:mut,font:{size:9},maxRotation:0,autoSkip:true,autoSkipPadding:8},grid:{display:false}},
        y:{beginAtZero:true,ticks:{color:mut,font:{size:9},callback:v=>'R$'+nf0.format(v)},grid:{color:cgrid()}}}}});
}

/* ---------------- colunas ---------------- */
const METRIC_COLS=[
  {key:'gasto',label:'Gasto',heat:'gasto',type:'brl',w:100},
  {key:'ld',label:'Leads',heat:'fat',type:'int',w:72},
  {key:'cpl',label:'CPL',heat:'cpl',type:'brl',w:82,tip:'Mapa de calor do CPL: excelente até R$ 5 (★ abaixo de R$ 5), muito bom até R$ 5,50, bom até R$ 6, vermelho acima de R$ 6'},
  {key:'meta',label:'% Meta plat.',heat:'fat',type:'pct',w:104,tip:'Gasto (Meta c/ imposto) ÷ meta de investimento da plataforma nas semanas do período'},
  {key:'share',label:'% do Gasto',heat:'fat',type:'pct',w:92,tip:'Participação no gasto total do período'},
  {key:'im',label:'Impressões',heat:'fat',type:'int',w:96},
  {key:'cpm',label:'CPM',heat:'gasto',type:'brl',w:80},
  {key:'ck',label:'Cliques',heat:'fat',type:'int',w:76},
  {key:'ctr',label:'CTR',heat:'fat',type:'pct',w:72},
  {key:'cpc',label:'CPC',heat:'gasto',type:'brl',w:76},
  {key:'vis',label:'Visitas',heat:'fat',type:'int',w:76,tip:'Meta: visualizações da página de destino · Google: cliques'},
  {key:'cpv',label:'Custo/Visita',heat:'gasto',type:'brl',w:96},
  {key:'conv',label:'Conv. Página',heat:'fat',type:'pct',w:100,tip:'Leads ÷ Visitas'},
];
function metricCells(d){ const o={}; METRIC_COLS.forEach(c=>o[c.key]=d[c.key]); return o; }
const DAILY_COLS=[{key:'date',label:'Data',type:'date'},{key:'wd',label:'Dia',type:'dim',w:56},
  {key:'sem',label:'Semana',type:'dim',w:70},
  {key:'gG',label:'Gasto Google',heat:'gasto',type:'brl',w:104},{key:'pG',label:'Plano Google',type:'brl',w:104,tip:'Plano do dia. De hoje em diante é replanejado sozinho: o que passou ou faltou nos dias anteriores é redistribuído nos dias que faltam, pra fechar a meta da semana'},{key:'rG',label:'Google ÷ plano',type:'html',w:110},
  {key:'gM',label:'Gasto Meta',heat:'gasto',type:'brl',w:100},{key:'pM',label:'Plano Meta',type:'brl',w:96,tip:'Plano do dia (Meta c/ imposto). De hoje em diante é replanejado sozinho pra fechar a meta da semana'},{key:'rM',label:'Meta ÷ plano',type:'html',w:104},
  {key:'acum',label:'Acum. semana',type:'brl',w:110,tip:'Gasto acumulado da semana (qua→ter) até o dia · Meta c/ imposto'},{key:'pmeta',label:'% da meta sem.',type:'html',w:116,tip:'Acumulado da semana ÷ meta de investimento da semana'}]
  .concat(METRIC_COLS.filter(c=>c.key!=='meta'&&c.key!=='share'));
function pacePill(v){ if(!ok(v)) return '<span class="pace off">—</span>'; const c=v>=0.9&&v<=1.1?'ok':(v<0.75||v>1.3?'bad':'warn'); return `<span class="pace ${c}">${pct1(v)}</span>`; }
function dailyCells(x,d,isTot,acc){
  if(isTot) return Object.assign({date:null,wd:'',sem:'',gG:d.gG,gM:d.gM,pG:acc.pG,pM:acc.pM,rG:pacePill(acc.pG?x.spG/acc.pG:null),rM:pacePill(acc.pM?x.spM/acc.pM:null),acum:null,pmeta:''},metricCells(d));
  const p=planOf(x.d), w=weekOf(x.d);
  return Object.assign({date:x.d, wd:weekday(x.d), sem:w?w.label.replace(/^(Webinar|Segunda) /,''):'-', gG:d.gG, gM:d.gM,
    pG:p?p.g:null, pM:p?p.m:null, rG:pacePill(p&&p.g?x.spG/p.g:null), rM:pacePill(p&&p.m?x.spM/p.m:null),
    acum:acc.cum[x.d], pmeta:w?pacePill(acc.cum[x.d]/(weekGoal(w).goal||1)).replace('pace ','pace prog '):''}, metricCells(d));
}

/* sinal de otimização = mesma regra da dash antiga (CPL A vs mediana) */
function medianOf(a){ const s=a.filter(ok).sort((x,y)=>x-y); if(!s.length) return null; const m=s.length>>1; return s.length%2?s[m]:(s[m-1]+s[m])/2; }
function signal(a,d,med){
  if(d.gasto<=0) return {t:'—',c:'off',o:9};
  if(d.ld<3||d.cpl==null||!med.cpl) return {t:'🕐 Poucos leads',c:'wait',o:3};
  if(d.cpl<=0.8*med.cpl) return {t:'Acelerar',c:'go',o:0};
  if(d.cpl>=1.35*med.cpl) return {t:'Revisar',c:'bad',o:5};
  return {t:'Manter',c:'keep',o:2};
}

/* ---------------- deltas vs período anterior ---------------- */
function prevWindow(){
  if(STATE.selDays.size||!STATE.from||!STATE.to) return null;
  const span=ndays(STATE.from,STATE.to); if(!(span>=1)) return null;
  return {from:addDays(STATE.from,-span),to:addDays(STATE.from,-1),span};
}
const GOOD_LOW={gasto:1,cpm:1,cpc:1,cpv:1,cpl:1,cpla:1,cac:1};
function deltaBadge(cur,prev,key){
  if(!ok(cur)||!ok(prev)||prev===0) return '';
  const p=(cur-prev)/Math.abs(prev)*100; if(!isFinite(p)) return '';
  const flat=Math.abs(p)<0.05||key==='gasto', up=cur>prev, good=flat?null:(GOOD_LOW[key]?!up:up);
  if(key==='gasto') return `<span class="delta flat">${up?'▲':'▼'} ${nf1.format(Math.abs(p))}%</span>`;
  return `<span class="delta ${flat?'flat':(good?'good':'bad')}" title="vs ${nf0.format(prevWindow().span)} dias anteriores">${flat?'→':(up?'▲':'▼')} ${nf1.format(Math.abs(p))}%</span>`;
}

/* ---------------- funil vertical (cards) ---------------- */
function renderFunnel(id,steps){
  document.getElementById(id).innerHTML=steps.map(s=>{
    const color=s[4]?`var(${s[4]})`:'var(--accent-blue)', hi=(s[3]==='gasto'||s[3]==='fat');
    const secs=s[2].map(x=>`<div><span class="s-label">${x[0]}</span><span class="s-val${x[2]?' s-pill '+x[2]:''}">${x[1]}</span></div>`).join('');
    return `<div class="step" style="${hi?'border-color:'+color:'border-left-color:'+color}"><div class="step-main"><div class="m-label">${s[0]}</div>
      <div class="m-val"${hi?` style="color:${color}"`:''}>${s[1]}</div>${s[5]?`<div class="m-delta">${s[5]}</div>`:''}</div><div class="secs">${secs}</div></div>`;
  }).join('');
}
function funnelSteps(d,p){
  const P=k=>p?p[k]:null;
  return [
    ['Gasto Total',brl(d.gasto),[['Google',brl0(d.gG)],['Meta',brl0(d.gM)]],'gasto','--heat-gasto',deltaBadge(d.gasto,P('gasto'),'gasto')],
    ['Impressões',intf(d.im),[['CPM',brl(d.cpm)]],'im','--c6',deltaBadge(d.im,P('im'),'im')],
    ['Cliques',intf(d.ck),[['CPC',brl(d.cpc)],['CTR',pct(d.ctr)]],'ck','--c1',deltaBadge(d.ck,P('ck'),'ck')],
    ['Visitas na Página',intf(d.vis),[['Custo/Visita',brl(d.cpv)],['Connect Rate',pct(d.cr)]],'vis','--c4',deltaBadge(d.vis,P('vis'),'vis')],
    ['Leads',intf(d.ld),[['CPL',brl(d.cpl),'cac'],['Conv. Página',pct(d.conv)],['CPL Google',brl(d.cplG)],['CPL Meta',brl(d.cplM)]],'ld','--heat-fat',deltaBadge(d.ld,P('ld'),'ld')],
  ];
}

/* ---------------- funil horizontal ---------------- */
function hfPhrase(r,one,many){
  if(!ok(r)||r<=0) return 'ninguém ainda';
  if(r>1.05) return 'mais que a etapa anterior';
  if(r>=0.95) return 'quase todos '+many;
  if(r>=0.5) return Math.round(r*10)+' a cada 10 '+many;
  return '1 a cada '+nf0.format(Math.round(1/r))+' '+one;
}
function renderHFunnel(id,d){
  const el=document.getElementById(id); if(!el) return;
  const steps=[
    ['Impressões',d.im,null,'quem viu o anúncio'],
    ['Cliques',d.ck,['CTR',d.ctr,'clica','clicam']],
    ['Visitas na página',d.vis,['Connect',d.cr,'abre a página','abrem a página']],
    ['Leads',d.ld,['Conv. pág.',d.conv,'vira lead','viram lead']]];
  const n=steps.length, H=150, hMax=150, hMin=92, hs=steps.map((_,i)=>hMax-(hMax-hMin)*i/(n-1));
  const shape='<div class="hf-shape">'+steps.map((s,i)=>{
    const hl=hs[i], hr=i<n-1?hs[i+1]:hs[i]-8, tl=(H-hl)/2, tr=(H-hr)/2;
    const r=s[2], rate=r?`<div class="hf-in-rate"><span class="hf-in-lbl">${r[0]}</span><span class="hf-in-val">${pct(r[1])}</span></div>`
      :`<div class="hf-in-rate"><span class="hf-in-lbl">CPM</span><span class="hf-in-val">${brl(d.cpm)}</span></div>`;
    return `<div class="hf-seg" style="background:var(--hf${i+1});clip-path:polygon(0 ${tl}px,100% ${tr}px,100% ${H-tr}px,0 ${H-tl}px)"><div class="hf-num">${intf(s[1])}</div>${rate}</div>`;
  }).join('')+'</div>';
  const names='<div class="hf-names">'+steps.map(s=>`<div><div class="hf-name">${s[0]}</div><div class="hf-phrase">${s[2]?hfPhrase(s[2][1],s[2][2],s[2][3]):s[3]}</div></div>`).join('')+'</div>';
  el.innerHTML=shape+names;
}

/* ---------------- visão macro ---------------- */
function renderMacro(id,a,d){
  const el=document.getElementById(id); if(!el) return;
  const invTxt=STATE.tax?'Meta c/ imposto':'Meta sem imposto';
  const card=(l,v,s,tier,neg)=>`<div class="mcard ${tier||''}"><div class="ml">${l}</div><div class="mv${neg?' neg':''}">${v}</div><div class="ms">${s||''}</div></div>`;
  const row=(t,c)=>`<div class="macro-row-title">${t}</div><div class="macro-row${c.length===5?' r5':''}">${c.join('')}</div>`;
  const G=goalFor(STATE.from,STATE.to), gT=a.spG+a.spM;     /* meta sempre comparada c/ imposto */
  const nd=STATE.from&&STATE.to?ndays(STATE.from,STATE.to):1;
  el.innerHTML=
    row('Investimento',[
      card('Investimento total',brl(d.gasto),invTxt+' · Google sem'),
      card('Google Ads',brl(d.gG),pct1(d.gasto?d.gG/d.gasto:null)+' do total'),
      card('Meta Ads',brl(d.gM),pct1(d.gasto?d.gM/d.gasto:null)+' do total · '+(STATE.tax?'c/ imposto':'sem imposto')),
      card('Imposto Meta',brl(a.spM-a.spM/TAX),'+'+nf2.format((TAX-1)*100)+'% sobre o gerenciador'),
      card('Média por dia',brl(nd?d.gasto/nd:null),nd+' dia'+(nd>1?'s':'')+' no período')])+
    row('Meta de investimento (semanas do período)',[
      card('Meta total',brl0(G.goal),G.labels||'sem meta cadastrada','t-funil'),
      card('Realizado × meta',pct1(G.goal?gT/G.goal:null),'<b>'+brl0(gT)+'</b> · falta <b>'+brl0(Math.max(0,G.goal-gT))+'</b>','t-funil'),
      card('Google × meta',pct1(G.g?a.spG/G.g:null),'<b>'+brl0(a.spG)+'</b> de <b>'+brl0(G.g)+'</b>','t-funil'),
      card('Meta Ads × meta',pct1(G.m?a.spM/G.m:null),'<b>'+brl0(a.spM)+'</b> de <b>'+brl0(G.m)+'</b> (c/ imposto)','t-funil'),
      card('Ritmo vs plano até hoje',pct1(G.planToDate?(G.spToDate)/G.planToDate:null),'plano acumulado <b>'+brl0(G.planToDate)+'</b>','t-funil')])+
    row('Captação',[
      card('Leads',intf(d.ld),'<b>'+intf(a.ldG)+'</b> Google · <b>'+intf(a.ldM)+'</b> Meta','t-front'),
      card('CPL',brl(d.cpl),'Google <b>'+brl(d.cplG)+'</b> · Meta <b>'+brl(d.cplM)+'</b>','t-front'),
      card('Conversão de página',pct1(d.conv),'leads ÷ visitas','t-front'),
      card('Leads por dia',intf(nd?d.ld/nd:null),'média do período','t-front')]);
}
/* ---------------- faixa da semana (meta x realizado) ---------------- */
function curWeek(){
  const ref=STATE.to&&STATE.to<TODAY?STATE.to:TODAY, w=weekOf(ref); if(w) return w;
  return METAS.find(w=>TODAY>=w.from&&TODAY<=w.to)||METAS.slice().sort((a,b)=>a.from<b.from?1:-1)[0]||null;
}
function renderWeekStrip(){
  const el=document.getElementById('weekStrip'); if(!el) return;
  const W=curWeek(); if(!W){ el.innerHTML=''; return; }
  const rows=GRAIN.filter(r=>inRange(r.d,W.from,W.to));
  let g=0,m=0,ld=0; rows.forEach(r=>{ if(r.p==='m') m+=r.sp||0; else g+=r.sp||0; ld+=r.ld||0; });
  const tot=g+m, n=ndays(W.from,W.to), done=Math.min(n,Math.max(0,ndays(W.from,TODAY)));
  const plan=W.plan||[]; let pg=0,pm=0,pgAll=0,pmAll=0;
  plan.forEach((p,i)=>{ pgAll+=p[0]||0; pmAll+=p[1]||0; if(i<done){ pg+=p[0]||0; pm+=p[1]||0; } });
  const planTot=pgAll+pmAll, goal=W.goal||planTot, pgoal=goal?tot/goal:null, ritmo=(pg+pm)?tot/(pg+pm):null;
  const bar=(v)=>`<div class="ws-bar"><i style="width:${Math.min(100,Math.max(0,(v||0)*100)).toFixed(1)}%"></i></div>`;
  const cls=v=>!ok(v)?'':(v>=0.95&&v<=1.08?'good':(v<0.85||v>1.2?'bad':'warn'));
  el.innerHTML=`<div class="ws">
    <div class="ws-head"><div><div class="ws-t">${esc(W.label)} · ${esc(W.de||brdate(W.from))} → ${esc(W.ate||brdate(W.to))}</div>
      <div class="ws-s">dia ${done} de ${n} · ${W.planNote?esc(W.planNote)+' · ':''}valores com imposto Meta</div></div>
      ${FK==='ter'?'<button class="btn" id="wsGo">Ver Metas &amp; Plano →</button>':''}</div>
    <div class="ws-grid">
      <div class="ws-c"><div class="ws-l">Investido na semana</div><div class="ws-v">${brl0(tot)}</div>${bar(pgoal)}<div class="ws-x">${pct1(pgoal)} da meta de <b>${brl0(goal)}</b></div></div>
      ${W.plan?`      <div class="ws-c"><div class="ws-l">Ritmo vs plano até hoje</div><div class="ws-v ${cls(ritmo)}">${pct1(ritmo)}</div><div class="ws-x">plano acumulado <b>${brl0(pg+pm)}</b></div></div>
      <div class="ws-c"><div class="ws-l">Google · real × plano</div><div class="ws-v">${brl0(g)}</div>${bar(pgAll?g/pgAll:null)}<div class="ws-x">plano até hoje <b>${brl0(pg)}</b> · semana <b>${brl0(pgAll)}</b></div></div>
      <div class="ws-c"><div class="ws-l">Meta · real × plano</div><div class="ws-v">${brl0(m)}</div>${bar(pmAll?m/pmAll:null)}<div class="ws-x">plano até hoje <b>${brl0(pm)}</b> · semana <b>${brl0(pmAll)}</b></div></div>`:`
      <div class="ws-c"><div class="ws-l">Precisa por dia até ${esc(brdate(W.to).slice(0,5))}</div><div class="ws-v">${brl0(Math.max(0,goal-tot)/Math.max(1,n-done+1))}</div><div class="ws-x">falta <b>${brl0(Math.max(0,goal-tot))}</b> em ${Math.max(1,n-done+1)} dia(s), contando hoje · sem plano por dia</div></div>
      <div class="ws-c"><div class="ws-l">Google · investido</div><div class="ws-v">${brl0(g)}</div>${bar(tot?g/tot:null)}<div class="ws-x">${pct1(tot?g/tot:null)} do investido na semana</div></div>
      <div class="ws-c"><div class="ws-l">Meta · investido</div><div class="ws-v">${brl0(m)}</div>${bar(tot?m/tot:null)}<div class="ws-x">${pct1(tot?m/tot:null)} do investido na semana</div></div>`}
      <div class="ws-c"><div class="ws-l">Leads na semana</div><div class="ws-v">${intf(ld)}</div><div class="ws-x">CPL <b>${brl(ld?tot/ld:null)}</b> · falta investir <b>${brl0(Math.max(0,goal-tot))}</b></div></div>
    </div></div>`;
  const b=document.getElementById('wsGo'); if(b) b.addEventListener('click',()=>setPage('metas'));
}

/* ---------------- barra de filtros ativos ---------------- */
function renderFilterBar(){
  const el=document.getElementById('filterBar'); if(!el) return;
  const chips=[];
  const add=(lab,set,nameFn,k)=>set.forEach(v=>chips.push(`<span class="fchip"><em>${lab}</em>${esc(nameFn(v))}<button data-fk="${k}" data-fv="${encodeURIComponent(v)}" title="Remover">✕</button></span>`));
  if(isFunnelPage(STATE.page)){
    add('Campanha',STATE.selC,nameC,'C'); add('Conjunto',STATE.selA,nameCS,'A'); add('Anúncio',STATE.selAd,nameA,'D');
    if(STATE.selDays.size) chips.push(`<span class="fchip"><em>Dias</em>${[...STATE.selDays].sort().map(d=>d.slice(8)+'/'+d.slice(5,7)).join(', ')}<button data-fk="T" title="Remover">✕</button></span>`);
    if(STATE.temp!=='all') chips.push(`<span class="fchip"><em>Temperatura</em>${STATE.temp==='q'?'Quente':'Frio'}<button data-fk="Q" title="Remover">✕</button></span>`);
    if(STATE.plat!=='all') chips.push(`<span class="fchip"><em>Plataforma</em>${STATE.plat==='g'?'Google':'Meta'}<button data-fk="P" title="Remover">✕</button></span>`);
  }
  el.hidden=!chips.length;
  el.innerHTML=chips.length?'<span class="fb-t">Filtrando a aba inteira:</span>'+chips.join(''):'';
  el.querySelectorAll('button[data-fk]').forEach(b=>b.addEventListener('click',()=>{
    const k=b.dataset.fk, v=decodeURIComponent(b.dataset.fv||'');
    if(k==='C') STATE.selC.delete(v); else if(k==='A') STATE.selA.delete(v); else if(k==='D') STATE.selAd.delete(v);
    else if(k==='T') { STATE.selDays.clear(); syncDateInputs(); } else if(k==='P') { STATE.plat='all'; renderPlatSw(); } else if(k==='Q') { STATE.temp='all'; renderTempSw(); }
    renderAll();
  }));
}

/* ---------------- PAGE: Funil Terça ---------------- */
function selDim(dim,key,ctrl){
  const sets={C:STATE.selC,A:STATE.selA,D:STATE.selAd}, s=sets[dim];
  if(ctrl){ s.has(key)?s.delete(key):s.add(key); }
  else { const sole=s.has(key)&&s.size===1&&!Object.entries(sets).some(([k,x])=>k!==dim&&x.size);
    Object.values(sets).forEach(x=>x.clear()); if(!sole) s.add(key); }
  renderAll();
}
/* ---------------- cabeçalho: total · Meta · Google — pedido do João 18/12 ---------------- */
function platSplit(rows){
  const G={all:newB(),g:newB(),m:newB()};
  rows.forEach(r=>{ add(G.all,r); add(G[r.p==='m'?'m':'g'],r); });
  const o={}; Object.keys(G).forEach(k=>o[k]=derive(G[k])); return o;
}
/* ---- meta de investimento × investido no período filtrado ----
   meta do período = soma do plano de cada dia do período (até hoje). Período só com HOJE usa o plano de hoje
   replanejado; período maior usa o plano original de cada dia. Meta c/ imposto (sem imposto se o toggle estiver desligado). */
function periodDays(){
  if(STATE.selDays.size) return [...STATE.selDays].filter(d=>d<=TODAY).sort();
  const out=[]; if(!STATE.from) return out; let d=STATE.from; const end=STATE.to<TODAY?STATE.to:TODAY;
  while(d<=end){ out.push(d); d=addDays(d,1); } return out;
}
function periodGoal(){
  const days=periodDays(), onlyToday=days.length===1&&days[0]===TODAY; let g=0,m=0,n=0;
  days.forEach(d=>{ const w=weekOf(d); if(!w||!w.plan) return; const i=ndays(w.from,d)-1, o=w.plan[i]; if(!o) return;
    let pg=o[0]||0, pm=o[1]||0; if(onlyToday){ const p=planOf(d); if(p){ pg=p.g; pm=p.m; } }
    g+=pg; m+=pm*mf(); n++; });
  return {g,m,all:g+m,n,days:days.length,onlyToday,hasToday:days.includes(TODAY)};
}
function metaCmp(real,goal,label){
  if(!goal) return `<div class="mc mc-off"><span class="mc-l">${label}</span><span class="mc-x">sem meta de investimento neste período</span></div>`;
  const r=real/goal, diff=real-goal, st=r>1.05?'over':r>=0.95?'ok':'under';
  const txt=st==='over'?`passou <b>${brl0(diff)}</b> da meta`:st==='ok'?`na meta (${diff>=0?'+':'−'}${brl0(Math.abs(diff))})`:`faltam <b>${brl0(-diff)}</b> pra meta`;
  return `<div class="mc mc-${st}"><span class="mc-l">${label}</span>
    <span class="mc-v">${brl0(real)} <small>de ${brl0(goal)}</small></span>
    <span class="mc-bar"><i style="width:${Math.min(100,r*100/1.3).toFixed(1)}%"></i><em style="left:${(100/1.3).toFixed(1)}%"></em></span>
    <span class="mc-p">${pct1(r)}</span><span class="mc-x">${st==='over'?'▲ ':st==='under'?'▼ ':'✓ '}${txt}</span></div>`;
}
function renderHeader(id,rows,pw){
  const el=document.getElementById(id); if(!el) return;
  const X=platSplit(rows), P=pw?platSplit(scope(null).filter(r=>inRange(r.d,pw.from,pw.to))):null;
  const dl=(k,key)=>P?deltaBadge(X[k][key],P[k][key],key):'';
  const kpi=(lab,val,delta,cls)=>`<div class="hk ${cls||''}"><div class="hk-l">${lab}</div><div class="hk-v">${val}</div><div class="hk-d">${delta||''}</div></div>`;
  const plat=(k,name,color)=>{ const x=X[k];
    return `<div class="hp" style="--pc:${color}"><div class="hp-t"><span class="dot" style="background:${color}"></span>${name}<small>${pct1(x.gasto&&X.all.gasto?x.gasto/X.all.gasto:null)} do investimento</small></div>
      <div class="hk-row">${kpi('Investimento',brl(x.gasto),dl(k,'gasto'))}${kpi('Leads',intf(x.ld),dl(k,'ld'))}${kpi('CPL',brl(x.cpl),dl(k,'cpl'),'cpl')}</div>
</div>`; };
  const A=X.all, PG=periodGoal(), sel=STATE.selC.size||STATE.selA.size||STATE.selAd.size;
  const gAll=(STATE.plat!=='m'?PG.g:0)+(STATE.plat!=='g'?PG.m:0);
  /* temperatura: o plano do webinar é todo FRIO (não há meta de quente) */
  let tq=0,tf=0; rows.forEach(r=>{ const v=(r.sp||0)*(r.p==='m'?mf():1); if(tempOf(r.c)==='q') tq+=v; else if(tempOf(r.c)==='f') tf+=v; });
  const per=PG.onlyToday?'hoje (plano replanejado, dia ainda parcial)':PG.days===1?'do dia':`de ${PG.days} dias${PG.hasToday?' · hoje ainda parcial':''}`;
  const metaBox=`<div class="mcw"><div class="mcw-t">Meta de investimento × investido · ${per}${sel?' · <span class="mc-warn">filtro de campanha/conjunto/anúncio ativo: comparando só o selecionado com a meta inteira</span>':''}</div>
    ${metaCmp(A.gasto,gAll,'Geral')}
    ${STATE.plat!=='m'?metaCmp(X.g.gasto,PG.g,'Google'):''}${STATE.plat!=='g'?metaCmp(X.m.gasto,PG.m,'Meta'):''}
    ${tq?metaCmp(tq,0,'🔥 Quente').replace('sem meta de investimento neste período','sem meta (o webinar só roda frio) · investido '+brl0(tq)):''}
    ${STATE.temp!=='q'?metaCmp(tf,gAll,'❄️ Frio'):''}</div>`;
  el.innerHTML=`<div class="hdr">
    <div class="hp hp-all"><div class="hp-t">Total do período<small>${STATE.tax?'Meta c/ imposto':'Meta sem imposto'} · leads atribuídos às campanhas</small></div>
      <div class="hk-row">${kpi('Investimento total',brl(A.gasto),dl('all','gasto'),'big')}${kpi('Leads total',intf(A.ld),dl('all','ld'),'big')}${kpi('CPL geral',brl(A.cpl),dl('all','cpl'),'big cpl')}</div>
      ${metaBox}
</div></div>
    <div class="hdr-plats">${plat('m','Meta Ads',colM())}${plat('g','Google Ads',colG())}</div>
  </div>`;
}
function renderFunil(){
  const rows=active(null), a=totals(rows), d=derive(a);
  const pw=prevWindow(), pd=pw?derive(totals(scope(null).filter(r=>inRange(r.d,pw.from,pw.to)))):null;
  renderWeekStrip();
  renderHeader('fHeader',rows,pw);
  renderFunnel('fFunnel',funnelSteps(d,pd));
  renderHFunnel('fHFunnel',d);
  renderMacro('fMacro',a,d);
  const dd=daily(rows);
  comboChart('fCombo',dd);
  multiLine('fCpmCtr',dd,[{label:'CPM',fn:x=>{const v=derive(x).cpm;return ok(v)?+v.toFixed(2):null;},color:cvar('--chart-cpm'),fmt:'brl',axis:'L'},
    {label:'CTR',fn:x=>{const v=derive(x).ctr;return ok(v)?+v.toFixed(4):null;},color:cvar('--chart-ctr'),fmt:'pct',axis:'R'}],{L:{fmt:'brl'},R:{fmt:'pct'}});
  multiLine('fCplPlat',dd,[{label:'CPL Google',fn:x=>{const v=derive(x).cplG;return ok(v)?+v.toFixed(2):null;},color:colG(),fmt:'brl',axis:'L'},
    {label:'CPL Meta',fn:x=>{const v=derive(x).cplM;return ok(v)?+v.toFixed(2):null;},color:colM(),fmt:'brl',axis:'L'},
    {label:'CPL geral',fn:x=>{const v=derive(x).cpl;return ok(v)?+v.toFixed(2):null;},color:cink(),fmt:'brl',axis:'L'}],{L:{fmt:'brl'}});
  const cv=(n,dn)=>x=>x[dn]?+(x[n]/x[dn]).toFixed(4):null;
  dd.forEach(x=>{ x.visG=0; x.visM=0; }); rows.forEach(r=>{ const x=dd.find(y=>y.d===r.d); if(x){ if(r.p==='m') x.visM+=r.lp||0; else x.visG+=r.ck||0; } });
  multiLine('fConv',dd,[{label:'Conv. Google',fn:cv('ldG','visG'),color:colG(),fmt:'pct',axis:'L'},
    {label:'Conv. Meta',fn:cv('ldM','visM'),color:colM(),fmt:'pct',axis:'L'},
    {label:'Conv. geral',fn:x=>{const v=derive(x).conv;return ok(v)?+v.toFixed(4):null;},color:cink(),fmt:'pct',axis:'L'}],{L:{fmt:'pct'}});
  multiLine('fCplA',dd,[{label:'Google real',fn:x=>+x.spG.toFixed(2),color:colG(),fmt:'brl',axis:'L'},
    {label:'Google plano',fn:x=>{const p=planOf(x.d);return p?p.g:null;},color:colG(),fmt:'brl',axis:'L',dash:true},
    {label:'Meta real',fn:x=>+(x.spM*mf()).toFixed(2),color:colM(),fmt:'brl',axis:'L'},
    {label:'Meta plano',fn:x=>{const p=planOf(x.d);return p?+(p.m*mf()).toFixed(2):null;},color:colM(),fmt:'brl',axis:'L',dash:true}],{L:{fmt:'brl'}});

  /* acumulado da semana (qua→ter) com o mesmo filtro, Meta c/ imposto; plano somado dos dias visíveis */
  const acc={cum:{},pG:0,pM:0}; { const byD={}; scope(null).forEach(r=>{ byD[r.d]=(byD[r.d]||0)+(r.sp||0); });
    dd.forEach(x=>{ const w=weekOf(x.d); let c=0; if(w){ for(let q=w.from;q<=x.d;q=addDays(q,1)) c+=byD[q]||0; } acc.cum[x.d]=w?c:null;
      const p=planOf(x.d); if(p){ acc.pG+=p.g; acc.pM+=p.m; } }); }
  renderTable({id:'fDaily',cols:DAILY_COLS,
    rows:dd.slice().reverse().map(x=>({k:x.d,sort:{rG:x.spG,rM:x.spM,pmeta:acc.cum[x.d]},cells:dailyCells(x,derive(x),false,acc)})),
    total:dailyCells(a,d,true,acc), selSet:STATE.selDays,
    onSelect:(k,e)=>{ toggleSet(STATE.selDays,k,e&&(e.ctrlKey||e.metaKey)); syncDateInputs(); renderAll(); }});

  hierTable('tCamp','C','c',nameC,'Campanha',STATE.selC);
  hierTable('tAdset','A','cs',nameCS,'Conjunto / Grupo · campanha',STATE.selA);
  hierTable('tAd','D','a',nameA,'Anúncio',STATE.selAd);
  cplDimChart('chCamp',active('C'),'c',nameC);
  cplDimChart('chAdset',active('A'),'cs',nameCS);
  cplDimChart('chAd',active('D'),'a',nameA);
}
/* Coluna TOP (23/12; 30/12 usa o HISTÓRICO de debriefings de cada funil, debrief-data.js):
   ROAS acumulado = soma do faturamento ÷ soma do investimento de todas as semanas em que o criativo/campanha rodou.
   🏆 = ROAS acumulado > 1,2x · foice = investido acumulado >= cutMin e ROAS acumulado < 0,8x.
   Embaixo do ícone: ROAS acumulado + seta da última semana × a anterior (▲ subiu, ▼ caiu). Tooltip = semana a semana.
   Terça usa os debriefings fk 'ter'; Funil Segunda/S2/S3 usam os fk 'seg'. Casa por plataforma + nome normalizado. */
const TROPHY_MIN=1.2, CUT_ROAS=0.8, TREND_D=0.2;
const nkey=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const SICKLE='<svg class="sickle" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M20.5 3.2c-4.6-.9-9.6 1-11.9 5.2-1.6 2.9-1.4 6.3.3 8.9l1.5-1.5c-1.1-2-1.2-4.5 0-6.6 1.8-3.3 5.8-4.9 9.5-4.1-2.6.3-5 1.8-6.3 4.2-.9 1.6-1.1 3.4-.7 5.1l1.6-1.6c-.1-1 .1-2.1.6-3 1.3-2.4 4-3.5 6.5-3l-.1-3.6z" fill="currentColor"/><path d="M3.2 20.8l6.9-6.9 1.4 1.4-6.9 6.9a1 1 0 0 1-1.4-1.4z" fill="#8b5a2b"/></svg>';
let BADGE=null;
const dfk=k=>(k||FK)==='ter'?'ter':'seg';
function debriefsFor(k){ const f=dfk(k); return (window.DEBRIEFS||[]).filter(x=>(x.fk||x.key)===f).sort((a,b)=>(b.date||'').localeCompare(a.date||'')); }
function debriefFor(k){ return debriefsFor(k)[0]||null; }
/* histórico de um criativo/campanha: semanas (mais nova primeiro), acumulado e tendência */
function debHist(kind,name,a,k){
  const L=debriefsFor(k); if(!L.length) return null;
  const f=dfk(k); if(!BADGE) BADGE={};
  if(!BADGE[f]) BADGE[f]=L.map(DB=>{ const T={c:{},a:{}}; [['c','camps'],['a','ads']].forEach(([kk,src])=>(DB[src]||[]).forEach(x=>{ const key=(x.plat==='Meta'?'m':'g')+'|'+nkey(x.full); const o=T[kk][key]||(T[kk][key]={invt:0,fat:0,vendas:0,leads:0,plats:[]}); o.invt+=x.invt||0; o.fat+=x.fat||0; o.vendas+=x.vendas||0; o.leads+=x.leads||0; o.plats.push(x.plat); })); return {DB,T}; });
  const nk=nkey(name), weeks=[];
  BADGE[f].forEach(({DB,T})=>{ const o={invt:0,fat:0,vendas:0,leads:0,plats:[]}; let hit=false;
    [['g',!a||a.pg],['m',!a||a.pm]].forEach(([p,on])=>{ if(!on) return; const x=T[kind]&&T[kind][p+'|'+nk]; if(x){ hit=true; o.invt+=x.invt; o.fat+=x.fat; o.vendas+=x.vendas; o.leads+=x.leads; o.plats.push(...x.plats); } });
    if(hit) weeks.push(Object.assign(o,{DB,roas:o.invt?o.fat/o.invt:null})); });
  if(!weeks.length) return null;
  const acc=weeks.reduce((s,w)=>({invt:s.invt+w.invt,fat:s.fat+w.fat,vendas:s.vendas+w.vendas}),{invt:0,fat:0,vendas:0}); acc.roas=acc.invt?acc.fat/acc.invt:null;
  const W=weeks.filter(w=>w.invt>=(w.DB.minInv||300)*0.5&&w.roas!=null);   /* semana com verba suficiente p/ comparar */
  let trend=0; if(W.length>=2&&W[0].DB===weeks[0].DB){ const dlt=W[0].roas-W[1].roas; trend=dlt>=TREND_D?1:dlt<=-TREND_D?-1:0; }
  const rs=W.map(w=>w.roas), osc=rs.length>=2&&Math.max(...rs)>=TROPHY_MIN&&Math.min(...rs)<CUT_ROAS;
  return {weeks,acc,trend,osc,last:weeks[0],n:weeks.length};
}
function topBadge(kind,name,a){
  const DB=debriefFor(); if(!DB) return null;
  const H=debHist(kind,name,a); if(!H) return null;
  const r=H.acc.roas||0, cutMin=DB.cutMin||800;
  const arrow=H.trend>0?'<b class="tr-up">▲</b>':H.trend<0?'<b class="tr-dn">▼</b>':'';
  const wk=H.weeks.map(w=>`${w.DB.tab}: ${w.roas!=null?nf2.format(w.roas)+'x':'sem gasto'} · ${w.vendas} venda(s) · ${brl0(w.fat)} com ${brl0(w.invt)}`).join(' | ');
  const tip=`ROAS acumulado ${nf2.format(r)}x em ${H.n} debriefing(s) (${brl0(H.acc.fat)} de faturamento com ${brl0(H.acc.invt)})${H.trend>0?' · SUBIU na última semana':H.trend<0?' · CAIU na última semana':''}${H.osc?' · OSCILA: foi bem numa semana e mal na outra':''} · ${wk}`;
  if(r>TROPHY_MIN) return {t:'top',s:2,h:H,html:`<span class="top-b" title="TOP: ${esc(tip)}">🏆<small>${nf2.format(r)}x${arrow}</small></span>`};
  const lastGood=H.trend>0&&H.last.roas>=TROPHY_MIN;   /* voltou a vender na última semana: não marcar foice, mostrar a subida */
  if(H.acc.invt>=cutMin&&r<CUT_ROAS&&!lastGood&&!H.osc) return {t:'cut',s:0,h:H,html:`<span class="top-b cut" title="Foice: muito gasto e pouco retorno somando os debriefings (${brl0(cutMin)}+ investidos e ROAS abaixo de 0,8x). Não insistir. · ${esc(tip)}">${SICKLE}<small>${nf2.format(r)}x${arrow}</small></span>`};
  if(H.trend||H.osc) return {t:'mid',s:1,h:H,html:`<span class="top-b mid" title="${esc(tip)}">${H.osc?'🔀':''}<small>${nf2.format(r)}x${arrow}</small></span>`};
  return null;
}
/* filtro da coluna TOP por tabela: all | top | cut */
STATE.topF=STATE.topF||{};
function renderTopF(id){
  const el=document.getElementById('tf-'+id); if(!el) return;
  if(!debriefFor()){ el.innerHTML=''; return; }
  const cur=STATE.topF[id]||'all';
  el.innerHTML=[['all','Todos'],['top','🏆 Só TOP'],['cut',SICKLE+' Só foice'],['up','▲ Subiu'],['dn','▼ Caiu ou oscila']].map(o=>`<button class="chip${cur===o[0]?' active':''}" data-v="${o[0]}">${o[1]}</button>`).join('');
  el.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',ev=>{ ev.stopPropagation(); STATE.topF[id]=b.dataset.v; renderFunil(); }));
}
function hierTable(id,dim,key,nameFn,label,selSet){
  const rows=active(dim), map=aggBy(rows,key);
  const ents=Object.entries(map).filter(([,a])=>a.spG+a.spM>0||a.ld>0).map(([k,a])=>({k,a,d:derive(a)}));
  const med={cpl:medianOf(ents.filter(e=>e.d.ld>=3).map(e=>e.d.cpl))};
  const G=goalFor(STATE.from||DMIN,STATE.to||DMAX), totSp=ents.reduce((x,e)=>x+e.d.gasto,0);
  ents.forEach(e=>{ const gl=(e.a.spG?G.g:0)+(e.a.spM?G.m:0); e.d.meta=gl?(e.a.spG+e.a.spM)/gl:null; e.d.share=totSp?e.d.gasto/totSp:null; });
  const plat=a=>a.pg&&a.pm?'<span class="pb g">G</span><span class="pb m">M</span>':(a.pm?'<span class="pb m">Meta</span>':'<span class="pb g">Google</span>');
  const hasTop=(dim==='C'||dim==='D')&&!!debriefFor();
  const cols=(hasTop?[{key:'top',label:'TOP',type:'html',w:62,tip:'ROAS somando todos os debriefings do funil. 🏆 = acima de 1,2x · foice = muito gasto e pouco retorno (não insistir) · ▲/▼ = subiu/caiu na última semana. Passe o mouse para ver semana a semana.'}]:[]).concat([{key:'dim',label,type:'dim',big:true,w:dim==='A'?380:460},{key:'plat',label:'Plat.',type:'html',w:72},
    {key:'sig',label:'Sinal',type:'html',w:124,tip:'CPL ≤ 0,8× a mediana da tabela = Acelerar · ≥ 1,35× = Revisar · senão Manter (mínimo 3 leads).'}]).concat(METRIC_COLS);
  let tr=ents.map(e=>{ const s=signal(e.a,e.d,med), tb=hasTop?topBadge(dim==='C'?'c':'a',nameFn(e.k),e.a):null;
    return {k:e.k, tb:tb?tb.t:'', tr:tb&&tb.h?tb.h.trend:0, osc:!!(tb&&tb.h&&tb.h.osc), sort:{plat:e.a.pm?'m':'g', sig:String(s.o), top:tb?tb.s:1}, cells:Object.assign({top:tb?tb.html:'', dim:nameFn(e.k), plat:plat(e.a), sig:`<span class="sig ${s.c}">${s.t}</span>`}, metricCells(e.d))}; });
  if(hasTop){ renderTopF(id); const tf=STATE.topF[id]||'all'; if(tf==='dn') tr=tr.filter(r=>r.tr<0||r.osc); else if(tf==='up') tr=tr.filter(r=>r.tr>0); else if(tf!=='all') tr=tr.filter(r=>r.tb===tf); }
  if(!STATE.sort[id]) tr.sort((x,y)=>(y.cells.gasto||0)-(x.cells.gasto||0));
  const t=totals(rows), td=derive(t); td.share=totSp?1:null; const glT=(STATE.plat!=='m'?G.g:0)+(STATE.plat!=='g'?G.m:0); td.meta=glT?(t.spG+t.spM)/glT:null;
  renderTable({id,cols,rows:tr,total:Object.assign({top:'',dim:'Total Geral',plat:'',sig:''},metricCells(td)),selSet,
    onSelect:(k,e)=>selDim(dim,k,e&&(e.ctrlKey||e.metaKey))});
}

/* ---------------- período ---------------- */
const PRESETS=[
  ['hoje','Hoje',()=>[TODAY,TODAY]],
  ['ontem','Ontem',()=>[addDays(TODAY,-1),addDays(TODAY,-1)]],
  ['semana','Semana atual',()=>[weekStart(TODAY),TODAY]],
  ['semanapass','Semana passada',()=>{const s=addDays(weekStart(TODAY),-7);return [s,addDays(s,6)];}],
  ['3d','3 dias',()=>[addDays(TODAY,-2),TODAY]],
  ['7d','7 dias',()=>[addDays(TODAY,-6),TODAY]],
  ['14d','14 dias',()=>[addDays(TODAY,-13),TODAY]],
  ['30d','30 dias',()=>[addDays(TODAY,-29),TODAY]],
  ['mes','Este mês',()=>[TODAY.slice(0,8)+'01',TODAY]],
  ['mespass','Mês passado',()=>{const dt=new Date(TODAY+'T00:00:00');return [dstr(new Date(dt.getFullYear(),dt.getMonth()-1,1)),dstr(new Date(dt.getFullYear(),dt.getMonth(),0))];}],
  ['todo','Máximo',()=>[DMIN,DMAX]],
];
function syncDateInputs(){
  const el=document.getElementById('periodBtnLabel'); if(!el) return;
  if(STATE.selDays.size&&isFunnelPage(STATE.page)){ el.textContent=STATE.selDays.size+(STATE.selDays.size>1?' dias selecionados':' dia selecionado'); return; }
  const pr=PRESETS.find(p=>p[0]===STATE.preset)||(()=>{const w=METAS.find(w=>STATE.from===w.from&&STATE.to===(w.to<TODAY?w.to:TODAY));return w?[0,w.label.replace(/^(Webinar|Segunda) /,'')]:null;})();
  el.textContent=STATE.from&&STATE.to?brdate(STATE.from)+' – '+brdate(STATE.to)+(pr?' · '+pr[1].replace(/ \(.*\)/,''):''):'Selecionar período';
}
function applyPreset(id){ const p=PRESETS.find(x=>x[0]===id); if(!p) return; const [f,t]=p[2]();
  STATE.from=f; STATE.to=t; STATE.preset=id; STATE.selDays.clear(); ppClose(); syncDateInputs(); }

const MONTHS_PT=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DOW_PT=['D','S','T','Q','Q','S','S'];
const PP={from:null,to:null,preset:'',fromView:'',toView:''};
const ymView=ds=>(ds||TODAY).slice(0,7);
function shiftView(v,dl){ const [y,m]=v.split('-').map(Number); const dt=new Date(y,m-1+dl,1); return dt.getFullYear()+'-'+pad(dt.getMonth()+1); }
function ppIsOpen(){ const p=document.getElementById('periodPop'); return p&&!p.hidden; }
function ppOpen(){ PP.from=STATE.from; PP.to=STATE.to; PP.preset=STATE.selDays.size?'':STATE.preset;
  PP.toView=ymView(STATE.to); PP.fromView=ymView(STATE.from); if(PP.fromView===PP.toView) PP.fromView=shiftView(PP.toView,-1);
  document.getElementById('periodPop').hidden=false; document.getElementById('periodBtn').setAttribute('aria-expanded','true'); ppRenderAll(); }
function ppClose(){ const p=document.getElementById('periodPop'); if(p) p.hidden=true; const b=document.getElementById('periodBtn'); if(b) b.setAttribute('aria-expanded','false'); }
function ppRenderAll(){ ppRenderPresets(); ppRenderCal('from'); ppRenderCal('to'); ppRenderRange(); }
function ppRenderPresets(){
  const h=document.getElementById('ppPresets');
  h.innerHTML=PRESETS.map(p=>`<button class="pp-preset ${PP.preset===p[0]?'active':''}" data-p="${p[0]}">${p[1]}</button>`).join('');
  h.querySelectorAll('.pp-preset').forEach(c=>c.addEventListener('click',()=>{ const p=PRESETS.find(x=>x[0]===c.dataset.p); const [f,t]=p[2]();
    PP.from=f; PP.to=t; PP.preset=p[0]; PP.toView=ymView(t); PP.fromView=ymView(f); if(PP.fromView===PP.toView) PP.fromView=shiftView(PP.toView,-1); ppRenderAll(); }));
}
function ppRenderCal(side){
  const h=document.getElementById(side==='from'?'ppCalFrom':'ppCalTo'), view=side==='from'?PP.fromView:PP.toView;
  const [y,m]=view.split('-').map(Number), sd=new Date(y,m-1,1).getDay(), dim=new Date(y,m,0).getDate();
  let cells=''; for(let i=0;i<sd;i++) cells+='<span class="pp-day empty"></span>';
  for(let d=1;d<=dim;d++){ const ds=view+'-'+pad(d), inR=PP.from&&PP.to&&ds>=PP.from&&ds<=PP.to;
    const cls=['pp-day']; if(inR) cls.push('in'); if(ds===PP.from) cls.push('edge-l'); if(ds===PP.to) cls.push('edge-r'); if(ds===PP.from||ds===PP.to) cls.push('sel');
    cells+=`<button class="${cls.join(' ')}" data-d="${ds}">${d}</button>`; }
  h.innerHTML=`<div class="pp-cal-head"><span class="pp-cal-title">${side==='from'?'Data de início':'Data de término'}</span></div>
    <div class="pp-cal-nav"><button class="pp-nav" data-nav="-1">‹</button><span class="pp-cal-month">${MONTHS_PT[m-1]} ${y}</span><button class="pp-nav" data-nav="1">›</button></div>
    <div class="pp-dow">${DOW_PT.map(x=>`<span>${x}</span>`).join('')}</div><div class="pp-grid">${cells}</div>`;
  h.querySelectorAll('.pp-nav').forEach(b=>b.addEventListener('click',()=>{ const nv=shiftView(view,+b.dataset.nav); if(side==='from') PP.fromView=nv; else PP.toView=nv; ppRenderCal(side); }));
  h.querySelectorAll('.pp-day[data-d]').forEach(b=>b.addEventListener('click',()=>{ const ds=b.dataset.d; PP.preset='';
    if(side==='from'){ PP.from=ds; if(PP.to&&PP.from>PP.to) PP.to=PP.from; } else { PP.to=ds; if(PP.from&&PP.to<PP.from) PP.from=PP.to; }
    ppRenderAll(); }));
}
function ppRenderRange(){ const el=document.getElementById('ppRange');
  el.textContent=PP.from&&PP.to?brdate(PP.from)+' – '+brdate(PP.to)+' · '+ndays(PP.from,PP.to)+(ndays(PP.from,PP.to)>1?' dias':' dia'):'Selecione as datas'; }
function ppApply(){ if(!PP.from||!PP.to){ ppClose(); return; }
  STATE.from=PP.from; STATE.to=PP.to; STATE.preset=PP.preset||''; STATE.selDays.clear(); ppClose(); syncDateInputs(); renderAll(); }

/* ---------------- seletor de semana (S2…S10) ---------------- */
function renderWeekSel(){
  const el=document.getElementById('weekSel'); if(!el) return;
  const cur=METAS.find(w=>STATE.from===w.from&&STATE.to===(w.to<TODAY?w.to:TODAY)&&!STATE.selDays.size);
  el.innerHTML='<option value="">Semana do webinar…</option>'+METAS.slice().sort((a,b)=>a.from<b.from?1:-1).map(w=>
    `<option value="${esc(w.key)}"${cur&&cur.key===w.key?' selected':''}>${esc(w.label.replace(/^(Webinar|Segunda) /,''))} · ${brdate(w.from).slice(0,5)}–${brdate(w.to).slice(0,5)}${TODAY>=w.from&&TODAY<=w.to?' (atual)':''}</option>`).join('');
  el.classList.toggle('on',!!cur);
}
function pickWeek(key){ const w=METAS.find(x=>x.key===key); if(!w) return;
  STATE.from=w.from; STATE.to=w.to<TODAY?w.to:TODAY; STATE.preset=''; STATE.selDays.clear(); syncDateInputs(); renderAll(); }

/* ---------------- plataforma ---------------- */
function renderPlatSw(){
  const el=document.getElementById('platSw'); if(!el) return;
  el.innerHTML=[['all','Todos'],['g','Google'],['m','Meta']].map(p=>`<button class="chip ${STATE.plat===p[0]?'active':''}" data-p="${p[0]}">${p[1]}</button>`).join('');
  el.querySelectorAll('.chip').forEach(c=>c.addEventListener('click',()=>{ STATE.plat=c.dataset.p; renderPlatSw(); renderAll(); }));
}
function renderTempSw(){
  const el=document.getElementById('tempSw'); if(!el) return;
  /* 23/12: webinar só roda FRIO -> selo fixo "Somente frio" no lugar do filtro quente/frio */
  STATE.temp='all'; el.innerHTML='<span class="chip active temp-only" title="O webinar só roda campanhas frias">❄️ Somente frio</span>'; return;
  el.querySelectorAll('.chip').forEach(c=>c.addEventListener('click',()=>{ STATE.temp=c.dataset.t; renderTempSw(); renderAll(); }));
}

/* ---------------- navegação ---------------- */
const PAGES={funil:'Funil Terça',segunda:'Funil Segunda',segunda2:'Funil Segunda · S2',segunda3:'Funil Segunda · S3',metas:'Metas & Plano',grupos:'Entrada nos Grupos',debrief:'Debriefing',kpi:'Central de KPIs',pages:'Visão das Páginas'};
const isFunnelPage=p=>p==='funil'||p==='segunda'||p==='segunda2'||p==='segunda3';
const PAGE_FK={funil:'ter',segunda:'seg',segunda2:'s2',segunda3:'s3'};
function setPage(p,noRender){
  if(!PAGES[p]) p='funil';
  const prevFK=FK, nk=p==='kpi'?(window.KPI_FK||'ter'):(PAGE_FK[p]||FK||'ter');
  STATE.page=p;
  if(p==='metas'&&window.POMPEU_APP&&window.POMPEU_APP.metasFunnel) window.POMPEU_APP.metasFunnel(FK==='s2'||FK==='s3'?'seg':FK);   /* Metas abre no funil que estava sendo visto */
  if(nk!==prevFK){ useFunnel(nk); STATE.selC.clear(); STATE.selA.clear(); STATE.selAd.clear(); STATE.selDays.clear(); applyPreset(FUNNELS[nk].def||'semana'); }
  const nt=document.getElementById('funilNote'); if(nt) nt.innerHTML=nt.innerHTML.replace(/(terça|segunda)/,FUNNELS[FK].name);
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===p));
  renderSegTabs(p);
  document.getElementById('page-funil').classList.toggle('active',isFunnelPage(p));
  document.getElementById('page-pompeu').classList.toggle('active',!isFunnelPage(p)&&p!=='debrief'&&p!=='kpi');
  const pk=document.getElementById('page-kpi'); if(pk) pk.classList.toggle('active',p==='kpi');
  document.body.classList.toggle('pg-kpi',p==='kpi');
  if(p!=='kpi'&&window.KPI_STOP) window.KPI_STOP();
  const pd=document.getElementById('page-debrief'); if(pd) pd.classList.toggle('active',p==='debrief');
  document.getElementById('ptitle').textContent=PAGES[p];
  document.body.classList.toggle('pg-pompeu',!isFunnelPage(p));
  document.body.classList.toggle('pg-debrief',p==='debrief');
  document.getElementById('navToggle').checked=false;
  if(location.hash.slice(1)!==p) history.replaceState(null,'','#'+p);
  syncDateInputs();
  if(!noRender){ renderAll(); window.scrollTo(0,0); }
}
/* sub-abas do Funil Segunda: geral (todas as tags) × S2 (só tag nova, desde a virada) */
function renderSegTabs(p){
  const el=document.getElementById('segTabs'); if(!el) return;
  const on=p==='segunda'||p==='segunda2'||p==='segunda3'; el.hidden=!on; if(!on) return;
  const from=D.seg2s2From?brdate(D.seg2s2From).slice(0,5):'', from3=D.seg2s3From?brdate(D.seg2s3From).slice(0,5):'';
  el.innerHTML='<span class="qr-l">Funil Segunda:</span>'+
    `<button class="chip${p==='segunda'?' active':''}" data-p="segunda">Geral · todas as tags</button>`+
    `<button class="chip${p==='segunda2'?' active':''}" data-p="segunda2">Segunda S2 · tag SEG-2${from?' desde '+from:''}${from3?' até '+from3:''}</button>`+
    `<button class="chip${p==='segunda3'?' active':''}" data-p="segunda3">Segunda S3 · tag SEG-3${from3?' desde '+from3:' (ainda sem leads)'}</button>`;
  el.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>setPage(b.dataset.p)));
}
/* atalhos de período em cima da tabela diária (1 clique filtra a aba inteira) */
const QUICK=[['hoje','Hoje'],['ontem','Ontem'],['3d','3 dias'],['7d','7 dias'],['14d','14 dias'],['todo','Tudo']];
function renderQuick(){
  const el=document.getElementById('quickRange'); if(!el) return;
  el.innerHTML='<span class="qr-l">Período rápido:</span>'+QUICK.map(q=>`<button class="chip${STATE.preset===q[0]&&!STATE.selDays.size?' active':''}" data-q="${q[0]}">${q[1]}</button>`).join('');
  el.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{ applyPreset(b.dataset.q); renderAll(); }));
}
function renderAll(){
  renderFilterBar(); renderWeekSel(); renderQuick();
  if(isFunnelPage(STATE.page)){ renderFunil(); return; }
  if(STATE.page==='kpi'){ if(window.KPI_RENDER) window.KPI_RENDER(document.getElementById('kpiRoot')); return; }
  if(STATE.page==='debrief'){ const el=document.getElementById('debriefRoot'); if(el&&window.DEBRIEF_RENDER&&!el.dataset.done){ window.DEBRIEF_RENDER(el); el.dataset.done='1'; } return; }
  if(window.POMPEU_APP){
    try{ window.POMPEU_APP.show(STATE.page,STATE.from,STATE.to); }
    catch(e){ console.error(e); document.getElementById('view-live').innerHTML='<div class="banner">Erro ao montar esta aba: '+esc(e.message)+'</div>'; }
  }
}

/* ---------------- tema ---------------- */
function applyTheme(){ if(localStorage.getItem('dm_theme')==='light') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme','dark'); }
applyTheme();
document.getElementById('themeBtn').addEventListener('click',()=>{ const dark=document.documentElement.getAttribute('data-theme')==='dark';
  localStorage.setItem('dm_theme',dark?'light':'dark'); applyTheme(); renderAll(); });

/* ---------------- eventos ---------------- */
document.querySelectorAll('.nav-item').forEach(n=>n.addEventListener('click',()=>setPage(n.dataset.page)));
document.getElementById('taxToggle').addEventListener('click',function(){ STATE.tax=!STATE.tax; this.classList.toggle('on',STATE.tax); renderAll(); });
document.getElementById('periodBtn').addEventListener('click',e=>{ e.stopPropagation(); ppIsOpen()?ppClose():ppOpen(); });
document.getElementById('ppApply').addEventListener('click',ppApply);
document.getElementById('ppCancel').addEventListener('click',ppClose);
document.getElementById('periodPop').addEventListener('click',e=>e.stopPropagation());
document.addEventListener('click',()=>{ if(ppIsOpen()) ppClose(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&ppIsOpen()) ppClose(); });
document.getElementById('clearBtn').addEventListener('click',()=>{ STATE.selC.clear(); STATE.selA.clear(); STATE.selAd.clear(); STATE.selDays.clear();
  STATE.plat='all'; STATE.temp='all'; renderPlatSw(); renderTempSw(); applyPreset('semana'); renderAll(); });
document.getElementById('refreshBtn').addEventListener('click',function(){ this.classList.add('loading'); location.replace(location.pathname+'?t='+Date.now()+location.hash); });
document.getElementById('weekSel').addEventListener('change',e=>{ if(e.target.value) pickWeek(e.target.value); });
window.addEventListener('hashchange',()=>{ const h=location.hash.slice(1); if(PAGES[h]&&h!==STATE.page) setPage(h); });

/* ---------------- barra de rolagem lateral fixa no rodapé ----------------
   Enquanto uma tabela larga está na tela e o fim dela está abaixo da janela,
   mostra uma barra de rolagem horizontal presa no rodapé, sincronizada com ela. */
(function(){
  const bar=document.createElement('div'); bar.id='hScrollBar'; bar.innerHTML='<div></div>'; document.body.appendChild(bar);
  const inner=bar.firstChild; let cur=null, lock=false;
  function pick(){
    const vh=window.innerHeight; let best=null;
    document.querySelectorAll('#page-funil.active .tbl-wrap').forEach(w=>{
      if(w.scrollWidth<=w.clientWidth+2) return;
      const r=w.getBoundingClientRect();
      if(r.top<vh-60&&r.bottom>vh&&r.bottom-vh>8) { if(!best||r.top>best.getBoundingClientRect().top) best=w; }
    });
    return best;
  }
  function sync(){
    const w=pick();
    if(w!==cur){ if(cur) cur.removeEventListener('scroll',fromWrap); cur=w; if(cur) cur.addEventListener('scroll',fromWrap); }
    if(!cur){ bar.style.display='none'; return; }
    const r=cur.getBoundingClientRect();
    bar.style.display='block'; bar.style.left=r.left+'px'; bar.style.width=r.width+'px';
    inner.style.width=cur.scrollWidth+'px';
    lock=true; bar.scrollLeft=cur.scrollLeft; lock=false;
  }
  function fromWrap(){ if(lock) return; lock=true; bar.scrollLeft=cur.scrollLeft; lock=false; }
  bar.addEventListener('scroll',()=>{ if(lock||!cur) return; lock=true; cur.scrollLeft=bar.scrollLeft; lock=false; });
  window.addEventListener('scroll',sync,{passive:true}); window.addEventListener('resize',sync);
  setInterval(sync,800);
})();

/* ---------------- API p/ a Central de KPIs (kpi.js) ---------------- */
window.FUNIL_API={
  get FK(){return FK;}, get GRAIN(){return GRAIN;}, get TODAY(){return TODAY;}, get DMIN(){return DMIN;}, get METAS(){return METAS;},
  D, FUNNELS, newB, add, derive, totals, aggBy, mf, planOf, weekOf, weekStart, addDays, ndays, brdate, nameC, nameS, nameA, topBadge, debriefFor, debriefsFor, debHist, nkey,
  setFunnel(k){ window.KPI_FK=k; if(FK!==k){ useFunnel(k); } },
  UTM_FIX, fmt:{brl,brl0,pct,pct1,intf,nf2,esc}
};

/* ---------------- boot ---------------- */
const upd=document.getElementById('updated'); if(upd) upd.innerHTML='Última atualização:<br>'+esc(D.generatedAtBR||'-')+' (BRT)';
const bf=document.getElementById('buildFoot'); if(bf) bf.innerHTML='atualizado '+esc(D.generatedAtBR||'-')+'<br>dados de '+brdate(DMIN)+' a '+brdate(DMAX);
const rb=document.getElementById('refreshBtn'); if(rb) rb.title='Última atualização: '+(D.generatedAtBR||'-')+' (BRT)';
renderPlatSw(); renderTempSw();
applyPreset('semana');
const h0=location.hash.slice(1);
const LEGACY={otim:'funil',lotes:'funil',roas:'funil',v2:'funil',leads:'funil',consol:'funil',acomp:'funil',perfil:'funil',resp:'funil',cap30:'funil'};
setPage(PAGES[h0]?h0:(LEGACY[h0]||(/^s\d+$/.test(h0)?'funil':'funil')));
})();
