# Etapa 09 — Métricas e resultados

**CRISP-DM | Avaliação**

Medir em teste reservado a capacidade do ranking de identificar interessados e estimar o volume de tentativas que maximiza o lucro nas condições de campanha. Entregar um ranking por cliente e uma análise de cobertura e retorno para Comercial e Finanças.

**Insumos.** Base auditada e manifesto da Etapa 02, teste reservado em `data/processed/insurance_test.csv`, preparação da Etapa 05, XGBoost Classificador com Boruta aprovado na Etapa 08 e premissas financeiras da Etapa 01. A carteira de referência é provisória e tem 381.109 clientes.

| Subetapa | Entrega e critérios de aceite |
|---|---|
| 09.01 — Avaliação final | Reaprender preparação e Boruta e ajustar o XGBoost em treino + validação. Aplicar ao teste o score bruto de `predict_proba` para `response = 1`, aprovado na comparação de calibração, e o limiar de classificação da Etapa 08 com sua precisão original. Reportar Precision, Recall, F1, average precision, Brier, curva de calibração e ganhos acumulados. Comparar com seleção aleatória nos mesmos cortes, incluindo Precision@k, Recall@k e lift. Conferir IDs, volumes, prevalência, classe positiva, ordem e ausência de sobreposição. |
| 09.02 — ROI por corte | Usar o ranking de desenvolvimento para fixar a recomendação por cenário antes de avaliar o teste. No teste, medir os cortes fixados e o teto e mostrar curvas por faixa e acumuladas de interessados, tentativas, apólices incrementais, faturamento, custos, lucro e ROI. Comparar com o sorteio no mesmo volume e informar contribuição da faixa seguinte. Mostrar sensibilidade às premissas e à política de rediscagem. |
| 09.03 — Perguntas de negócio | Encontrar o menor corte do teste com Recall@k ≥ 80% e projetar o volume na carteira usando a fração equivalente. Reportar a cobertura no teto e no corte econômico e, quando houver diferença, quantificar quantos clientes e tentativas adicionais seriam necessários sob a política assumida. Separar interessados selecionados de interessados efetivamente contatados, estimados a partir do alcance. |

**Ranking por cliente.** Entregar uma tabela no notebook e um CSV local do teste, com posição, ID, probabilidade de interesse, interessados esperados acumulados e indicação de inclusão no corte recomendado. Ordenar por probabilidade decrescente e desempatar por ID crescente. A soma usa as probabilidades do modelo. Na avaliação, confrontar esse total esperado com o interesse observado. A base disponível mede interesse declarado. Emissão e efeito incremental da ligação dependem das premissas comerciais ou de dados de campanha. A carteira operacional deve ser pontuada com o modelo final quando for disponibilizada.

**Capacidade e política.** Traduzir 20.000 tentativas na carteira em fração equivalente da amostra. No cenário de uma tentativa por cliente, o recorte esperado de 76.222 clientes implica top 4.000. Para rediscagens, declarar o alcance e o consumo de tentativas assumidos e recalcular os clientes selecionáveis. Buscar o máximo lucro incremental em desenvolvimento, incluindo zero e usando o menor volume em caso de empate. Avaliar uma grade ampla e refinar perto dos cortes candidatos antes de fixá-los. Usar no teste os cortes fixados e rotular as demais curvas como diagnóstico.

## Segunda rodada do CRISP-DM na 09.02

Auditar o ROI de 171,31% do cenário base e calcular o lucro acumulado em todas as posições do ranking, com uma tentativa por cliente. Preservar o ranking e os resultados da primeira rodada para comparação. A recomendação usa desenvolvimento e o teste serve para diagnóstico e avaliação do corte escolhido.

Para cada cliente com score de interesse `p_i`, estimar a emissão incremental como `alcance_i × [p_i × Δemissão_interessados + (1 − p_i) × Δemissão_demais]`, sob as premissas do cenário. Multiplicar pela margem por apólice e descontar o custo da tentativa para obter a contribuição marginal. Somar as contribuições em ordem e descontar o custo fixo evitável uma vez para qualquer volume positivo. No volume zero, lucro e custo são zero e o ROI fica indefinido. Selecionar o menor volume entre os máximos de lucro acumulado até 20.000 tentativas.

**Insumos e limites.** Usar scores, ordenação e IDs do ranking de desenvolvimento e do teste, além das premissas da Etapa 01. A carteira operacional pontuada, se disponível, permite calcular uma linha por cliente real. Na projeção histórica, uma linha do teste representa aproximadamente cinco posições da carteira. Identificar essas posições como projetadas e não atribuir IDs fictícios. O score mede interesse declarado. Alcance, efeito da ligação sobre emissão e margem são premissas até serem confirmados em dados de campanha.

**Aceite.** Mostrar posição, score, emissão incremental esperada, margem esperada, custo da tentativa, contribuição marginal, lucro acumulado e ROI acumulado. Reconciliar com a primeira rodada nos cortes comuns e com o sorteio sob as mesmas condições. Mostrar o corte de lucro máximo, o ponto de equilíbrio da campanha e a contribuição marginal perto do corte. Variar alcance, emissão incremental, margem e custos. Mostrar o efeito de usar taxa observada por faixa como diagnóstico, sem ajustar o corte no teste.
