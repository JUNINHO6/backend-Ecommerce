const { pgPool } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  /**
   * Créer un nouvel utilisateur
   */
  static async create(userData) {
    const { email, password, first_name, last_name, role = 'user' } = userData;
    
    // Hashage du mot de passe
    const password_hash = await bcrypt.hash(password, 10);
    
    const result = await pgPool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, first_name, last_name, role, created_at`,
      [email, password_hash, first_name, last_name, role]
    );
    
    return result.rows[0];
  }

  /**
   * Trouver un utilisateur par email
   */
  static async findByEmail(email) {
    const result = await pgPool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Trouver un utilisateur par ID
   */
  static async findById(id) {
    const result = await pgPool.query(
      'SELECT id, email, first_name, last_name, role, created_at FROM users WHERE id = $1',
      [id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Vérifier le mot de passe
   */
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * Lister tous les utilisateurs (admin uniquement)
   */
  static async findAll(limit = 50, offset = 0) {
    const result = await pgPool.query(
      `SELECT id, email, first_name, last_name, role, created_at 
       FROM users 
       ORDER BY created_at DESC 
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    
    return result.rows;
  }

  /**
   * Compter le nombre total d'utilisateurs
   */
  static async count() {
    const result = await pgPool.query('SELECT COUNT(*) FROM users');
    return parseInt(result.rows[0].count);
  }
}

module.exports = User;

