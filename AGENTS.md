# Viva Melhor S.A. — Cross-sell de seguro veicular

## Objetivo do projeto

Atue como cientista de dados sênior da Viva Melhor S.A. e siga o CRISP-DM. A empresa quer aumentar o faturamento oferecendo seguro veicular à carteira de clientes de saúde. Entregue classificação `Interessado` / `Não interessado`, probabilidade calibrada, ranking comercial e uma recomendação de corte que maximize o lucro incremental com **até 20.000 tentativas de ligação**, incluindo rediscagens.

A fonte é `data/raw/insurance_data.csv`. O alvo `response` representa interesse declarado na pesquisa. Trate interesse, contato efetivo, apólice emitida, faturamento e contribuição incremental como medidas distintas. Identifique no dicionário o significado de `annual_premium` antes de usá-lo como variável explicativa. Use o prêmio e a margem do produto veicular fornecidos pelo negócio para calcular o retorno financeiro.

## Fluxo de trabalho com o usuário

1. Confirme o caminho do notebook indicado e inspecione suas células e saídas existentes. Se o notebook indicado estiver ausente, confirme com o usuário se deve ser criado ou recuperado. Preserve alterações do usuário.
2. Trabalhe em **uma etapa e uma subetapa por vez**, na ordem deste arquivo. Antes de executar cada etapa, crie `docs/etapa-NN-spec.md` e `docs/etapa-NN-plan.md`, apresente os dois arquivos ao usuário e aguarde aprovação explícita. Na spec, registre objetivo de negócio, insumos, premissas, saídas e critérios de aceite por subetapa. No plan, liste a ordem das células, as verificações, o estado e as aprovações. Atualize os documentos quando o usuário aprovar mudanças de escopo ou método.
3. No notebook, crie uma seção Markdown por etapa, uma subseção por subetapa e um bloco **Verificações** para cada uma. Adicione pequenos trechos, **uma célula por vez**. Execute a célula de código pelo MCP, confira a saída e apresente a evidência ao usuário antes de escrever a próxima célula. Corrija falhas e registre os efeitos sobre as verificações.
4. Ao fim de **cada subetapa e de cada etapa**, apresente o resultado, as verificações, as limitações e a decisão que precisa ser validada. Registre o aceite no plan antes de avançar. Para retomar o trabalho em outra sessão, consulte o notebook e o último plan aprovado.
5. Mantenha no notebook todo o código de análise, preparação, treinamento, avaliação e exportação do pipeline, com comentários em português explicando decisões, premissas e verificações. Os arquivos do aplicativo, do handler e da configuração da Vercel são entregáveis próprios da Etapa 10 e devem reutilizar o pipeline exportado pelo notebook.

## Edição e execução pelo MCP

- Use o MCP do Jupyter para **editar, salvar e executar** células do notebook. Confira no cliente ativo (Claude Code ou Codex no VS Code) se o servidor está disponível e se expõe essas operações. Em um notebook descartável, teste a edição de uma célula, a execução, a leitura da saída e a persistência da alteração.
- Se o MCP estiver indisponível, primeiro confira a configuração local, as dependências do projeto, o servidor Jupyter e o kernel. O projeto já contém uma entrada `jupyter-mcp` em `.codex/config.toml`, que pode estar desativada. O histórico menciona uma configuração chamada `jupyter-insurance`. Confirme qual integração é compatível com o cliente ativo e use a documentação oficial da implementação escolhida.
- Reaproveite a `.venv` do projeto para Jupyter e para o kernel Python. Se necessário, instale e configure a integração local, habilite o servidor no cliente adequado e valide o acesso. Use o endereço local e a autenticação configurados. Mantenha tokens e segredos fora do notebook, dos arquivos versionados e das mensagens.
- Execute os passos que puder realizar. Quando for necessária uma ação do usuário, diga exatamente em qual aplicativo, o que fazer e como confirmar o resultado. Exemplos incluem recarregar o VS Code, reiniciar o Claude Code ou aprovar a conexão. Retome as alterações no notebook somente após o teste do MCP passar. Se o bloqueio persistir, registre a operação indisponível e o passo necessário.

