# Etapa 10 — Apresentação final e implantação

**CRISP-DM | Implantação**

Apresentar a avaliação e disponibilizar o XGBoost com Boruta para priorizar clientes pela probabilidade de interesse declarado em seguro veicular. O limiar aprovado é 0.22697916626930237. Interesse, emissão e retorno financeiro são medidas distintas.

| Subetapa | Entrega e critérios de aceite |
|---|---|
| 10.01 — Apresentação final | Resultados do teste, comparação com sorteio, meta de cobertura de 80%, cenários simulados, premissas e dados para medir emissão incremental. |
| 10.02 — Aplicativo e API | Frontend responsivo em React com menu lateral, formulário individual e CSV; API Flask para pontuação; artefato com preparação, seleção, modelo e esquema; ranking com erros associados à linha. |
| 10.03 — Verificação e implantação | Conferir equivalência entre notebook, API e formulário; dados válidos e inválidos, categorias inéditas, lotes mistos, layout desktop e móvel, tamanho e limites. Integrar React e Flask em um projeto Vercel com raiz `deploy/`, gerar uma prévia a partir do Git após confirmar projeto e acesso, validar a URL e promover a produção após revisão. |

### Integração React + Flask na Vercel

- O preset do projeto é Flask, com `deploy/` como Root Directory e `deploy/requirements.txt` como dependências de runtime.
- O build command instala os pacotes Node do frontend React e grava o build na pasta `deploy/public/`.
- Como o código React está fora da raiz do projeto Vercel, a opção **Include source files outside of the Root Directory in the Build Step** deve estar ativada.
- A API e o frontend compartilham o domínio, evitando configuração de CORS. Os caminhos públicos são `/`, `/admin/*`, `/api/predict` e `/modelo.csv`.
- Os arquivos do modelo e templates usados pela função Flask são incluídos no pacote Python. Os assets compilados são servidos como arquivos estáticos pela Vercel.
- Não adicionar tokens ou credenciais Vercel ao repositório. O primeiro deploy de um projeto novo pode entrar diretamente em produção; conferir o projeto e a branch antes de criá-lo.
- A aprovação da URL de prévia é o critério para promover o deploy a produção.

## Resultados disponíveis no frontend

O frontend apresenta pontuação individual e em lote, resultados do teste reservado, comparação do ranking com seleção aleatória, cobertura estimada para a meta de 80% e cenários de retorno. O usuário pode ajustar o número de tentativas até 20.000, sem rediscagens. Conversão, apólices, custos, lucro e ROI derivados de hipóteses aparecem como simulações, junto das premissas.

### 10.02 — Simulação pelo custo por tentativa

**Objetivo.** Explorar como o custo de cada tentativa afeta o ROI simulado e identificar até qual volume de ligações a campanha ainda gera lucro.

**Insumos e premissas.** Usar o ranking e as premissas ilustrativas do cenário selecionado para alcance, emissão, receita, margem e custo fixo. O único parâmetro financeiro editável é o custo por tentativa, em reais, preenchido inicialmente com o valor do cenário. O controle de volume continua disponível até 20.000 tentativas, com uma tentativa por cliente.

**Saídas.** Atualizar custo total, lucro, ROI, curva, comparação com sorteio, tabela e exportações com o custo informado. Exibir o volume que maximiza o lucro e o maior volume com lucro acumulado estritamente positivo. Para o volume selecionado, exibir também o maior custo em centavos por tentativa que mantém lucro positivo, a partir do ponto de equilíbrio `(margem incremental esperada − custo fixo) / tentativas`.

**Critérios de aceite.** O cenário base com R$ 4 por tentativa e 20.000 tentativas reproduz o ROI de 171,31%. Com as mesmas premissas e volume, R$ 11,70 por tentativa preserva lucro positivo e R$ 11,71 resulta em prejuízo. A indicação de custo máximo fica indisponível quando o volume é zero ou quando nem uma tentativa sem custo variável torna lucrativo o volume selecionado. Se nenhum corte positivo gerar lucro, o melhor corte é zero. Aceitar custo zero e valores em centavos. Tratar campo vazio, valores negativos e entradas inválidas sem exibir resultados para um custo diferente do informado. Identificar os resultados como simulados.

## Contrato do ranking

A tabela ordena clientes válidos por score decrescente e usa as colunas: Nº da linha, Client ID, Propensity Score, Target, % Cumulative Propensity Score e % Base, nessa ordem.

A curva acumulada mostra % da Base no eixo X e Acc Score (%) no eixo Y. Usa a soma acumulada dos scores dividida pela soma dos scores válidos, inicia em (0%, 0%) e termina em (100%, 100%) quando a soma é positiva. Para lote vazio ou score total zero, informa indisponibilidade.

## Execução local

O backend local inicia por app.py, na porta 5000. O frontend em frontend_model/paper-dashboard-react-main usa a porta 3000 e encaminha chamadas de API ao backend. deploy/model/model.pkl reúne metadados, transformação e classificador treinado. A interface permite pontuar um cliente ou enviar CSV. Scores estimam interesse declarado, não compra validada.
