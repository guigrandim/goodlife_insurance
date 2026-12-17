"""Inicializa localmente o aplicativo Flask do projeto."""
import sys
from pathlib import Path

# Permitir que o app reutilize imports relativos \u00e0 raiz de deploy/.
sys.path.insert(0, str(Path(__file__).resolve().parent / "deploy"))
from deploy.app import app  # noqa: E402


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
