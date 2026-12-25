<#
.SYNOPSIS
  Installs the Super-Designer skill for Claude Code, OpenAI Codex, Google Gemini / Antigravity,
  and installs the `sd` terminal CLI shim into $HOME\.local\bin.
#>
param(
    [switch]$Verify
)

$ErrorActionPreference = "Stop"
$Source = Join-Path $PSScriptRoot "skill\super-designer"

if (-not (Test-Path (Join-Path $Source "SKILL.md"))) {
    throw "Canonical skill not found at $Source"
}

$Targets = @(
    @{ Agent = "Claude Code";        Path = Join-Path $HOME ".claude\skills\super-designer" },
    @{ Agent = "OpenAI Codex";       Path = Join-Path $HOME ".codex\skills\super-designer" },
    @{ Agent = "Universal (.agents)";Path = Join-Path $HOME ".agents\skills\super-designer" },
    @{ Agent = "Gemini/Antigravity"; Path = Join-Path $HOME ".gemini\config\skills\super-designer" }
)

foreach ($t in $Targets) {
    $dest = $t.Path
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    Copy-Item -Path (Join-Path $Source "*") -Destination $dest -Recurse -Force
    Write-Output "[OK] Installed Super-Designer -> $($t.Agent): $dest"
}

# Install `sd` CLI shim into $HOME\.local\bin
$BinDir = Join-Path $HOME ".local\bin"
New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
$SdScript = Join-Path $HOME ".agents\skills\super-designer\scripts\sd.py"
$SdShim = Join-Path $BinDir "sd.cmd"
"@echo off`r`npython `"$SdScript`" %*`r`n" | Set-Content -Path $SdShim -Encoding Ascii
Write-Output "[OK] Installed CLI command 'sd' -> $SdShim"

if ($Verify) {
    Write-Output "`n--- Running Super-Designer self-tests ---"
    $ScriptsDir = Join-Path $HOME ".agents\skills\super-designer\scripts"
    python (Join-Path $ScriptsDir "audit_ui.py") --self-test
    if ($LASTEXITCODE -ne 0) { throw "audit_ui.py self-test failed" }
    python (Join-Path $ScriptsDir "benchmark_ui.py") --self-test
    if ($LASTEXITCODE -ne 0) { throw "benchmark_ui.py self-test failed" }
    python (Join-Path $ScriptsDir "sd.py") --self-test
    if ($LASTEXITCODE -ne 0) { throw "sd.py self-test failed" }
}
