#!/bin/zsh
# Solo lee las cinco fichas del lote local y abre el informe cuando se actualizó.
set -eu
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
uv run --offline --with 'boto3[crt]==1.44.18' python scripts/piloto.py informe
open dist/piloto/castillo/resultados.html
