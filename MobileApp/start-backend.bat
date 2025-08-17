@echo off
echo 🚀 Starting Instagram API Backend Server...
echo.

cd backend

echo 📋 Checking if .env file exists...
if not exist .env (
    echo ⚠️  .env file not found, creating with default values...
    echo # Instagram Graph API Configuration > .env
    echo INSTAGRAM_USER_ID=test_user_id >> .env
    echo INSTAGRAM_ACCESS_TOKEN=test_token >> .env
    echo PORT=3000 >> .env
    echo NODE_ENV=development >> .env
    echo ✅ Created default .env file
)

echo.
echo 🔧 Starting backend server...
echo 📍 Server will run on http://localhost:3000
echo.
echo 💡 Keep this window open while using the app
echo 🛑 Press Ctrl+C to stop the server
echo.

npm start

pause
