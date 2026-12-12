param(
  [ValidatePattern('^[a-zA-Z0-9][a-zA-Z0-9_.-]*\z')][string]$Release = (Get-Date -Format 'yyyyMMdd-HHmmss'),
  [ValidateSet('Build', 'Start')][string]$Action = 'Build'
)

$ErrorActionPreference = 'Stop'
$projectDir = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectDir
$releaseDir = Join-Path $projectDir "output/docker-release/$Release"
New-Item -ItemType Directory -Path $releaseDir -Force | Out-Null
$distDir = ".next-runtime/docker-$Release"
$dependenciesVolume = "runway-trans-deps-$Release"
$buildContainer = "runway-trans-build-$Release"
$buildIdPath = Join-Path $projectDir "$distDir/BUILD_ID"
$manifestPath = Join-Path $releaseDir 'release.json'
$temporaryManifestPath = Join-Path $releaseDir 'release.json.tmp'

function Read-BuildId {
  if (-not (Test-Path -LiteralPath $buildIdPath -PathType Leaf)) { throw 'BUILD_ID is missing' }
  $id = [System.IO.File]::ReadAllText($buildIdPath).Trim()
  if (-not $id) { throw 'BUILD_ID is empty' }
  return $id
}

$databaseLine = Get-Content -LiteralPath (Join-Path $projectDir '.env') |
  Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1
if (-not $databaseLine) { throw 'DATABASE_URL is missing from .env' }
$databaseUrl = $databaseLine.Substring('DATABASE_URL='.Length).Trim().Trim('"').Trim("'")
$databaseUrl = $databaseUrl -replace '@(127\.0\.0\.1|localhost)(?=[:/])', '@host.docker.internal'
if ($databaseUrl -notmatch '@host\.docker\.internal:5432/runway_trans(?:\?|$)') {
  throw 'Expected existing runway_trans database on host port 5432'
}
$previousDatabaseUrl = $env:DATABASE_URL
try {
  $releaseLock = [System.IO.File]::Open((Join-Path $releaseDir 'release.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
} catch [System.IO.IOException] {
  throw "Could not lock release '$Release': $($_.Exception.Message)"
}
try {
  $env:DATABASE_URL = $databaseUrl
  $commonArgs = @('--env-file', (Join-Path $projectDir '.env'),
    '-e', 'DATABASE_URL', '-e', 'PAYLOAD_DB_PUSH=false',
    '-e', 'NEXT_PUBLIC_SERVER_URL=http://localhost:3005',
    '-e', 'NEXT_TELEMETRY_DISABLED=1',
    '-e', "RUNWAY_NEXT_DIST_DIR=$distDir",
    '-v', "${projectDir}:/app", '-v', "${dependenciesVolume}:/app/node_modules", '-w', '/app')
  $manifest = if (Test-Path -LiteralPath $manifestPath) { Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json }
  $hasConfirmedBuild = $manifest -and $manifest.PSObject.Properties['buildId']
  if ($Action -eq 'Build') {
    if ($hasConfirmedBuild -or (Test-Path -LiteralPath $buildIdPath)) {
      throw "Release '$Release' already has a build artifact or manifest. Choose a new release ID."
    }
    $volumeUsers = & docker ps -aq --filter "volume=$dependenciesVolume"
    if ($LASTEXITCODE -ne 0) { throw 'Could not check the release dependency volume' }
    if ($volumeUsers) { throw "The dependency volume for '$Release' is in use. Choose a new release ID." }
    $args = @('run', '--rm', '--name', $buildContainer) + $commonArgs +
      @('node:22.17.0-alpine', 'sh', '-lc', 'npm ci --include=dev && npx tsc --noEmit --incremental false && npx next build --webpack')
    & docker @args
    if ($LASTEXITCODE -ne 0) { throw "Build failed with exit code $LASTEXITCODE" }
    $buildId = Read-BuildId
    try {
      @{ release = $Release; distDir = $distDir; buildId = $buildId; dependenciesVolume = $dependenciesVolume;
         publicUrl = 'http://localhost:3005'; database = 'runway_trans' } |
        ConvertTo-Json | Set-Content -LiteralPath $temporaryManifestPath -Encoding utf8
      if ([System.IO.File]::Exists($manifestPath)) {
        [System.IO.File]::Replace($temporaryManifestPath, $manifestPath, [NullString]::Value)
      } else {
        [System.IO.File]::Move($temporaryManifestPath, $manifestPath)
      }
    } finally {
      [System.IO.File]::Delete($temporaryManifestPath)
    }
  } else {
    $buildId = Read-BuildId
    if ($hasConfirmedBuild) {
      if ($manifest.buildId -cne $buildId -or $manifest.release -cne $Release) {
        throw "The build manifest for '$Release' does not match the release artifact"
      }
    } else {
      $buildResult = & docker inspect $buildContainer --format '{{.State.Status}} {{.State.ExitCode}}'
      if ($LASTEXITCODE -ne 0 -or $buildResult -ne 'exited 0') { throw "Build is not successful: $buildResult" }
    }
    & docker volume inspect $dependenciesVolume | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "The dependency volume for '$Release' is missing" }
    $existing = & docker ps -a --filter 'name=^/runway-trans-prod$' --format '{{.Names}}'
    if ($LASTEXITCODE -ne 0) { throw 'Could not check for an existing production container' }
    if ($existing) { throw 'An existing production container must be retained and switched explicitly' }
    $args = @('run', '-d', '--name', 'runway-trans-prod', '--restart', 'unless-stopped', '-p', '3005:3000') +
      $commonArgs + @('-e', 'NODE_ENV=production', 'node:22.17.0-alpine',
        'sh', '-lc', 'npm run start -- --hostname 0.0.0.0')
    & docker @args
    if ($LASTEXITCODE -ne 0) { throw 'Could not start production container' }
  }
} finally {
  $env:DATABASE_URL = $previousDatabaseUrl
  $releaseLock.Dispose()
}
