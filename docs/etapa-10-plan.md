# Etapa 10 — Plano de execução

**Estado:** 10.01 e 10.02 validadas pelo usuário. A integração React + Flask e os artefatos Python do modelo estão no repositório. A validação local de 10.03 confirmou API, CSV, lote misto, categoria inédita e UTF-8 no template de fallback. O projeto `viva-melhor-cross-sell` está ligado ao repositório no time correto, com `deploy/` como raiz, arquivos externos habilitados, Node 24.x e `main` como branch de produção. Após o relato de tela em branco, a investigação confirmou que o HTML era servido, mas o JavaScript e o CSS retornavam 404 porque `includeFiles` incluía somente `public/index.html`. O padrão foi corrigido para `public/**`. O commit `769dfff` foi publicado em produção; o deployment `dpl_DrYgze66TV7R1pszMZJGANBV38CK` está `READY` em https://viva-melhor-cross-sell.vercel.app. Os checks HTTP confirmaram 200 para HTML, JS, CSS e CSV. Falta conferir a renderização no navegador do usuário e enviar uma previsão remota de ponta a ponta.

## 10.01 — Apresentação final
- [x] Resultados e premissas reconciliados com as Etapas 01 e 09; resumo para Vendas e Finanças em etapa-10-apresentacao.md.

## 10.02 — Aplicativo e API
- [x] Modelo, preparação e metadados agrupados em deploy/model/model.pkl (55.082 bytes).
- [x] Formulário individual, CSV, API POST /api/predict e tabela de ranking implementados; limite 2.000 clientes e 2 MiB.
- [x] Etapa validada pelo usuário.

### Complemento da 10.02 — Custo por tentativa no simulador React

**Estado.** Complemento aprovado pelo usuário, implementado no React e validado localmente. Integração à branch `main` autorizada pelo usuário.

- [x] Registrar o aceite do complemento da 10.02.
- [x] Verificar o cenário base de referência e os valores de R$ 11,70 e R$ 11,71 por tentativa em 20.000 ligações. Conferidos também custo zero, entrada inválida, volume zero e ausência de lucro em todos os cortes.
- [x] Adicionar o campo **Custo por tentativa (R$)** e aplicar o custo validado ao painel e aos CSVs. A troca de cenário restaura o custo de referência do cenário escolhido.
- [x] Calcular e apresentar o maior volume lucrativo e o maior custo por tentativa que mantém lucro no volume selecionado, usando os cortes e a margem incremental do simulador.
- [x] Compilar o React e verificar resultados e exportações no Chrome em 1.366 px e 390 px. Com 20.000 tentativas no cenário base, R$ 11,70 deixa R$ 183,37 de lucro e R$ 11,71 gera R$ 16,63 de prejuízo.
- [x] Atualizar o Babel para resolver a incompatibilidade do comando padrão. Os 15 testes passaram com `npm test -- --watchAll=false --runInBand`, incluindo entradas grandes demais para preservar a precisão monetária.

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
- [x] Confirmar a branch de produção configurada no projeto Vercel como `main`.
- [x] Criar prévia do commit `cfe63f5` da branch `feat/vercel-react-flask`; deployment `dpl_CSBmmF2ci54Z8Q2onSEU5WWG3Uxo` chegou a `READY`. A primeira tentativa automática em produção foi cancelada antes de concluir; uma prévia de `main` falhou porque esse commit não contém a pasta `deploy/`. Nenhum deployment foi promovido a produção.
- [x] Conferir HTTP na prévia: `/` e `/admin/dashboard` retornam 200 com shell React; `/modelo.csv` retorna 200 com cabeçalho esperado; `GET /api/predict` retorna 405 e `Allow: POST, OPTIONS`, confirmando o método configurado. O POST remoto ainda depende de teste interativo pela interface.
- [x] Reproduzir a tela em branco: HTML 200, assets JS/CSS 404. Atualizar `functions.app.includeFiles` de `public/index.html` para `public/**` no commit `769dfff`.
- [x] Validar na prévia corrigida e em produção: HTML 200, JS 200, CSS 200, CSV 200; `GET /api/predict` retorna 405 com `Allow: POST, OPTIONS`.
- [x] Publicar em `main` após autorização explícita do usuário; deployment `dpl_DrYgze66TV7R1pszMZJGANBV38CK` está `READY` e possui os aliases `viva-melhor-cross-sell.vercel.app` e `viva-melhor-cross-sell-guilhermegrandim.vercel.app`.
- [ ] Confirmar no navegador do usuário que a interface React renderiza e testar uma previsão remota individual e CSV. O host do navegador não ficou disponível ao MCP nesta sessão.

Para iniciar localmente, rode app.py na raiz e npm start em frontend_model/paper-dashboard-react-main. Abra http://localhost:3000. O React encaminha chamadas de API ao Flask em http://127.0.0.1:5000.
