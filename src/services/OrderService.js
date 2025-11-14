const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const ActivityLog = require('../models/ActivityLog');
const { pgPool } = require('../config/database');

class OrderService {
  /**
   * Créer une commande depuis le panier
   */
  static async createOrderFromCart(userId, shippingAddress) {
    const client = await pgPool.connect();
    
    try {
      await client.query('BEGIN');

      // Récupérer le panier avec les produits
      const cartItems = await CartItem.findByUserId(userId);
      
      if (cartItems.length === 0) {
        throw new Error('Le panier est vide');
      }

      // Calculer le total et vérifier le stock
      let totalAmount = 0;
      const orderItems = [];

      for (const cartItem of cartItems) {
        const product = await Product.findById(cartItem.product_id);
        
        if (!product) {
          throw new Error(`Produit ${cartItem.product_id} non trouvé`);
        }

        if (product.stock < cartItem.quantity) {
          throw new Error(`Stock insuffisant pour le produit ${product.name}`);
        }

        const itemTotal = product.price * cartItem.quantity;
        totalAmount += itemTotal;

        orderItems.push({
          product_id: cartItem.product_id,
          quantity: cartItem.quantity,
          price: product.price,
        });
      }

      // Créer la commande
      const order = await Order.create({
        user_id: userId,
        total_amount: totalAmount,
        shipping_address: shippingAddress,
        status: 'pending',
      });

      // Créer les articles de commande et mettre à jour le stock
      for (const item of orderItems) {
        await OrderItem.create({
          order_id: order.id,
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price,
        });

        // Réduire le stock
        await Product.updateStock(item.product_id, -item.quantity);
      }

      // Vider le panier
      await CartItem.clear(userId);

      await client.query('COMMIT');

      // Logger l'activité
      await ActivityLog.log({
        user_id: userId,
        action: 'order_created',
        details: {
          order_id: order.id,
          total_amount: totalAmount,
          items_count: orderItems.length,
        },
      });

      return await Order.findById(order.id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Obtenir les commandes d'un utilisateur
   */
  static async getUserOrders(userId, limit, offset) {
    return await Order.findByUserId(userId, limit, offset);
  }

  /**
   * Obtenir toutes les commandes (admin)
   */
  static async getAllOrders(limit, offset) {
    return await Order.findAll(limit, offset);
  }

  /**
   * Mettre à jour le statut d'une commande (admin)
   */
  static async updateOrderStatus(orderId, status) {
    const order = await Order.updateStatus(orderId, status);
    
    if (order) {
      await ActivityLog.log({
        user_id: order.user_id,
        action: 'order_status_updated',
        details: {
          order_id: orderId,
          new_status: status,
        },
      });
    }
    
    return order;
  }
}

module.exports = OrderService;

