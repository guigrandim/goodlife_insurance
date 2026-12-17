# Classificação cross sell de machine learning para seguros

<a target="_blank" href="https://cookiecutter-data-science.drivendata.org/">
    <img src="https://img.shields.io/badge/CCDS-Project%20template-328F97?logo=cookiecutter" />
</a>

Projeto de machine learning para classificar a propensão de clientes à compra de um seguro adicional.

## Project Organization

```
├── LICENSE            <- Open-source license if one is chosen
├── Makefile           <- Makefile with convenience commands like `make data` or `make train`
├── README.md          <- The top-level README for developers using this project.
├── data
│   ├── external       <- Data from third party sources.
│   ├── interim        <- Intermediate data that has been transformed.
│   ├── processed      <- The final, canonical data sets for modeling.
│   └── raw            <- The original, immutable data dump.
│
│
├── models             <- Trained and serialized models, model predictions, or model summaries
│
├── notebooks          <- Jupyter notebooks. Naming convention is a number (for ordering),
│                         the creator's initials, and a short `-` delimited description, e.g.
│                         `1.0-jqp-initial-data-exploration`.
│
├── pyproject.toml     <- Project configuration file with package metadata for 
│                         insurance_classifier and configuration for tools like black
│
├── references         <- Data dictionaries, manuals, and all other explanatory materials.
│
├── reports            <- Generated analysis as HTML, PDF, LaTeX, etc.
│   └── figures        <- Generated graphics and figures to be used in reporting
│
├── requirements.txt   <- The requirements file for reproducing the analysis environment, e.g.
│                         generated with `pip freeze > requirements.txt`
│
├── setup.cfg          <- Configuration file for flake8
│
└── insurance_classifier   <- Source code for use in this project.
    │
    ├── __init__.py             <- Makes insurance_classifier a Python module
    │
    ├── config.py               <- Store useful variables and configuration
    │
    ├── dataset.py              <- Scripts to download or generate data
    │
    ├── features.py             <- Code to create features for modeling
    │
    ├── modeling                
    │   ├── __init__.py 
    │   ├── predict.py          <- Code to run model inference with trained models          
    │   └── train.py            <- Code to train models
    │
    └── plots.py                <- Code to create visualizations
```

--------

## Aplicativo local

No primeiro terminal, na raiz do projeto, instale as dependências e inicie o backend Flask:

```powershell
.\.venv\Scripts\python.exe -m pip install -r deploy/requirements.txt
.\.venv\Scripts\python.exe app.py
```

No segundo terminal, rode os comandos abaixo para iniciar a interface React:

    cd frontend_model\paper-dashboard-react-main
    npm install
    npm start

Abra http://localhost:3000. O React usa o Flask local, na porta 5000, para pontuar registros. A interface aceita um cliente ou um CSV de até 2.000 linhas e mostra o ranking, as métricas do teste e a simulação de ROI. O artefato do modelo está em deploy/model/model.pkl.

O score estima o interesse declarado na pesquisa. O piloto deve medir se as ligações aumentam as emissões de apólices.

## Deploy na Vercel

O projeto usa React e Flask no mesmo domínio. Na configuração Vercel, conecte o repositório Git e defina `deploy/` como Root Directory, o preset Flask e **Include source files outside of the Root Directory in the Build Step**. O `deploy/vercel.json` instala as dependências do React, compila a interface em `deploy/public/` e inclui os artefatos do modelo na função Flask. Consulte [deploy/README.md](deploy/README.md) para os detalhes da configuração e do fluxo de preview antes da produção.
