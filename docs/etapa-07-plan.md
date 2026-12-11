# Etapa 07 — Plano de execução

**Estado:** Etapa 07 encerrada. O usuário aprovou as subetapas 07.01 a 07.07 e autorizou o commit final e a continuidade para a Etapa 08.

**Notebook:** `notebooks/insurance_analysis.ipynb`. Inserir, executar e conferir uma célula por vez pelo MCP do Jupyter. Centralizar os imports em 0.0 e as funções em 0.1. Registrar o aceite de cada subetapa antes de avançar.

| Ordem | Células e verificações | Estado |
|---|---|---|
| 07.01 | IDs, alvos e colunas reconciliados. Prevalência de 12,26%. Dummy com limiar de 0,50 classificou zero interessados. Sorteio com semente 2027 selecionou 469 interessados entre 4.000, ante 490,3 esperados. Regra vigente pendente de documentação. | Validada |
| 07.02 | KNN com 15 vizinhos avaliado nos 76.222 clientes, com IDs alinhados. Precision@4.000 de 37,03% no completo e 36,65% com Boruta. Inferência de 287,7 s e 96,7 s, respectivamente. Métricas no limiar de 0,50 registradas. | Validada |
| 07.03 | Regressão logística convergiu em 63 iterações no completo e 36 no Boruta. Precision@4.000 de 40,30% e 39,55%, respectivamente. Scores finitos e alinhados aos 76.222 IDs da validação. Métricas no limiar de 0,50 e tempos registrados. | Validada |
| 07.04 | Random Forest reproduziu a Etapa 06 na validação: 41,075% de Precision@4.000 no completo e 41,45% no Boruta. Scores finitos e alinhados aos IDs. Métricas com limiar de 0,50 e tempos registrados. | Validada |
| 07.05 | XGBoost 3.4.1 avaliado nos 76.222 clientes de validação. Precision@4.000 de 42,00% no completo e 42,35% no Boruta. Ajuste de 10,10 s e 2,75 s, respectivamente. Métricas no limiar de 0,50 e alinhamento dos scores verificados. | Validada |
| 07.06 | LightGBM 4.7.0 avaliado nos 76.222 clientes de validação. O completo encontrou 1.675 interessados no top 4.000 e o Boruta encontrou 1.689. Ajuste de 2,10 s e 1,91 s, respectivamente. Métricas no limiar de 0,50, classe positiva e alinhamento conferidos. | Validada |
| 07.07 | Ranking, curvas de ganhos e cenários financeiros consolidados para dez candidatos. Scores fora da amostra nos três folds usados para escolher limiares e comparar com 0,50 na validação. XGBoost com Boruta segue pela Navalha de Occam como candidato principal da Etapa 08. LightGBM com Boruta é a referência próxima. | Validada |

Antes de comparar os resultados, conferir que os scores de cada candidato cobrem todos os IDs de validação na mesma ordem. Conferir que cada cliente usado para escolher o limiar recebeu um score gerado fora do ajuste e que a validação foi usada para medir os dois limiares fixados. Se a inferência do KNN exigir processamento em lotes, preservar a população e a ordem na agregação. A escolha dos hiperparâmetros finais, da calibração e a revisão do limiar de classificação ocorrem na Etapa 08.
