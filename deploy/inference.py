"""Executa a previsão com os artefatos gerados no notebook."""
import math
from functools import lru_cache
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from model.features import preparar_atributos_modelagem

MODEL = Path(__file__).resolve().parent / "model"
MAX_ROWS = 2000
FIELDS = {
    "gender": ("Gênero", ("Female", "Male")),
    "age": ("Idade", ()),
    "region_code": ("Código da região", ()),
    "policy_sales_channel": ("Canal histórico", ()),
    "previously_insured": ("Seguro veicular anterior", ("0", "1")),
    "annual_premium": ("Prêmio anual de saúde (INR)", ()),
    "vintage": ("Tempo de relacionamento (dias)", ()),
    "driving_license": ("Possui habilitação", ("0", "1")),
    "vehicle_age": ("Idade do veículo", ("< 1 Year", "1-2 Year", "> 2 Years")),
    "vehicle_damage": ("Histórico de dano", ("No", "Yes")),
}
FLAGS = {"previously_insured", "driving_license"}


@lru_cache(maxsize=1)
def load_model():
    pacote = joblib.load(MODEL / "model.pkl")
    meta = pacote["metadata"]
    prep = pacote["preparation"]
    model = pacote["model"]
    names = prep.get_feature_names_out()[meta["indices_selecionados"]].tolist()
    if (meta["entradas"] != list(FIELDS) or names != meta["atributos"]
            or meta["calibracao"] != "Bruto" or model.classes_.tolist() != [0, 1]):
        raise RuntimeError("Artefato incompatível com o contrato de inferência.")
    return meta, prep, model


def normalize(row):
    if not isinstance(row, dict) or None in row:
        raise ValueError("Linha incompatível com o cabeçalho.")
    values = {}
    for field, (label, choices) in FIELDS.items():
        token = str(row.get(field, "")).strip()
        if choices:
            value = next((item for item in choices if item.casefold() == token.casefold()), None)
            if value is None:
                raise ValueError(f"{label}: use {', '.join(choices)}.")
            values[field] = int(value) if field in FLAGS else value
        else:
            try:
                value = float(token)
            except ValueError:
                raise ValueError(f"{label}: informe um número.") from None
            if not math.isfinite(value) or not 0 <= value <= 1e12:
                raise ValueError(f"{label}: valor fora do intervalo aceito.")
            if field != "annual_premium" and (not value.is_integer() or field == "age" and value < 20):
                raise ValueError(f"{label}: informe um inteiro válido. A idade mínima é 20.")
            values[field] = value if field == "annual_premium" else int(value)
    return values


def rank_key(row):
    key = row["client_id"] or ""
    if key.isascii() and key.isdecimal():
        return (-row["score"], 0, int(key), row["source_row"])
    return (-row["score"], 1, key, row["source_row"])


def predict(rows):
    valid, results, errors = [], [], []
    for number, row in enumerate(rows, 1):
        try:
            valid.append(normalize(row))
        except ValueError as exc:
            errors.append({"source_row": number, "message": str(exc)})
            continue
        key = row.get("id", row.get("client_id"))
        results.append({"source_row": number, "client_id": str(key).strip()[:128] if key is not None else None})
    if not results:
        return {"rows": [], "errors": errors, "curve": []}

    meta, prep, model = load_model()
    frame = pd.DataFrame(valid, columns=meta["entradas"])
    encoded = prep.transform(preparar_atributos_modelagem(frame))
    selected = encoded[:, meta["indices_selecionados"]].astype(np.float32)
    scores = model.predict_proba(selected.toarray())[:, 1]
    for row, score in zip(results, scores, strict=True):
        row["score"] = float(score)
        row["target"] = "Interessado" if score >= meta["limiar"] else "Não interessado"
    results.sort(key=rank_key)
    total, cumulative = math.fsum(float(p) for p in scores), 0.0
    curve = [[0, 0]] if total > 0 else []
    for rank, row in enumerate(results, 1):
        cumulative += row["score"]
        row["rank"], row["base_pct"] = rank, 100 * rank / len(results)
        row["acc_score_pct"] = (100.0 if rank == len(results) else 100 * cumulative / total) if total else None
        if total:
            curve.append([row["base_pct"], row["acc_score_pct"]])
    return {"rows": results, "errors": errors, "curve": curve}
