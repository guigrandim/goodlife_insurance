# Etapa 03 — Especificação de inteligência de negócio

**CRISP-DM:** entendimento do negócio e preparação das hipóteses. **Estado:** proposta para aprovação.

## Objetivo

Identificar hipóteses verificáveis e atributos candidatos que ajudem a entender o interesse declarado em seguro veicular e a priorizar clientes para até 20.000 tentativas de ligação. As hipóteses serão avaliadas na Etapa 04 usando o treino definido pelo manifesto da Etapa 02.

## Insumos e premissas

- O notebook é `notebooks/insurance_analysis.ipynb`. A base tipada e o manifesto `data/processed/insurance_split_manifest.csv` fornecem os registros de treino, validação e teste. Verificar a correspondência por `id` e manter validação e teste reservados.
- O alvo `response` registra interesse declarado. Hipóteses tratam de associação com interesse. A avaliação de compra e retorno incremental depende de dados comerciais ou piloto.
- O dicionário consultado descreve `vintage` como dias de relacionamento, `annual_premium` como prêmio anual e `policy_sales_channel` como código anonimizado do canal de contato. O produto, a moeda e a data do prêmio, assim como o momento de registro do canal, não foram especificados. Manter esses campos condicionados à disponibilidade antes da ligação.
- As análises históricas sugerem associação de interesse com seguro prévio, dano, idade do veículo e idade do cliente. Use-as como ponto de partida para formular perguntas, e avalie-as no treino.

## 03.01 — Mind Map Hipótese

Desenhar um mapa legível no notebook com **interesse declarado em seguro veicular** no centro e quatro grupos de possíveis explicativas: cliente, veículo, relacionamento e canal. Identificar em cada ramo os campos presentes e destacar fatores conceituais ausentes, como valor, modelo e ano exato do veículo. As ligações representam hipóteses para investigação.

O usuário definiu como referência um mapa com fundo branco, caixa central e ramos curvos coloridos que se subdividem. Cada grupo deve se desdobrar em fatores concretos, incluindo exemplos conceituais ausentes da base. Variáveis derivadas candidatas devem ter origem e regra documentadas.

**Aceite:** o mapa mostra o alvo, os quatro grupos e as variáveis disponíveis. Fatores ausentes estão identificados. A seção registra riscos de disponibilidade temporal e uma verificação de leitura do gráfico.

## 03.02 — Hipóteses de negócio

Criar dez hipóteses sobre `response` e ordená-las por relevância esperada para a decisão comercial. Para cada uma, registrar população, comparação ou recorte, resultado esperado, campo necessário, justificativa, possibilidade de teste e ressalva de disponibilidade. Priorizar cinco para a EDA bivariada da Etapa 04. A prioridade é uma avaliação de negócio anterior aos resultados das comparações.

Propor atributos derivados somente quando sua fórmula puder ser calculada com dados disponíveis antes da tentativa. Registrar origem, fórmula candidata, casos-limite e possível redundância ou multicolinearidade com os campos de origem. A confirmação empírica e a incorporação dos atributos ocorrerão na Etapa 04, conforme o plano do projeto.

**Aceite:** existem dez hipóteses distintas, cinco estão priorizadas para avaliação posterior e os atributos candidatos têm origem e fórmula documentadas. Os recortes e comparações são viáveis no treino ou estão assinalados como dependentes de confirmação.

## Verificações e aprovação

Verificar correspondência dos IDs de treino ao manifesto, disponibilidade pré-ligação, distinção entre associação e efeito causal, risco de vazamento, suporte das categorias e dependências entre campos. Explicitar limitações das fontes. Apresentar o mapa e a tabela em sequência, com aceite ao final de cada subetapa e ao final da etapa.
