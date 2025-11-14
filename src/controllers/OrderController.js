const OrderService = require('../services/OrderService');

class OrderController {
  /**
   * @swagger
   * /api/orders:
   *   post:
   *     summary: Créer une commande depuis le panier
   *     tags: [Orders]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - shipping_address
   *             properties:
   *               shipping_address:
   *                 type: string
   *     responses:
   *       201:
   *         description: Commande créée
   *       400:
   *         description: Panier vide ou erreur de validation
   */
  static async create(req, res, next) {
    try {
      const order = await OrderService.createOrderFromCart(
        req.user.id,
        req.body.shipping_address
      );
      res.status(201).json(order);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/orders:
   *   get:
   *     summary: Obtenir mes commandes
   *     tags: [Orders]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Liste des commandes
   */
  static async getMyOrders(req, res, next) {
    try {
      const orders = await OrderService.getUserOrders(
        req.user.id,
        req.query.limit,
        req.query.offset
      );
      res.json(orders);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/orders/all:
   *   get:
   *     summary: Obtenir toutes les commandes (admin uniquement)
   *     tags: [Orders]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Liste de toutes les commandes
   */
  static async getAll(req, res, next) {
    try {
      const orders = await OrderService.getAllOrders(
        req.query.limit,
        req.query.offset
      );
      res.json(orders);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/orders/{id}/status:
   *   put:
   *     summary: Mettre à jour le statut d'une commande (admin uniquement)
   *     tags: [Orders]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - status
   *             properties:
   *               status:
   *                 type: string
   *                 enum: [pending, confirmed, shipped, delivered, cancelled]
   *     responses:
   *       200:
   *         description: Statut mis à jour
   */
  static async updateStatus(req, res, next) {
    try {
      const order = await OrderService.updateOrderStatus(
        req.params.id,
        req.body.status
      );
      if (!order) {
        return res.status(404).json({ error: 'Commande non trouvée' });
      }
      res.json(order);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = OrderController;

