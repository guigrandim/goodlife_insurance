# 🚗 Cross-sell de seguro veicular — Priorização comercial e simulação de ROI

A Viva Melhor S.A., seguradora fictícia deste estudo, tem capacidade para 20 mil tentativas de ligação. Usei uma pesquisa pública do Kaggle para definir quem recebe a oferta de seguro veicular primeiro e estimar quanto a campanha pode render.

![Python](https://img.shields.io/badge/Python-3.13-blue?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask&logoColor=white)
![XGBoost](https://img.shields.io/badge/XGBoost-3.4-006ACC)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-green)

**[Acesse o projeto online](https://viva-melhor-cross-sell.vercel.app/)** · Pontuação de clientes e simulação de ROI.

### 🎯 Destaques

- **1.663 interessados no top 4.000 do teste**, frente a 509 em um sorteio com o mesmo volume. O ranking teve precisão de **41,58%** e lift de **3,39×** frente à prevalência do teste.
- **R$ 154 mil de lucro incremental e 171,31% de ROI simulados** no cenário base, com 20.000 tentativas e valores monetários ilustrativos propostos para o estudo.
- Comparei **cinco classificadores e um modelo de Learning to Rank**. O XGBoost Classificador com Boruta encontrou mais interessados no corte comercial que o LambdaMART avaliado.

---

## 🚨 Problema de Negócio

A oferta é destinada à carteira de seguro saúde. Cada rediscagem consome uma vaga no orçamento de ligações. Para Vendas, a dúvida é como distribuir essas tentativas. Para Finanças, é quanto a margem das apólices adicionais pode deixar depois dos custos da campanha.

**Pergunta central** — Quem deve receber a oferta primeiro e qual volume de tentativas maximiza o lucro incremental simulado?

**Minha tarefa** foi usar as respostas da pesquisa para construir a lista de prioridade. Na análise financeira, testei quanto a recomendação varia com a taxa de atendimento, a emissão de apólices e o custo das ligações.

## 🗺️ Planejamento da Solução

Organizei o trabalho em seis etapas do **CRISP-DM**.

1. **Entendimento do negócio** — defini a capacidade e montei uma primeira simulação com taxas hipotéticas de interesse por faixa.
2. **Entendimento dos dados** — auditei o CSV, construí o dicionário, reservei o teste e avaliei as hipóteses de negócio no treino.
3. **Preparação** — derivei atributos como faixa etária e a combinação de dano veicular com ausência de seguro prévio. Comparei o conjunto completo com seleção Boruta e uma variante com PCA.
4. **Modelagem** — comparei classificadores, ajustei hiperparâmetros e avaliei calibração e Learning to Rank.
5. **Avaliação** — medi classificação e ranking no teste reservado e apliquei as premissas financeiras ao corte fixado em desenvolvimento.
6. **Entrega** — exportei os componentes do pipeline e disponibilizei pontuação individual e em lote com Flask e React.

## 🛠️ Desenvolvimento

### Dataset

| Atributo | Detalhe |
|---|---|
| Fonte | [Health Insurance Cross Sell Prediction — Kaggle](https://www.kaggle.com/datasets/anmolkumar/health-insurance-cross-sell-prediction) |
| Arquivo de entrada | `data/raw/insurance_data.csv` |
| Unidade de análise | Um cliente por linha |
| Volume | 381.109 clientes, dos quais 46.710 declararam interesse (12,26%) |
| Alvo | `response`, indicador de interesse declarado em seguro veicular |

Para reproduzir o notebook, baixe a base do Kaggle e salve o CSV de treino no caminho de entrada indicado. A auditoria verifica tipos, ausências e unicidade dos IDs antes da divisão estratificada em **228.665 clientes de treino**, **76.222 de validação** e **76.222 de teste**. O campo `annual_premium` descreve o prêmio anual do seguro saúde existente. A receita e a margem do produto veicular entram como premissas da simulação.

### Modelos Avaliados

| Classificador | Precision@4.000 na validação, completo | Com Boruta |
|---|---:|---:|
| KNN | 37,03% | 36,65% |
| Regressão logística | 40,30% | 39,55% |
| Random Forest | 41,08% | 41,45% |
| **XGBoost** | **42,00%** | **42,35%** |
| LightGBM | 41,88% | 42,23% |

Usei o sorteio como referência comercial. A preparação e a seleção foram ajustadas dentro do treino de cada fold. O Optuna avaliou 24 configurações de XGBoost em três folds, usando Precision@k como objetivo. O melhor ajuste acrescentou cerca de 0,07 ponto percentual frente à configuração de referência. Mantive a referência, com 120 árvores de profundidade máxima 4. A probabilidade original teve o menor Brier observado na comparação com calibração sigmoide e isotônica.

### Classificação e Learning to Rank

O classificador aprende a estimar a probabilidade de interesse de cada cliente. O ranking é construído ordenando essas probabilidades da maior para a menor. O limiar de 0,227, escolhido pelo F1, serve para gerar o rótulo individual. A lista de ligações segue o corte por volume.

Também treinei um **LambdaMART** com objetivo `rank:ndcg` para aprender a ordenação diretamente. Na mesma validação e com as mesmas 21 colunas selecionadas, o classificador encontrou **1.694 interessados no top 4.000 (42,35%)** e o LambdaMART encontrou **1.546 (38,65%)**. Mantive o classificador e o reajustei em treino mais validação antes de abrir o teste. A seleção final ficou com 22 colunas transformadas. [Detalhes da comparação](./docs/etapa-08-plan.md)

### Estrutura do Projeto

```text
├── app.py                           # Entrada Flask local
├── notebooks/insurance_analysis.ipynb
├── docs/                            # Especificações, planos e apresentação final
├── data/                            # CSV bruto e arquivos gerados localmente
├── deploy/                          # API Flask, artefatos e configuração Vercel
└── frontend_model/paper-dashboard-react-main/
```

### Como Executar Localmente

Na raiz do repositório, com Python 3.13 e Node.js disponíveis, inicie o backend no PowerShell.

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r deploy/requirements.txt
.\.venv\Scripts\python.exe app.py
```

Em outro terminal, também a partir da raiz, inicie a interface.

```powershell
cd frontend_model/paper-dashboard-react-main
npm install
npm start
```

Abra o React em http://localhost:3000. A interface usa o Flask na porta 5000 e aceita pontuação individual ou por CSV de até 2.000 linhas. A configuração de hospedagem está no [guia de deploy](./deploy/README.md).

## 💡 O que os dados mostraram

- **Dano e ausência de seguro prévio concentraram interesse.** No treino, 25,01% dos clientes com essa combinação declararam interesse, frente a 0,55% entre os demais.
- **A idade do veículo ajudou a diferenciar perfis.** A taxa de interesse foi de 17,48% entre clientes com veículos de 1 a 2 anos, frente a 4,31% entre os que tinham veículos de menos de 1 ano.

## 📊 Resultados

### Qualidade do ranking no teste reservado

As **20.000 tentativas em 381.109 clientes** equivalem aos **4.000 primeiros de 76.222 clientes no teste**, usando a mesma fração da carteira e uma tentativa por cliente.

| Métrica no top 4.000 | XGBoost | Sorteio |
|---|---:|---:|
| Interessados selecionados | **1.663** | 509 |
| Precisão no corte | **41,58%** | 12,73% |
| Cobertura dos interessados | **17,80%** | 5,45% |

O teste tinha 9.342 interessados. O ranking selecionou 1.154 a mais que o sorteio. O lift de 3,39 compara a precisão no corte com a prevalência de interesse no teste. O Brier foi de 0,0872, frente a 0,1075 da referência que atribui a mesma probabilidade a todos.

### Simulação de retorno da campanha

**Origem dos valores monetários.** Os valores em reais foram propostos na Etapa 01 para simular três cenários de campanha. O CSV registra interesse declarado e não fornece receita ou margem do seguro veicular nem custos de ligação ou de campanha. O campo `annual_premium` ficou fora do cálculo financeiro. A documentação registra esses valores como hipóteses, sem validação de Finanças ou fonte de mercado registrada. [Tabela original de premissas](./docs/etapa-01-spec.md#valores-ilustrativos-para-a-primeira-simulação)

Somei as probabilidades por faixa para estimar quantos interessados seriam selecionados. No cenário base, assumi **50% de alcance**, emissão de **25% com ligação contra 5% sem ligação** entre interessados alcançáveis e nenhum efeito sobre os demais clientes.

A soma dos scores, projetada para a carteira de referência, corresponde a **8.139 interessados esperados** no corte de 20.000. O alcance reduz esse total a cerca de **4.070 interessados contatados**. A diferença de emissão de 20 pontos percentuais produz **cerca de 814 apólices incrementais simuladas**. Com R$ 600 de receita e R$ 300 de margem por apólice, a projeção é de **R$ 488.367 de faturamento incremental** e **R$ 244.183 de margem incremental**.

O custo base soma **R$ 90.000** (R$ 4 por tentativa e R$ 10.000 de custo fixo). O lucro é a margem incremental menos esse custo. O ROI é o lucro incremental dividido pelo custo da campanha. Os **171,31%** valem para as premissas do cenário base e dependem da confirmação dos valores financeiros e do aumento de emissão provocado pelas ligações.

| Cenário no corte de 20.000 | Apólices incrementais | Custo | Lucro incremental | ROI |
|---|---:|---:|---:|---:|
| Conservador | 488 | R$ 112.000 | R$ 10.092 | 9,01% |
| **Base** | **814** | **R$ 90.000** | **R$ 154.183** | **171,31%** |
| Otimista | 1.221 | R$ 68.000 | R$ 359.321 | 528,41% |

### Por que o corte chegou a 20.000?

As últimas 500 tentativas acrescentaram **R$ 3.562 de lucro simulado** no cenário base do teste. Com o mesmo orçamento, a seleção por sorteio projetou **R$ 16.462 de prejuízo**. Para definir o corte, comparei o lucro acumulado de 500 em 500 tentativas, incluindo a opção de cancelar a campanha. A primeira simulação, com taxas de interesse hipotéticas, apontava para 10.000 tentativas. Com as estimativas do modelo no desenvolvimento, o maior lucro da grade passou para **20.000 tentativas**. Fixei esse volume antes de abrir o teste.

Uma tentativa por cliente teve o maior lucro no cenário base entre as políticas avaliadas. Reservei, como alternativa, capacidade para uma segunda tentativa para até 10.000 clientes. Essa opção também cabe no teto e rendeu menos na simulação base. [Curva financeira e análise de rediscagem](./docs/etapa-09-plan.md)

### Resultado da entrega

A aplicação recebe um cliente ou um CSV, devolve os scores de interesse e permite consultar a simulação. Usa a mesma preparação e o mesmo modelo da avaliação final. O código de análise e treinamento está no notebook.

## ✅ Recomendação para Vendas e Finanças

**Vendas.** Para o piloto, use a ordem do ranking e faça uma tentativa por cliente, até o teto de 20.000. Com alcance de 50%, a projeção é de 4.070 interessados contatados. Reservar uma rediscagem para até 10.000 clientes reduz essa projeção para 2.698 a 3.238, conforme o alcance da segunda tentativa. Toda rediscagem conta para o teto.

Para selecionar 80% dos interessados, seriam necessárias cerca de 118.910 tentativas, 98.910 acima do teto. Com o ranking fixo e a carteira histórica como referência, a faixa de incerteza amostral foi de 116,7 mil a 120,6 mil tentativas. A meta se refere a clientes selecionados pelo ranking. O contato efetivo depende do atendimento.

**Finanças.** Valide a receita reconhecida e a margem por apólice, o custo por tentativa, o custo fixo evitável e a janela de retorno. Os cenários usam premissas hipotéticas. O ROI da campanha considera a margem das apólices incrementais e os custos de contato e da operação. Desenvolvimento e manutenção entram no retorno do projeto.

**Piloto.** Sorteie clientes dentro de cada faixa de score para receber uma tentativa de ligação ou integrar um grupo de controle sem contato ativo. Registre as tentativas, os atendimentos, as rediscagens, o canal histórico e as apólices emitidas na janela acordada. Compare a taxa de emissão pela alocação original, incluindo quem não atendeu. A diferença estima quanto da emissão pode ser atribuído à campanha. Um braço com a regra vigente ou com sorteio permite medir o ganho do ranking com a mesma capacidade.

*Dados do Kaggle · CRISP-DM · Python, scikit-learn, XGBoost, Optuna, Flask e React*

## 👨‍💻 Autor

Guilherme Grandim — projeto de portfólio em ciência de dados.

## 📄 Licença

[MIT](./LICENSE)
