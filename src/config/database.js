const { Pool } = require('pg');
const { MongoClient } = require('mongodb');
require('dotenv').config();

// Configuration PostgreSQL
const pgPool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: process.env.POSTGRES_PORT || 5432,
  database: process.env.POSTGRES_DB || 'ecommerce_db',
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
});

// Test de connexion PostgreSQL
pgPool.on('connect', () => {
  console.log('✅ PostgreSQL connecté');
});

pgPool.on('error', (err) => {
  console.error('❌ Erreur PostgreSQL:', err);
});

// Configuration MongoDB
let mongoClient;
let mongoDb;

const connectMongoDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    mongoDb = mongoClient.db(process.env.MONGODB_DB || 'ecommerce_logs');
    console.log('✅ MongoDB connecté');
  } catch (error) {
    console.error('❌ Erreur MongoDB:', error.message);
    console.warn('⚠️  Le serveur continuera sans MongoDB. Les logs ne seront pas enregistrés.');
    // Ne pas faire crasher le serveur si MongoDB n'est pas disponible
    // Le serveur peut fonctionner sans MongoDB pour les logs
  }
};

const getMongoDB = () => {
  if (!mongoDb) {
    throw new Error('MongoDB non connecté');
  }
  return mongoDb;
};

module.exports = {
  pgPool,
  connectMongoDB,
  getMongoDB,
};

