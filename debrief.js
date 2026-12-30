/* Aba Debriefing (23/12; terça trocada pelo debriefing de 29/12 em 30/12): qual campanha e qual criativo de cada canal trouxe mais ROAS no webinar de terça.
   Dados = window.DEBRIEFS (debrief-data.js, histórico de todas as semanas), snapshot agregado do debriefing enviado pelo cliente. */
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
INSIGHTS['ter-2912']=`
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

INSIGHTS['ter-2212']=`
<div class="db-ins">
  <div class="db-ic db-key"><b>O ponto principal:</b> lead barato não é lead que compra. O Meta trouxe leads a <b>R$ 4,27</b>, mas só <b>0,6%</b> compraram (ROAS 0,65x). O Google custou <b>R$ 7,59</b> por lead, mas <b>2,1%</b> compraram (ROAS 1,10x). Cada lead do Google vale cerca de 3x um lead do Meta. Para escalar barato, o caminho é baixar o CPL <b>dos criativos que já vendem</b>, e não colocar verba em criativo de CPL baixo que não vende.</div>
  <div class="db-cols">
    <div class="db-ic"><h5><span class="dot" style="background:var(--goog,#4285f4)"></span>Google: o que fazer</h5><ol>
      <li><b>Escalar o AD 393 (h1 imposto de renda terça 20h).</b> Fez 106 vendas e ROAS 1,67x com R$ 27 mil, e é o criativo que sustenta o canal. Leve ele para as campanhas que hoje rodam o AD_NOVO_NUBANK_V1.</li>
      <li><b>Cortar ou reduzir o AD_NOVO_NUBANK_V1.</b> Levou R$ 52 mil (o maior gasto) e fez ROAS 0,79x. Passar metade dessa verba (uns R$ 26 mil) para o AD 393 pode render perto de R$ 20 mil a mais de faturamento por semana, se o ROAS dele se segurar com mais verba. Ao escalar ele costuma cair um pouco.</li>
      <li><b>Priorizar a campanha 19-10 TOP_ADS_CA01</b> (ROAS 1,35x, 86 vendas). A 06-11 V3 (0,93x) e a 08-12 LP_31 (0,73x) gastaram R$ 34 mil juntas com retorno pior. Mova verba delas para a 19-10 e para a 16-12 TOP_ADS_16DEZ_Y (1,41x).</li>
      <li><b>Testar mais o AD 726 (natal aula única 500 a 1000 por mês) e o AD 456 (500 1000 IR).</b> O 726 teve CPL R$ 5,17 e ROAS 3,55x (3 vendas), mas com só R$ 372 investidos, então suba aos poucos. O 456 fez 1,24x e converte 3,4% dos leads, e o CPL de R$ 10 é o que falta baixar: teste ele na LP26, que é onde o AD 393 roda.</li>
    </ol></div>
    <div class="db-ic"><h5><span class="dot" style="background:var(--meta,#a855f7)"></span>Meta: o que fazer</h5><ol>
      <li><b>Escalar o AD 710 e o AD 709 (por isso brasileiro não vai pra frente 2, sem e com tarja).</b> São os únicos do Meta acima de 2x (2,86x e 2,31x), com CPL de R$ 4,80 e conversão de 2 a 2,6%, igual ao Google. Monte uma campanha só com eles e faça novas variações desse mesmo roteiro.</li>
      <li><b>Pausar os criativos de lead barato que não vendem:</b> AD 706 (R$ 5,6 mil, 0,32x), AD 686 (0,49x), AD 705 (0,52x) e AD 452 (0,53x). Juntos levaram R$ 16,8 mil, quase 60% do Meta, e trouxeram 19 vendas.</li>
      <li><b>Manter o AD 457 e o AD 679</b> (hook 457, cerca de 1x) como base, sem escalar.</li>
      <li><b>Testar o roteiro do AD 393 do Google no Meta.</b> A mensagem "imposto de renda, terça 20h" é a que mais vende no Google e ainda não roda no Meta. Ela pode trazer o lead mais qualificado que falta lá.</li>
    </ol></div>
  </div>
  <div class="db-ic"><h5>Como escalar sem perder o CPL</h5><ul>
    <li>Suba a verba dos vencedores em <b>20 a 30% por dia</b>, e não de uma vez. Isso evita reiniciar o aprendizado e explodir o CPL.</li>
    <li>Para escalar, olhe <b>custo por venda (CPA)</b> e ROAS, não só o CPL. Hoje o CPA do Google é R$ 360 e o do Meta é R$ 674.</li>
    <li>Vários vencedores têm poucas vendas (o AD 710 tem 4, o AD 726 tem 3). Escale e confira de novo no próximo debriefing antes de colocar a maior parte da verba neles.</li>
    <li>Crie variações dos dois roteiros campeões ("imposto de renda terça 20h" e "brasileiro não vai pra frente 2"): novos hooks, versões com e sem tarja e outros formatos. Assim a mensagem que vende ganha volume com CPL baixo.</li>
  </ul></div>