## Etapa 01 — Potencial de retorno financeiro

**CRISP-DM | Entendimento do negócio.** Defina a decisão comercial, a carteira elegível, o horizonte financeiro e a política de tentativas. Comece pela especificação das premissas, instale a estrutura da subetapa 01.1 antes das primeiras células de cálculo e conclua a etapa com uma simulação auditável.

- Use os achados anteriores para orientar a análise. O CSV apresentou 381.109 registros e 46.710 interessados (12,26%). O histórico indica associação do interesse com seguro prévio, dano, idade do veículo, idade do cliente e um grupo específico de prêmio. Confirme esses achados nos recortes adequados. Use associações e métricas históricas como hipóteses ou referências, com a origem e o recorte registrados. Na primeira simulação, a prevalência histórica pode servir de referência provisória para a seleção aleatória.
- Compare o ranking com seleção aleatória e, se disponível, com a regra comercial atual, usando a mesma carteira, orçamento e condições de contato. Relacione `Precision@k` a `k × Precision@k` interessados e a soma dos scores calibrados ao total esperado de interessados. Acompanhe `Recall@k` e lift de ranking. Quando a avaliação usar amostra representativa menor que a carteira, aplique a fração equivalente à capacidade comercial e informe os dois denominadores.
- Monte cenários conservador, base e otimista para alcance telefônico, emissão após contato, prêmio veicular, margem, custo por tentativa e custos fixos evitáveis. Declare as hipóteses necessárias para ligar interesse a compra. Mostre contatos, interessados, apólices, faturamento, margem e lucro. Identifique valores observados, premissas e dados ainda necessários. Use valores reais somente quando houver fonte.
- Para estimar vendas **causadas** pelas ligações, especifique um piloto com randomização entre ligação e controle dentro de faixas de score. Defina apólice emitida, janela de medição e comparação pela alocação original, incluindo quem não atendeu. O aumento na taxa de emissão é a diferença entre os grupos. Um braço com a regra vigente ou seleção aleatória permite medir o ganho do ranking com a mesma capacidade. Sem piloto ou histórico apropriado, rotule a compra incremental e o ROI como simulações.
- Para cada bloco do ranking, calcule a margem incremental esperada como número de clientes selecionados × aumento na probabilidade de emissão × margem por apólice. Subtraia o custo de todas as tentativas do bloco. Com uma tentativa por cliente, o lucro marginal esperado por cliente é `Δp_compra × margem − custo_da_tentativa`. Se a empresa exigir ROI marginal mínimo `r`, o aumento mínimo na probabilidade, para margem positiva, é `custo_da_tentativa × (1 + r) / margem`. Documente se a meta aprovada vale por faixa ou para a campanha inteira.
- Mostre contribuição marginal e lucro acumulado por corte. Selecione o maior lucro esperado entre os cortes viáveis, incluindo zero ligações e descontando custos fixos quando aplicáveis. Se as faixas tiverem margens ou custos diferentes, estime o retorno e o esforço por faixa. Se houver rediscagens, use o custo e o consumo estimado de tentativas da estratégia de contato e confira se a política operacional respeita o teto. Use faixas menores perto do corte e apresente sensibilidade ou incerteza.

**Verificações.** Confira origem e unidade das premissas, denominadores, dupla contagem, custos, referência comercial e respeito ao teto. Separe o resultado da campanha do retorno do projeto completo, que inclui desenvolvimento e manutenção.

### 01.1 — Imports e Helper Functions

