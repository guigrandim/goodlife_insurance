# Etapa 06 — Plano de execução

**Estado:** Etapa 06 encerrada. Especificação, plano, 06.01 e 06.02 aprovados pelo usuário. O encerramento foi autorizado após a inclusão do ranking percentual e da prévia do conjunto selecionado.

**Notebook:** `notebooks/insurance_analysis.ipynb`. Usar o MCP do Jupyter para inserir, executar, ler e conferir cada célula. Centralizar imports em 0.0 e os novos auxiliares em 0.1.

| Ordem | Células e verificações | Estado |
|---|---|---|
| 06.01.1 | Boruta importado pelo MCP. Três folds estratificados e disjuntos nos 228.665 clientes de treino, com semente 2027. Cada fold tem 9.342 interessados. A fração comercial de 5,2478% resulta em cortes de 4.000, 4.000 e 3.999. Referências fixadas: Random Forest e regressão logística. O desempate por ID será aplicado no cálculo das métricas. | Executada |
| 06.01.2 | Ramos completos executados com preparação ajustada por fold. Precision@k média de 41,08% para Random Forest e 40,24% para regressão logística. Recall@k médio de 17,59% e 17,23%, respectivamente. | Executada |
| 06.01.3 | Boruta confirmou 19 a 20 colunas por fold, registrou tentativas e obteve Precision@k média de 41,04% com Random Forest. Confirmações cruzadas com a importância por impureza de árvores. A permutação agrupada fora do ajuste fica na 06.02. | Executada |
| 06.01.4 | PCA com dois componentes no bloco numérico produziu Precision@k de 40,34%, ante 40,24% na referência logística. A variante PCA não foi selecionada para validação. | Executada |
| 06.01.5 | Comparados seis cenários nos três folds, com média e dispersão. Random Forest completo e com Boruta aprovados para comparação na validação. Tempo por cenário não foi coletado e fica fora da decisão desta rodada. | Validada |
| 06.02 | Comparar os candidatos nos 76.222 clientes de validação com corte de 4.000. Random Forest com Boruta: 21 colunas e 41,45% de Precision@k; completo: 149 colunas e 41,075%. Ranking agrupado concluído com permutação fora do ajuste, origem, estabilidade e decisão. O candidato compacto e a referência completa seguem para a Etapa 07. | Validada |

Os resultados de validação sustentam a escolha para a Etapa 07. O teste será aberto para avaliação final na Etapa 09.

O usuário manteve a codificação one-hot de `region_code` nesta versão. A 06.02 inclui também uma tabela e um gráfico horizontal da importância por redução de impureza das 21 colunas selecionadas. Os percentuais somam 100% e descrevem o candidato Random Forest com Boruta ajustado no treino.

Após o gráfico, o notebook materializa as matrizes esparsas `X_treino_selecionado_06` (228.665 × 21) e `X_validacao_selecionada_06` (76.222 × 21) para o candidato compacto da Etapa 07. A prévia mostra cinco registros de treino com o alvo ao lado. As entradas do modelo preservam a ordem das colunas e mantêm `response` em um vetor separado, com alinhamento verificado.
