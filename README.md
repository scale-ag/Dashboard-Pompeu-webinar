# Pompeu · Funil de Terça (LIVE YOUTUBE)

Dashboard somente-leitura do funil de terça do webinário do Alberto Pompeu (FDI).
Semana do funil = **quarta → terça** (aula ter 19h30). Segunda e Quarta ficam de fora.

- `build.ps1` lê as planilhas Google (gviz CSV, sem login) e gera `data.js`.
- `app.js` + `index.html` + `styles.css` desenham as abas (mesmo padrão visual da dash geral).
- `metas.js` guarda a **meta semanal e o plano diário [Google, Meta]** de cada semana. Editar aqui quando o cliente mandar a meta nova.

## Atualização
`.github/workflows/refresh.yml` roda o build no GitHub Actions e commita `data.js`.
Gatilho principal: cron-job.org faz POST em `workflow_dispatch` a cada 30 min. Reserva: schedule a cada 3h.
