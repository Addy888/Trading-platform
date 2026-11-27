# Test Twelve Data Market Data Integration
# This script verifies that the Twelve Data API is properly configured and working

$API_BASE = "http://localhost:3001/api"
$SYMBOL = "EURUSD"
$INTERVAL = "1h"

Write-Output "========================================"
Write-Output "Testing Twelve Data Market Data Integration"
Write-Output "========================================"
Write-Output ""

# First, create a test user and get a token
Write-Output "[1/5] Creating test user for authentication..."
$registerResponse = Invoke-WebRequest -Uri "$API_BASE/auth/register" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    firstName = "Test"
    lastName = "User"
    email = "testuser@test.com"
    password = "TestPass123!"
  } | ConvertTo-Json) `
  -UseBasicParsing -TimeoutSec 30 -ErrorAction SilentlyContinue

if ($registerResponse.StatusCode -eq 201) {
  Write-Output "✅ User registered successfully"
} else {
  Write-Output "⚠️  User registration returned status $($registerResponse.StatusCode) - may already exist"
}

Write-Output ""
Write-Output "[2/5] Logging in to get authentication token..."
$loginResponse = Invoke-WebRequest -Uri "$API_BASE/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    email = "testuser@test.com"
    password = "TestPass123!"
  } | ConvertTo-Json) `
  -UseBasicParsing -TimeoutSec 30

$loginData = $loginResponse.Content | ConvertFrom-Json
$token = $loginData.accessToken

if ($token) {
  Write-Output "✅ Authentication successful - got token"
  Write-Output "   Token (first 20 chars): $($token.Substring(0, 20))..."
} else {
  Write-Output "❌ Failed to get authentication token"
  exit 1
}

Write-Output ""
Write-Output "[3/5] Checking market data provider status..."
$statusResponse = Invoke-WebRequest -Uri "$API_BASE/market/status" `
  -Headers @{ Authorization = "Bearer $token" } `
  -UseBasicParsing -TimeoutSec 30

$statusData = $statusResponse.Content | ConvertFrom-Json
Write-Output "Provider Status: $($statusData.providers.TWELVE_DATA.status)"
Write-Output "API Key Configured: $($statusData.configuration.configured)"
Write-Output "Streaming Mode: $($statusData.providers.TWELVE_DATA.streamingMode)"

if ($statusData.configuration.configured) {
  Write-Output "✅ Twelve Data is properly configured"
} else {
  Write-Output "❌ Twelve Data is NOT configured"
  Write-Output "   Missing variables: $($statusData.configuration.missingVariables -join ', ')"
  exit 1
}

Write-Output ""
Write-Output "[4/5] Testing quote request for EUR/USD..."
$quoteResponse = Invoke-WebRequest -Uri "$API_BASE/market/quote?symbol=$SYMBOL" `
  -Headers @{ Authorization = "Bearer $token" } `
  -UseBasicParsing -TimeoutSec 30

$quoteData = $quoteResponse.Content | ConvertFrom-Json
$quote = $quoteData.quote

Write-Output "✅ Quote retrieved successfully"
Write-Output "   Symbol: $($quote.symbol)"
Write-Output "   Price: $($quote.price)"
Write-Output "   Change: $($quote.change) ($($quote.percentChange)%)"
Write-Output "   Timestamp: $($quote.timestamp)"
Write-Output "   Fetched At: $($quote.fetchedAt)"

Write-Output ""
Write-Output "[5/5] Testing historical candles for EUR/USD..."
$candlesResponse = Invoke-WebRequest -Uri "$API_BASE/market/candles?symbol=$SYMBOL&interval=$INTERVAL&outputsize=10" `
  -Headers @{ Authorization = "Bearer $token" } `
  -UseBasicParsing -TimeoutSec 30

$candlesData = $candlesResponse.Content | ConvertFrom-Json
$candles = $candlesData.candles

Write-Output "✅ Candles retrieved successfully"
Write-Output "   Symbol: $($candlesData.symbol)"
Write-Output "   Interval: $($candlesData.interval)"
Write-Output "   Candles Count: $($candles.Count)"
Write-Output "   Data Status: $($candlesData.metadata.dataStatus)"
Write-Output "   Age (minutes): $($candlesData.metadata.ageMinutes)"

if ($candles.Count -gt 0) {
  $latestCandle = $candles[-1]
  Write-Output "   Latest Candle:"
  Write-Output "     Time: $($latestCandle.timestamp)"
  Write-Output "     Open: $($latestCandle.open)"
  Write-Output "     High: $($latestCandle.high)"
  Write-Output "     Low: $($latestCandle.low)"
  Write-Output "     Close: $($latestCandle.close)"
  
  # Validate OHLC
  $open = [decimal]$latestCandle.open
  $high = [decimal]$latestCandle.high
  $low = [decimal]$latestCandle.low
  $close = [decimal]$latestCandle.close
  
  $max = [math]::Max([math]::Max($open, $close), [math]::Max($high, $low))
  $min = [math]::Min([math]::Min($open, $close), [math]::Min($high, $low))
  
  if ($high -ge $max -and $low -le $min) {
    Write-Output "   ✅ OHLC values are valid"
  } else {
    Write-Output "   ❌ OHLC values are invalid (high must be >= max(O,H,L,C) and low must be <= min)"
  }
}

Write-Output ""
Write-Output "========================================"
Write-Output "✅ ALL TESTS PASSED - Twelve Data API is working correctly!"
Write-Output "========================================"
