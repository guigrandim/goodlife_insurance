# Etapa 05 — Preparação dos dados

Preparar entradas reproduzíveis para comparar os modelos de ranking comercial. Os insumos são a base auditada da Etapa 02, o manifesto de divisão e as regras de atributos da Etapa 04. A disponibilidade de cada campo antes da ligação orienta sua inclusão.

| Subetapa | Saída e critério de aceite |
|---|---|
| 05.1 — Divisão | Materializar os IDs do manifesto (228.665 treino, 76.222 validação, 76.222 teste). Conferir cobertura e ausência de sobreposição. Salvar o teste com alvo em `data/processed/insurance_test.csv`, excluído do Git. |
| 05.2 — Padronização | Definir o ramo com StandardScaler para candidatos sensíveis à escala, como KNN e regressão logística. Conferir ajuste exclusivo no treino. |
| 05.3 — Reescalonamento | Comparar StandardScaler, RobustScaler e MinMaxScaler no treino, incluindo o comportamento da cauda do prêmio se o campo for elegível. Manter um ramo sem escalonamento para árvores. Justificar a configuração inicial por família. |
| 05.4 — Codificação | Aplicar as regras dos atributos derivados e definir codificação por significado e cardinalidade. Tratar categorias inéditas, excluir ID e alvo e documentar campos pendentes de confirmação. |
| 05.5 — Validação | Aplicar as mesmas transformações ajustadas no treino à validação. Conferir ordem e nomes das colunas, dimensões, valores finitos e equivalência com o caminho de inferência. |

Os transformadores serão reutilizados dentro dos folds nas fases posteriores. O teste fica reservado para a Etapa 09. Os valores extremos plausíveis serão preservados como ponto de partida.

#### Premissas e riscos em produção

- **Canal de vendas.** Usar o código histórico da apólice de saúde vigente, registrado antes da campanha. Verificar se o CRM preserva esse valor. Se o único código disponível for o da abordagem veicular, excluí-lo das entradas, retreinar e validar o pipeline antes da implantação.
- **Tempo de relacionamento.** A base histórica contém durações de 10 a 299 dias e não tem carimbo de data. Em produção, calcular `vintage` em dias como `Data_Inferencia - Data_Adesao_Saude`. Monitorar mudanças na distribuição e a proporção de clientes com 300 dias ou mais, fora da faixa histórica observada.

O usuário confirmou que `annual_premium` é o prêmio anual do seguro saúde em INR e que `policy_sales_channel` descreve a origem ou o contato da apólice de saúde vigente, ou o canal habitual de relacionamento. O canal entra como variável categórica na 05.4. `vintage` mede a duração do relacionamento em dias, com valores observados entre 10 e 299. A data de referência precisa ser documentada para reproduzir o cálculo em produção.
