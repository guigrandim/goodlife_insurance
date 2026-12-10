# Etapa 06 — Seleção de atributos

**Objetivo de negócio.** Identificar quais entradas sustentam o ranking de interesse sob o limite de 20.000 tentativas. Comparar os ganhos no topo do ranking com a complexidade e a perda de interpretabilidade de cada alternativa.

**Insumos.** Manifesto da Etapa 02, 228.665 clientes de treino, 76.222 de validação e os dois ramos de preparação da Etapa 05. O CSV de teste fica reservado para a Etapa 09. A comparação inicial usa classificadores de referência com parâmetros fixos para isolar o efeito da seleção. O alvo é o interesse declarado.

## 06.01 — Feature Selection

Comparar o conjunto completo, a seleção por Boruta combinada com importância de árvores e uma variante com PCA no bloco numérico padronizado. Usar os mesmos folds estratificados do treino, sementes e regras de avaliação. Ajustar a preparação, a seleção e o PCA dentro de cada fold. A variante com PCA preserva os demais blocos e usa uma referência sem PCA com o mesmo estimador. A comparação de cada variante será feita contra o conjunto completo com o mesmo estimador.

Testar a contribuição de `faixa_etaria` e `sem_seguro_com_dano` comparando resultados com e sem cada derivação, com as origens presentes. Registrar estabilidade da seleção e tempo de execução. Para um cenário comparável de uma tentativa por cliente, medir Precision@k, Recall@k e lift usando a fração de 20.000 sobre a carteira de referência, aplicada ao tamanho do fold. Informar os denominadores e o desempate por ID fora das entradas do modelo. Usar PR-AUC como medida complementar.

**Aceite.** Relatório com métricas por fold e média e dispersão, justificativa da configuração candidata, recorte de avaliação e parâmetros reproduzíveis. Caso o ranking apresente desempenho semelhante, considerar estabilidade, tempo e interpretabilidade. Reservar a validação para a comparação das configurações fixadas.

## 06.02 — Feature Ranking

Ordenar os atributos por importância medida fora do ajuste de cada fold. Agregar as colunas de uma mesma variável categórica pelo efeito da permutação conjunta. Mostrar frequência de seleção no Boruta, medida, origem e decisão por atributo. Se a variante PCA for usada, apresentar os componentes, as cargas e a variância explicada em tabela própria.

**Aceite.** Tabela em ordem decrescente, com correspondência entre atributos originais e colunas transformadas. A configuração a levar para a modelagem deve estar fixada e justificada com evidências do desenvolvimento.
