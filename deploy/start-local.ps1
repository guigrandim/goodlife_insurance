param([int]$Port = 5000)
$ErrorActionPreference = "Stop"
$projectRoot = Split-Path $PSScriptRoot -Parent
$pythonPath = Join-Path $projectRoot '.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $pythonPath)) {
    throw "Ambiente .venv ausente. Crie-o antes de executar o aplicativo."
}
Push-Location $PSScriptRoot
try {
    & $pythonPath -m flask --app app run --host 127.0.0.1 --port $Port
    if ($LASTEXITCODE -ne 0) { throw "Falha ao iniciar o Flask." }
} finally {
    Pop-Location
}
