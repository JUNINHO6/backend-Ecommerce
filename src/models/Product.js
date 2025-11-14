const { pgPool } = require('../config/database');

class Product {
  /**
   * Créer un nouveau produit
   */
  static async create(productData) {
    const { name, description, price, stock, category, image_url } = productData;
    
    const result = await pgPool.query(
      `INSERT INTO products (name, description, price, stock, category, image_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, description, price, stock, category, image_url]
    );
    
    return result.rows[0];
  }

  /**
   * Trouver un produit par ID
   */
  static async findById(id) {
    const result = await pgPool.query(
      'SELECT * FROM products WHERE id = $1',
      [id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Lister tous les produits avec filtres optionnels
   */
  static async findAll(filters = {}) {
    const { category, minPrice, maxPrice, search, limit = 50, offset = 0 } = filters;
    
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (category) {
      query += ` AND category = $${paramIndex++}`;
      params.push(category);
    }

    if (minPrice !== undefined) {
      query += ` AND price >= $${paramIndex++}`;
      params.push(minPrice);
    }

    if (maxPrice !== undefined) {
      query += ` AND price <= $${paramIndex++}`;
      params.push(maxPrice);
    }

    if (search) {
      query += ` AND (name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await pgPool.query(query, params);
    return result.rows;
  }

  /**
   * Mettre à jour un produit
   */
  static async update(id, productData) {
    const { name, description, price, stock, category, image_url } = productData;
    
    const result = await pgPool.query(
      `UPDATE products 
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           stock = COALESCE($4, stock),
           category = COALESCE($5, category),
           image_url = COALESCE($6, image_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [name, description, price, stock, category, image_url, id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Supprimer un produit
   */
  static async delete(id) {
    const result = await pgPool.query(
      'DELETE FROM products WHERE id = $1 RETURNING id',
      [id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Mettre à jour le stock d'un produit
   */
  static async updateStock(id, quantity) {
    const result = await pgPool.query(
      `UPDATE products 
       SET stock = stock + $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [quantity, id]
    );
    
    return result.rows[0] || null;
  }
}

module.exports = Product;

