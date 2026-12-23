/* Aba Debriefing (23/12): qual campanha e qual criativo de cada canal trouxe mais ROAS no webinar de terça.
   Dados = window.DEBRIEF (debrief-data.js), snapshot agregado do debriefing enviado pelo cliente. */
(function(){
'use strict';
const nf0=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0});
const nf2=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const ok=v=>v!=null&&isFinite(v);
const brl=v=>!ok(v)?'-':'R$ '+nf2.format(v), brl0=v=>!ok(v)?'-':'R$ '+nf0.format(v);
const int=v=>!ok(v)?'-':nf0.format(v), pct=v=>!ok(v)?'-':nf2.format(v*100)+'%';
const rx=v=>!ok(v)?'-':nf2.format(v)+'x';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MIN_INV=300;   /* abaixo disso o ROAS é sorte de 1 venda: fica fora do ranking */

function rcls(r){ return !ok(r)?'':r>=1.5?'r-top':r>=1?'r-ok':r>=0.7?'r-mid':'r-bad'; }
function rbadge(r){ return `<span class="db-roas ${rcls(r)}">${rx(r)}</span>`; }
function shortCamp(n){ return String(n||'').replace(/^WBN-DIARIO_2026_E0-ONG_ALL_P4-FRIO_YT_/,'').replace(/_40_ANOS_?/,' · ').replace(/_/g,' '); }

function rankTable(list,kind,n){
  const rows=list.slice(0,n).map((x,i)=>`<tr>
    <td class="db-i">${i+1}</td>
    <td class="db-n" title="${esc(x.full||x.nome)}">${esc(kind==='c'?shortCamp(x.nome):x.nome)}${x.ncamp>1?` <small>(${x.ncamp} campanhas)</small>`:''}</td>
    <td>${brl0(x.invt)}</td><td>${int(x.leads)}</td><td>${brl(x.cpl)}</td><td>${int(x.vendas)}${x.vendas>0&&x.vendas<5?' <span class="db-few" title="Poucas vendas: o ROAS pode mudar muito com 1 venda a mais ou a menos">⚠</span>':''}</td><td>${pct(x.conv)}</td><td>${brl0(x.fat)}</td><td>${rbadge(x.roas)}</td></tr>`).join('');
  return `<div class="db-tw"><table class="db-t"><thead><tr><th></th><th class="db-n">${kind==='c'?'Campanha':'Criativo'}</th><th>Invest.</th><th>Leads</th><th>CPL</th><th>Vendas</th><th>Lead→venda</th><th>Faturamento</th><th>ROAS</th></tr></thead><tbody>${rows||'<tr><td colspan="9">Sem dados</td></tr>'}</tbody></table></div>`;
}

