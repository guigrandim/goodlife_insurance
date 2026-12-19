# Etapa 09 — Plano de execução

**Estado:** Etapa 09 encerrada. Especificação, plano, subetapas 09.01 a 09.03 e encerramento validados pelo usuário.

**Objetivo:** avaliar o ranking final em teste reservado, comparar a política de campanha com o sorteio e responder à meta de cobertura de 80%.

**Arquivos:** `notebooks/insurance_analysis.ipynb` para execução e resultados, `data/processed/ranking_interesse_teste.csv` para a lista local e este plano para os aceites. Verificar exclusão do CSV pelo Git. [Especificação](etapa-09-spec.md)

## 09.01 — Avaliação final

- [x] MCP conferido. Limiar original de 0,22697916626930237 recuperado nos folds. A validação reproduziu 1.694 interessados no top 4.000. Os três cenários fixaram 20.000 tentativas na grade de 500, com uma tentativa por cliente e desempate por ID crescente.
- [x] Reajuste em 304.887 clientes e 22 atributos confirmados pelo Boruta. IDs do teste disjuntos e reconciliados antes da avaliação de 76.222 probabilidades finitas.
- [x] Teste no top 4.000 encontrou 1.663 interessados contra 509 no sorteio. Precision de 41,575%, Recall de 17,80% e lift de 3,39. F1 de 45,22% e Brier de 0,087203. Curvas registradas. CSV relido e conferido com 76.222 linhas, das quais 4.000 no corte fixado do cenário base. Resultado aprovado pelo usuário.

## 09.02 — Curva financeira

- [x] Aplicados os três cenários da Etapa 01 à mesma carteira e aos mesmos cortes para ranking e sorteio.
- [x] Resultados por faixa e acumulados reconciliados. No cenário base, 20.000 tentativas projetam R$ 154.183,37 de lucro para o XGBoost e perda de R$ 16.461,94 para o sorteio. A última faixa acrescenta R$ 3.561,77 no ranking.
- [x] Curvas e sensibilidade à rediscagem registradas. Testada reserva máxima de duas tentativas para 10.000 clientes, com cenários alternativos de alcance condicional. Uma tentativa por cliente mantida como política de referência. Resultado aprovado pelo usuário.

## 09.03 — Respostas de negócio

- [x] Menor corte com Recall ≥ 80%: top 23.782 no teste, equivalente a 118.910 tentativas. O teto e o corte econômico base cobrem 17,80%. A meta exigiria 98.910 tentativas além do teto.
- [x] Incerteza amostral estimada com 400 reamostragens e ranking fixo. Uma tentativa por cliente projeta cerca de 4.070 interessados contatados no cenário base. Os resultados de contato, emissão e lucro dependem das premissas registradas. Subetapa e encerramento validados pelo usuário.

### Segunda rodada do CRISP-DM na 09.02

- [x] Diagnóstico inicial somente leitura. Os 4.000 scores do topo têm média de 40,6972%. A projeção para 20.000 posições resulta em 8.139,45 interessados esperados, 813,94 apólices incrementais, R$ 244.183,37 de margem e R$ 90.000 de custo. O lucro é R$ 154.183,37 e o ROI, 171,31%. Com ganho de emissão de 10 p.p. em vez de 20 p.p., o ROI no teto cai para 35,66%. O equilíbrio no teto exige ganho de aproximadamente 7,37 p.p., mantidas as demais premissas.
- [x] Revisão aprovada pelo usuário. MCP confirmado com edição, execução e salvamento de uma célula em notebook descartável.
- [x] Célula de auditoria executada e salva pelo MCP. O ranking salvo reproduziu R$ 154.183,37 e ROI de 171,31%.
- [x] Reutilizado o auxiliar financeiro existente da célula 0.1, com uma tentativa por linha. Conferidos os 40 cortes de 500 tentativas, custo fixo único, corte zero e lucro no teto. O primeiro corte sem prejuízo no cenário base foi 940 e a última tentativa acrescentou R$ 7,11.
- [ ] Células da 09.02: aplicar ao desenvolvimento, comparar cortes inteiros com zero e fixar o menor volume de lucro máximo. Avaliar esse corte no teste e distinguir posições da amostra de posições projetadas na carteira.
- [x] Sensibilidade ao ganho de emissão e gráfico do ranking contra sorteio executados pelo MCP. Ganho de 5 p.p. levou a corte diagnóstico zero. A simulação preservou o corte de desenvolvimento de 20.000 da primeira rodada. O recálculo em desenvolvimento ficou preparado para quando os scores da 09.01 estiverem disponíveis no kernel.
- [ ] Conferir a identidade entre soma individual e cálculo agregado sob premissas constantes, custo fixo único, teto, caso sem campanha, desempates e ausência de alterações no ranking. Apresentar resultados para validação.

Executar e conferir uma célula por vez pelo MCP. Centralizar imports em 0.0 e novos auxiliares em 0.1. Registrar o aceite antes de iniciar a próxima subetapa.
