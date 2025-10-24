@echo off
echo 🚀 Setting up Desafio Priime Tech API...

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker and try again.
    exit /b 1
)

REM Copy environment file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file from .env.example...
    copy .env.example .env
)

REM Install dependencies
echo 📦 Installing dependencies...
npm install

REM Generate Prisma client
echo 🔧 Generating Prisma client...
npx prisma generate

REM Start database with Docker Compose
echo 🐘 Starting PostgreSQL with Docker Compose...
docker-compose up -d db

REM Wait for database to be ready
echo ⏳ Waiting for database to be ready...
timeout /t 10 /nobreak >nul

REM Run migrations
echo 🗄️ Running database migrations...
npx prisma migrate dev --name init

REM Run seed
echo 🌱 Running database seed...
npm run prisma:seed

echo ✅ Setup completed successfully!
echo.
echo 🎉 You can now start the application with:
echo    npm run start:dev
echo.
echo 📚 API Documentation will be available at:
echo    http://localhost:3000/api/docs
echo.
echo 🔐 Default admin credentials:
echo    Email: admin@example.com
echo    Password: admin123
