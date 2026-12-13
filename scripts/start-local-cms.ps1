$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$wpContent = Join-Path $projectRoot ".local-wordpress\wp-content"
$pluginSource = Join-Path $projectRoot "backend\wordpress-plugin\fluffynut-crm"
$pluginTarget = Join-Path $wpContent "plugins\fluffynut-crm"
$muPlugins = Join-Path $wpContent "mu-plugins"
$database = Join-Path $wpContent "database"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
	throw "Node.js 24.18 or newer is required. Install Node.js, then rerun this script."
}

New-Item -ItemType Directory -Path $pluginTarget, $muPlugins, $database -Force | Out-Null
Copy-Item -Path (Join-Path $pluginSource "*") -Destination $pluginTarget -Recurse -Force
Copy-Item -LiteralPath (Join-Path $projectRoot "deploy\mu-plugins\fluffynut-crm-loader.php") -Destination (Join-Path $muPlugins "fluffynut-crm-loader.php") -Force

Push-Location $wpContent
$previousUserProfile = $env:USERPROFILE
try {
	# Keep Playground's site database inside this project so the runtime survives restarts.
	$env:USERPROFILE = Join-Path $projectRoot ".local-wordpress"
	$cachedCli = Get-ChildItem (Join-Path $env:LOCALAPPDATA "npm-cache\_npx\*\node_modules\@wp-playground\cli\wp-playground.js") -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
	if ($cachedCli) {
		& node $cachedCli start --port=9400
	} else {
		& npx.cmd --yes @wp-playground/cli@3.1.67 start --port=9400
	}
	exit $LASTEXITCODE
} finally {
	$env:USERPROFILE = $previousUserProfile
	Pop-Location
}