function channel(plat,color){
  const DB=window.DEBRIEF, T=DB.tot[plat]||{};
  const byRoas=(a,b)=>(b.roas||0)-(a.roas||0)||(b.fat||0)-(a.fat||0);
  const camps=DB.camps.filter(x=>x.plat===plat&&x.invt>=MIN_INV).sort(byRoas);
  const ads=DB.ads.filter(x=>x.plat===plat&&x.invt>=MIN_INV).sort(byRoas);
  const allC=DB.camps.filter(x=>x.plat===plat&&x.invt>0), allA=DB.ads.filter(x=>x.plat===plat&&x.invt>0);
  const bestC=camps[0], bestA=ads[0];
  const k=(l,v,s)=>`<div class="db-k"><div class="db-kl">${l}</div><div class="db-kv">${v}</div>${s?`<div class="db-ks">${s}</div>`:''}</div>`;
  return `<section class="db-ch" style="--pc:${color}">
    <h3><span class="dot" style="background:${color}"></span>${plat} Ads</h3>
    <div class="db-kr">${k('Investimento',brl0(T.invt))}${k('Leads',int(T.leads),'CPL '+brl(T.cpl))}${k('Vendas',int(T.vendas),'lead→venda '+pct(T.conv))}${k('Faturamento',brl0(T.fat))}${k('ROAS',rbadge(T.roas),'CPA '+brl0(T.cpa))}</div>
    <div class="db-win">
      <div class="db-w"><div class="db-wl">🏆 Campanha com maior ROAS</div><div class="db-wn" title="${esc(bestC&&bestC.full)}">${bestC?esc(shortCamp(bestC.nome)):'-'}</div><div class="db-ws">${bestC?`${rbadge(bestC.roas)} · ${int(bestC.vendas)} vendas${bestC.vendas<5?' (poucas, confirme no próximo)':''} · ${brl0(bestC.invt)} investidos · CPL ${brl(bestC.cpl)}`:''}</div></div>
      <div class="db-w"><div class="db-wl">🏆 Criativo com maior ROAS</div><div class="db-wn" title="${esc(bestA&&bestA.full)}">${bestA?esc(bestA.nome):'-'}</div><div class="db-ws">${bestA?`${rbadge(bestA.roas)} · ${int(bestA.vendas)} vendas${bestA.vendas<5?' (poucas, confirme no próximo)':''} · ${brl0(bestA.invt)} investidos · CPL ${brl(bestA.cpl)}`:''}</div></div>
    </div>
    <h4>Campanhas por ROAS <small>(com pelo menos ${brl0(MIN_INV)} investidos)</small></h4>${rankTable(camps,'c',6)}
    <h4>Criativos por ROAS <small>(com pelo menos ${brl0(MIN_INV)} investidos)</small></h4>${rankTable(ads,'a',6)}
    <details class="db-all"><summary>Ver todas as campanhas (${allC.length}) e criativos (${allA.length}) do ${plat}</summary>
      ${rankTable(allC.slice().sort(byRoas),'c',999)}${rankTable(allA.slice().sort(byRoas),'a',999)}</details>
  </section>`;
}

const INSIGHTS=`
<div class="db-ins">
  <div class="db-ic db-key"><b>O ponto principal:</b> lead barato não é lead que compra. O Meta trouxe leads a <b>R$ 4,27</b>, mas só <b>0,6%</b> compraram (ROAS 0,63x). O Google custou <b>R$ 7,59</b> por lead, mas <b>2,0%</b> compraram (ROAS 1,07x). Cada lead do Google vale cerca de 3x um lead do Meta. Para escalar barato, o caminho é baixar o CPL <b>dos criativos que já vendem</b>, e não colocar verba em criativo de CPL baixo que não vende.</div>
  <div class="db-cols">
    <div class="db-ic"><h5><span class="dot" style="background:var(--goog,#4285f4)"></span>Google: o que fazer</h5><ol>
      <li><b>Escalar o AD 393 (h1 imposto de renda terça 20h).</b> Fez 102 vendas e ROAS 1,66x com R$ 27 mil, e é o criativo que sustenta o canal. Leve ele para as campanhas que hoje rodam o AD_NOVO_NUBANK_V1.</li>
      <li><b>Cortar ou reduzir o AD_NOVO_NUBANK_V1.</b> Levou R$ 52 mil (o maior gasto) e fez ROAS 0,75x. Passar metade dessa verba (uns R$ 26 mil) para o AD 393 pode render perto de R$ 20 mil a mais de faturamento por semana, se o ROAS dele se segurar com mais verba. Ao escalar ele costuma cair um pouco.</li>
      <li><b>Priorizar a campanha 19-10 TOP_ADS_CA01</b> (ROAS 1,33x, 82 vendas). A 06-11 V3 (0,91x) e a 08-12 LP_31 (0,68x) gastaram R$ 34 mil juntas com retorno pior. Mova verba delas para a 19-10 e para a 16-12 TOP_ADS_16DEZ_Y (1,32x).</li>
      <li><b>Testar mais o AD 726 (natal aula única 500 a 1000 por mês) e o AD 456 (500 1000 IR).</b> O 726 teve CPL R$ 5,17 e ROAS 2,37x, mas com só R$ 372 investidos, então suba aos poucos. O 456 converte 3,25% dos leads, e o CPL de R$ 10 é o que falta baixar: teste ele na LP26, que é onde o AD 393 roda.</li>
    </ol></div>
    <div class="db-ic"><h5><span class="dot" style="background:var(--meta,#a855f7)"></span>Meta: o que fazer</h5><ol>
      <li><b>Escalar o AD 710 e o AD 709 (por isso brasileiro não vai pra frente 2, sem e com tarja).</b> São os únicos do Meta acima de 2x (2,86x e 2,31x), com CPL de R$ 4,80 e conversão de 2 a 2,6%, igual ao Google. Monte uma campanha só com eles e faça novas variações desse mesmo roteiro.</li>
      <li><b>Pausar os criativos de lead barato que não vendem:</b> AD 706 (R$ 5,6 mil, 0,32x), AD 452 (0,42x), AD 686 (0,49x) e AD 705 (0,52x). Juntos levaram R$ 16,8 mil, quase 60% do Meta, e trouxeram 18 vendas.</li>
      <li><b>Manter o AD 457 e o AD 679</b> (hook 457, cerca de 1x) como base, sem escalar.</li>
      <li><b>Testar o roteiro do AD 393 do Google no Meta.</b> A mensagem "imposto de renda, terça 20h" é a que mais vende no Google e ainda não roda no Meta. Ela pode trazer o lead mais qualificado que falta lá.</li>
    </ol></div>
  </div>
  <div class="db-ic"><h5>Como escalar sem perder o CPL</h5><ul>
    <li>Suba a verba dos vencedores em <b>20 a 30% por dia</b>, e não de uma vez. Isso evita reiniciar o aprendizado e explodir o CPL.</li>
    <li>Para escalar, olhe <b>custo por venda (CPA)</b> e ROAS, não só o CPL. Hoje o CPA do Google é R$ 382 e o do Meta é R$ 690.</li>
    <li>Vários vencedores têm poucas vendas (o AD 710 tem 4, o AD 726 tem 2). Escale e confira de novo no próximo debriefing antes de colocar a maior parte da verba neles.</li>
    <li>Crie variações dos dois roteiros campeões ("imposto de renda terça 20h" e "brasileiro não vai pra frente 2"): novos hooks, versões com e sem tarja e outros formatos. Assim a mensagem que vende ganha volume com CPL baixo.</li>
  </ul></div>
</div>`;

