require('dotenv').config();
const express = require('express');
const oracledb = require('oracledb');

const app = express();

// Middleware para processar JSON
app.use(express.json());

// Configurar Oracle Client
oracledb.initOracleClient({ libDir: process.env.ORACLE_CLIENT_PATH }); /*C:\\oracle\\instantclient_21_19*/

// Configuração do pool de conexões
const poolConfig = {
  user: process.env.ORACLE_USER,
  password: process.env.ORACLE_PASSWORD,
  connectString: process.env.ORACLE_CONNECTION_STRING,
  poolMin: parseInt(process.env.ORACLE_POOL_MIN) || 2,
  poolMax: parseInt(process.env.ORACLE_POOL_MAX) || 10,
  poolIncrement: parseInt(process.env.ORACLE_POOL_INCREMENT) || 2
};

let pool;

// Inicializar pool de conexões
async function initializePool() {
  try {
    pool = await oracledb.createPool(poolConfig);
    console.log('Pool de conexões Oracle criado com sucesso');
  } catch (err) {
    console.error('Erro ao criar pool de conexões:', err);
    process.exit(1);
  }
}

// Endpoint principal - Executar query
app.post('/query', async (req, res) => {
  let connection;

  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({
        error: 'Query não fornecida',
        message: 'Envie a query no body da requisição no formato: { "query": "SELECT * FROM tabela" }'
      });
    }

    // Obter conexão do pool
    connection = await pool.getConnection();

    // Executar query
    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    // Retornar resultado
    res.json({
      success: true,
      rowCount: result.rows.length,
      data: result.rows
    });

  } catch (err) {
    console.error('Erro ao executar query:', err);
    res.status(500).json({
      error: 'Erro ao executar query',
      message: err.message
    });
  } finally {
    // Liberar conexão de volta ao pool
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('Erro ao fechar conexão:', err);
      }
    }
  }
});

// Endpoint de health check
app.get('/health', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    await connection.execute('SELECT 1 FROM DUAL');
    await connection.close();

    res.json({
      status: 'OK',
      database: 'Connected'
    });
  } catch (err) {
    res.status(500).json({
      status: 'ERROR',
      database: 'Disconnected',
      error: err.message
    });
  }
});

// Endpoint raiz
app.get('/', (req, res) => {
  res.json({
    message: 'API Oracle - Executar Queries',
    endpoints: {
      'POST /query': 'Executar uma query SQL',
      'GET /health': 'Verificar status da API e conexão com banco'
    },
    example: {
      method: 'POST',
      url: '/query',
      body: {
        query: 'SELECT * FROM tabela WHERE id = 1'
      }
    }
  });
});

// Iniciar servidor
async function startServer() {
  await initializePool();

  const PORT = process.env.API_PORT || 3000;
  const HOST = process.env.API_HOST || 'localhost';

  app.listen(PORT, HOST, () => {
    console.log(`API rodando em http://${HOST}:${PORT}`);
    console.log(`Conectado ao Oracle Database: ${process.env.ORACLE_CONNECTION_STRING}`);
  });
}

// Tratamento de encerramento gracioso
process.on('SIGINT', async () => {
  console.log('\nEncerrando API...');
  try {
    if (pool) {
      await pool.close(10);
      console.log('Pool de conexões fechado');
    }
    process.exit(0);
  } catch (err) {
    console.error('Erro ao encerrar:', err);
    process.exit(1);
  }
});

startServer().catch(err => {
  console.error('Erro ao iniciar servidor:', err);
  process.exit(1);
});
