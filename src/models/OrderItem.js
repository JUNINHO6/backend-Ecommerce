const { pgPool } = require('../config/database');

class OrderItem {
  /**
   * Créer un article de commande
   */
  static async create(orderItemData) {
    const { order_id, product_id, quantity, price } = orderItemData;
    
    const result = await pgPool.query(
      `INSERT INTO order_items (order_id, product_id, quantity, price)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [order_id, product_id, quantity, price]
    );
    
    return result.rows[0];
  }

  /**
   * Créer plusieurs articles de commande en une seule transaction
   */
  static async createMany(items) {
    const client = await pgPool.connect();
    
    try {
      await client.query('BEGIN');
      
      const createdItems = [];
      for (const item of items) {
        const result = await client.query(
          `INSERT INTO order_items (order_id, product_id, quantity, price)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [item.order_id, item.product_id, item.quantity, item.price]
        );
        createdItems.push(result.rows[0]);
      }
      
      await client.query('COMMIT');
      return createdItems;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = OrderItem;

