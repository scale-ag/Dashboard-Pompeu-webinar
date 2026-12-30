/* Aba Debriefing (23/12; terça trocada pelo debriefing de 29/12 em 30/12): qual campanha e qual criativo de cada canal trouxe mais ROAS no webinar de terça.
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
let MIN_INV=300;   /* abaixo disso o ROAS é sorte de 1 venda: fica fora do ranking (por debriefing: minInv) */
let CUR=0;

function rcls(r){ return !ok(r)?'':r>=1.5?'r-top':r>=1?'r-ok':r>=0.7?'r-mid':'r-bad'; }
function rbadge(r){ return `<span class="db-roas ${rcls(r)}">${rx(r)}</span>`; }
function shortCamp(n){ return String(n||'').replace(/^WBN-DIARIO_2026_E0-ONG_ALL_P4-FRIO_YT_/,'').replace(/^WBN-DIARIO \| E2-CAP \| P2-FRIO \| LEAD \| ABO \| [0-9-]+ \| /,'').replace(/_40_ANOS_?/,' · ').replace(/_/g,' '); }

function rankTable(list,kind,n){
  const rows=list.slice(0,n).map((x,i)=>`<tr>
    <td class="db-i">${i+1}</td>
    <td class="db-n" title="${esc(x.full||x.nome)}">${esc(kind==='c'?shortCamp(x.nome):x.nome)}${x.ncamp>1?` <small>(${x.ncamp} campanhas)</small>`:''}</td>
    <td>${brl0(x.invt)}</td><td>${int(x.leads)}</td><td>${brl(x.cpl)}</td><td>${int(x.vendas)}${x.vendas>0&&x.vendas<5?' <span class="db-few" title="Poucas vendas: o ROAS pode mudar muito com 1 venda a mais ou a menos">⚠</span>':''}</td><td>${pct(x.conv)}</td><td>${brl0(x.fat)}</td><td>${rbadge(x.roas)}</td></tr>`).join('');
  return `<div class="db-tw"><table class="db-t"><thead><tr><th></th><th class="db-n">${kind==='c'?'Campanha':'Criativo'}</th><th>Invest.</th><th>Leads</th><th>CPL</th><th>Vendas</th><th>Lead→venda</th><th>Faturamento</th><th>ROAS</th></tr></thead><tbody>${rows||'<tr><td colspan="9">Sem dados</td></tr>'}</tbody></table></div>`;
}