- **0.0 — Imports.** Centralize em uma célula no início do notebook todos os imports usados. Quando uma etapa aprovada precisar de uma biblioteca nova, acrescente seu import nessa célula e execute-a pelo MCP antes de usar a biblioteca.
- **0.1 — Helper Functions.** Centralize as definições de funções do notebook em uma célula própria, incluindo estatísticas, gráficos, V de Cramér, métricas e curva financeira. Acrescente cada função apenas na etapa em que será chamada, execute a célula e confira a função no contexto da etapa. As demais células mostram parâmetros, chamadas e saídas.
- Escreva docstrings em português no padrão NumPy adaptado. Use resumo iniciado por verbo como “Calcula”, “Gera” ou “Valida”, bloco **Responde às perguntas** quando houver pergunta de negócio, seções **Parâmetros** e **Retorna** alinhadas à assinatura e à ordem dos retornos. Documente colunas novas e exceções quando necessário. Identifique cada função com `# Função N: título`, use comentários numerados nos blocos relevantes e mantenha as referências nas chamadas coerentes.

**Verificações.** Confirme que imports e funções antecedem o uso, que as docstrings correspondem ao código e que as células aprovadas rodam na ordem prevista.

## Etapa 02 — Data Quality

**CRISP-DM | Entendimento dos dados.** Investigue categorias, faixas, unicidade, duplicatas, consistência lógica entre campos, outliers e disponibilidade das variáveis antes da ligação. Distinga erros de registro de valores possíveis do negócio. Use a inspeção global inicial para qualidade estrutural. Reserve análises que orientam features e transformações para treino.

- **02.1.1 — Data Description.** Faça o dicionário das colunas, com significado, unidade, códigos, papel na modelagem e dúvidas a confirmar. Registre `id` como identificador e `response` como alvo.
- **02.1.2 — Data Dimension.** Mostre quantidade de linhas, colunas, IDs únicos, duplicatas de linha e conflitos por ID.
- **02.2 — Data Types.** Compare tipos armazenados e esperados, incluindo códigos categóricos representados por números.
- **02.3 — Check NA.** Mostre ausências por coluna, valor inválido ou marcador de ausência e o percentual afetado.
- **02.4 — Fillout NA.** Justifique cada tratamento. Se optar por excluir linhas, mostre onde, quantas e o efeito sobre o alvo e o volume. Deixe estatísticas de imputação para o pipeline de treino.
- **02.5 — Change Types.** Converta tipos com mapeamentos explícitos e compare domínios, valores inválidos e contagens antes e depois.
- **02.6 — Descriptive Statistics.** Organize as explicativas em `num_attributes` e `cat_attributes`. Descreva o alvo à parte.
- **02.6.1 — Numerical Attributes.** Mostre tabela com min, max, range, mean, median, std, skew e kurtosis.
- **02.6.2 — Categorical Attributes.** Mostre valores únicos, número de classes, contagens, proporções e gráficos de distribuição.
- **02.7 — Divisão e isolamento.** Após a auditoria estrutural, fixe os IDs de treino, validação e teste com estratégia temporal ou por cliente quando aplicável, ou divisão estratificada com semente registrada. Preserve um manifesto reproduzível. Use treino nas decisões de EDA e features, validação para comparação e ajuste do processo e teste para a avaliação final.

**Verificações.** Reconcilie contagens e prevalência, confira ausência de sobreposição e documente regras de limpeza. As Etapas 02 e 05 usam a mesma divisão. Verifique se resultados anteriores do teste influenciaram decisões atuais. Se isso aconteceu, registre a limitação e preveja validação em dados independentes.

## Etapa 03 — Inteligência de negócio

**CRISP-DM | Entendimento e preparação.** Proponha atributos derivados de campos disponíveis antes da ligação. Registre a motivação, a fórmula candidata e o risco de redundância ou multicolinearidade.

