# Etapa 10 — Plano de execução

**Estado:** 10.01 e 10.02 validadas pelo usuário. A integração React + Flask e os artefatos Python do modelo já estão no repositório. A validação local de 10.03 confirmou API, CSV, lote misto, categoria inédita e UTF-8 no template de fallback. O MCP está ativo. O projeto `viva-melhor-cross-sell` foi criado no time do usuário e vinculado ao repositório GitHub, com `deploy/` como raiz, arquivos externos habilitados e Node 24.x. Ainda não há deployment; falta enviar o commit da branch, validar a prévia e revisar antes de produção.

## 10.01 — Apresentação final
- [x] Resultados e premissas reconciliados com as Etapas 01 e 09; resumo para Vendas e Finanças em etapa-10-apresentacao.md.

## 10.02 — Aplicativo e API
- [x] Modelo, preparação e metadados agrupados em deploy/model/model.pkl (55.082 bytes).
- [x] Formulário individual, CSV, API POST /api/predict e tabela de ranking implementados; limite 2.000 clientes e 2 MiB.
- [x] Etapa validada pelo usuário.

## 10.03 — Verificação e implantação

### Execução local e painel
- [x] Criado app.py na raiz para iniciar o Flask localmente.
- [x] Painel exibe métricas do teste reservado, comparação do ranking com sorteio, meta de cobertura de 80% e cenários de ROI.
- [x] Gráficos usam os mesmos dados estruturados do painel. Valores financeiros estão identificados como simulações e acompanhados das premissas.
- [x] Verificados carregamento do PKL, página, CSS, JavaScript, CSV de exemplo, formulário, lote CSV e API com registro real da base.
- [x] Frontend React executivo com menu lateral, pontuação individual e por CSV, métricas do modelo e controle interativo de ligações e ROI.
- [x] Compilação de produção React concluída com npm run build.
- [x] Confirmar pontuação via proxy local da API Flask com um registro sintético.
- [x] Conferir no navegador o menu lateral, as duas páginas, os caracteres em português e a atualização do ROI ao alterar o volume de ligações.
- [x] Verificar API com entrada válida, lote válido + idade inválida, categoria inédita, e CSV UTF-8; o erro fica associado à linha original e os registros válidos continuam no ranking.
- [ ] Comparar a mesma entrada explicitamente entre uma saída do notebook e a API local.
- [x] Corrigir acentos substituídos por `?` no template Flask de fallback e confirmar que o HTML renderizado preserva UTF-8.
- [x] Inspecionar o layout desktop no Edge e revisar a navegação, os gráficos e o menu lateral.
- [ ] Conferir o layout em largura móvel.

### Vercel
- [x] Configurar `deploy/` como raiz Flask, usar dependências de produção isoladas e incluir artefatos do modelo/templates na função.
- [x] Adicionar script `build:vercel` que gera os arquivos React em `deploy/public/`; ignorar o build gerado no Git sem ignorar os assets legados.
- [x] Documentar a configuração da raiz Vercel e a opção para incluir arquivos fora de `deploy/`.
- [x] Executar `npm run build:vercel`; build de produção compilado em `deploy/public/` e arquivos derivados ignorados pelo Git.
- [x] Conferir com cliente Flask local: `/` e `/admin/resultados` retornam o shell React, bundle JavaScript retorna 200 e `/api/predict` pontua uma entrada sintética (200, sem erros, score 0,3601).
- [x] Confirmar time e repositório GitHub corretos, criar o projeto Vercel, configurar Root Directory `deploy/`, habilitar arquivos externos e fixar Node 24.x.
- [x] Registrar `https://mcp.vercel.com` na configuração global do Codex, concluir OAuth e recarregar a sessão; as ferramentas do MCP estão disponíveis.
- [ ] Confirmar a branch de produção configurada no projeto Vercel; o repositório GitHub informa `main` como branch padrão.
- [ ] Criar deployment de prévia pela branch Git e conferir página inicial, navegação, assets e `/api/predict`.
- [ ] Revisar a prévia antes de publicar em produção.

Para iniciar localmente, rode app.py na raiz e npm start em frontend_model/paper-dashboard-react-main. Abra http://localhost:3000. O React encaminha chamadas de API ao Flask em http://127.0.0.1:5000.
