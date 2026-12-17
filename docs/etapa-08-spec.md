# Etapa 08 — Ajuste fino, validação cruzada e calibração

**CRISP-DM | Modelagem**

Ajustar o XGBoost com Boruta, candidato principal da Etapa 07, para priorizar interessados dentro do orçamento comercial. A referência na validação é de 1.694 interessados no top 4.000 (42,35% de Precision@4.000). O LightGBM com Boruta, com 1.689 interessados (42,225%), permanece como referência próxima. O alvo continua sendo interesse declarado. O teste reservado será usado na Etapa 09.

| Subetapa | Entrega e critério de aceite |
|---|---|
| 08.01 — Protocolo | Reconciliar os IDs e os três folds estratificados do treino da Etapa 06. Registrar semente, espaço de busca, orçamento computacional, desempate e critérios de decisão antes da primeira avaliação. |
| 08.02 — Busca de hiperparâmetros | Avaliar a configuração inicial e 24 tentativas do Optuna com `TPESampler` e semente fixa. Completar os três folds por tentativa. Ajustar preparação e Boruta no treino interno de cada fold. Reutilizar resultados de preparação e seleção apenas para partições idênticas, com os mesmos parâmetros. Reportar média, dispersão, tempo e parâmetros selecionados. |
| 08.03 — Calibração | Gerar scores fora da amostra no treino com a configuração escolhida. Comparar scores brutos, calibração sigmoide e isotônica por Brier score e por faixas de probabilidade, com predições de calibração fora do ajuste. Preservar a prevalência natural. Se o ganho for semelhante, priorizar a configuração mais simples e conferir o efeito de empates no ranking. |
| 08.04 — Avaliação de desenvolvimento e decisão | Ajustar o candidato no treino completo e comparar com as referências na validação. Registrar hiperparâmetros, método de calibração, limiar de classificação e regra de corte comercial. Fixar essas decisões antes de abrir o teste. |
| 08.05 — Learning to Rank | Comparar o classificador com XGBRanker (`rank:ndcg`) usando a mesma preparação, o mesmo Boruta, os mesmos folds e a mesma validação. Cada recorte representa uma carteira única, pois a base não identifica campanhas. Comparar Precision@k, Recall@k, lift, AP, ganhos acumulados, tempo e lucro simulado no cenário base. |

Na 08.05, manter o orçamento de 120 árvores e profundidade 4 para comparar os objetivos de treino. Amostrar até oito pares por cliente com a estratégia `mean` e semente fixa. A configuração inicial do ranqueador produziu árvores sem divisões, pois a hessiana máxima na raiz do terceiro fold foi menor que o peso mínimo padrão da folha. Reduzir `min_child_weight` para 0,01 no ranqueador e verificar a correção nos três folds antes da validação. Os scores do ranqueador são medidas de relevância. A simulação por faixa usa interesse observado na validação e as premissas de emissão incremental da Etapa 01.

**Métrica de seleção.** Maximizar Precision@k média no corte equivalente à capacidade comercial em cada fold. Usar menor dispersão e menor complexidade para desempatar configurações de desempenho semelhante. Reportar Recall@k, lift e average precision. Manter o desempate no ranking por ID crescente, fora das entradas do modelo. O limite de tentativas e o lucro simulado continuam vinculados às premissas comerciais da Etapa 01.

**Limiar e calibração.** Escolher o limiar de classificação por F1 a partir de scores calibrados fora do ajuste no treino, com desempate pelo maior limiar. A comparação na validação é de desenvolvimento, pois essa partição já ajudou a escolher a família de modelo na Etapa 07. A avaliação final independente das decisões desta etapa fica reservada à Etapa 09.
