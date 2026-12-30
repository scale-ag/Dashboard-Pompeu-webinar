/* Central de KPIs (28/12): globo girando com a origem dos leads + quadros de KPI do funil.
   Usa window.FUNIL_API (funil.js), window.GLOBE_DOTS (globe-dots.js) e o geo do data.js (build: UF pelo DDD / país pelo DDI).
   Não usa o filtro de datas do topo: o período é escolhido nos botões do globo e vale para tudo na aba. */
(function(){
'use strict';
const A=()=>window.FUNIL_API;
/* meta de CPL = faixa (28/12: os leads que compram vêm nessa faixa de CPL) */
const CPL_MIN=6, CPL_MAX=7.5, CPL_SCALE=15;
const ok=v=>v!=null&&isFinite(v);
let F=null;   /* formatadores (vêm do funil.js) */
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- locais ---------- */
const UF={SP:['São Paulo',-46.63,-23.55],RJ:['Rio de Janeiro',-43.2,-22.9],MG:['Minas Gerais',-43.94,-19.92],ES:['Espírito Santo',-40.31,-20.32],
  PR:['Paraná',-49.27,-25.43],SC:['Santa Catarina',-48.55,-27.6],RS:['Rio Grande do Sul',-51.23,-30.03],DF:['Distrito Federal',-47.88,-15.79],
  GO:['Goiás',-49.25,-16.68],MT:['Mato Grosso',-56.1,-15.6],MS:['Mato Grosso do Sul',-54.62,-20.45],BA:['Bahia',-38.5,-12.97],SE:['Sergipe',-37.07,-10.91],
  AL:['Alagoas',-35.73,-9.67],PE:['Pernambuco',-34.88,-8.05],PB:['Paraíba',-34.86,-7.12],RN:['Rio Grande do Norte',-35.21,-5.79],CE:['Ceará',-38.54,-3.72],
  PI:['Piauí',-42.8,-5.09],MA:['Maranhão',-44.3,-2.53],PA:['Pará',-48.5,-1.46],AP:['Amapá',-51.07,0.03],AM:['Amazonas',-60.02,-3.12],RR:['Roraima',-60.67,2.82],
  AC:['Acre',-67.81,-9.97],RO:['Rondônia',-63.9,-8.76],TO:['Tocantins',-48.33,-10.18]};
const CC={PT:['Portugal',-9.14,38.72],IE:['Irlanda',-6.26,53.35],PY:['Paraguai',-57.6,-25.3],UY:['Uruguai',-56.16,-34.9],BO:['Bolívia',-68.15,-16.5],
  AO:['Angola',13.23,-8.84],MZ:['Moçambique',32.57,-25.97],US:['Estados Unidos',-81.4,28.5],GB:['Reino Unido',-0.13,51.5],ES:['Espanha',-3.7,40.4],
  DE:['Alemanha',13.4,52.5],FR:['França',2.35,48.86],IT:['Itália',12.5,41.9],CH:['Suíça',7.45,46.95],NL:['Holanda',4.9,52.37],BE:['Bélgica',4.35,50.85],
  JP:['Japão',139.7,35.7],AU:['Austrália',151.2,-33.87],AR:['Argentina',-58.4,-34.6],CL:['Chile',-70.65,-33.45],CO:['Colômbia',-74.07,4.71],
  PE:['Peru',-77.04,-12.05],MX:['México',-99.13,19.43],NO:['Noruega',10.75,59.91],SE:['Suécia',18.07,59.33],DK:['Dinamarca',12.57,55.68],
  AE:['Emirados Árabes',55.27,25.2],IL:['Israel',34.78,32.08]};
function locInfo(loc){ if(loc[0]==='@'){ const c=CC[loc.slice(1)]; return c?{name:c[0],lon:c[1],lat:c[2],br:false}:null; } const u=UF[loc]; return u?{name:u[0],lon:u[1],lat:u[2],br:true}:null; }

/* ---------- estado ---------- */
const S={per:'hoje', fk:'ter', open:null};
const GEO_KEY={ter:'live',seg:'seg2',s2:'seg2s2',s3:'seg2s3'};

function periods(){
  const a=A(), T=a.TODAY;
  return {hoje:{l:'Hoje',f:T,t:T}, ontem:{l:'Ontem',f:a.addDays(T,-1),t:a.addDays(T,-1)}, '3d':{l:'Últimos 3 dias',s:'3 dias',f:a.addDays(T,-2),t:T},
    sem:{l:'Semana do webinar',s:'Semana WBN',f:a.weekStart(T),t:T}, geral:{l:'Geral',f:a.DMIN,t:T}};
}
const PER_ORDER=['hoje','ontem','3d','sem','geral'];
function rowsIn(f,t){ return A().GRAIN.filter(r=>r.d&&r.d>=f&&r.d<=t); }
function sumP(f,t){ const a=A(), x=a.newB(); rowsIn(f,t).forEach(r=>a.add(x,r)); return a.derive(x); }

/* meta de investimento do período = soma do plano dos dias (hoje = plano replanejado) */
function goalOf(f,t){
  const a=A(), T=a.TODAY; let g=0,m=0,n=0,days=0,d=f;
  while(d<=t&&d<=T){ days++; const w=a.weekOf(d);
    if(w&&w.plan){ const i=a.ndays(w.from,d)-1, o=w.plan[i]; if(o){ let pg=o[0]||0, pm=o[1]||0; if(d===T){ const p=a.planOf(d); if(p){ pg=p.g; pm=p.m; } } g+=pg; m+=pm*a.mf(); n++; } }
    d=a.addDays(d,1); }
  return {g,m,all:g+m,n,days};
}
/* fração do dia já passada (hora da última atualização, em Brasília) */
function dayFrac(){
  const a=A(), D=a.D; if(!D.generatedAt) return 1;
  const br=new Date(new Date(D.generatedAt).getTime()-3*3600e3), ds=br.toISOString().slice(0,10);
  if(ds!==a.TODAY) return 1;
  return Math.min(1,Math.max(0.02,(br.getUTCHours()*60+br.getUTCMinutes())/1440));
}

/* ---------- geo ---------- */
let GEOC={};
function geoIdx(gk){
  if(GEOC[gk]) return GEOC[gk];
  const D=A().D, rows=(D.geo&&D.geo[gk])||[], byKey={};
  rows.forEach(s=>{ const p=String(s).split('|'); if(p.length<6) return; const k=p[0]+'|'+p[1]+'|'+p[2]+'|'+p[3];
    const o=byKey[k]||(byKey[k]={tot:0,loc:{}}); const n=+p[5]||0; o.loc[p[4]]=(o.loc[p[4]]||0)+n; o.tot+=n; });
  return GEOC[gk]=byKey;
}
/* leads e investimento estimado por local no período (gasto de cada anúncio/dia rateado pelos leads de cada local) */
function geoAgg(f,t){
  const a=A(), G=geoIdx(GEO_KEY[S.fk]), spK={}, out={};
  rowsIn(f,t).forEach(r=>{ const k=r.d+'|'+r.p+'|'+r.c+'|'+r.a; spK[k]=(spK[k]||0)+(r.sp||0)*(r.p==='m'?a.mf():1); });
  Object.keys(G).forEach(k=>{ const d=k.slice(0,10); if(d<f||d>t) return; const o=G[k], sp=spK[k]||0;
    Object.keys(o.loc).forEach(l=>{ const x=out[l]||(out[l]={ld:0,sp:0}); x.ld+=o.loc[l]; x.sp+=o.tot?sp*o.loc[l]/o.tot:0; }); });
  return out;
}
/* ROAS e lucro por local estimados com o debriefing: faturamento e gasto de cada criativo rateados pelos leads de cada local na captação */
/* ROAS/lucro por local somando TODOS os debriefings do funil (cada semana com a sua janela de captação) */
function geoDebrief(){
  const a=A(), L=(a.debriefsFor?a.debriefsFor():[a.debriefFor()]).filter(x=>x&&x.capFrom); if(!L.length) return null;
  const out={};
  L.forEach(DB=>{ const G=geoIdx((DB.fk||DB.key)==='ter'?'live':'seg2'), byAd={};
    Object.keys(G).forEach(kk=>{ const p=kk.split('|'); if(p[0]<DB.capFrom||p[0]>DB.capTo) return;
      const ak=p[1]+'|'+a.nkey(a.nameA(+p[3])), o=byAd[ak]||(byAd[ak]={tot:0,loc:{}});
      Object.keys(G[kk].loc).forEach(l=>{ o.loc[l]=(o.loc[l]||0)+G[kk].loc[l]; o.tot+=G[kk].loc[l]; }); });
    (DB.ads||[]).forEach(x=>{ const o=byAd[(x.plat==='Meta'?'m':'g')+'|'+a.nkey(x.full)]; if(!o||!o.tot) return;
      Object.keys(o.loc).forEach(l=>{ const sh=o.loc[l]/o.tot, y=out[l]||(out[l]={fat:0,sp:0,v:0}); y.fat+=(x.fat||0)*sh; y.sp+=(x.invt||0)*sh; y.v+=(x.vendas||0)*sh; }); }); });
  return {DB:L[0],L,out};
}

/* ---------- quadros ---------- */
function cplCls(v){ return !ok(v)?'':v>CPL_MAX?'k-bad':v<CPL_MIN?'k-low':'k-good'; }
/* distância até a faixa: <0 abaixo, 0 dentro, >0 acima */
function cplGap(v){ return !ok(v)?null:v>CPL_MAX?v-CPL_MAX:v<CPL_MIN?v-CPL_MIN:0; }
const FAIXA=()=>F.brl(CPL_MIN)+' a '+F.brl(CPL_MAX);
function gapTxt(v,long){ const g=cplGap(v); if(g==null) return long?'sem leads no período':'-';
  if(g===0) return long?`<b class="k-good">dentro da faixa</b> de ${FAIXA()} · ${F.brl(CPL_MAX-v)} de folga até ${F.brl(CPL_MAX)}`:'✓ na faixa';
  if(g>0) return long?`<b class="k-bad">${F.brl(g)} acima</b> do teto de ${F.brl(CPL_MAX)} (${F.pct1(g/CPL_MAX)} a mais)`:'▲ '+F.brl(g)+' acima';
  return long?`<b class="k-low">${F.brl(-g)} abaixo</b> da faixa de ${FAIXA()}`:'▼ '+F.brl(-g)+' abaixo'; }
function paceTxt(r){ return !ok(r)?['','—']:r>1.1?['k-bad','acima do ritmo']:r>=0.9?['k-good','no ritmo']:['k-warn','abaixo do ritmo']; }
function invState(pk){
  const P=periods()[pk], s=sumP(P.f,P.t), g=goalOf(P.f,P.t), T=A().TODAY;
  let goal=g.all, expect=g.all, weekGoal=null;
  if(P.t>=T&&P.f<=T){ const gt=goalOf(T,T).all; expect=g.all-gt+gt*dayFrac(); }
  if(pk==='sem'){ const w=A().weekOf(T); if(w&&w.goal) weekGoal=w.goal; }
  return {P,real:s.gasto,goal,expect,weekGoal,g,s};
}
function panel(cls,title,badge,body){ return `<section class="kq ${cls||''}"><i class="kq-bar"></i><i class="kq-hatch"></i><div class="kq-t">${title}${badge?` <span class="kq-badge">${badge}</span>`:''}</div>${body}</section>`; }

function cardCPL(){
  const P=periods(), cur=P[S.per], s=sumP(cur.f,cur.t);
  const rows=['hoje','ontem','3d','sem'].filter(k=>k!==S.per).map(k=>{ const x=sumP(P[k].f,P[k].t); return `<div class="kr"><span>${P[k].l}</span><b class="${cplCls(x.cpl)}">${F.brl(x.cpl)}</b></div>`; }).join('');
  return panel('','CPL','meta '+FAIXA(),`
    <div class="kbig ${cplCls(s.cpl)}">${F.brl(s.cpl)}<small>${esc(cur.l)}</small></div>
    <div class="ksub">${gapTxt(s.cpl,true)} · ${F.intf(s.ld)} leads</div>
    <div class="krows">${rows}</div>`);
}
function cardInv(){
  const st=invState(S.per), P=periods();
  const top=st.weekGoal||st.goal, fill=top?st.real/top:null, mark=top?st.expect/top:null, pace=st.expect?st.real/st.expect:null, [pc,pt]=paceTxt(pace);
  const falta=(st.weekGoal||st.goal)-st.real;
  const bar=top?`<div class="kbarw"><div class="kbar"><i style="width:${Math.min(100,(fill||0)*100).toFixed(1)}%"></i><em style="left:${Math.min(100,(mark||0)*100).toFixed(1)}%" title="onde deveria estar agora"></em></div>
      <div class="kbar-l"><span>investido <b>${F.brl0(st.real)}</b> (${F.pct1(fill)})</span><span>${falta>=0?`falta <b>${F.brl0(falta)}</b>`:`passou <b class="k-bad">${F.brl0(-falta)}</b>`}</span><span>meta <b>${F.brl0(top)}</b>${st.weekGoal?' da semana':''}</span></div>
      <div class="kpace ${pc}">● ${pt}${ok(pace)?` · ${F.pct1(pace)} do esperado até agora (${F.brl0(st.expect)})`:''}</div></div>`:'<div class="ksub">sem meta de investimento neste período</div>';
  const rows=PER_ORDER.filter(k=>k!==S.per).map(k=>`<div class="kr"><span>${P[k].l}</span><b>${F.brl(sumP(P[k].f,P[k].t).gasto)}</b></div>`).join('');
  return panel('','Valor investido',A().mf()===1?'c/ imposto':'sem imposto',`
    <div class="kbig">${F.brl(st.real)}<small>${esc(st.P.l)}</small></div>${bar}<div class="krows">${rows}</div>`);
}
function cardMetaCPL(){
  const P=periods(), cur=P[S.per], s=sumP(cur.f,cur.t), g=cplGap(s.cpl);
  const bl=(CPL_MIN/CPL_SCALE*100).toFixed(1), bw=((CPL_MAX-CPL_MIN)/CPL_SCALE*100).toFixed(1);
  const line=k=>{ const x=sumP(P[k].f,P[k].t), v=x.cpl, w=ok(v)?Math.min(100,v/CPL_SCALE*100):0, c=cplCls(v);
    return `<div class="km ${k===S.per?'on':''}"><span class="km-l">${P[k].l}</span><span class="km-b"><u style="left:${bl}%;width:${bw}%"></u><i class="${c}" style="width:${w.toFixed(1)}%"></i></span>
      <span class="km-v ${c}">${F.brl(v)}</span><span class="km-x ${c}">${gapTxt(v,false)}</span></div>`; };
  return panel('','Meta de CPL',FAIXA(),`
    <div class="kbig ${cplCls(s.cpl)}">${g==null?'-':g===0?'Na faixa':(g>0?'+':'−')+F.brl(Math.abs(g))}<small>${g==null?esc(cur.l):(g===0?'CPL '+F.brl(s.cpl):g>0?'acima de '+F.brl(CPL_MAX):'abaixo de '+F.brl(CPL_MIN))+' · '+esc(cur.l)}</small></div>
    <div class="ksub">faixa da meta (área clara da barra) = ${FAIXA()}, onde estão os CPLs dos leads que compram · verde dentro, dourado abaixo de ${F.brl(CPL_MIN)}, vermelho acima</div>
    <div class="kms">${['hoje','ontem','3d','sem'].map(line).join('')}</div>`);
}
function cardMetaInv(){
  const P=periods(), st=invState(S.per), r=st.goal?st.real/st.goal:null;
  const line=k=>{ const x=invState(k), base=x.expect||x.goal, q=base?x.real/base:null, [c,t]=paceTxt(q);
    return `<div class="km ${k===S.per?'on':''}"><span class="km-l">${P[k].l}</span><span class="km-b"><i class="${c}" style="width:${Math.min(100,(q||0)/1.5*100).toFixed(1)}%"></i><em style="left:${(100/1.5).toFixed(1)}%"></em></span>
      <span class="km-v">${F.brl0(x.real)} <small>de ${F.brl0(x.goal)}</small></span><span class="km-x ${c}">${base?t:'sem meta'}</span></div>`; };
  const [pc,pt]=paceTxt(st.expect?st.real/st.expect:null);
  return panel('','Meta de investimento','plano do dia (replanejado)',`
    <div class="kbig ${pc}">${F.pct1(r)}<small>da meta · ${esc(st.P.l)}</small></div>
    <div class="ksub">${st.goal?`${F.brl0(st.real)} de ${F.brl0(st.goal)} · <b class="${pc}">${pt}</b>`:'sem meta de investimento neste período'}</div>
    <div class="kms">${['hoje','ontem','3d','sem'].map(line).join('')}</div>`);
}

/* ROAS do criativo somando todos os debriefings do funil + tendência da última semana */
function debAd(name,x){ const a=A(); if(!a.debHist) return null; const H=a.debHist('a',name,x); if(!H||!H.acc.invt) return null;
  return {roas:H.acc.roas,fat:H.acc.fat,inv:H.acc.invt,trend:H.trend,osc:H.osc,weeks:H.weeks}; }
/* ---------- melhores campanhas / criativos (por CPL) ---------- */
function bestTables(){
  const a=A(), P=periods()[S.per], rows=rowsIn(P.f,P.t), W=periods().sem;
  const minC=S.per==='hoje'||S.per==='ontem'?5:15, minA=S.per==='hoje'||S.per==='ontem'?3:8;
  const camp=a.aggBy(rows,'c'), ent=Object.entries(camp).map(([k,x])=>({k:+k,x,d:a.derive(x)})).filter(e=>e.d.ld>=minC&&e.d.gasto>0).sort((p,q)=>p.d.cpl-q.d.cpl).slice(0,6);
  const badge=(kind,name,x)=>{ const b=a.topBadge(kind,name,x); return b?b.html:''; };
  let left='';
  ent.forEach(e=>{ const cn=a.nameC(e.k);
    left+=`<tr class="lv0"><td class="kt-top">${badge('c',cn,e.x)}</td><td class="kt-n"><em>Campanha</em>${esc(cn)}</td><td>${F.brl0(e.d.gasto)}</td><td>${F.intf(e.d.ld)}</td><td class="${cplCls(e.d.cpl)}">${F.brl(e.d.cpl)}</td></tr>`;
    const rc=rows.filter(r=>r.c===e.k), sets=Object.entries(a.aggBy(rc,'s')).map(([k,x])=>({k:+k,x,d:a.derive(x)})).filter(s=>s.d.ld>=minA&&s.d.gasto>0).sort((p,q)=>p.d.cpl-q.d.cpl).slice(0,2);
    sets.forEach(s=>{ left+=`<tr class="lv1"><td></td><td class="kt-n"><em>Conjunto</em>${esc(a.nameS(s.k))}</td><td>${F.brl0(s.d.gasto)}</td><td>${F.intf(s.d.ld)}</td><td class="${cplCls(s.d.cpl)}">${F.brl(s.d.cpl)}</td></tr>`;
      const ads=Object.entries(a.aggBy(rc.filter(r=>r.s===s.k),'a')).map(([k,x])=>({k:+k,x,d:a.derive(x)})).filter(z=>z.d.ld>=2&&z.d.gasto>0).sort((p,q)=>p.d.cpl-q.d.cpl).slice(0,1);
      ads.forEach(z=>{ const an=a.nameA(z.k); left+=`<tr class="lv2"><td class="kt-top">${badge('a',an,z.x)}</td><td class="kt-n"><em>Criativo</em>${esc(an)}</td><td>${F.brl0(z.d.gasto)}</td><td>${F.intf(z.d.ld)}</td><td class="${cplCls(z.d.cpl)}">${F.brl(z.d.cpl)}</td></tr>`; }); }); });
  /* criativos isolados */
  const wk=rowsIn(W.f,W.t), wkA=a.aggBy(wk,'a');
  const ads=Object.entries(a.aggBy(rows,'a')).map(([k,x])=>({k:+k,x,d:a.derive(x)})).filter(e=>e.d.ld>=minA&&e.d.gasto>0&&!/^\(sem/.test(a.nameA(e.k))).sort((p,q)=>p.d.cpl-q.d.cpl).slice(0,10);
  let right='';
  ads.forEach(e=>{ const an=a.nameA(e.k), b=a.topBadge('a',an,e.x);
    const byC=Object.entries(a.aggBy(rows.filter(r=>r.a===e.k),'c')).map(([k,x])=>({k:+k,d:a.derive(x)})).filter(c=>c.d.ld>=2).sort((p,q)=>p.d.cpl-q.d.cpl);
    const bc=byC[0], wa=wkA[String(e.k)]?a.derive(wkA[String(e.k)]):null;
    const dr=debAd(an,e.x), rc=!dr?'':dr.roas>1.2?'k-good':dr.roas<0.8?'k-bad':'k-warn';
    right+=`<tr><td class="kt-top">${b?b.html:''}</td><td class="kt-n">${esc(an)}${bc?`<small>Melhor campanha: ${esc(a.nameC(bc.k))} · CPL ${F.brl(bc.d.cpl)}${byC.length>1?` · em ${byC.length} campanhas`:''}</small>`:''}</td>
      <td class="${rc}" title="${dr?'Somando os debriefings: '+F.brl0(dr.fat)+' de faturamento com '+F.brl0(dr.inv)+' investidos · '+dr.weeks.map(w=>w.DB.tab+': '+(w.roas!=null?F.nf2.format(w.roas)+'x':'sem gasto')).join(' · ')+(dr.osc?' · oscila entre as semanas':''):'criativo não aparece nos debriefings'}">${dr?F.nf2.format(dr.roas)+'x'+(dr.trend>0?' <b class="k-good">▲</b>':dr.trend<0?' <b class="k-bad">▼</b>':''):'-'}</td><td class="${cplCls(e.d.cpl)}">${F.brl(e.d.cpl)}</td><td>${F.intf(e.d.ld)}</td><td>${wa?F.brl0(wa.gasto):'-'}</td></tr>`; });
  const DB=a.debriefFor();
  return `<section class="kq kq-wide"><i class="kq-bar"></i><i class="kq-hatch"></i>
    <div class="kq-t">Melhores campanhas · conjuntos · criativos <span class="kq-badge">por CPL · ${esc(P.l)}</span>${perBtns('kb')}</div>
    <div class="kbest">
      <div><h4>Melhores campanhas e seus conjuntos e criativos</h4><div class="kt-w"><table class="kt"><thead><tr><th>TOP</th><th class="kt-n">Campanha › conjunto › criativo</th><th>Gasto</th><th>Leads</th><th>CPL</th></tr></thead><tbody>${left||'<tr><td colspan="5" class="kt-e">Sem volume suficiente no período</td></tr>'}</tbody></table></div></div>
      <div><h4>Melhores criativos isolados</h4><div class="kt-w"><table class="kt"><thead><tr><th>TOP</th><th class="kt-n">Criativo · melhor campanha</th><th title="ROAS somando todos os debriefings do funil · ▲/▼ = subiu/caiu na última semana">ROAS deb.</th><th>CPL</th><th>Leads</th><th>Invest. semana WBN</th></tr></thead><tbody>${right||'<tr><td colspan="6" class="kt-e">Sem volume suficiente no período</td></tr>'}</tbody></table></div></div>
    </div>
    <p class="kfoot">Ordenado pelo menor CPL (mínimo de ${minC} leads por campanha e ${minA} por criativo). TOP = ROAS somando todos os debriefings do funil: 🏆 acima de 1,2x, foice = muito gasto e pouco retorno. Embaixo do ícone: ROAS acumulado e ▲/▼ se subiu ou caiu na última semana.</p>
  </section>`;
}
function perBtns(id){ const P=periods(); return `<span class="kper" data-g="${id}">${PER_ORDER.map(k=>`<button class="${k===S.per?'on':''}" data-p="${k}">${esc(P[k].s||P[k].l)}</button>`).join('')}</span>`; }

/* ---------- globo ---------- */
const GL={cv:null,ctx:null,lon0:-48,lat0:-14,zoom:1,auto:true,drag:null,raf:0,pts:[],hit:[],t0:0,resumeAt:0,pinch:null};
function proj(lon,lat,R,cx,cy){
  const l=(lon-GL.lon0)*Math.PI/180, p=lat*Math.PI/180, p0=GL.lat0*Math.PI/180;
  const cosc=Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(l);
  return {x:cx+R*Math.cos(p)*Math.sin(l), y:cy-R*(Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(l)), v:cosc};
}
function globePoints(){
  const P=periods()[S.per], g=geoAgg(P.f,P.t);
  GL.pts=Object.entries(g).map(([loc,x])=>{ const i=locInfo(loc); return i?Object.assign({loc,ld:x.ld,sp:x.sp},i):null; }).filter(Boolean).sort((p,q)=>q.ld-p.ld);
}
function drawGlobe(ts){
  const cv=GL.cv; if(!cv||!cv.isConnected){ GL.raf=0; return; }
  const ctx=GL.ctx, dpr=window.devicePixelRatio||1, W=cv.clientWidth, H=cv.clientHeight;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){ cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); }
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H);
  const dt=GL.t0?Math.min(64,ts-GL.t0):16; GL.t0=ts;
  if(GL.auto&&!GL.drag&&!S.open&&ts>GL.resumeAt) GL.lon0=(GL.lon0-dt*0.006)%360;
  const cx=W/2, cy=H/2, R=Math.min(W,H)*0.42*GL.zoom;
  /* halo + esfera */
  let gr=ctx.createRadialGradient(cx,cy,R*0.9,cx,cy,R*1.25); gr.addColorStop(0,'rgba(56,140,255,.35)'); gr.addColorStop(1,'rgba(56,140,255,0)');
  ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(cx,cy,R*1.25,0,7); ctx.fill();
  gr=ctx.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R); gr.addColorStop(0,'#1d4f8f'); gr.addColorStop(.6,'#0f2b55'); gr.addColorStop(1,'#081a36');
  ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill();
  /* órbitas decorativas */
  ctx.save(); ctx.strokeStyle='rgba(90,160,255,.22)'; ctx.lineWidth=1;
  [[1.18,.32,-.5],[1.12,.95,.35],[1.25,.18,.1]].forEach(([k,e,rot],i)=>{ ctx.beginPath(); ctx.ellipse(cx,cy,R*k,R*k*e,rot+ts*0.00004*(i%2?1:-1),0,7); ctx.stroke(); });
  ctx.restore();
  /* graticule */
  ctx.lineWidth=.6; ctx.strokeStyle='rgba(120,180,255,.18)';
  const seg=(pts)=>{ ctx.beginPath(); let on=false; pts.forEach(q=>{ if(q.v>0){ if(on) ctx.lineTo(q.x,q.y); else ctx.moveTo(q.x,q.y); on=true; } else on=false; }); ctx.stroke(); };
  for(let lon=-180;lon<180;lon+=30){ const a=[]; for(let lat=-90;lat<=90;lat+=4) a.push(proj(lon,lat,R,cx,cy)); seg(a); }
  for(let lat=-60;lat<=60;lat+=30){ const a=[]; for(let lon=-180;lon<=180;lon+=4) a.push(proj(lon,lat,R,cx,cy)); seg(a); }
  /* terra em pontos */
  const DOTS=window.GLOBE_DOTS||[], ds=Math.max(1.6,1.7*Math.sqrt(GL.zoom));
  for(let i=0;i<DOTS.length;i+=2){ const q=proj(DOTS[i],DOTS[i+1],R,cx,cy); if(q.v<=0) continue;
    ctx.fillStyle=`rgba(120,185,255,${(0.35+0.6*q.v).toFixed(3)})`; ctx.fillRect(q.x-ds/2,q.y-ds/2,ds,ds); }
  /* borda */
  ctx.strokeStyle='rgba(110,180,255,.75)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke();
  /* pontos de leads */
  const mx=GL.pts.length?GL.pts[0].ld:1; GL.hit=[];
  GL.pts.forEach(p=>{ const q=proj(p.lon,p.lat,R,cx,cy); if(q.v<=0.02) return;
    const r=3+9*Math.sqrt(p.ld/mx)*Math.sqrt(GL.zoom), pulse=(((ts/1400+p.lon/37)%1)+1)%1;
    ctx.strokeStyle=`rgba(255,196,64,${(0.6*(1-pulse)*q.v).toFixed(3)})`; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(q.x,q.y,r+pulse*14,0,7); ctx.stroke();
    const g2=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,r*2.2); g2.addColorStop(0,`rgba(255,210,90,${(0.95*q.v).toFixed(3)})`); g2.addColorStop(.45,`rgba(255,170,40,${(0.45*q.v).toFixed(3)})`); g2.addColorStop(1,'rgba(255,170,40,0)');
    ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(q.x,q.y,r*2.2,0,7); ctx.fill();
    ctx.fillStyle=S.open===p.loc?'#fff':'#ffd25a'; ctx.beginPath(); ctx.arc(q.x,q.y,Math.max(2,r*.45),0,7); ctx.fill();
    if(r>6||S.open===p.loc){ ctx.fillStyle='rgba(220,235,255,.9)'; ctx.font='600 11px system-ui,sans-serif'; ctx.fillText(p.loc[0]==='@'?p.loc.slice(1):p.loc,q.x+r+3,q.y-r); }
    GL.hit.push({p,x:q.x,y:q.y,r:Math.max(9,r+4)}); });
  linkPanel(R,cx,cy);
  GL.raf=requestAnimationFrame(drawGlobe);
}
/* linha "tech" do ponto até o quadro do local */
function linkPanel(R,cx,cy){
  const svg=document.getElementById('kLink'), pn=document.getElementById('kGeoPanel'); if(!svg||!pn) return;
  if(!S.open){ svg.innerHTML=''; pn.hidden=true; return; }
  const p=GL.pts.find(x=>x.loc===S.open); if(!p){ svg.innerHTML=''; return; }
  const q=proj(p.lon,p.lat,R,cx,cy), box=GL.cv.parentElement, bw=box.clientWidth;
  const side=q.x<bw/2?1:-1, px=side>0?Math.min(bw-pn.offsetWidth-8,q.x+70):Math.max(8,q.x-70-pn.offsetWidth), py=Math.max(8,Math.min(box.clientHeight-pn.offsetHeight-8,q.y-pn.offsetHeight/2-30));
  pn.style.left=px+'px'; pn.style.top=py+'px';
  const ex=side>0?px:px+pn.offsetWidth, ey=py+22, kx=q.x+side*26, ky=ey;
  const vis=q.v>0?1:.25;
  svg.innerHTML=`<polyline points="${q.x},${q.y} ${kx},${ky} ${ex},${ey}" fill="none" stroke="rgba(120,190,255,${.9*vis})" stroke-width="1.4" stroke-dasharray="5 3"/>
    <circle cx="${q.x}" cy="${q.y}" r="7" fill="none" stroke="rgba(255,210,90,${vis})" stroke-width="1.4"/><circle cx="${ex}" cy="${ey}" r="3" fill="rgba(120,190,255,${vis})"/>
    <rect x="${kx-3}" y="${ky-3}" width="6" height="6" fill="rgba(120,190,255,${vis})"/>`;
}
function openGeo(loc){
  S.open=loc; const pn=document.getElementById('kGeoPanel'); if(!pn) return;
  const p=GL.pts.find(x=>x.loc===loc); if(!p){ S.open=null; pn.hidden=true; return; }
  const P=periods()[S.per], dbr=geoDebrief(), x=dbr&&dbr.out[loc];
  const roas=x&&x.sp?x.fat/x.sp:null, luc=x?x.fat-x.sp:null;
  pn.innerHTML=`<i class="kq-bar"></i><button class="kg-x" title="Fechar">✕</button>
    <div class="kg-t">${esc(p.name)} <small>${p.br?'Brasil':'exterior'} · ${esc(P.l)}</small></div>
    <div class="kg-g"><div><span>Leads</span><b>${F.intf(p.ld)}</b></div><div><span>Investido*</span><b>${F.brl0(p.sp)}</b></div>
      <div><span>CPL*</span><b class="${cplCls(p.ld?p.sp/p.ld:null)}">${F.brl(p.ld?p.sp/p.ld:null)}</b></div>
      <div><span>ROAS debriefing</span><b class="${!ok(roas)?'':roas>=1.2?'k-good':roas>=0.8?'k-warn':'k-bad'}">${ok(roas)?F.nf2.format(roas)+'x':'-'}</b></div>
      <div class="kg-w"><span>Lucro no debriefing</span><b class="${!ok(luc)?'':luc>=0?'k-good':'k-bad'}">${ok(luc)?F.brl0(luc):'-'}</b>${x?`<small>${F.brl0(x.fat)} de faturamento · ~${F.nf2.format(x.v)} vendas</small>`:''}</div></div>
    <p class="kg-n">* Investimento estimado: o gasto de cada anúncio no dia é dividido pelos leads de cada local (o Meta e o Google não separam gasto por estado). ROAS e lucro: faturamento e gasto de cada criativo somando os debriefings do funil${dbr?' ('+dbr.L.map(x=>esc(x.tab)).join(', ')+')':''}, divididos pelos leads de cada local na captação.</p>`;
  pn.hidden=false;
  pn.querySelector('.kg-x').addEventListener('click',()=>{ S.open=null; pn.hidden=true; GL.resumeAt=performance.now()+800; });
}
function bindGlobe(cv){
  GL.cv=cv; GL.ctx=cv.getContext('2d');
  const pos=e=>{ const b=cv.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top]; };
  cv.addEventListener('pointerdown',e=>{ if(e.pointerType==='touch'&&GL.pinch) return; GL.drag={x:e.clientX,y:e.clientY,lon:GL.lon0,lat:GL.lat0,moved:false}; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove',e=>{ const d=GL.drag; if(!d||GL.pinch) { const [x,y]=pos(e); cv.style.cursor=GL.hit.some(h=>Math.hypot(h.x-x,h.y-y)<h.r)?'pointer':'grab'; return; }
    const dx=e.clientX-d.x, dy=e.clientY-d.y; if(Math.abs(dx)+Math.abs(dy)>4) d.moved=true;
    GL.lon0=d.lon-dx*0.35/GL.zoom; GL.lat0=Math.max(-70,Math.min(70,d.lat-dy*0.35/GL.zoom)); });
  cv.addEventListener('pointerup',e=>{ const d=GL.drag; GL.drag=null; GL.resumeAt=performance.now()+2500; if(d&&!d.moved){ const [x,y]=pos(e);
    const h=GL.hit.filter(h=>Math.hypot(h.x-x,h.y-y)<h.r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
    if(h) openGeo(h.p.loc); } });
  /* zoom: Cmd/Ctrl + rolar (Mac), pinça no trackpad (vem como ctrl+wheel), pinça com 2 dedos no iPad */
  cv.addEventListener('wheel',e=>{ if(!(e.metaKey||e.ctrlKey)) return; e.preventDefault(); GL.zoom=Math.max(.6,Math.min(4,GL.zoom*Math.exp(-e.deltaY*0.0025))); },{passive:false});
  cv.addEventListener('touchstart',e=>{ if(e.touches.length===2){ const [a,b]=e.touches; GL.pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:GL.zoom}; GL.drag=null; } },{passive:true});
  cv.addEventListener('touchmove',e=>{ if(GL.pinch&&e.touches.length===2){ e.preventDefault(); const [a,b]=e.touches; GL.zoom=Math.max(.6,Math.min(4,GL.pinch.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/GL.pinch.d)); } },{passive:false});
  cv.addEventListener('touchend',e=>{ if(e.touches.length<2) GL.pinch=null; });
  cv.addEventListener('gesturestart',e=>{ e.preventDefault(); GL.pinch={d:1,z:GL.zoom}; });
  cv.addEventListener('gesturechange',e=>{ e.preventDefault(); if(GL.pinch) GL.zoom=Math.max(.6,Math.min(4,GL.pinch.z*e.scale)); });
  cv.addEventListener('gestureend',()=>{ GL.pinch=null; });
  cv.addEventListener('dblclick',()=>{ GL.zoom=1; });
  if(!GL.raf) GL.raf=requestAnimationFrame(drawGlobe);
}
function globeLegend(){
  const br=GL.pts.filter(p=>p.br), ex=GL.pts.filter(p=>!p.br), tot=GL.pts.reduce((s,p)=>s+p.ld,0);
  return br.slice(0,6).map(p=>`<span><i></i>${p.loc} <b>${F.intf(p.ld)}</b></span>`).join('')+
    `<span class="kl-s">Brasil <b>${F.intf(br.reduce((s,p)=>s+p.ld,0))}</b> · Exterior <b>${F.intf(ex.reduce((s,p)=>s+p.ld,0))}</b>${tot?'':' · sem leads com WhatsApp no período'}</span>`;
}

