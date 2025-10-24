# Exemplos de Uso da API

Este arquivo contém exemplos práticos de como usar a API de Controle de Acesso.

## Pré-requisitos

1. A aplicação deve estar rodando em `http://localhost:3000`
2. O banco de dados deve estar configurado com o usuário admin

## 1. Criar Usuário (Self-signup)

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

**Resposta esperada:**
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "nome": "João Silva",
  "email": "joao@example.com",
  "perfil": "USER",
  "createdAt": "2023-12-01T10:00:00.000Z",
  "updatedAt": "2023-12-01T10:00:00.000Z"
}
```

## 2. Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "senha": "senha123"
  }'
```

**Resposta esperada:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## 3. Listar Usuários (Admin Only)

```bash
curl -H "Authorization: Bearer <ACCESS_TOKEN>" \
  http://localhost:3000/users
```

**Resposta esperada:**
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "nome": "João Silva",
    "email": "joao@example.com",
    "perfil": "USER",
    "createdAt": "2023-12-01T10:00:00.000Z",
    "updatedAt": "2023-12-01T10:00:00.000Z"
  }
]
```

## 4. Obter Usuário por ID

```bash
curl -H "Authorization: Bearer <ACCESS_TOKEN>" \
  http://localhost:3000/users/123e4567-e89b-12d3-a456-426614174000
```

## 5. Listar Logs de Acesso (Admin Only)

```bash
curl -H "Authorization: Bearer <ACCESS_TOKEN>" \
  http://localhost:3000/audit/logs
```

**Resposta esperada:**
```json
[
  {
    "id": "456e7890-e89b-12d3-a456-426614174000",
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "email": "joao@example.com",
    "ip": "127.0.0.1",
    "userAgent": "curl/7.68.0",
    "timestamp": "2023-12-01T10:00:00.000Z"
  }
]
```

## 6. Deletar Usuário (Admin Only)

```bash
curl -X DELETE \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  http://localhost:3000/users/123e4567-e89b-12d3-a456-426614174000
```

## Fluxo Completo de Teste

1. **Criar usuário:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"nome":"Test User","email":"test@example.com","senha":"test123","perfil":"USER"}'
```

2. **Fazer login:**
```bash
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","senha":"test123"}' | jq -r '.accessToken')
```

3. **Testar acesso a rota protegida:**
```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/users/test@example.com
```

## Testando Controle de Acesso

### Teste 1: Usuário comum tentando acessar rota admin
```bash
# Login como usuário comum
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","senha":"test123"}' | jq -r '.accessToken')

# Tentar acessar rota admin (deve retornar 403)
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/users
```

### Teste 2: Login com credenciais inválidas
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "senha": "senha_errada"
  }'
```

**Resposta esperada:** `401 Unauthorized`

### Teste 3: Acesso sem token
```bash
curl http://localhost:3000/users
```

**Resposta esperada:** `401 Unauthorized`

## Usando com Postman

1. Importe a coleção do Swagger: `http://localhost:3000/api/docs`
2. Configure a variável de ambiente `baseUrl` como `http://localhost:3000`
3. Faça login e configure a variável `accessToken`
4. Use `{{accessToken}}` nos headers de autorização

## Monitoramento

- **Logs da aplicação:** Console do terminal
- **Logs do banco:** `docker-compose logs db`
- **Métricas:** Acesse `http://localhost:3000/api/docs` para documentação interativa
