# Etapa 07 — Machine Learning

**CRISP-DM | Modelagem**

Comparar modelos de interesse declarado em seguro veicular para priorizar até 20.000 tentativas. Usar os 228.665 clientes de treino para ajuste e os mesmos 76.222 clientes de validação para comparar candidatos. Reutilizar a preparação da Etapa 05, o conjunto completo de 149 colunas e a seleção Boruta de 21 colunas fixada no treino da Etapa 06. Manter o one-hot de região. Reservar o teste para a Etapa 09.

| Subetapa | Entrega e critério de aceite |
|---|---|
| 07.01 — Baseline | Dummy por prevalência para referência de classificação e ranking aleatório reproduzível para referência comercial. Incluir a regra comercial vigente se ela estiver documentada. Mostrar prevalência, corte e desempate. |
| 07.02 — KNN | Ajustar no ramo padronizado, com parâmetros iniciais registrados. Comparar as duas configurações de entrada. Medir tempo de inferência em um lote piloto e executar a comparação no mesmo recorte de validação. |
| 07.03 — Regressão logística | Ajustar no ramo padronizado. Conferir convergência e comparar entradas completas e selecionadas. |
| 07.04 — Random Forest | Usar o ramo sem escalonamento. Conferir a reprodução dos resultados de referência da Etapa 06 antes da comparação. |
| 07.05 — XGBoost | Ajustar com a mesma divisão e os mesmos critérios de avaliação. Mostrar parâmetros iniciais, tempo e resultados dos dois conjuntos. |
| 07.06 — LightGBM | Aplicar o mesmo protocolo de comparação. Conferir classe positiva e correspondência entre scores e IDs. |
| 07.07 — Comparação | Consolidar métricas com limiar de 0,50 e com limiar otimizado, curvas de ganhos, custo computacional e estimativas financeiras por cenário. Justificar os candidatos a ajustar na Etapa 08. |

**Métricas.** Reportar Precision, Recall e F1 da classe positiva com limiar inicial de 0,50 para comparação. Reportar average precision como resumo da curva precisão-recall. Para o ranking, ordenar por score decrescente e usar ID crescente em caso de empate, mantendo o ID fora das entradas. Apresentar Precision@k, Recall@k e lift no corte equivalente a 20.000 clientes na carteira de referência de 381.109, que corresponde a 4.000 dos 76.222 clientes da validação. Essa referência assume uma tentativa por cliente. Usar a curva de ganhos para mostrar outros cortes.

**Busca do limiar de classificação.** Para cada modelo treinado e configuração de entrada, gerar scores fora da amostra nos folds do treino, ajustando preparação, seleção quando aplicável e modelo dentro de cada fold. Percorrer os limiares dos scores e escolher o que maximiza o F1 da classe positiva. Em caso de empate, escolher o maior limiar. Fixar esse valor antes de medir Precision, Recall e F1 na validação e apresentar a comparação lado a lado com 0,50, incluindo a quantidade classificada como interessada em cada limiar. A Etapa 08 revisa o limiar após o ajuste e a calibração. Os cortes do ranking e o corte econômico seguem sua própria avaliação de capacidade e lucro incremental.

**Estimativas financeiras.** Usar a quantidade observada de interessados por corte para atualizar os cenários da Etapa 01 com premissas explícitas de alcance, emissão incremental e custos. As estimativas são simulações. Os scores iniciais representam interesse declarado e a calibração fica para a Etapa 08.
