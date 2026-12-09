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
- [x] **02.2 — Data Types.** A execução via MCP conferiu os 12 dtypes com o esquema lógico. `region_code` e `policy_sales_channel` têm dtype `float64`, mas os 53 e 155 valores únicos observados são inteiros e não têm parte fracionária; serão tratados como categorias nominais. Os três indicadores têm domínio `{0, 1}` e `vehicle_damage` contém `No` e `Yes`. A auditoria registrou zero ausências. O texto das células 02.2 foi regravado em UTF-8 após corrigir a codificação do canal PowerShell, conferido no arquivo salvo e executado novamente sem erros.
- [ ] **02.3 — Check NA.** Definir função de auditoria em `0.1` quando houver lógica reutilizável. Mostrar ausências nativas, brancos, candidatos a sentinela e incompatibilidades de domínio em quadros separados ou com uma coluna de tipo. Usar percentuais sobre o total de linhas e registrar sobreposição entre regras. Validar, com um exemplo pequeno na célula, que a função identifica um branco e mantém uma categoria válida.
- [x] **02.4 — Fillout NA.** A auditoria aprovada não identificou ausências ou marcadores textuais. A cópia `dados_qualidade` manteve 381.109 linhas e 46.710 interessados, com prevalência de 12,26%. A célula executada pelo MCP confirmou igualdade com a fonte auditada. A validade comercial dos códigos e possíveis sentinelas numéricas seguem para investigação.
- [x] **02.5 — Change Types.** A célula via MCP converteu os códigos de região e canal para `Int64`, os campos textuais para categorias e `vehicle_age` para categoria ordenada. A comparação confirmou preservação de valores, quantidades de valores únicos, ausências, 381.109 IDs e distribuição do alvo. A validade comercial dos códigos permanece pendente.
- [x] **02.6 — Descriptive Statistics.** A célula via MCP criou `num_attributes` com três colunas e `cat_attributes` com sete colunas. Os grupos são disjuntos e contabilizam todas as explicativas candidatas. O alvo foi apresentado separadamente, com 46.710 interessados e 334.399 sem interesse declarado. O uso de `annual_premium` e `policy_sales_channel` permanece condicionado à confirmação de origem.
- [x] **02.6.1 — Numerical Attributes.** A tabela executada via MCP apresentou as estatísticas para `age`, `annual_premium` e `vintage`, com 381.109 valores válidos em cada. Os ranges foram reconciliados, e o desvio padrão amostral e a curtose em excesso foram documentados. Os extremos de `annual_premium` e as pendências de unidade e produto ficaram registrados para investigação.
- [x] **02.6.2 — Categorical Attributes.** Após revisão solicitada pelo usuário, a seção mantém um resumo estrutural de classes e ausências nos 381.109 registros. Região possui 53 classes e canal 155. As frequências e gráficos detalhados ficam na 04.01, calculados no treino.
- [x] **02.7 — Divisão e isolamento.** A divisão aleatória estratificada usa semente 2027, conforme pedido de uma nova divisão. Foram reservados 40% e o restante foi dividido igualmente entre validação e teste. O manifesto foi gravado e relido via MCP, com IDs únicos, cobertura integral e reprodutibilidade verificadas. Não há data de evento documentada para separação temporal.
- [x] **Verificações finais da Etapa 02.** A base e o manifesto conciliam 381.109 IDs. O notebook registra as contagens, pendências de domínio, isolamento do teste e limitação do reaproveitamento dos mesmos clientes após análises históricas.

## Aprovações

Consulta adicional de 08/12/2026: o dicionário reproduzido na [Analytics Vidhya](https://www.analyticsvidhya.com/blog/2021/06/cross-sell-prediction-solution-to-analytics-vidya/) confirma que `vintage` é o número de dias de relacionamento e define `annual_premium` como prêmio anual e `policy_sales_channel` como código anonimizado de contato. Produto, moeda e data do prêmio e momento de registro do canal não são informados nessa descrição. A página do [Kaggle](https://www.kaggle.com/datasets/anmolkumar/health-insurance-cross-sell-prediction) foi identificada, mas seu conteúdo não ficou legível pela ferramenta de consulta.

| Decisão | Estado |
|---|---|
| Especificação e plano da Etapa 02 | Aprovados em 02/12/2026 |
| 02.1.1 — Data Description | Aprovada em 02/12/2026 |
| 02.1.2 — Data Dimension | Aprovada em 08/12/2026 |
| 02.2 — Data Types | Aprovada em 08/12/2026 |
| 02.3 — Check NA | Aprovada em 08/12/2026 |
| 02.4 — Fillout NA | Aprovada em 08/12/2026 |
| 02.5 — Change Types | Aprovada em 08/12/2026 |
| 02.6 — Descriptive Statistics | Aprovada em 08/12/2026 |
| 02.6.1 — Numerical Attributes | Aprovada em 08/12/2026 |
| 02.6.2 — Categorical Attributes | Aprovada em 08/12/2026 |
| 02.7 — Divisão e isolamento | Aprovada em 08/12/2026 |
| Resultado e verificações da Etapa 02 | Aprovados em 08/12/2026 |
