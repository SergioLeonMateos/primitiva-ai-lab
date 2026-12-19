# Carga las variables de .env en la sesión actual y lanza Claude Code.
# Uso (desde la raíz del repositorio):  ./harness/claude.ps1 [argumentos de claude]
$envFile = Join-Path (Get-Location) '.env'
if (-not (Test-Path $envFile)) {
    Write-Error "No existe .env. Copia .env.example a .env y rellénalo."
    exit 1
}
Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$' -and -not $_.TrimStart().StartsWith('#')) {
        [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2].Trim('"'), 'Process')
    }
}
claude @args
