# API de Controle de Acesso

API RESTful para controle de acesso desenvolvida com NestJS, seguindo os princípios de DDD (Domain-Driven Design) e Clean Architecture.

## 🎯 Objetivos

Esta API foi desenvolvida para demonstrar:
- Arquitetura limpa com separação de responsabilidades
- Testes TDD (Test-Driven Development)
- Documentação completa com Swagger
- Infraestrutura containerizada
- Segurança e controle de acesso

## 🛠 Tecnologias Utilizadas

### Obrigatórias
- **Node.js 18+** - Runtime JavaScript
- **NestJS** - Framework para Node.js
- **TypeScript** - Linguagem de programação
- **PostgreSQL** - Banco de dados principal
- **Prisma** - ORM e gerenciador de migrations
- **JWT** - Autenticação via tokens
- **bcrypt** - Hash de senhas
- **Jest** - Framework de testes
- **Docker** - Containerização
- **Swagger** - Documentação de API
- **ESLint + Prettier** - Linting e formatação
- **GitHub Actions** - CI/CD

### Opcionais (Diferenciais)
- **Redis** - Cache de tokens
- **RabbitMQ** - Enfileiramento de logs de auditoria

## 🏗 Arquitetura

O projeto segue os princípios de DDD/Clean Architecture:

```
src/
├── shared/           # Código compartilhado
│   └── domain/       # Entidades e interfaces de domínio
├── users/            # Módulo de usuários
├── auth/             # Módulo de autenticação
├── audit/            # Módulo de auditoria
└── infrastructure/   # Implementações de infraestrutura
```

### Princípios Aplicados

- **Inversão de Dependência**: Controllers e Services dependem de interfaces
- **Separação de Responsabilidades**: Cada módulo tem uma responsabilidade específica
- **Testabilidade**: Código testável com injeção de dependências
- **Domain-Driven Design**: Entidades de domínio isoladas da infraestrutura

## 🚀 Como Executar

### Pré-requisitos

- Docker e Docker Compose
- Node.js 18+ (para desenvolvimento local)

### Executando com Docker

1. Clone o repositório:
```bash
git clone <repository-url>
cd desafio-priime-tech
```

2. Copie o arquivo de ambiente:
```bash
cp .env.example .env
```

3. Execute com Docker Compose:
```bash
# Para produção
docker-compose up --build

# Para desenvolvimento (com hot reload)
docker-compose -f docker-compose.dev.yml up --build
```

**Ou use o script de setup automático:**
```bash
# Linux/Mac
chmod +x scripts/setup.sh
./scripts/setup.sh

# Windows
scripts\setup.bat
```

A aplicação estará disponível em:
- **API**: http://localhost:3000
- **Swagger**: http://localhost:3000/api/docs
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **RabbitMQ Management**: http://localhost:15672 (admin/admin)

### Executando Localmente

1. Instale as dependências:
```bash
npm install
```

2. Configure o banco de dados:
```bash
# Gerar cliente Prisma
npm run prisma:generate

# Executar migrations
npm run prisma:migrate

# Executar seed (criar usuário admin)
npm run prisma:seed
```

3. Execute a aplicação:
```bash
# Desenvolvimento
npm run start:dev

# Produção
npm run build
npm run start:prod
```

## 🧪 Testes

### Executando Testes

```bash
# Testes unitários
npm test

# Testes com watch mode
npm run test:watch

# Testes e2e
npm run test:e2e

# Cobertura de testes
npm run test:cov
```

### TDD Implementado

Os testes foram escritos seguindo TDD para o módulo de autenticação:
1. ✅ **Testes Unitários** - AuthService com 100% de cobertura
2. ✅ **Testes de Integração** - Integração entre serviços
3. ✅ **Testes de Fluxo** - Criação de usuário → Login → Log de acesso

## 📚 Documentação da API

A documentação completa está disponível no Swagger: http://localhost:3000/api/docs

### Endpoints Principais

#### Autenticação
- `POST /auth/login` - Realizar login

#### Usuários
- `POST /users` - Criar usuário
- `GET /users` - Listar usuários (admin only)
- `GET /users/:id` - Obter usuário
- `DELETE /users/:id` - Deletar usuário (admin only)

#### Auditoria
- `GET /audit/logs` - Listar logs de acesso (admin only)

## 🔐 Segurança

### Implementações de Segurança

- **Hash de senhas**: bcrypt com salt
- **JWT**: Tokens com expiração configurável
- **Rate Limiting**: Proteção contra ataques de força bruta
- **Helmet**: Headers de segurança
- **Validação**: Validação de entrada com class-validator
- **CORS**: Configuração de CORS

### Controle de Acesso

- **Roles**: Sistema de perfis (ADMIN/USER)
- **Guards**: Proteção de rotas com JWT e Roles
- **Middleware**: Verificação de autenticação

## 🗄 Banco de Dados

### Schema

```sql
-- Usuários
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  password_hash VARCHAR NOT NULL,
  perfil user_profile DEFAULT 'USER',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Logs de Acesso
CREATE TABLE access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR NOT NULL,
  ip VARCHAR NOT NULL,
  user_agent VARCHAR,
  timestamp TIMESTAMP DEFAULT NOW()
);
```

### Migrations

```bash
# Criar nova migration
npm run prisma:migrate

# Aplicar migrations
npm run prisma:deploy

# Reset do banco
npx prisma migrate reset
```

## 🔧 Variáveis de Ambiente

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/access_control_db"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRATION="1h"

# Application
NODE_ENV="development"
PORT=3000

# Admin User (para seed)
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="admin123"
ADMIN_NAME="Admin User"
```

## 📝 Exemplos de Uso

### Criar Usuário (Self-signup)

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "email": "joao@example.com",
    "senha": "senha123",
    "perfil": "USER"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "senha": "senha123"
  }'
```

### Listar Usuários (Admin)

```bash
curl -H "Authorization: Bearer <ACCESS_TOKEN>" \
  http://localhost:3000/users
```

### Listar Logs de Acesso (Admin)

```bash
curl -H "Authorization: Bearer <ACCESS_TOKEN>" \
  http://localhost:3000/audit/logs
```

## 🚀 CI/CD

O projeto inclui pipeline CI com GitHub Actions:

- **Install**: Instalação de dependências
- **Lint**: Verificação de código com ESLint
- **Test**: Execução de testes unitários e e2e
- **Build**: Build da aplicação

## 📊 Cobertura de Testes

- ✅ Testes unitários para AuthService
- ✅ Testes de integração para fluxo de login
- ✅ Testes e2e para proteção de rotas
- ✅ Cobertura mínima de 80% para módulo de autenticação

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

Desenvolvido como parte do Desafio Priime Tech, demonstrando boas práticas de desenvolvimento, arquitetura limpa e qualidade de código.
