# Viva Melhor S.A. — Prioridade de ligações para a oferta de seguro veicular

**Para Vendas e Finanças**

Use o ranking do XGBoost com Boruta para priorizar a carteira pela probabilidade de interesse declarado. No cenário base, **20.000 tentativas, com uma tentativa por cliente**, foi o corte de maior lucro na grade definida em desenvolvimento. Essa política deve ser avaliada em piloto antes de usar as projeções como previsão de receita.

## O que observamos no teste reservado

O teste tinha 76.222 clientes, dos quais 9.342 declararam interesse. O top 4.000 representa a mesma fração que 20.000 tentativas na carteira de referência de 381.109 clientes.

| Resultado no top 4.000 | Ranking XGBoost | Sorteio |
|---|---:|---:|
| Interessados selecionados | **1.663** | 509 |
| Precisão no corte | **41,58%** | 12,73% |
| Parcela dos interessados selecionada | **17,80%** | 5,45% |

O ranking selecionou **1.154 interessados a mais** que o sorteio com o mesmo orçamento. O lift de 3,39 usa como referência a prevalência de interesse no teste. O Brier score foi de 0,0872, ante 0,1075 da referência que atribui a mesma probabilidade a todos. O modelo estima a probabilidade de interesse declarado na pesquisa.

## Capacidade e meta de cobertura

Para selecionar **80% dos interessados**, seriam necessárias aproximadamente **118.910 tentativas**, ou **98.910 além do teto**, sob a regra de uma tentativa por cliente. A faixa de incerteza amostral estimada foi de **116,7 mil a 120,6 mil tentativas**, com o ranking fixo e a carteira histórica como referência.

Com o teto de 20.000 e o alcance base de 50%, a campanha projeta **cerca de 4.070 interessados contatados**. A política simulada de reservar uma rediscagem para até 10.000 clientes projeta entre 2.698 e 3.238 interessados contatados, conforme o alcance da segunda tentativa. O limite inclui todas as tentativas.

## Retorno simulado para 20.000 tentativas

Os valores em reais foram propostos na Etapa 01 como entradas ilustrativas dos três cenários. A base de pesquisa informa interesse declarado e não fornece receita ou margem do seguro veicular nem custos da campanha. O campo `annual_premium` ficou fora do cálculo financeiro. Os valores ainda dependem de validação de Finanças. [Tabela original de premissas](etapa-01-spec.md#valores-ilustrativos-para-a-primeira-simulação)

| Cenário | Apólices incrementais | Custo da campanha | Lucro incremental | ROI |
|---|---:|---:|---:|---:|
| Conservador | 488 | R$ 112.000 | R$ 10.092 | 9,01% |
| **Base** | **814** | **R$ 90.000** | **R$ 154.183** | **171,31%** |
| Otimista | 1.221 | R$ 68.000 | R$ 359.321 | 528,41% |

No cenário base, o sorteio no mesmo volume projeta **perda de R$ 16.462**. A estimativa para o ranking usa 50% de alcance, emissão de 25% entre interessados alcançados com ligação e 5% no contrafactual, margem de R$ 300 por apólice, custo de R$ 4 por tentativa e R$ 10.000 de custo fixo. As últimas 500 tentativas ainda acrescentaram cerca de R$ 3.562 de lucro simulado.

## O que medir antes da operação em escala

- **Vendas** registra cada tentativa, alcance, rediscagem, canal histórico e apólice emitida na janela acordada.
- **Finanças** valida receita, margem por apólice, custo por tentativa, custo fixo evitável e a janela de retorno.
- **Piloto** distribui clientes aleatoriamente, dentro de faixas do ranking, entre tentativa de ligação e controle sem contato ativo. A diferença de emissão entre os grupos, incluindo quem não atendeu, estima o efeito incremental. Um braço com a regra atual ou sorteio pode medir o ganho comercial do ranking.

Fontes internas: [avaliação final](etapa-09-plan.md), [premissas comerciais](etapa-01-spec.md) e [notebook](../notebooks/insurance_analysis.ipynb).
