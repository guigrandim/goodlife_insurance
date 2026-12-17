import pandas as pd


def criar_atributos_eda(dados: pd.DataFrame) -> pd.DataFrame:
    """Cria a interação de seguro e dano e faixas etárias fixas.

    Responde às perguntas
    ---------------------
    "Os dois atributos candidatos podem ser reproduzidos na inferência?"

    Parâmetros
    ----------
    dados : pd.DataFrame
        Base com previously_insured, vehicle_damage e age disponíveis
        antes da ligação. O alvo não é usado.

    Retorna
    -------
    atributos : pd.DataFrame
        Colunas sem_seguro_com_dano (Int8 anulável) e faixa_etaria
        (categoria ordenada), com o mesmo índice dos dados de entrada.
        Valores ausentes ou fora do domínio ficam indefinidos.

    Levanta
    -------
    KeyError
        Se faltar alguma coluna de origem.
    """
    # 1. Conferir o esquema antes de derivar os atributos.
    obrigatorias = {"previously_insured", "vehicle_damage", "age"}
    faltantes = obrigatorias.difference(dados.columns)
    if faltantes:
        raise KeyError(f"Colunas de origem ausentes: {sorted(faltantes)}")

    # 2. Preservar ausentes e valores fora do domínio na interação.
    seguro = dados["previously_insured"]
    dano = dados["vehicle_damage"]
    validos = seguro.isin([0, 1]) & dano.isin(["Yes", "No"])
    interacao = pd.Series(pd.NA, index=dados.index, dtype="Int8", name="sem_seguro_com_dano")
    interacao.loc[validos] = (seguro.eq(0) & dano.eq("Yes")).loc[validos].astype("Int8")

    # 3. Usar cortes de idade fixos, sem aprender limites do conjunto aplicado.
    idade = pd.to_numeric(dados["age"], errors="coerce")
    idade = idade.where(idade.ge(20) & idade.eq(idade.round()))
    faixa = pd.cut(idade, bins=[19, 29, 39, 49, 59, float("inf")],
                   labels=["20-29", "30-39", "40-49", "50-59", "60+"],
                   ordered=True).rename("faixa_etaria")
    return pd.concat([interacao, faixa], axis=1)

def preparar_atributos_modelagem(dados: pd.DataFrame) -> pd.DataFrame:
    """Normaliza códigos de entrada e acrescenta atributos derivados.

    Parâmetros
    ----------
    dados : pd.DataFrame
        Entradas do modelo com os campos originais.

    Retorna
    -------
    pd.DataFrame
        Cópia com códigos nominais inteiros e os atributos derivados
        sem_seguro_com_dano e faixa_etaria, preservando o índice.

    Levanta
    -------
    ValueError
        Se um código nominal não puder ser representado como inteiro.
    """
    # 1. Uniformizar os códigos nominalmente numéricos.
    preparados = dados.copy()
    for coluna in ["region_code", "policy_sales_channel"]:
        codigo = pd.to_numeric(preparados[coluna], errors="raise")
        if codigo.isna().any() or not codigo.mod(1).eq(0).all():
            raise ValueError(f"Código ausente ou inválido em {coluna}.")
        preparados[coluna] = codigo.astype("int64")

    # 2. Reutilizar as derivações aprovadas da EDA.
    return preparados.join(criar_atributos_eda(preparados))