</div>`;

INSIGHTS['seg-2812']=`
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

INSIGHTS['seg-2112']=`
<div class="db-ins">
  <div class="db-ic db-key"><b>O ponto principal:</b> no funil de segunda o <b>Meta pagou e o Google não</b>, o contrário da terça. O Meta fez <b>1,96x</b> (7 vendas, CPL R$ 5,79, 2,3% dos leads compraram) e o Google fez <b>0,75x</b> (3 vendas, CPL R$ 8,59). O pago todo fechou em <b>1,36x</b>. A amostra é pequena (R$ 3,5 mil e 10 vendas), então cada troféu aqui vem de 1 a 3 vendas: escale aos poucos e confira no próximo debriefing.</div>
  <div class="db-cols">
    <div class="db-ic"><h5><span class="dot" style="background:var(--meta,#a855f7)"></span>Meta: o que fazer</h5><ol>
      <li><b>Escalar a campanha CA07 TESTE DE CRIATIVOS (AD055 a AD060).</b> É a única do Meta e fez 1,96x. Ela tem margem para receber boa parte da meta de R$ 8 mil da S2.</li>
      <li><b>Concentrar nos criativos que venderam:</b> o AD 056 (por isso brasil não vai pra frente sem tarja, 2,75x, CPL R$ 4,71), o AD 055 (com tarja, 2,55x, CPL R$ 4,98) e o AD 058 (brasileiro não vai pra frente 1 sem tarja, 2,77x).</li>
      <li><b>Pausar os que gastaram e não venderam:</b> AD 057, AD 060 e as versões "3" (AD 061, AD 062 e AD 063), que tiveram CPL de R$ 8 a R$ 24.</li>
      <li><b>Testar os campeões do Meta na terça</b> (AD 709 e AD 710, "brasileiro não vai pra frente 2"). No funil de segunda, as versões "2" (AD 059, AD 060 e AD 063) ainda não venderam, mas rodaram com pouca verba.</li>
    </ol></div>
    <div class="db-ic"><h5><span class="dot" style="background:var(--goog,#4285f4)"></span>Google: o que fazer</h5><ol>
      <li><b>Cortar a 16-12 SEGUNDA_LP_29.</b> Gastou R$ 456 para 9 leads (CPL R$ 50) e nenhuma venda.</li>
      <li><b>Manter a 17-12 LP_29_V5 e a LP_29_V2_AD056</b> (6,44x e 2,85x, 1 venda cada), com verba pequena até repetirem.</li>
      <li><b>Colocar o AD 393 (h1 imposto de renda terça 20h) no Google de segunda.</b> É o criativo que mais vende no Google da terça (1,67x, 106 vendas) e não roda aqui. Adaptado para "segunda 20h", é o teste com mais chance de virar o Google.</li>
      <li>Os criativos da terça adaptados para segunda (AD 068 a AD 071, "wbnseg") rodaram com R$ 40 a R$ 60 cada. É pouco para julgar.</li>
    </ol></div>
  </div>
  <div class="db-ic"><h5>Como escalar sem perder o CPL</h5><ul>
    <li>O roteiro "por isso brasil não vai pra frente" foi o que vendeu no funil de segunda (AD 055 e AD 056). Na terça, a mesma versão (AD 705 e AD 706) foi mal com muita verba. Suba aos poucos, 20 a 30% por dia, e acompanhe o CPL e as vendas pra não repetir a terça.</li>
    <li>Com a meta de R$ 8 mil da S2, faz sentido deixar mais verba no Meta enquanto o Google não provar ROAS.</li>
    <li>Olhe o custo por venda (CPA), não só o CPL: R$ 252 no Meta contra R$ 579 no Google.</li>
  </ul></div>
</div>`;