function channel(DB,plat,color){
  const T=DB.tot[plat]||{};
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

const INSIGHTS={};
INSIGHTS.ter=`
<div class="db-ins">
  <div class="db-ic db-key"><b>O ponto principal:</b> o webinar de 29/12 pagou a mídia. O pago fez <b>1,24x</b> (R$ 131 mil de faturamento com R$ 106 mil investidos, 308 vendas, CPA de R$ 343), contra 0,99x na semana anterior. O <b>Google segue sendo o motor</b>: fez 1,30x, 273 vendas e 2,3% dos leads compraram. O <b>Meta melhorou</b> (de 0,65x para 0,89x), mas ainda não se paga. A regra continua a mesma: lead barato só vale se compra. O CPL do Meta é R$ 5,88 e o do Google é R$ 7,61, mas o lead do Google converte 1,7x mais.</div>
  <div class="db-cols">
    <div class="db-ic"><h5><span class="dot" style="background:var(--goog,#4285f4)"></span>Google: o que fazer</h5><ol>
      <li><b>Manter o AD 393 (h1 imposto de renda terça 20h) como base.</b> Levou R$ 41 mil, fez 125 vendas e 1,43x. É o criativo que mais fatura na dash inteira.</li>
      <li><b>Não cortar mais o AD_NOVO_NUBANK_V1.</b> Na semana passada ele fez 0,79x, nesta fez <b>1,29x</b> com R$ 32 mil e 103 vendas. Os dois juntos (393 + Nubank) são 81% do Google e os dois se pagaram. Mantenha a divisão atual.</li>
      <li><b>Colocar mais verba nas campanhas 06-11 V3 (1,58x) e 11-11 V3 (1,45x)</b>, que somaram R$ 28 mil, e na 19-10 TOP_ADS (1,35x, R$ 23 mil, 74 vendas). A 16-12 TOP_ADS sem hashes (1,05x, R$ 8 mil) é a que tem menos folga.</li>
      <li><b>Reduzir o AD 456 (500 1000 IR).</b> Caiu para 0,87x com R$ 7,2 mil e CPL de R$ 9,44. A campanha 16-12 AD456 fez 0,52x.</li>
      <li><b>Cortar o que não vendeu:</b> AD 695 banco animado (R$ 805 nas duas versões, 0 vendas), a 08-12 LP_31GITHUB (0,42x), a 23-12 TESTE_ADS (0,18x) e o AD 730 (0,78x com R$ 1,8 mil).</li>
      <li><b>Testar com mais verba:</b> o AD 710 no Google (3,75x, 5 vendas com R$ 367) e o AD 663 cta terça (2,45x, CPL R$ 5,07). São criativos do Meta que deram certo no YouTube. Suba aos poucos.</li>
    </ol></div>
    <div class="db-ic"><h5><span class="dot" style="background:var(--meta,#a855f7)"></span>Meta: o que fazer</h5><ol>
      <li><b>Cuidado: os campeões do Meta trocaram de lugar.</b> O AD 710 fez 2,86x na semana passada e 0,76x agora (R$ 4 mil). O AD 709 caiu para 0,31x. O AD 706 e o AD 705 foram de cerca de 0,5x para 4,17x e 1,50x. A família "por isso brasil não vai pra frente" (705, 706, 709 e 710) fechou em <b>~0,97x</b> somada. O roteiro empata, e o vencedor de cada semana muda.</li>
      <li><b>Por isso, rodar o roteiro inteiro numa campanha só</b> (705, 706, 709 e 710) e deixar o Meta distribuir. Evite apostar a verba num único criativo da família.</li>
      <li><b>Manter a TOP_ADS_03 ABO 12-12</b> (1,01x, R$ 7,9 mil, 21 vendas), que é a única grande que se pagou.</li>
      <li><b>Escalar devagar os natal aula única que venderam:</b> AD 727 "500 em 4 partes" (2,07x, CPL R$ 5,32) e AD 729 "500 e imposto de renda" (1,35x).</li>
      <li><b>Pausar:</b> a TESTE DE CRIATIVOS 24-12 (0,48x, R$ 1,9 mil), a MC TOP_ADS_ROAS (0,67x), o AD 739 gerente calado (0,52x), o AD 733 conta do INSS, o AD 748 e o AD 728 (R$ 1,4 mil juntos e nenhuma venda).</li>
    </ol></div>
  </div>
  <div class="db-ic"><h5>Como escalar sem perder o CPL</h5><ul>
    <li>Na S13 (meta de R$ 100 mil), deixe a maior parte no Google, como nesta semana (86%). Foi essa divisão que levou o pago a 1,24x.</li>
    <li>Suba a verba dos vencedores em <b>20 a 30% por dia</b>, sem saltos, para não reiniciar o aprendizado.</li>
    <li>Olhe o <b>CPA</b>, não só o CPL: R$ 332 no Google contra R$ 431 no Meta.</li>
    <li>O roteiro "imposto de renda" vende nos dois canais (AD 393 no Google e AD 729 no Meta). Faça novas variações dele para o Meta, que é onde falta um criativo que se pague com volume.</li>
    <li>Vários troféus vêm de 1 a 5 vendas. Antes de colocar a maior parte da verba neles, confirme no próximo debriefing.</li>
  </ul></div>
</div>`;

INSIGHTS.seg=`
<div class="db-ins">
  <div class="db-ic db-key"><b>O ponto principal:</b> na S2 o pago fez <b>0,79x</b> (R$ 10,6 mil de faturamento com R$ 13,4 mil investidos, 26 vendas) e não se pagou. Desta vez o <b>Google pagou e o Meta não</b>, o contrário da S1. O Google fez <b>1,10x</b> (11 vendas, CPL R$ 6,40) e o Meta fez <b>0,66x</b> (15 vendas, CPL R$ 5,76). O Meta levou 70% da verba. O CPA foi de R$ 366 no Google e de R$ 627 no Meta. A amostra ainda é pequena, mas aponta para passar verba do Meta para o Google na S3.</div>
  <div class="db-cols">
    <div class="db-ic"><h5><span class="dot" style="background:var(--goog,#4285f4)"></span>Google: o que fazer</h5><ol>
      <li><b>Escalar a 17-12 SEGUNDA_LP_29_V2.</b> É a melhor campanha da segunda: 1,94x, 5 vendas com R$ 931 e CPL de R$ 5,57.</li>
      <li><b>Manter a LP_29_V2_AD056</b> (1,07x, R$ 1,6 mil, 4 vendas). O AD 056 no Google fez 1,28x e 9 vendas, e é o criativo que sustenta o canal.</li>
      <li><b>Cortar a LP_29_V5_AD058</b> (R$ 422, CPL de R$ 16 e nenhuma venda) e a <b>V5_MEW_ADS</b> com o AD 080 natal (R$ 336, nenhuma venda). Reduzir a LP_29_V5 (0,67x).</li>
      <li><b>Testar o AD 393 (h1 imposto de renda) no Google de segunda.</b> Ele fez 1,43x e 125 vendas na terça e ainda não roda aqui. O tema "imposto de renda" também foi o único natal que vendeu no Meta (AD 082).</li>
    </ol></div>
    <div class="db-ic"><h5><span class="dot" style="background:var(--meta,#a855f7)"></span>Meta: o que fazer</h5><ol>
      <li><b>Reduzir a BID CAP TOP ADS (AD058/056/055).</b> Foi a maior verba do Meta (R$ 5,2 mil) e fez 0,60x. A MC 1-1-3 fez 0,44x.</li>
      <li><b>No Meta, o AD 055 (com tarja) foi melhor que o AD 056 (sem tarja).</b> O AD 055 fez 1,28x com R$ 1 mil. O AD 056 levou R$ 6,4 mil e fez 0,61x. Passe a verba do 056 para o 055 no Meta. No Google é o contrário: o 056 é que vende.</li>
      <li><b>Tirar o AD 058 de tudo.</b> Gastou R$ 1 mil somando os dois canais e fez 1 venda.</li>
      <li><b>Da série natal (AD 081 a AD 093), só o AD 082 "medo do imposto de renda" vendeu</b> (5,23x, 2 vendas com R$ 169). Dê mais verba a ele e pause os que gastaram sem vender (AD 084, 085, 086, 087, 088, 091, 092 e 093).</li>
    </ol></div>
  </div>
  <div class="db-ic"><h5>Como escalar sem perder o CPL</h5><ul>
    <li>Na S3, inverta o peso: hoje o Meta tem 70% da verba e o Google 30%. Suba o Google aos poucos (20 a 30% por dia) enquanto ele mantém ROAS acima de 1x.</li>
    <li>O "por isso brasil não vai pra frente" (AD 055 e AD 056) segue sendo o roteiro com volume nos dois funis, mas na segunda ficou abaixo de 1x (~0,82x somado). Ele precisa de um hook novo.</li>
    <li>O tema "imposto de renda" vende na terça (AD 393 e AD 729) e na segunda (AD 082). É a aposta mais segura para os criativos novos.</li>
    <li>Com 26 vendas, cada troféu vem de 1 a 5 vendas. Confirme no próximo debriefing antes de concentrar a verba.</li>
  </ul></div>
</div>`;

function render(el){
  const ALL=window.DEBRIEFS||(window.DEBRIEF?[window.DEBRIEF]:[]); if(!ALL.length){ el.innerHTML='<div class="banner">Sem dados de debriefing.</div>'; return; }
  const DB=ALL[CUR]||ALL[0], T=DB.tot.Todos||{}; MIN_INV=DB.minInv||300;
  const tabs=ALL.length>1?`<div class="quick-range db-tabs"><span class="qr-l">Webinar:</span>${ALL.map((x,i)=>`<button class="chip${i===CUR?' active':''}" data-i="${i}">${esc(x.tab)}</button>`).join('')}</div>`:'';
  el.innerHTML=tabs+`<div class="db">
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
    ${INSIGHTS[DB.key]||''}
    <h2 class="sec-title">Ranking por canal</h2>
    <div class="db-chs">${DB.key==='seg'?channel(DB,'Meta','var(--meta,#a855f7)')+channel(DB,'Google','var(--goog,#4285f4)'):channel(DB,'Google','var(--goog,#4285f4)')+channel(DB,'Meta','var(--meta,#a855f7)')}</div>
    <p class="db-src">Fonte: ${esc(DB.fonte)}. Snapshot: só atualiza quando chegar um debriefing novo.</p>
  </div>`;
  el.querySelectorAll('.db-tabs [data-i]').forEach(b=>b.addEventListener('click',()=>{ CUR=+b.dataset.i; render(el); window.scrollTo(0,0); }));
}
window.DEBRIEF_RENDER=render;
})();
