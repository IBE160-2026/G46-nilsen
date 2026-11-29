# Carefully prune only the reviewed, already merged historical pull request branches.
# Preview: ./scripts/prune-merged-branches.ps1
# Apply:   ./scripts/prune-merged-branches.ps1 -Apply
# Requires a locally authenticated Git remote for actual deletion.
param([switch]$Apply)

$ErrorActionPreference = "Stop"
$origin = (& git remote get-url origin 2>$null)
if ($LASTEXITCODE -ne 0 -or -not $origin -or
    $origin -notmatch '^(https://github\.com/|git@github\.com:|ssh://git@github\.com/|https://[^@]+@github\.com/)IBE160-2026/G46-nilsen(\.git)?/?$') {
  throw "Run from a clone whose origin is IBE160-2026/G46-nilsen."
}

$branches = @(
  @{ Name = "docs/bmad-single-status-source-20261127"; Sha = "ab39e2202b459e6da4a5b2e2198fc8d0981d7a9e" }
  @{ Name = "docs/compact-project-status-20261127"; Sha = "8dbbfee108b82f44426e92892e67f87ccddc5a10" }
  @{ Name = "docs/compact-readme-sensor-20261125"; Sha = "cdbd72f2dbd64299060fcf7730c5413bc32a0ad6" }
  @{ Name = "docs/compact-submission-checklist-20261126"; Sha = "c2a6b9556f85d462e1a3c488fb6a5d7b1a31c2a9" }
  @{ Name = "docs/document-map-history-20261127"; Sha = "6902a25d157b1cb60f7e79d7b2580e60f12171fa" }
  @{ Name = "docs/final-submission-preflight-20261129"; Sha = "640409bd3a3d80930ff6364f4393775552faa6cf" }
  @{ Name = "docs/prd-historical-metadata-20261127"; Sha = "6ad514466ced705c70eb611abe69dc2f56438f08" }
  @{ Name = "docs/reflection-draft-clarity-20261127"; Sha = "707e12a4aa3106141730e55619032c71c4095c96" }
  @{ Name = "docs/sensor-navigation-quality-20261125"; Sha = "aea75898b8644439149cf9fb29be27992ed16273" }
  @{ Name = "docs/test-evidence-guide-20261127"; Sha = "874e49c8f97bf6f89a9a51f3ad38874b44db1974" }
  @{ Name = "test/canonical-doc-links-20261127"; Sha = "9a324b51e48f9ef53093d95760af3bbf0cf7cd59" }
  @{ Name = "test/document-navigation-links-20261125"; Sha = "3a0038f8ee8ea1b73c3345357320d4eb32431784" }
  @{ Name = "test/html-asset-integrity-20261127"; Sha = "f88d61481b8830df664a85720080a88de76fe6ee" }
  @{ Name = "test/readme-sensor-contract-20261125"; Sha = "4b1f3ca21aac2942dabf61051f614af6067cad5a" }
)
foreach ($item in $branches) {
  if ($item.Name -eq "main" -or $item.Name -like "pilot-*") {
    throw "Protected branch must never be pruned: $($item.Name)"
  }
  $line = (& git ls-remote --heads origin "refs/heads/$($item.Name)" 2>$null)
  if ($LASTEXITCODE -ne 0) { throw "Unable to inspect remote ref: $($item.Name)" }
  if (-not $line) {
    Write-Host "ALREADY ABSENT $($item.Name)"
    continue
  }
  $actual = ($line -split '\s+')[0].Trim()
  if ($actual -ne $item.Sha) {
    Write-Warning "SKIP $($item.Name): SHA changed, expected $($item.Sha), actual $actual"
    continue
  }
  if (-not $Apply) {
    Write-Host "WOULD DELETE $($item.Name) ($actual)"
    continue
  }
  & git push origin --delete $item.Name
  if ($LASTEXITCODE -ne 0) { throw "Delete failed for $($item.Name); investigate before continuing." }
  Write-Host "DELETED $($item.Name)"
}
if (-not $Apply) { Write-Host "Preview only. Re-run with -Apply to delete these exact matching remote refs." }
