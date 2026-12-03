# Etapa 02 — Plano de implementação de Data Quality

> **Execução:** seguir na sessão ativa via MCP, uma célula por vez, com os pontos de aprovação definidos no `AGENTS.md`.

**Objetivo:** auditar os dados brutos, documentar tratamentos e fixar as partições antes da análise que orientará a modelagem.

**Abordagem:** fazer uma auditoria estrutural, organizar o dataset de trabalho, registrar as descrições de qualidade e materializar a estratégia de divisão aprovada.

**Ferramentas:** Python da `.venv`, Jupyter MCP, pandas, matplotlib e scikit-learn para a divisão.

**Especificação:** [Etapa 02](etapa-02-spec.md).

## Arquivos e ordem das células

- `notebooks/insurance_analysis.ipynb` recebe a seção **Etapa 02 — Data Quality**, sem substituir o trabalho já validado. Use `0.0 — Imports` para cada import novo e `0.1 — Helper Functions` para definições reutilizáveis, com docstrings em português.
- `data/raw/insurance_data.csv` é a fonte preservada. `data/processed/insurance_split_manifest.csv` é a saída da 02.7 após aprovação do método e dos critérios de elegibilidade.
- Antes da primeira edição, conferir a conexão MCP e a execução de uma célula em notebook descartável, caso o servidor ou kernel tenha mudado. No notebook de trabalho, insira a célula de uma subetapa, execute, confira a saída e apresente a evidência antes de escrever a próxima. Se houver mais de uma célula para a mesma subetapa, mantenha a mesma sequência.
- Cada subetapa usa o formato **seção Markdown → cálculo ou tabela → verificações → aceite**. Só avance após registrar a validação do usuário na tabela deste plano.

## Sequência de implementação e verificações

- [x] **02.1.1 — Data Description.** Snapshot bruto carregado, preservando marcadores textuais. A célula por MCP conferiu 12 entradas únicas e na ordem do cabeçalho. O dicionário registrou alvo, identificador, categorias, medidas, momento de disponibilidade e confirmações de negócio pendentes. O uso de `annual_premium` e `policy_sales_channel` depende da confirmação da origem.
- [x] **02.1.2 — Data Dimension.** A célula por MCP reconciliou 381.109 linhas, 12 colunas e 381.109 IDs preenchidos e distintos. A auditoria encontrou zero duplicatas integrais excedentes, IDs repetidos e IDs conflitantes. O notebook registra as convenções e as verificações.
- [ ] **02.2 — Data Types.** Comparar `dtypes` inferidos ao esquema lógico aprovado no dicionário. Registrar campos binários, categóricos e numéricos. Mostrar colunas cujo tipo será convertido e distinguir o código lógico do dtype usado para armazená-lo.
- [ ] **02.3 — Check NA.** Definir função de auditoria em `0.1` quando houver lógica reutilizável. Mostrar ausências nativas, brancos, candidatos a sentinela e incompatibilidades de domínio em quadros separados ou com uma coluna de tipo. Usar percentuais sobre o total de linhas e registrar sobreposição entre regras. Validar, com um exemplo pequeno na célula, que a função identifica um branco e mantém uma categoria válida.
- [ ] **02.4 — Fillout NA.** Propor tratamento por coluna e ocorrência. Se houver exclusão ou consolidação, mostrar as contagens e a regra, pedir aceite e aplicar depois. Gerar o dataset de trabalho `dados_qualidade` e reconciliar as linhas e a prevalência antes e depois. Registrar tratamentos aprendidos para a Etapa 05.
- [ ] **02.5 — Change Types.** Aplicar o esquema lógico à cópia de trabalho com mapeamentos auditáveis. Mostrar dtypes e domínios antes e depois. Conferir códigos, alvo, contagens, ausências e correspondência de ID.
- [ ] **02.6 — Descriptive Statistics.** Criar `num_attributes` e `cat_attributes` a partir do esquema aprovado. Mostrar a composição dos dois grupos e a distribuição do alvo em separado. Confirmar que todos os campos candidatos foram contabilizados, com exclusões ou pendências justificadas.
- [ ] **02.6.1 — Numerical Attributes.** Gerar tabela com `min`, `max`, `range`, `mean`, `median`, `std`, `skew`, `kurtosis` e quantidade válida por coluna. Registrar convenções de desvio padrão amostral e curtose em excesso. Reconciliar `range = max − min` e destacar extremos para investigação, sem ajustar corte global para modelagem.
- [ ] **02.6.2 — Categorical Attributes.** Gerar tabelas completas de classes e proporções e gráficos por variável. Se houver alta cardinalidade, limitar o gráfico às dez classes mais frequentes e agregar o restante em `Outras`, mantendo a tabela completa. Conferir que cada tabela e gráfico somam ao volume de referência e que faltantes, se existirem, estão explícitos.
- [ ] **02.7 — Divisão e isolamento.** Inspecionar evidências de data de evento e repetição de clientes. Apresentar o método antes de gravar. Se a base comportar divisão estratificada, usar `train_test_split` em ordem de `id` com semente 2026: reservar 40%, depois dividir esse restante ao meio com estratificação novamente. Se os dados exigirem data ou grupos, atualizar o método com o usuário. Repetir a divisão com os mesmos insumos e conferir IDs, cobertura, proporções, prevalência e ausência de sobreposição. Salvar o manifesto pelo notebook via MCP e reler para validar as colunas e a correspondência.
- [ ] **Verificações finais da Etapa 02.** Reconciliar o volume bruto, o volume após tratamentos e a soma das partições. Apresentar regras aceitas, dúvidas de domínio, localização do manifesto e quais dados ficam reservados. Registrar qualquer influência identificada de resultados do teste histórico. Pedir aceite da Etapa 02.

## Aprovações

| Decisão | Estado |
|---|---|
| Especificação e plano da Etapa 02 | Aprovados em 02/12/2026 |
| 02.1.1 — Data Description | Aprovada em 02/12/2026 |
| 02.1.2 — Data Dimension | Executada em 02/12/2026, aguardando aceite |
| 02.2 — Data Types | Pendente |
| 02.3 — Check NA | Pendente |
| 02.4 — Fillout NA | Pendente |
| 02.5 — Change Types | Pendente |
| 02.6 — Descriptive Statistics | Pendente |
| 02.6.1 — Numerical Attributes | Pendente |
| 02.6.2 — Categorical Attributes | Pendente |
| 02.7 — Divisão e isolamento | Pendente |
| Resultado e verificações da Etapa 02 | Pendentes |
