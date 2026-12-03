# Etapa 01 — Especificação do potencial de retorno financeiro

**CRISP-DM:** entendimento do negócio. **Estado:** proposta para aprovação.

## Decisão de negócio

Estimar se uma campanha de cross-sell de seguro veicular para a carteira de clientes de saúde da Viva Melhor S.A. se paga e em que ponto do ranking deve parar. Escolher o volume que maximiza o lucro incremental esperado entre zero e 20.000 tentativas. Comparar esse volume com a alternativa de usar a capacidade disponível e com a seleção aleatória sob o mesmo orçamento. Se Finanças definir um ROI mínimo, aplicar a restrição ao corte conforme a regra aprovada para a faixa marginal ou para a campanha inteira.

## Insumos e premissas

- **Fonte observada:** `data/raw/insurance_data.csv`, com `response` como interesse declarado. A referência histórica é de 381.109 registros e 46.710 respostas positivas (12,26%). Reconferir os totais. A prevalência serve como taxa provisória de interesse na seleção aleatória se a carteira elegível tiver a mesma composição. Em 20.000 seleções, isso equivale a cerca de 2.451 interessados.
- **Exploração anterior:** seguro veicular prévio, dano e idade do veículo apareceram como hipóteses relevantes de interesse. Registrar essas pistas para a EDA em treino. Os percentuais do ranking desta etapa serão cenários, pois o desempenho de um novo modelo será estimado posteriormente.
- **Premissas operacionais propostas:** uma tentativa por cliente no cenário inicial, carteira elegível de tamanho e prevalência provisionais iguais aos da base e horizonte de 12 meses após a emissão para faturamento e margem. Deduzir o custo de cada tentativa, inclusive quando não há atendimento. Uma política futura de rediscagens deverá contar todas as tentativas.
- **Dados comerciais a confirmar:** critérios de elegibilidade, alcance, taxa de emissão com ligação e taxa contrafactual sem ligação, prêmio ou comissão veicular reconhecida como receita, margem de contribuição, custo por tentativa e custo fixo evitável da campanha. Controlar desenvolvimento e manutenção do modelo em uma visão separada de retorno do projeto. Usar moeda BRL e marcar cada valor como observado, hipótese ou pendente. O campo `annual_premium` não fornece uma premissa de receita do produto veicular sem confirmação de seu significado.

### Valores ilustrativos para a primeira simulação

As taxas de interesse por faixa são hipóteses para quatro faixas consecutivas de 5.000 clientes. O cenário base reaproveita a curva discutida no chat. Os demais testam diferentes desempenhos futuros sem alterar a referência aleatória.

| Entrada | Conservador | Base | Otimista |
|---|---:|---:|---:|
| Interesse esperado por faixa do ranking | 30%, 18,75%, 7,5%, 3,75% | 40%, 25%, 10%, 5% | 50%, 31,25%, 12,5%, 6,25% |
| Alcance por tentativa, assumido igual entre classes | 40% | 50% | 60% |
| Emissão entre interessados alcançados com ligação | 20% | 25% | 30% |
| Emissão contrafactual entre interessados alcançáveis sem ligação | 5% | 5% | 5% |
| Emissão entre demais clientes, com ou sem ligação | 1% | 1% | 1% |
| Receita da Viva Melhor por apólice no horizonte | R$ 500 | R$ 600 | R$ 700 |
| Margem de contribuição por apólice | R$ 250 | R$ 300 | R$ 350 |
| Custo por tentativa | R$ 5 | R$ 4 | R$ 3 |
| Custo fixo evitável por campanha | R$ 12.000 | R$ 10.000 | R$ 8.000 |

Sem alcance, assumir a taxa de emissão sem ligação da respectiva classe. No base, o aumento de emissão por interessado selecionado é `50% × (25% − 5%) = 10 p.p.` O ROI mínimo fica sem imposição na decisão principal até confirmação do negócio. Exibir 20% de ROI marginal como exemplo de sensibilidade.

## Cálculos e saídas

1. Por estratégia, cenário e faixa, estimar tentativas, contatos, interessados selecionados e contatados, apólices com campanha, apólices esperadas sem ligação no mesmo grupo, apólices incrementais e faturamento incremental. A regra comercial atual entra se informações suficientes forem fornecidas.
2. Ligar a taxa de interesse por faixa à precisão acumulada (`Precision@k = interessados acumulados / selecionados`), à cobertura de interessados (`Recall@k`) e ao lift. Quando houver scores calibrados, a soma de probabilidades no topo substitui a hipótese de contagem de interessados. Exibir a fração correspondente a cada corte na carteira presumida.
3. Estimar a diferença de emissão por cliente como `alcance × [taxa_interesse × (emissão_com − emissão_sem)_interessados + (1 − taxa_interesse) × (emissão_com − emissão_sem)_demais]`. Multiplicar pelo número selecionado para obter apólices incrementais. O faturamento incremental é esse volume multiplicado pela receita reconhecida por apólice. O lucro incremental é a margem sobre esse volume menos tentativas e custo fixo. Aplicar o custo fixo uma vez por campanha ativa. No corte zero, lucro e custos são zero e o ROI fica indefinido.
4. Mostrar lucro e ROI acumulados e contribuição da próxima faixa. Comparar o corte ótimo e o teto, além da seleção aleatória ao mesmo volume. Avaliar cortes mais finos próximos ao melhor ponto sob hipótese explícita de taxas constantes dentro de cada faixa. Em empates no lucro acumulado, preferir o corte com menos tentativas.
5. Descrever piloto randomizado por faixa de score, com grupo de tentativa e grupo sem contato ativo da campanha. Definir como desfecho a apólice emitida até 30 dias após a alocação, janela proposta a confirmar com Comercial. Comparar grupos pela alocação original, incluindo quem não atendeu, e medir o aumento da emissão com incerteza por faixa. Se viável, comparar ranking e regra atual com capacidade equivalente. Os 30 dias dizem respeito à conversão. Os 12 meses dizem respeito ao valor por apólice.

## Critérios de aceite

- **01.1 — Imports e Helper Functions:** notebook começa com `0.0 — Imports` e `0.1 — Helper Functions`. Imports da etapa são centralizados e as funções têm docstrings em português e comentários auditáveis. As células rodam via MCP e as verificações ficam visíveis no notebook.
- **Etapa 01 — Simulação:** a referência aleatória reconcilia com a base. Os três cenários geram comparativos e curva de lucro incremental sob o teto. No cenário base, conferir R$ 47.500 em 10.000 tentativas e R$ 30.000 em 20.000. Ativar o cenário de nenhuma emissão incremental deve levar ao corte zero se os custos forem positivos. A recomendação identifica as hipóteses que podem mudar o corte.
- **Encerramento:** apresentar distinção entre pesquisa e compra, resultados por faixa e acumulados, a limitação da simulação e o que precisa ser medido no piloto. Pedir aceite explícito da subetapa 01.1 e da Etapa 01 antes dos respectivos avanços.
