<#
.SYNOPSIS
  Installs the 6 Super-Designer skills (super-designer + super-designer-build/renew/critique/
  review/fix) for Claude Code, OpenAI Codex, Google Gemini / Antigravity, cleans up any
  deprecated sub-skills, and installs the `sd` terminal CLI shim into $HOME\.local\bin.
#>
param(
    [switch]$Verify
)

$ErrorActionPreference = "Stop"
$SkillRoot = Join-Path $PSScriptRoot "skill"
$PrimarySkill = Join-Path $SkillRoot "super-designer"

if (-not (Test-Path (Join-Path $PrimarySkill "SKILL.md"))) {
    throw "Canonical skill not found at $PrimarySkill"
}

$SkillDirs = Get-ChildItem -Path $SkillRoot -Directory | Where-Object { Test-Path (Join-Path $_.FullName "SKILL.md") }
$DeprecatedSkills = @("super-designer-verify", "super-designer-bench", "super-designer-score", "super-designer-humanize")

$AgentRoots = @(
    @{ Agent = "Claude Code";        Root = Join-Path $HOME ".claude\skills" },
    @{ Agent = "OpenAI Codex";       Root = Join-Path $HOME ".codex\skills" },
    @{ Agent = "Universal (.agents)";Root = Join-Path $HOME ".agents\skills" },
    @{ Agent = "Gemini/Antigravity"; Root = Join-Path $HOME ".gemini\config\skills" }
)

foreach ($a in $AgentRoots) {
    foreach ($old in $DeprecatedSkills) {
        $oldPath = Join-Path $a.Root $old
        if (Test-Path $oldPath) { Remove-Item -Path $oldPath -Recurse -Force }
    }
    foreach ($s in $SkillDirs) {
        $dest = Join-Path $a.Root $s.Name
        if (Test-Path $dest) { Remove-Item -Path $dest -Recurse -Force }
        New-Item -ItemType Directory -Force -Path $dest | Out-Null
        Copy-Item -Path (Join-Path $s.FullName "*") -Destination $dest -Recurse -Force
    }
    Write-Output "[OK] Installed $($SkillDirs.Count) skills (super-designer + build/renew/critique/review/fix) -> $($a.Agent): $($a.Root)"
}

# Install `sd` CLI shim into $HOME\.local\bin
$BinDir = Join-Path $HOME ".local\bin"
New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
$SdScript = Join-Path $HOME ".agents\skills\super-designer\scripts\sd.py"
$SdShim = Join-Path $BinDir "sd.cmd"
"@echo off`r`npython `"$SdScript`" %*`r`n" | Set-Content -Path $SdShim -Encoding Ascii
Write-Output "[OK] Installed CLI command 'sd' -> $SdShim"
Write-Output "[NEXT] Once per computer: sd setup   (WebKit, the engine of Safari and iPhones)"

if ($Verify) {
    Write-Output "`n--- Running Super-Designer self-tests ---"
    $ScriptsDir = Join-Path $HOME ".agents\skills\super-designer\scripts"
    python (Join-Path $ScriptsDir "audit_ui.py") --self-test
    if ($LASTEXITCODE -ne 0) { throw "audit_ui.py self-test failed" }
    python (Join-Path $ScriptsDir "benchmark_ui.py") --self-test
    if ($LASTEXITCODE -ne 0) { throw "benchmark_ui.py self-test failed" }
    python (Join-Path $ScriptsDir "sd.py") --self-test
    if ($LASTEXITCODE -ne 0) { throw "sd.py self-test failed" }
    python (Join-Path $ScriptsDir "fingerprint.py") --self-test
    if ($LASTEXITCODE -ne 0) { throw "fingerprint.py self-test failed" }
    python (Join-Path $ScriptsDir "evidence.py") --self-test
    if ($LASTEXITCODE -ne 0) { throw "evidence.py self-test failed" }
    python -c "import importlib.util as u, sys; sys.exit(0 if u.find_spec('playwright') else 1)"
    if ($LASTEXITCODE -eq 0) {
        python (Join-Path $ScriptsDir "shots.py") --self-test
        if ($LASTEXITCODE -ne 0) { throw "shots.py self-test failed" }
        python (Join-Path $ScriptsDir "probe.py") --self-test
        if ($LASTEXITCODE -ne 0) { throw "probe.py self-test failed" }
        python (Join-Path $ScriptsDir "kit_test.py")
        if ($LASTEXITCODE -ne 0) { throw "kit_test.py self-test failed" }
    } else {
        Write-Output "[SKIP] shots.py, probe.py and kit_test.py need Playwright: pip install playwright"
    }
}
