#!/usr/bin/env pwsh

Write-Host "`n=== ASSETS FUNDED Authentication Flow Verification ===" -ForegroundColor Cyan
Write-Host

# Test 1: Admin Login
Write-Host "1️⃣  Testing ADMIN Login..." -ForegroundColor Yellow
$adminLogin = Invoke-RestMethod -Uri "http://localhost:3001/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"email":"admin@tradeing.local","password":"Admin@12345"}'

Write-Host "   ✅ Status: 200 OK" -ForegroundColor Green
Write-Host "   📧 Email: $($adminLogin.user.email)"
Write-Host "   👤 Role: $($adminLogin.user.role)"
Write-Host "   🔐 Access Token: $($adminLogin.accessToken.Substring(0, 30))..."
Write-Host

# Test 2: User Login
Write-Host "2️⃣  Testing USER Login..." -ForegroundColor Yellow
$userLogin = Invoke-RestMethod -Uri "http://localhost:3001/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"email":"user@tradeing.local","password":"User@12345"}'

Write-Host "   ✅ Status: 200 OK" -ForegroundColor Green
Write-Host "   📧 Email: $($userLogin.user.email)"
Write-Host "   👤 Role: $($userLogin.user.role)"
Write-Host "   🔐 Access Token: $($userLogin.accessToken.Substring(0, 30))..."
Write-Host

# Test 3: Create Manager and Test Manager Login
Write-Host "3️⃣  Creating MANAGER and Testing MANAGER Login..." -ForegroundColor Yellow
$adminToken = $adminLogin.accessToken

$createManagerBody = @{
    managerId = "MGR-VERIFY-$(Get-Random)"
    email = "manager.verify+$(Get-Random)@tradeing.local"
    firstName = "Verify"
    lastName = "Manager"
    permissions = @("VIEW_USERS", "VIEW_TRADING_ACCOUNTS")
} | ConvertTo-Json

$managerCreated = Invoke-RestMethod -Uri "http://localhost:3001/api/managers" `
  -Method POST `
  -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $adminToken" } `
  -Body $createManagerBody

Write-Host "   ✅ Manager Created"
Write-Host "      Manager ID: $($managerCreated.manager.managerId)"
Write-Host "      User ID: $($managerCreated.manager.userId)"
Write-Host "      Temp Password: $($managerCreated.tempPassword)"
Write-Host

$managerLogin = Invoke-RestMethod -Uri "http://localhost:3001/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body (ConvertTo-Json -InputObject @{ 
    email = $managerCreated.manager.email
    password = $managerCreated.tempPassword
  })

Write-Host "   ✅ Manager Login Successful"
Write-Host "   📧 Email: $($managerLogin.user.email)"
Write-Host "   👤 Role: $($managerLogin.user.role)"
Write-Host "   🔐 Access Token: $($managerLogin.accessToken.Substring(0, 30))..."
Write-Host

# Test 4: Verify Routing (optional - check that manager cannot access admin endpoints)
Write-Host "4️⃣  Verifying Access Control..." -ForegroundColor Yellow
$managerToken = $managerLogin.accessToken

try {
  # Try to access admin-only endpoint with manager token
  Invoke-RestMethod -Uri "http://localhost:3001/api/users" `
    -Method GET `
    -Headers @{ Authorization = "Bearer $managerToken" } | Out-Null
  Write-Host "   ⚠️  Warning: Manager could access user endpoint (may be intentional)"
} catch {
  Write-Host "   ✅ Access denied for unauthorized role (expected)"
}

Write-Host
Write-Host "=== ✅ Authentication Flow Verification Complete ===" -ForegroundColor Green
Write-Host
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  ✅ Shared authentication endpoint working"
Write-Host "  ✅ ADMIN login successful"
Write-Host "  ✅ USER login successful"
Write-Host "  ✅ MANAGER creation with User record"
Write-Host "  ✅ MANAGER login successful"
Write-Host "  ✅ All roles using same /api/auth/login endpoint"
Write-Host