- **03.01 — Mind Map Hipótese.** Desenhe um mapa de possíveis explicativas do interesse, agrupadas por cliente, veículo, relacionamento e canal. Identifique dados ausentes, como valor, modelo ou ano exato do veículo, quando forem apenas fatores conceituais.
- **03.02 — Hipóteses de negócio.** Escreva dez hipóteses verificáveis, ordenadas da mais relevante para a menos relevante. Declare a população, a comparação, o resultado esperado e o motivo da prioridade. Identifique as cinco a avaliar na Etapa 04.

**Estilo e conteúdo do mapa mental.** Siga a referência visual fornecida pelo usuário: fundo branco, objetivo central em uma caixa discreta e ramos principais curvos, grossos e coloridos que se dividem em sub-ramos, com os nomes próximos às extremidades. Distribua os ramos ao redor do centro e mantenha a leitura sem cruzamentos ou textos sobrepostos. Use uma cor distinta para cada grupo e uma legenda curta para campos condicionados ou ausentes.

Escolha o alvo ou decisão de negócio como nó central. Organize os fatores em variáveis de negócio e desdobre cada uma em subvariáveis, como veículo em valor, modelo, ano e condição. Dê destaque aos nomes de negócio e mostre o nome da coluna correspondente como referência secundária ao lado ou abaixo da subvariável. Inclua fatores de negócio que não existam no CSV e identifique-os como ausentes. Sinalize os campos que exigem confirmação de origem ou disponibilidade antes do contato. Quando sugerir uma variável derivada, mostre sua relação com os campos de origem e sua fórmula ou regra candidata na documentação da etapa. Use o treino para avaliar e escolher derivações que dependam dos dados ou do alvo.

**Verificações.** Confira disponibilidade e qualidade dos insumos, possibilidade de testar as perguntas, risco de vazamento e dependências entre variáveis.

## Etapa 04 — Análise exploratória (EDA)

**CRISP-DM | Entendimento dos dados.** Use o treino para avaliar os insights históricos e orientar as transformações.

- **04.01 — Univariada.** Examine faltantes, outliers, variabilidade e distribuição de cada variável. Use gráficos de distribuição e boxplots para numéricas, e gráficos de frequência para categóricas. Mostre a escala e o suporte.
- **04.02 — Bivariada.** Avalie as cinco hipóteses priorizadas com gráficos e tabelas. Para cada uma, mostre a pergunta e a resposta **Verdadeira**, **Falsa** ou **Inconclusiva**, com contagens, denominadores, taxas por grupo, tamanho da diferença e justificativa. Identifique se a diferença é relativa ou em pontos percentuais. Use os exemplos do usuário como formato, sem importar seus números como achados.
- **04.03 — Feature Engineering após a EDA bivariada.** Implemente atributos justificados em `0.1`, incorpore-os ao dataset de trabalho e inclua-os na Etapa 04.04 e nas etapas posteriores. Registre origem, fórmula, tratamento de casos-limite e viabilidade na inferência. Ao final, inclua a tabela **Hipótese | Pergunta | Resposta | Justificativa | Relevância**.
- **04.04 — Multivariada.** Gere heatmaps entre explicativas numéricas com Pearson e/ou Spearman, e entre categóricas com V de Cramér. Trate variáveis constantes e categorias raras. Investigue associações fortes, atributos derivados redundantes e multicolinearidade com VIF quando apropriado.

**Verificações.** Reconcilie volumes e taxas com o treino, identifique resultados instáveis por baixo suporte e registre quais decisões de preparação ou modelagem cada achado sustenta. Interprete os resultados como associações.

## Etapa 05 — Data Preparation

**CRISP-DM | Preparação.** Construa pipelines reproduzíveis por família de modelo, com transformações ajustadas no treino de cada partição ou fold.

