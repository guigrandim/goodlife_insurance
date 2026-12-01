# Viva Melhor S.A. — Cross-sell de seguro veicular

A Viva Melhor quer aumentar o faturamento oferecendo seguro veicular à base de clientes de saúde, com capacidade de 20.000 ligações. Entregue classificação de interesse, probabilidade calibrada e ranking dos clientes elegíveis. Em `data/raw/insurance_data.csv`, `response` representa interesse declarado. Diferencie interesse, compra efetiva, faturamento e retorno líquido.

## Fluxo de trabalho

- Siga as 11 etapas na ordem abaixo e trabalhe em apenas uma por vez. No notebook, use uma seção Markdown por etapa e uma subseção **Verificações** com evidências, premissas e pendências. Ao final de cada etapa, apresente os resultados, peça validação explícita ao usuário e aguarde antes de avançar.
- Execute duas rodadas de CRISP-DM. Na primeira, faça as Etapas 01 a 10 com a distribuição natural da classe-alvo, sem reamostragem e sem pesos de classe nos modelos de propensão. Registre que a triagem já realizada com Boruta na Etapa 05 usou pesos internos na floresta de seleção. Após a validação da Etapa 10, reinicie na Etapa 01 e percorra todas as etapas até a 10 novamente com uma estratégia de balanceamento. Preserve os resultados da primeira rodada para comparação e peça validação ao fim de cada etapa também na segunda. Na Etapa 11, publique o pipeline escolhido após comparar as duas rodadas.
- Na segunda rodada, refaça a avaliação de cada etapa e registre o que muda com o balanceamento. Mantenha a prevalência natural na base bruta, na EDA descritiva, na validação, na calibração e no teste. Aplique reamostragem ou pesos somente ao ajustar o modelo no treino de cada fold, conforme a técnica escolhida. Compare as rodadas pelo ranking no orçamento de 20 mil ligações, pela calibração e pelo ROI incremental. Use o teste apenas para avaliação final de configurações já definidas.
- Confirme qual notebook o usuário indicou antes de editar. Adicione pequenos blocos, uma célula por vez. Execute a célula, confira a saída e mostre o resultado antes de adicionar o próximo bloco.
- Na Etapa 01, escreva todo o cálculo em células auditáveis, com entradas, fórmulas e saídas visíveis. Nessa etapa, evite `def`, `lambda` e scripts auxiliares para o cálculo.
- Use `jupyter-insurance` para editar e executar células. Confirme as ferramentas no cliente ativo e abra o notebook indicado no JupyterLab em `http://127.0.0.1:8893/lab`. O servidor, o proxy e o kernel Python 3 devem usar a `.venv` da raiz deste projeto.
- Sem uma conexão utilizável, configure um MCP local do Jupyter para este projeto, instale as dependências necessárias e verifique as ferramentas em um notebook descartável. Informe ao usuário somente os passos que dependam dele, como recarregar o cliente, aprovar a conexão local ou abrir o notebook indicado. Edite e execute as células do projeto somente após validar a conexão. [Jupyter MCP Server](https://github.com/datalayer/jupyter-mcp-server)
- Use os achados exploratórios como ponto de partida e confira-os no CSV local. A análise anterior encontrou 381.109 respostas, 12,26% de interesse e associação com seguro prévio, dano e idade do veículo. O ranking preliminar obteve 40,90% de interessados no recorte proporcional às 20 mil ligações. Trate esses números como referência histórica e preserve um teste final independente de decisões orientadas pela exploração.


Se o servidor local estiver parado, execute na raiz do projeto em PowerShell e mantenha o terminal aberto. Use o endereço autenticado que o JupyterLab exibir, sem compartilhar o token. Depois de iniciar o servidor, abra uma sessão nova do Codex ou do Claude Code para recarregar o MCP.

```powershell
# Primeira instalação, se necessário
python -m venv .venv
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Inicialização do servidor
$env:JUPYTER_RUNTIME_DIR = Join-Path $env:LOCALAPPDATA 'insurance_classifier\jupyter-runtime-local'
& .\.venv\Scripts\jupyter-lab.exe --ServerApp.ip=127.0.0.1 --ServerApp.port=8893 --ServerApp.port_retries=0 --MCPExtensionApp.mcp_port=0
```
## Etapas do projeto — CRISP-DM

### Etapa 01 — Potencial de retorno financeiro
**Entendimento do negócio.** Estime alcance, vendas, faturamento incremental e retorno líquido para até 20 mil ligações. Compare a priorização por propensão com uma seleção aleatória. Explicite alcance telefônico, conversão após contato por nível de interesse, prêmio, margem e custos. Use cenários quando faltarem valores reais. \
**Verificações.** Confira o limite de ligações, as unidades, os denominadores, os custos sem dupla contagem e a sensibilidade às premissas. Identifique a origem dos valores e os parâmetros a confirmar.

### Etapa 02 — Qualidade dos dados
**Entendimento dos dados.** Audite tipos, faltantes, faixas, duplicatas, consistência lógica e outliers. Distinga valores válidos do negócio de erros de registro. Após a auditoria, fixe treino, validação e teste com divisão temporal ou por cliente quando aplicável, ou estratificada com semente registrada. \
**Verificações.** Justifique correções e conversões de tipos. Confira contagens, distribuição do alvo, ausência de sobreposição e disponibilidade das variáveis antes da ligação. Reserve o teste para a Etapa 09 e ajuste transformações somente nas partições de treino.

### Etapa 03 — Engenharia de atributos
**Preparação.** Gere atributos a partir das variáveis disponíveis antes do contato. Examine redundância e multicolinearidade. \
**Verificações.** Registre fórmula, origem, interpretação, colinearidade e tratamento de casos-limite de cada atributo avaliado.

### Etapa 04 — Análise exploratória
**Entendimento dos dados.** Explore o treino por análise univariada de faltantes, outliers, variabilidade e distribuições. Na bivariada, formule e avalie cinco hipóteses de negócio sobre o interesse declarado. Na multivariada, use uma matriz de correlação entre as explicativas e medidas de associação adequadas aos tipos. \
**Verificações.** Documente suporte amostral, tamanho das diferenças, redundâncias e limitações de interpretação.

### Etapa 05 — Seleção de atributos
**Preparação.** Combine Boruta e importância por árvores, com seleção ajustada apenas no treino. \
**Verificações.** Compare o conjunto selecionado com o completo, registre concordâncias e divergências e justifique a lista final. Em validação cruzada, refaça a seleção dentro dos folds quando ela fizer parte do pipeline avaliado.

### Etapa 06 — Preparação dos dados
**Preparação.** Defina encoders para categorias e compare padronização para distribuições aproximadamente normais com Min-Max ou RobustScaler para as demais, conforme distribuição e sensibilidade de cada modelo. Ajuste imputação, codificação e escala somente no treino de cada partição. \
**Verificações.** Confira tipos, finitude, escalas, categorias inéditas, ordem de colunas e compatibilidade de cada pipeline com seu modelo.

### Etapa 07 — Modelagem
Treine Regressão Logística, Naive Bayes, KNN, Random Forest, XGBoost e LightGBM. Compare Precision, Recall e F1 da classe positiva na mesma validação. Inclua desempenho no topo do ranking e referências aleatória e por regra simples. \
**Verificações.** Registre partições, limiares, suporte e resultados comparáveis. Para o orçamento comercial, avalie na validação a fração que 20 mil ligações representam na população elegível.

### Etapa 08 — Ajuste fino e validação cruzada
**Modelagem.** Ajuste os melhores modelos da etapa anterior com validação cruzada. Selecione hiperparâmetros, estratégia de calibração e limiar de classificação com dados de desenvolvimento, considerando o desempenho na capacidade de ligações. \
**Verificações.** Registre parâmetros, métrica de seleção, média e dispersão entre folds. Confira que cada avaliação usa predições fora da amostra de ajuste e preserve o teste.

### Etapa 09 — Avaliação final e ranking
**Avaliação.** Retreine o melhor pipeline em treino + validação com os hiperparâmetros escolhidos. Calibre com predições fora da amostra dentro desse conjunto e avalie no teste reservado. Gere classificação, probabilidade e fila decrescente de até 20 mil clientes elegíveis. \
**Verificações.** Reporte Precision, Recall, F1, Brier, curva de calibração, Precision@K, Recall@K e lift. Explicite o K usado, compare com as referências e confira orçamento, unicidade e desempate.

### Etapa 10 — Resultado financeiro final
**Avaliação.** Refaça a Etapa 01 usando as lacunas identificadas e o desempenho observado no teste. Mostre os deltas de vendas, faturamento e retorno líquido frente à hipótese inicial. \
**Verificações.** Explicite quais parâmetros mudaram e reconcilie os cenários. Se houver campanha, compare com as vendas e custos efetivamente observados. Sem campanha, reporte uma estimativa revisada.

### Etapa 11 — Produto de dados
**Implantação.** Desenhe as telas no Stitch. Implemente uma página responsiva em Flask, HTML e CSS com configuração para Vercel. O formulário recebe as características e retorna a classificação e a probabilidade de interesse usando o pipeline validado. \
**Verificações.** Teste entradas válidas e inválidas, equivalência das predições com o notebook, funcionamento em desktop e celular e execução na configuração de implantação.
