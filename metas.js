/* =====================================================================
   METAS SEMANAIS · FUNIL DE TERÇA (LIVE YOUTUBE)
   ---------------------------------------------------------------------
   Semana = QUARTA → TERÇA (aula ter 19h30). Toda quarta nasce uma semana
   nova sozinha (sem meta) até você adicionar a linha dela aqui.

   Pra cadastrar a meta da semana nova, copie a última linha e troque:
     key/label  -> s11 / 'Webinar S11'
     from/to    -> quarta e terça da semana (yyyy-mm-dd)
     de/ate     -> texto curto que aparece no topo
     goal       -> meta TOTAL de investimento (Google + Meta c/ imposto)
     plan       -> verba por dia [Google, Meta], na ordem qua→ter (7 pares)
                   Meta já COM imposto (×1,1385). A soma de cada coluna vira
                   a meta daquela plataforma.
     planNote   -> observação livre
   Opcional: fill: 'm' (o que falta da meta vai todo pro Meta) ou
             fill: 'g' (Google fica com o que sobra), pool: true (só total).
   O replanejamento diário (dias passados = gasto real, diferença
   redistribuída entre hoje e os próximos dias) é automático.
===================================================================== */
window.METAS_TERCA = [
    { key: 's2', label: 'Webinar S2', from: '2026-10-07', to: '2026-10-13', de: 'qua 07/10', ate: 'ter 13/10 (15h)', goal: 15000 },
    // plan = verba planejada por dia [Google, Meta] na ordem qua→ter (pedido 23/10: 66% da verba dom–ter)
    // reajuste 23/10: qua/qui = o que foi gasto; sex = gasto até 10h (G 437 / M 136) + resto do dia (G 600 / M 100). Plano original: [[1000,0],[1500,200],[1700,200],[2000,300],[2800,1000],[3800,1200],[3200,1100]]
    { key: 's3', label: 'Webinar S3', from: '2026-10-21', to: '2026-10-27', de: 'qua 21/10', ate: 'ter 27/10 (19h30)', goal: 20000,   // volta do Meta (conta nova) · meta R$20k
      plan: [[304, 281], [3428, 266], [1037, 236], [1900, 100], [2700, 950], [3600, 1150], [3031, 1017]], planNote: 'reajustado 23/10' },
    // S4: meta R$35k (Google 29k + Meta 6k), plano diário enviado 28/10 (seg 02/11 = feriado). Plano original:
    //   [[1000,100],[2800,500],[4400,600],[3800,700],[6600,1000],[6100,1300],[4300,1800]]
    // REAJUSTE 31/10: meta cai p/ R$15k e TUDO o que falta vai pro Meta (fill 'm'). qua–sex = gasto real (G 1.740 / M 645);
    //   sáb→ter: Google 0, Meta = 15.000 − 2.385 = 12.615 no peso do TOTAL/dia do plano original (sáb 4.500 · dom 7.600 · seg 7.400 · ter 6.100)
    //   -> respeita a regra "mais verba dom/seg, terça menor (encerra 19h30)", NÃO progressivo (o peso só-Meta era 700→1800, crescente).
    { key: 's4', label: 'Webinar S4', from: '2026-10-28', to: '2026-11-03', de: 'qua 28/10', ate: 'ter 03/11 (19h30)', goal: 15000, fill: 'm',
      plan: [[415, 146], [586, 254], [739, 245], [0, 2217], [0, 3745], [0, 3647], [0, 3006]], planNote: 'reajustado 31/10 · meta R$ 15 mil, restante todo no Meta (pico dom/seg)' },
    // S5: mantém R$15k (pedido 05/11). Plano = tabela da S4 × 15/35 (Google 12.430 + Meta 2.570), mesma forma por dia (pico dom/seg).
    //   Divisão Google/Meta do plano da S4 porque o Google voltou a rodar (~R$2,5k/dia); se for tudo no Meta: fill 'm' + Google 0.
    { key: 's5', label: 'Webinar S5', from: '2026-11-04', to: '2026-11-10', de: 'qua 04/11', ate: 'ter 10/11 (19h30)', goal: 15000,
      plan: [[429, 43], [1200, 214], [1886, 257], [1629, 300], [2829, 429], [2614, 557], [1843, 770]], planNote: 'meta R$ 15 mil · divisão Google/Meta do plano da S4' },
    // S6: meta R$35k (Google 30k + Meta 5k), plano por dia enviado 12/11 (dom 15/11 = feriado). Qua 11/11 já realizado (G 2.004 / M 759).
    { key: 's6', label: 'Webinar S6', from: '2026-11-11', to: '2026-11-17', de: 'qua 11/11', ate: 'ter 17/11 (19h30)', goal: 35000,
      plan: [[2000, 500], [3800, 700], [4200, 300], [5100, 500], [6900, 800], [4600, 1200], [3400, 1000]], planNote: 'meta R$ 35 mil · plano enviado 12/11 (dom 15/11 feriado)' },
    // S7: meta R$50k (Google 43k + Meta 7k c/ imposto), plano por dia enviado pelo cliente.
    { key: 's7', label: 'Webinar S7', from: '2026-11-18', to: '2026-11-24', de: 'qua 18/11', ate: 'ter 24/11 (19h30)', goal: 50000,
      plan: [[5890, 842], [5750, 1036], [5450, 774], [5820, 956], [6850, 990], [5780, 1241], [7460, 1161]], planNote: 'meta R$ 50 mil · plano atualizado do cliente' },
    // S8: meta R$70k (Google 55k + Meta 15k c/ imposto), plano por dia do cliente (qua 25/11 já feito).
    { key: 's8', label: 'Webinar S8', from: '2026-11-25', to: '2026-12-01', de: 'qua 25/11', ate: 'ter 01/12 (19h30)', goal: 70000,
      plan: [[6657, 770], [7460, 2260], [7450, 2050], [7870, 2030], [9150, 2320], [7510, 2830], [8903, 2740]], planNote: 'meta R$ 70 mil · plano do cliente 26/11' },
    // S9: meta R$80k (Google 60.050 + Meta 19.950 c/ imposto), plano por dia do cliente.
    { key: 's9', label: 'Webinar S9', from: '2026-12-02', to: '2026-12-08', de: 'qua 02/12', ate: 'ter 08/12 (19h30)', goal: 80000,
      plan: [[8100, 2950], [7850, 2500], [8150, 2650], [8500, 2800], [9850, 2850], [8150, 3150], [9450, 3050]], planNote: 'meta R$ 80 mil · plano do cliente 02/12' },
    // S10: meta R$100k (Google 75k + Meta 25k c/ imposto), plano do cliente 13/12. Qua+Qui vieram juntos (G 10.494 / M 646) -> dividi pelo gasto real de cada dia.
    //   O replan automático reajusta dom/seg/ter pelo que já foi gasto (total por plataforma fixo).
    { key: 's10', label: 'Webinar S10', from: '2026-12-09', to: '2026-12-15', de: 'qua 09/12', ate: 'ter 15/12 (até a aula)', goal: 100000,
      plan: [[7466, 621], [3028, 25], [11350, 4300], [13350, 5050], [14200, 5350], [17850, 6750], [7756, 2904]], planNote: 'meta R$ 100 mil · plano do cliente 13/12' },
    // S11 (qua 16/12 → ter 22/12): meta R$100k (Google 85k + Meta 15k c/ imposto), plano do cliente 16/12.
    { key: 's11', label: 'Webinar S11', from: '2026-12-16', to: '2026-12-22', de: 'qua 16/12', ate: 'ter 22/12 (até a aula)', goal: 100000,
      plan: [[9350, 1650], [10200, 1800], [11050, 1950], [12750, 2250], [14450, 2550], [18700, 3300], [8500, 1500]], planNote: 'meta R$ 100 mil · plano do cliente 16/12' },
    // S12 (qua 23/12 → ter 29/12, aula 29/12 19h30; cliente chama de "semanal 13"). 23/12: meta R$110k.
    //   24/12 11h: cliente reajustou p/ R$100k = R$ 26.337 já investidos (qua 23/12 + manhã de 24/12) + R$ 73.663 a investir
    //   (Google 62.614 + Meta 11.049 c/ imposto). Qua 23/12 = gasto real (G 18.945 / M 1.659); qui 24/12 = manhã real
    //   (~G 4.602 / M 1.130, rateado pelo gasto do dado) + resto do dia (G 3.400 / M 600). Sex 25/12 = feriado.
    { key: 's12', label: 'Webinar S12', from: '2026-12-23', to: '2026-12-29', de: 'qua 23/12', ate: 'ter 29/12 (até a aula)', goal: 100000,
      plan: [[18945, 1659], [8002, 1730], [3400, 600], [13600, 2400], [15045, 2655], [16575, 2925], [10594, 1869]], planNote: 'meta R$ 100 mil · plano reajustado pelo cliente 24/12 (sex 25/12 feriado)' },
    // S13 (qua 30/12 → ter 05/01, aula 05/01 19h30; tag virou 30/12). 31/12: meta TOTAL da semana = R$ 137.487 (usuário:
    //   "a meta total é essa de 137487", "adaptar ao que já temos e aplicar o pace diário"). Divisão G 123.738 / M 13.749 (c/ imposto),
    //   igual ao pace do cliente. Qua 30/12 = gasto real (G 12.660 / M 2.485). O resto de cada plataforma foi distribuído nos
    //   dias 31/12–05/01 no PESO do pace do cliente (G 12.600/11.700/22.950/27.900/31.950/16.638 · M 1.400/1.300/2.550/3.100/3.550/1.849).
    //   O replan automático segue ajustando de hoje em diante.
    { key: 's13', label: 'Webinar S13', from: '2026-12-30', to: '2027-01-05', de: 'qua 30/12', ate: 'ter 05/01 (até a aula)', goal: 137487,
      plan: [[12660, 2485], [11311, 1147], [10503, 1065], [20602, 2089], [25045, 2540], [28681, 2908], [14936, 1515]], planNote: 'meta R$ 137.487 · pace diário do cliente 30/12 aplicado sobre o que já foi investido (qui 31/12 réveillon, sex 01/01 feriado)' }
  ];

