"""Entradas HTTP do serviço de previsão."""
import csv
import io
import json
from pathlib import Path

from flask import Flask, jsonify, redirect, render_template, request, send_from_directory
from werkzeug.exceptions import RequestEntityTooLarge

from inference import FIELDS, MAX_ROWS, predict

app = Flask(__name__, static_folder=None)
PUBLIC_DIR = Path(__file__).resolve().parent / "public"
PROJECT_RESULTS = json.loads((Path(__file__).resolve().parent / "model" / "project_results.json").read_text(encoding="utf-8"))
app.config["MAX_CONTENT_LENGTH"] = 2 * 1024 * 1024


def page(result=None, notice=None, status=200):
    return render_template("index.html", fields=FIELDS, result=result, notice=notice, max_rows=MAX_ROWS, project=PROJECT_RESULTS), status


def react_shell():
    """Serve o build React quando existir e mantém o formulário legado como fallback local."""
    if (PUBLIC_DIR / "index.html").is_file():
        return send_from_directory(PUBLIC_DIR, "index.html")
    return page()


@app.get("/")
def index():
    if (PUBLIC_DIR / "index.html").is_file():
        return redirect("/admin/dashboard")
    return react_shell()


@app.get("/admin")
@app.get("/admin/<path:route>")
def react_routes(route=""):
    """Devolve o shell React para que o roteador do navegador trate caminhos internos."""
    return react_shell()


@app.get("/static/<path:name>")
def react_static_asset(name):
    """Serve localmente os assets compilados pelo Create React App."""
    return send_from_directory(PUBLIC_DIR / "static", name)


@app.get("/favicon.ico")
def react_favicon():
    """Serve o favicon do build React quando ele estiver presente."""
    return send_from_directory(PUBLIC_DIR, "favicon.ico")


@app.get("/manifest.json")
def react_manifest():
    """Serve o manifesto do build React quando ele estiver presente."""
    return send_from_directory(PUBLIC_DIR, "manifest.json")


@app.get("/assets/<path:name>")
def public_asset(name):
    return send_from_directory(app.root_path + "/public/assets", name)


@app.post("/pontuar")
def score_form():
    return page(predict([request.form.to_dict()]))


@app.get("/modelo.csv")
def example_csv():
    return app.response_class(
        ",".join(["id", *FIELDS]) + "\n", mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=modelo-lote.csv"},
    )


@app.post("/lote")
def score_csv():
    uploaded = request.files.get("csv")
    if uploaded is None or not uploaded.filename:
        return page(notice="Selecione um arquivo CSV.", status=400)
    try:
        text = uploaded.read().decode("utf-8-sig")
        dialect = csv.Sniffer().sniff(text.splitlines()[0], delimiters=",;")
        reader = csv.DictReader(io.StringIO(text, newline=""), dialect=dialect, strict=True)
        headers = reader.fieldnames or []
        if len(headers) != len(set(headers)):
            return page(notice="O CSV contém colunas duplicadas.", status=400)
        missing = sorted(set(FIELDS) - set(headers))
        if missing:
            return page(notice="Colunas obrigatórias ausentes: " + ", ".join(missing), status=400)
        rows = []
        for row in reader:
            if len(rows) == MAX_ROWS:
                return page(notice=f"Divida o arquivo em lotes de até {MAX_ROWS} linhas.", status=400)
            rows.append(row)
    except (UnicodeDecodeError, csv.Error, IndexError):
        return page(notice="Use CSV UTF-8 com cabeçalho e separador vírgula ou ponto e vírgula.", status=400)
    if not rows:
        return page(notice="Adicione clientes ao CSV antes de enviar.", status=400)
    return page(predict(rows))


@app.post("/api/predict")
def score_api():
    data = request.get_json(silent=True)
    rows = data.get("records", [data]) if isinstance(data, dict) else data
    if not isinstance(rows, list) or not 1 <= len(rows) <= MAX_ROWS:
        return jsonify(error=f"Envie um cliente ou uma lista de 1 a {MAX_ROWS} clientes."), 400
    return jsonify(predict(rows))


@app.errorhandler(RequestEntityTooLarge)
def too_large(_error):
    message = "O envio excede 2 MiB. Divida o lote e tente de novo."
    if request.path.startswith("/api/"):
        return jsonify(error=message), 413
    return page(notice=message, status=413)