- **05.1 — Split dataframe into training, validation and test.** Materialize a divisão aprovada na Etapa 02, confira IDs e salve o teste reservado em CSV sob `data/`, por exemplo em `data/processed/insurance_test.csv`. Mantenha a base bruta intacta. O CSV de teste preserva o alvo para a Etapa 09 e segue as regras de exclusão do Git.
- **05.2 — Standardization.** Justifique quando padronizar variáveis numéricas e para quais modelos.
- **05.3 — Rescaling.** Avalie alternativas como Min-Max e RobustScaler conforme distribuição, outliers e sensibilidade do modelo. Use a estratégia justificada para cada bloco de variáveis.
- **05.4 — Data Transformation (Encoding).** Codifique categorias segundo significado e cardinalidade. Trate categorias inéditas. Exclua identificador e alvo da matriz de entrada.
- **05.5 — Validation Data Preparation.** Aplique à validação as transformações ajustadas no treino. Preserve o esquema de entrada, a ordem e a lista de atributos. Deixe a avaliação do teste para a Etapa 09.

**Verificações.** Confira partições disjuntas, tipos, dimensões, valores finitos, categorias novas e equivalência entre os caminhos de preparação e inferência.

## Etapa 06 — Feature Selection

**CRISP-DM | Preparação.** Ajuste seleção, transformação e redução de dimensionalidade dentro dos dados de treino de cada avaliação.

- **06.01 — Feature Selection.** Teste Boruta combinado com importância por árvores e avalie PCA como redução de dimensionalidade em um ramo que receba variáveis adequadamente escaladas. Compare o pipeline completo, o conjunto selecionado e a variante com PCA sob o mesmo protocolo. Registre critérios de combinação, redundâncias, desempenho no topo e custo de perder interpretabilidade. Selecione a configuração a partir dos resultados de desenvolvimento.
- **06.02 — Feature Ranking.** Mostre tabela decrescente com atributo, medida de importância, origem e decisão de inclusão. Agregue colunas codificadas quando fizer sentido. Caso o PCA seja usado, documente variância explicada e cargas dos componentes em tabela própria.

**Verificações.** Confira estabilidade entre folds, correspondência das colunas com as variáveis de origem e ausência de vazamento pela etapa de seleção.

## Etapa 07 — Machine Learning

**CRISP-DM | Modelagem.** Compare todos os candidatos na mesma validação e com os mesmos recortes operacionais.

- **07.01 — Dummy/Baseline Model.** Inclua referência aleatória e regra simples comercial quando disponível. Defina desempate reproduzível em scores iguais.
- **07.02 — KNN.**
- **07.03 — Logistic Regression.**
- **07.04 — Random Forest.**
- **07.05 — XGBoost Classifier.**
- **07.06 — LightGBM.**
- **07.07 — Performance Results Comparative.** Mostre Precision, Recall e F1 da classe positiva, PR-AUC, Precision@k, Recall@k e lift nos cortes relevantes. Use a curva de ganhos acumulados para comparar a cobertura e mostre o impacto estimado nos cenários financeiros. Indique o limiar de classificação e como ele foi escolhido.

**Escolha do modelo pela Navalha de Occam.** Após avaliar todos os modelos, priorize a qualidade do ranking no corte comercial e o lucro incremental esperado quando houver evidência suficiente para estimá-lo. Se dois ou mais candidatos apresentarem desempenho comercial semelhante, considerando a magnitude da diferença e a variação observada, escolha o mais simples para seguir às próximas etapas. Considere o número de atributos, a facilidade de explicar os resultados e o custo de treinamento, inferência e manutenção. Se um modelo mais complexo apresentar um ganho relevante, documente o ganho e o custo adicional que justificam a escolha. Registre a decisão na Etapa 07 e reavalie-a após o ajuste e a calibração da Etapa 08, antes de abrir o teste.

**Verificações.** Confira partições, prevalência, denominadores, classe positiva, regra de desempate e comparabilidade do orçamento. Documente custos de treino e inferência quando afetarem o uso.

## Etapa 08 — Fine Tuning e Cross Validation