/* =====================================================================
   FUNIL SEGUNDA (webinar na segunda) · semana = terça → segunda
   plan = [Google, Meta c/ imposto] por dia, a partir de "from".
   Para adicionar uma semana: copie a última linha, troque key/label/datas/goal/plan.
===================================================================== */
window.METAS_SEGUNDA = [
  // S1: funil começou qua 16/12 · meta R$ 3 mil até a aula de seg 21/12 (R$ 250/dia Google + R$ 250/dia Meta c/ imposto)
  { key: 'g1', label: 'Segunda S1', from: '2026-12-15', to: '2026-12-21', de: 'ter 15/12 (início qua 16/12)', ate: 'seg 21/12 (até a aula)', goal: 3000,
    plan: [[0, 0], [250, 250], [250, 250], [250, 250], [250, 250], [250, 250], [250, 250]], planNote: 'meta R$ 3 mil · R$ 500/dia' },
  // S2 (tag SEG-2 virou seg 21/12): meta R$ 10 mil até a aula de seg 28/12 (19h30), plano por dia do cliente 24/12 (ter 22/12 = gasto real; sex 25/12 feriado).
  //   O funil.js e a aba Metas & Plano replanejam sozinhos de hoje em diante (total por plataforma fixo).
  { key: 'g2', label: 'Segunda S2', from: '2026-12-22', to: '2026-12-28', de: 'ter 22/12', ate: 'seg 28/12 (até a aula)', goal: 10000,
    plan: [[219, 1377], [470, 580], [525, 645], [575, 705], [685, 835], [785, 965], [734, 900]], planNote: 'meta R$ 10 mil · plano do cliente 24/12 (sex 25/12 feriado)' },
  // S3 (tag SEG-3 virou seg 28/12): meta R$ 7 mil até a aula de seg 04/01. Pace diário do cliente ainda não veio -> sem plano por dia.
  { key: 'g3', label: 'Segunda S3', from: '2026-12-29', to: '2027-01-04', de: 'ter 29/12', ate: 'seg 04/01 (até a aula)', goal: 7000,
    planNote: 'meta R$ 7 mil · pace diário do cliente ainda não enviado' }
];
