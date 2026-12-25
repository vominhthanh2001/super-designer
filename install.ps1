<#
.SYNOPSIS
  Installs the Super-Designer skill for Claude Code, OpenAI Codex, and Google Gemini / Antigravity.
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

if ($Verify) {
    Write-Output "`n--- Running audit_ui.py self-test ---"
    python (Join-Path $HOME ".gemini\config\skills\super-designer\scripts\audit_ui.py") --self-test
    if ($LASTEXITCODE -ne 0) { throw "audit_ui.py self-test failed" }
}
