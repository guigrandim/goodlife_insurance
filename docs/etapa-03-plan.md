# Etapa 03 — Plano de inteligência de negócio

**Objetivo:** registrar hipóteses de negócio e atributos candidatos para orientar a EDA do treino.

**Abordagem:** produzir um mapa conceitual, formular dez hipóteses verificáveis e documentar atributos derivados candidatos.

**Especificação:** [Etapa 03](etapa-03-spec.md).

**Ferramentas:** notebook `notebooks/insurance_analysis.ipynb`, kernel Python da `.venv`, MCP do Jupyter, pandas e matplotlib.

## Preparação

- [x] Confirmar a conexão MCP e o estado do notebook. O servidor e o kernel da Etapa 02 permaneceram ativos.
- [x] Recuperar o manifesto com semente 2027 e conferir os IDs das partições. O recorte de treino contém 228.665 registros, sem IDs de validação ou teste.
- [x] Reutilizar os imports existentes. O mapa não exigiu novos imports ou funções.

## 03.01 — Mind Map Hipótese

- [x] Inserir Markdown com a pergunta de negócio e a legenda dos campos disponíveis, condicionados e ausentes.
- [x] Construir o mapa no notebook com matplotlib. Mostrar os ramos cliente, veículo, relacionamento e canal, incluindo as variáveis presentes e os exemplos de dados ausentes. Diferenciar disponibilidade confirmada de disponibilidade a confirmar.
- [x] Executar e inspecionar visualmente o mapa. As verificações foram registradas no notebook.
- [x] Ajustar o mapa à referência visual enviada pelo usuário, com ramos curvos coloridos e identificação de campos ausentes. O mapa mantém os grupos e campos definidos para este projeto, incluindo idade e condição do veículo e os fatores ausentes valor, modelo e ano exato.

## 03.02 — Hipóteses de negócio

- [x] Inserir Markdown com a definição do alvo e o critério de prioridade comercial.
- [x] Elaborar uma tabela com dez hipóteses, contendo prioridade, pergunta, população, comparação, resultado esperado, campo, viabilidade e justificativa. As cinco primeiras foram marcadas para a Etapa 04.
- [x] Documentar três candidatos a atributos derivados com regra, origem, disponibilidade, casos-limite e risco de redundância. A avaliação e a incorporação acontecerão na Etapa 04.
- [x] Conferir dez hipóteses, cinco prioridades e a existência dos campos no treino. As verificações foram registradas no notebook via MCP.

## Encerramento

- [x] Consolidar as decisões, limitações de fonte e os próximos testes na EDA. A conferência dos campos foi feita no treino. As hipóteses históricas foram usadas como ponto de partida, conforme a especificação.
- [x] Validação e encerramento da Etapa 03 solicitados pelo usuário em 08/12/2026.

## Aprovações

| Decisão | Estado |
|---|---|
| Especificação e plano da Etapa 03 | Aprovados em 08/12/2026 |
| 03.01 — Mind Map Hipótese | Aprovada em 08/12/2026 |
| 03.02 — Hipóteses de negócio | Aprovada em 08/12/2026 |
| Resultado e verificações da Etapa 03 | Aprovados em 08/12/2026 |