function render(el){
  const DB=window.DEBRIEF; if(!DB){ el.innerHTML='<div class="banner">Sem dados de debriefing.</div>'; return; }
  const G=DB.geral, T=DB.tot.Todos||{};
  el.innerHTML=`<div class="db">
    <div class="db-hd"><div><h2>Debriefing · ${esc(DB.titulo)}</h2>
      <p>${esc(DB.captacao)}<br>${esc(DB.vendas)}</p></div></div>
    <div class="db-kr db-top">
      <div class="db-k"><div class="db-kl">Investimento (mídia)</div><div class="db-kv">${brl0(T.invt)}</div><div class="db-ks">Meta c/ imposto</div></div>
      <div class="db-k"><div class="db-kl">Faturamento do pago</div><div class="db-kv">${brl0(T.fat)}</div><div class="db-ks">${int(T.vendas)} vendas atribuídas a anúncio</div></div>
      <div class="db-k"><div class="db-kl">ROAS do pago</div><div class="db-kv">${rbadge(T.roas)}</div><div class="db-ks">1x = empate</div></div>
      <div class="db-k"><div class="db-kl">CPL · CPA</div><div class="db-kv">${brl(T.cpl)}</div><div class="db-ks">custo por venda ${brl0(T.cpa)}</div></div>
    </div>
    <p class="db-leg"><b>ROAS</b> = faturamento líquido ÷ investimento. <span class="db-roas r-top">≥ 1,5x</span> ótimo · <span class="db-roas r-ok">1 a 1,5x</span> pagou · <span class="db-roas r-mid">0,7 a 1x</span> quase · <span class="db-roas r-bad">&lt; 0,7x</span> prejuízo</p>
    <h2 class="sec-title">Insights para escalar com CPL barato</h2>
    ${INSIGHTS}
    <h2 class="sec-title">Ranking por canal</h2>
    <div class="db-chs">${channel('Google','var(--goog,#4285f4)')}${channel('Meta','var(--meta,#a855f7)')}</div>
    <p class="db-src">Fonte: ${esc(DB.fonte)}. Snapshot: só atualiza quando chegar um debriefing novo.</p>
  </div>`;
}
window.DEBRIEF_RENDER=render;
})();
