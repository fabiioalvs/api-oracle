# API Oracle - Executar Queries

API simples para executar queries SQL no Oracle Database.

## Configuração

### 1. Configurar variáveis de ambiente

Edite o arquivo `.env` com suas credenciais do Oracle:

```env
ORACLE_USER=seu_usuario
ORACLE_PASSWORD=sua_senha
ORACLE_CONNECTION_STRING=localhost:1521/XEPDB1
```

### 2. Iniciar a API

```bash
npm start
```

A API estará disponível em `http://localhost:7272`

## Endpoints

### POST /query
Executa uma query SQL no banco de dados Oracle.

**Exemplo de requisição:**
```bash
curl -X POST http://localhost:7272/query \
  -H "Content-Type: application/json" \
  -d "{\"query\": \"SELECT * FROM tabela WHERE id = 1\"}"
```

**Resposta:**
```json
{
  "success": true,
  "rowCount": 1,
  "data": [
    {
      "ID": 1,
      "NOME": "Exemplo"
    }
  ]
}
```

### GET /health
Verifica o status da API e conexão com o banco de dados.

```bash
curl http://localhost:7272/health
```

### GET /
Informações sobre a API e endpoints disponíveis.

## Estrutura de Arquivos

```
api-oracle/
├── index.js          # Servidor principal
├── package.json      # Dependências
├── .env              # Credenciais (não versionar)
├── .env.example      # Template de configuração
├── .gitignore        # Arquivos ignorados pelo git
└── README.md         # Documentação
```

## Tecnologias

- Node.js
- Express
- oracledb (driver oficial Oracle)
- dotenv