/* ---------- 30/12: histórico entre debriefings do mesmo funil ---------- */
const nkey=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const LEIT={cut:['✂️ Sem retorno','r-bad','muito gasto somando as semanas e ROAS abaixo de 0,8x: não insistir'],
  cons:['✅ Consistente','r-top','se pagou (≥ 1x) em todas as semanas com verba: base segura para escalar'],
  osc:['🔀 Oscila','r-mid','foi bem numa semana e mal na outra: não decidir por uma semana só'],
  dn:['📉 Caiu','r-bad','o ROAS caiu na última semana: segurar a verba e observar'],
  up:['📈 Subiu','r-ok','o ROAS subiu na última semana: pode ganhar verba aos poucos'],
  pot:['🌱 Potencial','r-ok','ROAS bom com pouca verba: testar com mais verba'],
  weak:['⚠️ Fraco','r-mid','ROAS baixo, mas ainda com pouca verba somada: não escalar'],
  one:['1 semana','','só aparece em um debriefing'], est:['➖ Estável','','ROAS parecido nas semanas']};
function histOf(fk,src){
  const L=(window.DEBRIEFS||[]).filter(x=>(x.fk||x.key)===fk).sort((a,b)=>(a.date||'').localeCompare(b.date||''));   /* mais antiga → mais nova */
  const M={};
  L.forEach((DB,wi)=>(DB[src]||[]).forEach(x=>{ const k=(x.plat||'')+'|'+nkey(x.full); const o=M[k]||(M[k]={plat:x.plat,nome:x.nome,full:x.full,w:L.map(()=>null)});
    o.nome=x.nome; const w=o.w[wi]||(o.w[wi]={invt:0,fat:0,vendas:0,leads:0}); w.invt+=x.invt||0; w.fat+=x.fat||0; w.vendas+=x.vendas||0; w.leads+=x.leads||0; }));
  const last=L[L.length-1]||{}, cutMin=last.cutMin||800, minInv=last.minInv||300, potMax=fk==='ter'?1500:400;
  const out=Object.values(M).map(o=>{
    o.w.forEach(w=>{ if(w) w.roas=w.invt?w.fat/w.invt:null; });
    const a=o.w.reduce((s,w)=>w?{invt:s.invt+w.invt,fat:s.fat+w.fat,vendas:s.vendas+w.vendas,leads:s.leads+w.leads}:s,{invt:0,fat:0,vendas:0,leads:0}); a.roas=a.invt?a.fat/a.invt:null; o.acc=a;
    const W=o.w.map((w,i)=>({w,i})).filter(z=>z.w&&z.w.roas!=null&&z.w.invt>=minInv*0.5);
    o.n=o.w.filter(Boolean).length;
    let tr=0; if(W.length>=2&&W[W.length-1].i===L.length-1){ const d=W[W.length-1].w.roas-W[W.length-2].w.roas; tr=d>=0.2?1:d<=-0.2?-1:0; }
    const rs=W.map(z=>z.w.roas), osc=rs.length>=2&&Math.max(...rs)>=1.2&&Math.min(...rs)<0.8, cons=rs.length>=2&&Math.min(...rs)>=1;
    const lastGood=W.length&&W[W.length-1].i===L.length-1&&W[W.length-1].w.roas>=1.2;
    o.tr=tr; o.lt=a.invt>=cutMin&&(a.roas||0)<0.8&&!lastGood&&!osc?'cut':cons?'cons':osc?'osc':tr<0?'dn':tr>0?'up':(a.roas||0)>=1.2&&a.invt<potMax?'pot':o.n<2?'one':(a.roas||0)<0.8?'weak':'est';
    return o; }).filter(o=>o.acc.invt>=minInv);
  return {L,list:out,minInv,cutMin};
}
function histTable(H,kind){
  const rows=H.list.slice().sort((a,b)=>(b.acc.fat||0)-(a.acc.fat||0));
  const head=H.L.map(DB=>`<th>${esc(DB.tab)}</th>`).join('');
  const cell=w=>w?`<td title="${brl0(w.fat)} com ${brl0(w.invt)} · ${int(w.vendas)} venda(s) · ${int(w.leads)} leads">${rbadge(w.roas)}<small>${brl0(w.invt)}</small></td>`:'<td class="db-na">não rodou</td>';
  const tr=rows.map(o=>{ const L=LEIT[o.lt]; return `<tr><td class="db-n" title="${esc(o.full)}"><span class="pb ${o.plat==='Meta'?'m':'g'}">${o.plat==='Meta'?'Meta':'Google'}</span> ${esc(kind==='c'?shortCamp(o.nome):o.nome)}</td>
    ${o.w.map(cell).join('')}<td>${rbadge(o.acc.roas)}<small>${brl0(o.acc.invt)} · ${int(o.acc.vendas)} vendas</small></td>
    <td><span class="db-lt ${L[1]}" title="${esc(L[2])}">${L[0]}</span></td></tr>`; }).join('');
  return `<div class="db-tw"><table class="db-t db-h"><thead><tr><th class="db-n">${kind==='c'?'Campanha':'Criativo'}</th>${head}<th>Acumulado</th><th>Leitura</th></tr></thead><tbody>${tr||'<tr><td colspan="9">Sem dados</td></tr>'}</tbody></table></div>`;
}
function histAuto(H,HC){
  const by=t=>H.list.filter(o=>o.lt===t).sort((a,b)=>(b.acc.invt||0)-(a.acc.invt||0));
  const sig=w=>w&&w.roas!=null&&w.invt>=H.minInv*0.5, nm=o=>`<b>${esc(o.nome)}</b> (${o.plat}, ${rx(o.acc.roas)} acumulado${o.w.filter(sig).length>1?': '+o.w.map(w=>sig(w)?rx(w.roas):'pouca verba').join(' → '):''})`;
  const li=(t,txt,n)=>{ const l=by(t).slice(0,n||4); return l.length?`<li><b>${LEIT[t][0]}</b>: ${txt} ${l.map(nm).join(', ')}.</li>`:''; };
  return `<div class="db-ic"><h5>Leitura automática do histórico (${H.L.map(x=>esc(x.tab)).join(' → ')})</h5><ul>
    ${li('cons','se pagaram em todas as semanas, então são a base para escalar:')}
    ${li('osc','foram bem numa semana e mal na outra. Não decida por uma semana só, rode junto com outros e compare no próximo:')}
    ${li('dn','caíram na última semana. Segure a verba e veja se é queda de verdade:')}
    ${li('up','subiram na última semana:')}
    ${li('pot','venderam bem com pouca verba. Teste com mais:')}
    ${li('cut','gastaram muito somando as semanas e não voltaram:',6)}
  </ul></div>`;
}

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
    <div class="db-chs">${(DB.fk||DB.key)==='seg'?channel(DB,'Meta','var(--meta,#a855f7)')+channel(DB,'Google','var(--goog,#4285f4)'):channel(DB,'Google','var(--goog,#4285f4)')+channel(DB,'Meta','var(--meta,#a855f7)')}</div>
    ${(()=>{ const fk=DB.fk||DB.key, HA=histOf(fk,'ads'), HC=histOf(fk,'camps'); if(HA.L.length<2) return '';
      return `<h2 class="sec-title">Histórico das semanas · ${fk==='ter'?'Funil Terça':'Funil Segunda'}</h2>
      <p class="db-leg">Junta todos os debriefings do funil. Em cada semana aparece o ROAS e, embaixo, o investido. O acumulado soma faturamento e investimento de todas as semanas. A coluna TOP das abas de funil usa este acumulado, com ▲/▼ quando o ROAS subiu ou caiu na última semana. Só entra quem somou pelo menos ${brl0(HA.minInv)} investidos.</p>
      ${histAuto(HA,HC)}
      <h4>Criativos semana a semana</h4>${histTable(HA,'a')}
      <h4>Campanhas semana a semana</h4>${histTable(HC,'c')}`; })()}
    <p class="db-src">Fonte: ${esc(DB.fonte)}. Snapshot: só atualiza quando chegar um debriefing novo.</p>
  </div>`;
  el.querySelectorAll('.db-tabs [data-i]').forEach(b=>b.addEventListener('click',()=>{ CUR=+b.dataset.i; render(el); window.scrollTo(0,0); }));
}
window.DEBRIEF_RENDER=render;
})();
