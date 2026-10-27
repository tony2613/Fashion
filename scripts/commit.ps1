# Commits an author Vercel will accept.
#
#   powershell -File scripts/commit.ps1 -Message "Fix the thing" -All -Push
#
# Why this exists: the agent runtime injects GIT_AUTHOR_* and GIT_COMMITTER_*
# environment variables pointing at "zwork <zwork@local>". Environment beats
# .gitconfig, so every commit is authored by a non-team identity and Vercel
# refuses to deploy it. This clears those variables first, verifies the result,
# then commits.

[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$Message,

  # Stage every change first (git add -A).
  [switch]$All,

  # Push after committing.
  [switch]$Push,

  # Amend the previous commit instead of creating a new one.
  [switch]$Amend,

  # Branch to push. Defaults to the current branch.
  [string]$Branch
)

$ErrorActionPreference = 'Stop'

foreach ($name in 'GIT_AUTHOR_NAME', 'GIT_AUTHOR_EMAIL', 'GIT_COMMITTER_NAME', 'GIT_COMMITTER_EMAIL') {
  Remove-Item "Env:$name" -ErrorAction SilentlyContinue
}

$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repoRoot

try {
  $expectedEmail = (& git config --global --get user.email)
  if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($expectedEmail)) {
    throw 'No global user.email is configured. Set one with: git config --global user.email "you@example.com"'
  }
  $expectedEmail = $expectedEmail.Trim()

  $identity = (& git var GIT_AUTHOR_IDENT)
  if ($identity -notmatch [regex]::Escape($expectedEmail)) {
    throw "Refusing to commit. Git would author this as:`n  $identity`nExpected:`n  $expectedEmail"
  }

  if ($All) {
    & git add -A
    if ($LASTEXITCODE -ne 0) { throw 'git add failed.' }
  }

  $commitArgs = @('commit')
  if ($Amend) { $commitArgs += '--amend' }
  $commitArgs += @('-m', $Message)

  & git @commitArgs
  if ($LASTEXITCODE -ne 0) { throw 'git commit failed.' }

  $head = (& git log -1 --format='%h  %an <%ae>')
  Write-Host "Committed: $head" -ForegroundColor Green

  if ($Push) {
    $target = if ($Branch) { $Branch } else { (& git rev-parse --abbrev-ref HEAD).Trim() }
    & git push origin $target
    if ($LASTEXITCODE -ne 0) { throw "git push to $target failed." }
    Write-Host "Pushed: $target" -ForegroundColor Green
  }
} finally {
  Pop-Location
}
