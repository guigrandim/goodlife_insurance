# Etapa 01 — Plano de implementação

> **Execução:** seguir o plano célula por célula na sessão ativa, com a skill `superpowers:executing-plans` e os pontos de aprovação do `AGENTS.md`.

**Objetivo:** estimar o retorno financeiro da campanha e o corte econômico para até 20.000 tentativas.

**Abordagem:** confirmar os dados históricos, simular o ranking e a seleção aleatória sob as mesmas condições comerciais e comparar o retorno de cada faixa com o lucro acumulado.

**Ferramentas:** Jupyter no Python da `.venv`, MCP do Jupyter, pandas e matplotlib.

**Especificação:** [Etapa 01](etapa-01-spec.md).

## Arquivos e fluxo

- `notebooks/insurance_analysis.ipynb` é o candidato encontrado. Tem kernel `python3` e uma célula vazia. Confirmar o caminho com Guilherme antes de editar.
- `data/raw/insurance_data.csv` é a fonte de leitura. As seções do notebook guardam código, saídas, premissas e verificações.
- Aguardar aprovação explícita da spec e do plan antes de implementar. Usar o MCP para editar, salvar e executar uma célula de código por vez. Conferir e mostrar a saída antes da célula seguinte. Registrar o aceite da subetapa 01.1 e da Etapa 01 neste plano.

## Preparação do MCP

- [x] Conferir o notebook candidato e a configuração existente. Nesta sessão, o MCP não aparece entre as ferramentas, a entrada local `jupyter-mcp` está desativada e não houve servidor nas portas locais 8888 e 8893. A `.venv` já tem JupyterLab, ipykernel e `jupyter-server-mcp`.
- [x] Habilitar as operações de notebook no servidor local. A integração inicial só expunha comandos dependentes de uma aba do JupyterLab. Foi instalado `jupyter-ai-tools==0.8.0` na `.venv` e registrados apenas os comandos de notebook usados pela etapa no servidor ligado a `127.0.0.1:8895`. O cliente Python FastMCP conecta ao endpoint MCP descoberto no runtime local `%LOCALAPPDATA%/insurance_classifier/jupyter-runtime-notebook`.
- [x] Em notebook descartável, inserir uma célula pelo MCP, executar `6 * 7`, ler `42` e verificar que a saída foi gravada no arquivo. O kernel confirmou a execução na `.venv`.

## 01.1 — Imports e Helper Functions

- [x] Célula Markdown com a seção **Etapa 01 — Potencial de retorno financeiro**, a decisão de negócio, o teto operacional e o vínculo entre `response` e interesse declarado.
- [x] Seção `0.0 — Imports` com biblioteca padrão, pandas e matplotlib. As versões apareceram na saída executada pelo kernel. A primeira chamada retornou por tempo de espera durante a inicialização, e a saída foi posteriormente gravada pelo Jupyter.
- [x] Seção `0.1 — Helper Functions` com `calcular_curva_financeira(faixas: pd.DataFrame, premissas: dict) -> pd.DataFrame` e `selecionar_corte_economico(curva: pd.DataFrame, limite_tentativas: int) -> pd.Series`. A célula de helpers é o ponto de edição para ajustes dessas funções.
- [x] Célula de verificações. O teste falhou no descartável antes da definição da função e passou no notebook de trabalho. Para uma tentativa e aumento de emissão de 2 p.p., o teste confirmou margem incremental de R$ 6 e lucro marginal de R$ 2. Também passaram os testes de limite, corte zero, desempate e cobrança única do custo fixo.

## Etapa 01 — Células de simulação e recomendação

- [x] **Fonte e linha de base.** O CSV confirmou 381.109 registros e 46.710 respostas positivas. A referência aleatória estima 2.451 interessados em 20.000 tentativas, sob a mesma prevalência da base.
- [x] **Premissas e faixas.** As taxas e valores comerciais da spec foram registrados como hipóteses. Domínios de probabilidade e capacidade dos cenários foram conferidos no notebook.
- [x] **Curvas.** Foram calculadas as curvas de ranking simulado e seleção aleatória com os mesmos custos e pressupostos de contato e emissão por cenário. A célula exibe volumes, métricas de ranking e retorno no cenário base.
- [x] **Corte e sensibilidade.** A malha incluiu cortes a cada 500 tentativas, com taxa constante dentro de cada faixa original. Os melhores cortes simulados foram zero, 10.000 e 20.000 nos cenários conservador, base e otimista. Os limiares no base foram 1,33 p.p. para cobrir a tentativa e 1,60 p.p. para ROI marginal de 20%. Os gráficos foram conferidos visualmente.
- [x] **Piloto e decisão.** O notebook registra randomização por faixa, janela proposta de emissão, medição por alocação original, revisão das premissas e critérios para atualização do corte após o piloto.
- [x] **Verificações finais.** A execução por MCP reconciliou 325 apólices incrementais e R$ 47.500 em 10.000 tentativas, e 400 apólices incrementais e R$ 30.000 em 20.000. Também passou a conferência do custo fixo único, do teto, do ROI indefinido no corte zero e da decisão ótima de zero tentativas quando não há aumento de emissões.

## Aprovações

| Decisão | Estado |
|---|---|
| Notebook de trabalho | Aprovado em 02/12/2026 |
| Especificação e plano da Etapa 01 | Aprovados em 02/12/2026 |
| Implementação e verificações da subetapa 01.1 | Aprovadas em 02/12/2026 |
| Resultado e verificações da Etapa 01 | Aprovados em 02/12/2026 |