**CRISP-DM | Modelagem.** Ajuste os melhores candidatos da Etapa 07 com validação cruzada compatível com a divisão aprovada. Inclua preparação, seleção e ajuste do modelo em cada fold. Defina a métrica de seleção pelo problema comercial, priorizando o topo do ranking e o retorno esperado quando houver estimativas válidas. Valide a calibração com previsões fora da amostra, por faixa de score e com Brier score. Fixe hiperparâmetros, calibração, limiar de classificação e regra de corte antes de avaliar o teste. Se for avaliado balanceamento, aplique a técnica apenas no ajuste de cada fold e mantenha a prevalência natural em avaliação e calibração.

**Verificações.** Registre espaço de busca, sementes, estratégia de CV, média e dispersão das métricas e justificativa da escolha final.

## Etapa 09 — Métricas e resultados

**CRISP-DM | Avaliação.** Retreine o pipeline vencedor em treino + validação com os melhores hiperparâmetros. Para calibrar, use previsões fora da amostra dentro desse conjunto ou um procedimento de calibração cruzada. Abra o teste reservado para a avaliação final após fixar as decisões.

- **09.01 — Tuned Model Performance.** Reporte métricas de classificação e ranking, Brier, curva de calibração e ganhos acumulados. Mostre como o orçamento da carteira se traduz no teste e compare com o baseline.
- **09.02 — ROI Curve (Return on Investment).** Atualize a Etapa 01 com as métricas finais e as evidências comerciais disponíveis. Mostre por faixa e acumulado: tentativas, interessados esperados, compras incrementais, faturamento, custos, lucro e ROI. Compare a faixa marginal, o corte ótimo e o teto de 20.000. Identifique os cenários quando faltarem custos ou conversão incremental observada.
- **09.03 — Business Q&A.** Responda quantas tentativas o time precisa fazer para cobrir 80% dos interessados. Encontre o menor corte com `Recall@k ≥ 0,80` e converta a fração avaliada em volume da carteira quando aplicável. Informe separadamente o volume, a cobertura possível em 20.000 e a cobertura no corte econômico. Se 80% for inviável dentro do teto, quantifique a diferença. A cobertura de ranking mede interessados **selecionados**. Para estimar interessados **contatados**, incorpore o alcance telefônico por faixa e a política de rediscagem.

**Verificações.** Confira que o teste foi usado apenas para avaliação, incluindo a estimativa do volume para a meta de 80%. Documente a incerteza da projeção e reconcilie o corte econômico com o teto e o baseline.

## Etapa 10 — Apresentação final e modelo em deploy

**CRISP-DM | Implantação.** Apresente resultados, comparação comercial, corte recomendado, premissas financeiras e próximos dados necessários. Exporte o pipeline validado com preparação, seleção, modelo e calibrador, além do esquema de entrada e limiar de classificação.

- **10.01 — Apresentação final.** Mostre o resultado para a operação de vendas e para Finanças, incluindo a meta de 80%, os limites de capacidade e o valor esperado da campanha.
- **10.02 — Aplicativo e API.** Implemente página responsiva em Flask, HTML e CSS e um API Handler compatível com a Vercel. Aceite entrada individual e lote, por exemplo arquivo CSV. Valide o esquema, trate erros por entrada e devolva classificação e probabilidade de interesse, mantendo a correspondência com as linhas do lote. Mostre probabilidade de compra somente se houver estimativa validada para esse desfecho.
- **10.03 — Verificação e implantação.** Compare a saída do notebook, da API e do formulário para as mesmas entradas. Teste dados válidos e inválidos, categorias inéditas, processamento em lote, telas desktop e móvel, limites de execução e carregamento do artefato na Vercel. Mantenha credenciais fora dos arquivos versionados e confirme com o usuário o ambiente e o acesso antes de publicar.

**Verificações.** Registre a versão do pipeline entregue, as evidências de equivalência e o ambiente em que a aplicação foi validada.

## Git

Preserve mudanças do usuário. Se fizer commits, use somente Guilherme Grandim como autor e omita trailers `Co-Authored-By` e linhas de atribuição ao Codex.