/* ---------- render ---------- */
function render(root){
  if(!root) return; F=A().fmt;
  const a=A(); S.fk=window.KPI_FK||a.FK||'ter';
  const P=periods(), cur=P[S.per];
  globePoints();
  const fkBtn=(k,l)=>`<button class="${S.fk===k?'on':''}" data-fk="${k}">${l}</button>`;
  root.innerHTML=`<div class="kpi">
    <div class="khead"><div><h2>Central de KPIs</h2><p>Hoje = ${a.brdate(a.TODAY)} · o período escolhido nos botões do globo vira o número grande dos quadros · não usa o filtro de datas do topo · custos seguem o toggle de imposto · clique num ponto do globo para ver o local · zoom: ⌘ Cmd + rolar o mouse, ou pinça com 2 dedos no iPad (duplo clique volta ao normal)</p></div>
      <span class="kper kfk">${fkBtn('ter','Funil Terça')}${fkBtn('s3','Segunda S3')}${fkBtn('s2','Segunda S2')}${fkBtn('seg','Segunda geral')}</span></div>
    <div class="kgrid">
      <div class="kcol">${cardCPL()}${cardMetaCPL()}</div>
      <div class="kglobe-w"><div class="kglobe-h">Leads por local ${perBtns('kg')}</div>
        <div class="kglobe"><canvas id="kGlobe"></canvas><svg id="kLink"></svg><div class="kq kgeo" id="kGeoPanel" hidden></div></div>
        <div class="klegend">${globeLegend()}</div></div>
      <div class="kcol">${cardInv()}${cardMetaInv()}</div>
    </div>
    ${bestTables()}
  </div>`;
  root.querySelectorAll('.kper:not(.kfk) [data-p]').forEach(b=>b.addEventListener('click',()=>{ S.per=b.dataset.p; const keep=S.open; render(root); if(keep&&GL.pts.find(x=>x.loc===keep)) openGeo(keep); else S.open=null; }));
  root.querySelectorAll('.kfk [data-fk]').forEach(b=>b.addEventListener('click',()=>{ window.KPI_FK=b.dataset.fk; A().setFunnel(b.dataset.fk); S.open=null; render(root); }));
  GL.raf&&cancelAnimationFrame(GL.raf); GL.raf=0; GL.t0=0;
  bindGlobe(document.getElementById('kGlobe'));
}
window.KPI_RENDER=render;
window.KPI_GL=GL;
window.KPI_STOP=()=>{ if(GL.raf) cancelAnimationFrame(GL.raf); GL.raf=0; };
})();
