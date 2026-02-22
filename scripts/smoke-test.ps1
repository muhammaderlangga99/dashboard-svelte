$ErrorActionPreference = "Stop"
$env:NODE_ENV = "development"

$stdoutLog = "D:\Project\dashboard-svelte\.tmp-smoke-dev.out.log"
$stderrLog = "D:\Project\dashboard-svelte\.tmp-smoke-dev.err.log"

$proc = Start-Process -FilePath "pnpm.cmd" -ArgumentList "dev" -WorkingDirectory "D:\Project\dashboard-svelte" -RedirectStandardOutput $stdoutLog -RedirectStandardError $stderrLog -PassThru

$base = "http://127.0.0.1:3001"
$ready = $false
for ($i = 0; $i -lt 30; $i++) {
	Start-Sleep -Seconds 1
	try {
		Invoke-WebRequest -Uri "$base/login" -UseBasicParsing | Out-Null
		$ready = $true
		break
	} catch {
		# Keep waiting until server is reachable.
	}
}

if (-not $ready) {
	$out = if (Test-Path $stdoutLog) { Get-Content $stdoutLog -Raw } else { "" }
	$err = if (Test-Path $stderrLog) { Get-Content $stderrLog -Raw } else { "" }
	throw "Dev server was not reachable on $base. STDOUT:`n$out`nSTDERR:`n$err"
}

try {
	$health = Invoke-WebRequest -Uri "$base/api/health/db" -UseBasicParsing
	$healthOk = ($health.Content | ConvertFrom-Json).ok

	$unauthUsers = Invoke-WebRequest -Uri "$base/dashboard/users" -UseBasicParsing
	$unauthRedirectedToLogin = $unauthUsers.Content -match "Sign in to access the dashboard"

	$loginBody = @{ email = "admin@dashboard.local"; password = "Admin123!" }
	$login = Invoke-WebRequest -Uri "$base/login" -Method Post -Body $loginBody -SessionVariable sess -UseBasicParsing
	$loginSuccess = $login.Content -match "Protected area. You are authenticated."

	$usersPage = Invoke-WebRequest -Uri "$base/dashboard/users" -WebSession $sess -UseBasicParsing
	$usersPageOk = $usersPage.Content -match "Manage dashboard users and access roles"

	$email = "qa-smoke-$([DateTimeOffset]::UtcNow.ToUnixTimeSeconds())@example.com"

	$createBody = @{ name = "QA Smoke"; email = $email; role = "viewer"; password = "Smoke123!" }
	$createRes = Invoke-WebRequest -Uri "$base/dashboard/users?/create" -Method Post -Body $createBody -WebSession $sess -UseBasicParsing
	$createOk = $createRes.Content -match [regex]::Escape($email)

	$listAfterCreate = Invoke-WebRequest -Uri "$base/dashboard/users?q=$([uri]::EscapeDataString($email))" -WebSession $sess -UseBasicParsing
	$idMatch = [regex]::Match($listAfterCreate.Content, '<input type="hidden" name="id" value="(\d+)"')
	if (-not $idMatch.Success) {
		throw "Created user id not found in list page."
	}
	$newUserId = $idMatch.Groups[1].Value

	$updateBody = @{ id = $newUserId; name = "QA Smoke Updated"; email = $email; role = "admin"; password = "" }
	$updateRes = Invoke-WebRequest -Uri "$base/dashboard/users?/update" -Method Post -Body $updateBody -WebSession $sess -UseBasicParsing
	$updateOk = $updateRes.Content -match "QA Smoke Updated"

	$deleteBody = @{ id = $newUserId }
	$deleteRes = Invoke-WebRequest -Uri "$base/dashboard/users?/delete" -Method Post -Body $deleteBody -WebSession $sess -UseBasicParsing
	$deleteOk = -not ($deleteRes.Content -match [regex]::Escape($email))

	[pscustomobject]@{
		health_db_ok = $healthOk
		unauth_redirect_to_login = $unauthRedirectedToLogin
		login_success = $loginSuccess
		users_page_ok = $usersPageOk
		create_ok = $createOk
		update_ok = $updateOk
		delete_ok = $deleteOk
		created_user_id = $newUserId
	} | ConvertTo-Json -Compress
}
finally {
	if ($proc -and -not $proc.HasExited) {
		Stop-Process -Id $proc.Id -Force
	}
	if (Test-Path $stdoutLog) { Remove-Item $stdoutLog -Force }
	if (Test-Path $stderrLog) { Remove-Item $stderrLog -Force }
}
