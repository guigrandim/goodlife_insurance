# Etapa 04 — Especificação da análise exploratória

**CRISP-DM:** entendimento e preparação dos dados. **Estado:** proposta para aprovação.

## Objetivo e insumos

Investigar os dados de treino para entender distribuições e associações com o interesse declarado, avaliar as cinco hipóteses priorizadas e fundamentar atributos candidatos. A fonte de trabalho é o recorte de treino da Etapa 03, recuperado por IDs do manifesto da Etapa 02. O notebook é `notebooks/insurance_analysis.ipynb`.

O treino contém 228.665 registros. O alvo `response` representa interesse declarado. A base não identifica uma data de evento e a divisão é aleatória estratificada. Os resultados são associações descritivas, e o teste fica reservado para a avaliação final. O produto, a moeda e a data de `annual_premium` e o momento de registro de `policy_sales_channel` não foram especificados pela documentação consultada. `vintage` representa dias de relacionamento.

## 04.01 — Análise univariada

Para cada variável do treino, examinar ausências, variabilidade e distribuição. Exibir histogramas e boxplots para `age`, `annual_premium` e `vintage`, com suporte e escala. Exibir frequências para as variáveis categóricas e o alvo. Para códigos de alta cardinalidade, manter as contagens completas e apresentar as dez classes mais frequentes no gráfico, agrupando o restante em `Outras`. Identificar extremos por uma regra exploratória explícita, mostrando também limites, quantidades e proporções. Um extremo observado deve ser investigado no contexto do negócio.

**Aceite:** cada variável tem uma descrição apropriada e os volumes reconciliam com o treino. As regras de identificação de extremos e suas limitações ficam documentadas.

## 04.02 — Análise bivariada

Avaliar as cinco hipóteses priorizadas na Etapa 03 usando tabelas e gráficos de taxa de `response = 1`: seguro prévio, dano anterior, idade do veículo, faixa etária e interação entre seguro prévio e dano. Registrar para cada grupo quantidade total, interessados, taxa e diferença. Para comparações direcionais, reportar a diferença em pontos percentuais e, quando o denominador permitir, a diferença relativa.

Classificar como **Verdadeira** ou **Falsa** quando os grupos forem válidos e houver evidência suficiente para a direção proposta, e como **Inconclusiva** quando dados ausentes, suporte insuficiente ou incerteza impedirem uma conclusão. Definir antes dos cálculos os critérios de suporte e incerteza e registrá-los no notebook. Os rótulos se referem à evidência observada e à hipótese operacional definida.

**Aceite:** as cinco hipóteses têm pergunta, tabela, gráfico, conclusão e justificativa com denominadores e suporte. A hipótese da interação documenta que seus grupos se sobrepõem aos das hipóteses individuais.

## 04.03 — Feature Engineering após a EDA bivariada

Avaliar os três candidatos da Etapa 03 à luz da EDA. Implementar somente os justificados, por funções na seção `0.1 — Helper Functions`, com entradas, saídas, valores inválidos e ausências documentados. Atributos com limiar aprendido, como a mediana de `vintage`, recebem o valor ajustado no treino ou fold como entrada. Criar um dataset de treino enriquecido e documentar como a mesma regra será aplicada aos demais conjuntos na Etapa 05. Não usar o alvo para calcular valores de inferência.

Ao final, mostrar a tabela **Hipótese | Pergunta | Resposta | Justificativa | Relevância**, com resultados observados e a relevância definida pela contribuição à decisão comercial e à estabilidade dos grupos.

**Aceite:** cada atributo incorporado tem fórmula, origem, justificativa, tratamento de casos-limite e disponibilidade pré-ligação. Os IDs e o alvo são preservados. A tabela resume as cinco hipóteses.

## 04.04 — Análise multivariada

No treino enriquecido, calcular Pearson e Spearman entre explicativas numéricas e V de Cramér corrigido para viés entre explicativas categóricas, com heatmaps separados. Codificar ausências como categoria somente para a análise descritiva e registrar o tratamento. Variáveis constantes produzem associação indefinida; registrar pares com categorias raras e suporte reduzido. Excluir `id` e `response` das matrizes de explicativas.

Investigar atributos derivados e suas variáveis de origem. Quando fizer sentido para um conjunto numérico codificado, apresentar VIF e explicar limitações ligadas à codificação e dependência exata. Registrar decisões como propostas para a seleção da Etapa 06.

**Aceite:** matrizes são simétricas, seus rótulos e denominadores são claros, casos indefinidos ficam visíveis e relações de redundância são descritas sem ajustar a seleção no teste.

## Aprovações

Executar uma célula por vez pelo MCP, conferir e apresentar as saídas. Pedir validação ao final de cada subetapa e ao encerrar a Etapa 04.
