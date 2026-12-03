# Etapa 02 — Especificação de Data Quality

**CRISP-DM:** entendimento dos dados. **Estado:** proposta para aprovação.

## Objetivo e insumos

Identificar quais campos e registros são confiáveis para análise, documentar decisões de qualidade e reservar treino, validação e teste de forma reproduzível. A fonte é `data/raw/insurance_data.csv`. O trabalho continua em `notebooks/insurance_analysis.ipynb`, com edição, execução e gravação de células pelo MCP.

A Etapa 01 confirmou 381.109 registros e 46.710 respostas positivas. Esses totais são a referência para reconciliar a auditoria. `response` é o alvo de interesse declarado e `id` é um identificador. Os códigos `region_code` e `policy_sales_channel` representam categorias. O dicionário deve confirmar as demais unidades e semânticas, em especial a moeda, o produto e o momento de registro de `annual_premium`, a unidade de `vintage` e a disponibilidade do canal antes da oferta.

## Entregas e critérios de aceite

| Subetapa | Entrega | Critério de aceite |
|---|---|---|
| **02.1.1 — Data Description** | Dicionário de dados para as 12 colunas, com descrição, unidade ou domínio esperado, papel e disponibilidade antes da tentativa. | Cada coluna do cabeçalho tem uma entrada. Origem e lacunas são explícitas. Cada uso dependente de confirmação fica sinalizado. |
| **02.1.2 — Data Dimension** | Contagem de linhas, colunas, IDs preenchidos e distintos, duplicatas integrais, IDs repetidos e IDs conflitantes. | A auditoria distingue registros idênticos de diferenças nos dados ou no alvo. Contagens e denominadores permitem reconciliar o total. |
| **02.2 — Data Types** | Tabela por coluna com tipo inferido, tipo lógico esperado e inconsistências. | Os códigos aparecem como categorias no esquema lógico. Identificador, alvo, binários, medidas e categorias têm papéis explícitos. |
| **02.3 — Check NA** | Tabela de ausências nativas, campos em branco, marcadores suspeitos e valores fora de domínios conhecidos, com contagens e proporções por coluna. | Cada classe de ocorrência tem regra verificável e denominador. Marcadores potencialmente válidos são avaliados por coluna. |
| **02.4 — Fillout NA** | Registro das ocorrências e da decisão de manter, normalizar, excluir ou encaminhar para tratamento no pipeline. | Se houver exclusão, mostrar motivo, coluna, linhas afetadas, total removido e prevalência antes e depois. Sem exclusão, mostrar o volume preservado. |
| **02.5 — Change Types** | Conversão explícita em cópia de trabalho e auditoria de domínios antes e depois. | Alvo binário, códigos categóricos preservados, contagens reconciliadas e nenhuma ausência criada silenciosamente. |
| **02.6 — Descriptive Statistics** | Objetos `num_attributes` e `cat_attributes` com as explicativas e resumo do alvo à parte. | Os dois grupos são disjuntos, e as colunas candidatas e provisórias ficam identificadas. `id` e `response` ficam fora dos grupos de explicativas. |
| **02.6.1 — Numerical Attributes** | Tabela com min, max, range, mean, median, std, skew e kurtosis, mais suporte. Resumo de faixas e extremos para investigar. | Metodologia e unidades ficam explícitas. Extremos plausíveis são diferenciados de valores que violam uma regra confirmada. |
| **02.6.2 — Categorical Attributes** | Classes observadas, contagens, proporções e gráficos de distribuição por variável. | Categorias de alta cardinalidade mantêm a tabela completa. Se o gráfico mostrar só as maiores, `Outras` preserva o volume restante e a legenda informa a regra. |
| **02.7 — Divisão e isolamento** | Partições fixadas, manifesto de IDs e tabela de contagens e prevalência. | Cada registro elegível pertence a uma única partição. A estratégia é reproduzível. O teste fica reservado à Etapa 09 e a Etapa 05 usa o mesmo manifesto. |

## Regras para qualidade e prevenção de vazamento

- Preserve o CSV bruto. A auditoria global da Etapa 02 cobre qualidade estrutural, domínios, contagens e descrições gerais. Use o treino nas decisões sobre atributos, faixas aprendidas, outliers exploratórios, imputação e transformações. Use validação para comparação e teste para avaliação final.
- Compare domínios confirmados e consistências lógicas usando campos disponíveis antes do contato. Separe **violação confirmada**, **valor plausível** e **semântica a verificar**. Por exemplo, um prêmio pouco frequente pode ser um valor comercial válido. Confirme a origem de um campo de canal antes de o incluir como explicativa.
- Se houver identificadores repetidos, investigue a unidade de análise e conflitos. Um único cliente deve permanecer em uma partição. Se for preciso excluir ou consolidar registros, proponha a regra e apresente a evidência antes de aplicá-la. Use imputação aprendida somente mais tarde, dentro do treino de cada avaliação.
- Se houver data confiável do evento, avalie divisão temporal. Se houver múltiplos registros por cliente aptos ao uso, avalie divisão por grupo. Para uma base sem data de evento e com um registro elegível por cliente, a proposta é **60% treino, 20% validação e 20% teste**, ordenada por `id`, com estratificação em `response` e semente **2026**, mantendo a estrutura do histórico. `vintage` é um campo de duração a confirmar e, sozinho, não define a data do evento.
- Salve o manifesto proposto em `data/processed/insurance_split_manifest.csv`, com apenas `id` e `particao`. Registre no notebook a identidade do arquivo de origem, o critério de elegibilidade, a ordenação, a semente e as proporções. A Etapa 05 fará a exportação do dataset de teste. Revise a proveniência das escolhas para identificar influência de resultados históricos do teste. Se houver essa influência, registre a limitação e preveja confirmação em uma amostra independente.

## Validação com o usuário

Cada subetapa termina com resultados, as verificações correspondentes e um pedido de aceite antes de avançar. Na 02.4, apresente alterações propostas e seus impactos antes de aplicar uma exclusão ou consolidação. Na 02.7, apresente a estratégia que os dados sustentam antes de gravar o manifesto. Encerre a Etapa 02 com a reconciliação final e o aceite do usuário.
