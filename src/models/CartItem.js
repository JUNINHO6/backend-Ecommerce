const { pgPool } = require('../config/database');

class CartItem {
  /**
   * Ajouter un produit au panier
   */
  static async add(userId, productId, quantity) {
    const result = await pgPool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + $3, updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, productId, quantity]
    );
    
    return result.rows[0];
  }

  /**
   * Obtenir le panier d'un utilisateur avec les détails des produits
   */
  static async findByUserId(userId) {
    const result = await pgPool.query(
      `SELECT ci.*, 
              p.name as product_name,
              p.price as product_price,
              p.image_url as product_image_url,
              p.stock as product_stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = $1
       ORDER BY ci.created_at DESC`,
      [userId]
    );
    
    return result.rows;
  }

  /**
   * Mettre à jour la quantité d'un article du panier
   */
  static async updateQuantity(userId, productId, quantity) {
    const result = await pgPool.query(
      `UPDATE cart_items 
       SET quantity = $1, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2 AND product_id = $3
       RETURNING *`,
      [quantity, userId, productId]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Supprimer un article du panier
   */
  static async remove(userId, productId) {
    const result = await pgPool.query(
      `DELETE FROM cart_items 
       WHERE user_id = $1 AND product_id = $2
       RETURNING *`,
      [userId, productId]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Vider le panier d'un utilisateur
   */
  static async clear(userId) {
    await pgPool.query(
      'DELETE FROM cart_items WHERE user_id = $1',
      [userId]
    );
  }
}

module.exports = CartItem;

