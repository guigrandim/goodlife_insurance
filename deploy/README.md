# Serviço Flask de pontuação

A interface React fica em frontend_model/paper-dashboard-react-main. Para executar o projeto localmente, siga as instruções do README principal.

Este pacote Flask carrega model/model.pkl e oferece o endpoint /api/predict, além da interface HTML anterior. A API aceita até 2.000 clientes por lote e arquivos de até 2 MiB. Os scores estimam interesse declarado. Os valores financeiros são simulações com premissas comerciais.

## Deploy unificado na Vercel

O projeto Vercel deve usar `deploy/` como Root Directory e o preset Flask. A configuração em `vercel.json` executa o build React de `frontend_model/paper-dashboard-react-main` e grava o resultado em `deploy/public/`. Ative **Include source files outside of the Root Directory in the Build Step**, pois o código React fica fora da raiz `deploy/`.

O Flask e a interface compartilham o mesmo domínio. A API fica em `/api/predict`, o CSV de exemplo em `/modelo.csv` e as páginas React em `/admin/*`. As dependências Python de produção ficam isoladas em `deploy/requirements.txt`; não use o `requirements.txt` da raiz para este projeto Vercel.

O primeiro deploy criado na Vercel pode ir diretamente para produção. Confira o projeto Git, a branch de produção, o Root Directory e a opção de arquivos externos antes de criar o projeto. Para mudanças seguintes, use uma branch de preview, valide a URL e só então promova para produção.
