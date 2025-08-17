# Instagram API Backend Starter for Windows
Write-Host "🚀 Starting Instagram API Backend Server..." -ForegroundColor Green
Write-Host ""

# Change to backend directory
Set-Location backend

# Check if .env file exists
Write-Host "📋 Checking if .env file exists..." -ForegroundColor Yellow
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  .env file not found, creating with default values..." -ForegroundColor Yellow
    
    @"
# Instagram Graph API Configuration
INSTAGRAM_USER_ID=test_user_id
INSTAGRAM_ACCESS_TOKEN=test_token
PORT=3000
NODE_ENV=development
"@ | Out-File -FilePath ".env" -Encoding UTF8
    
    Write-Host "✅ Created default .env file" -ForegroundColor Green
}

Write-Host ""
Write-Host "🔧 Starting backend server..." -ForegroundColor Cyan
Write-Host "📍 Server will run on http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Keep this window open while using the app" -ForegroundColor Yellow
Write-Host "🛑 Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start the server
npm start

Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
