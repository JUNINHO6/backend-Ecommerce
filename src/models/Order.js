const { pgPool } = require('../config/database');

class Order {
  /**
   * Créer une nouvelle commande
   */
  static async create(orderData) {
    const { user_id, total_amount, shipping_address, status = 'pending' } = orderData;
    
    const result = await pgPool.query(
      `INSERT INTO orders (user_id, total_amount, shipping_address, status)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [user_id, total_amount, shipping_address, status]
    );
    
    return result.rows[0];
  }

  /**
   * Trouver une commande par ID
   */
  static async findById(id) {
    const result = await pgPool.query(
      `SELECT o.*, 
              json_agg(
                json_build_object(
                  'id', oi.id,
                  'product_id', oi.product_id,
                  'quantity', oi.quantity,
                  'price', oi.price,
                  'product', json_build_object(
                    'id', p.id,
                    'name', p.name,
                    'image_url', p.image_url
                  )
                )
              ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.id = $1
       GROUP BY o.id`,
      [id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Lister les commandes d'un utilisateur
   */
  static async findByUserId(userId, limit = 50, offset = 0) {
    const result = await pgPool.query(
      `SELECT o.*, 
              json_agg(
                json_build_object(
                  'id', oi.id,
                  'product_id', oi.product_id,
                  'quantity', oi.quantity,
                  'price', oi.price
                )
              ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.user_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    
    return result.rows;
  }

  /**
   * Lister toutes les commandes (admin)
   */
  static async findAll(limit = 50, offset = 0) {
    const result = await pgPool.query(
      `SELECT o.*, 
              u.email as user_email,
              u.first_name,
              u.last_name
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    
    return result.rows;
  }

  /**
   * Mettre à jour le statut d'une commande
   */
  static async updateStatus(id, status) {
    const result = await pgPool.query(
      `UPDATE orders 
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );
    
    return result.rows[0] || null;
  }
}

module.exports = Order;

