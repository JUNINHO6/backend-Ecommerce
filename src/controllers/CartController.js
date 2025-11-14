const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const ActivityLog = require('../models/ActivityLog');

class CartController {
  /**
   * @swagger
   * /api/cart:
   *   get:
   *     summary: Obtenir le contenu du panier
   *     tags: [Cart]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Contenu du panier
   */
  static async getCart(req, res, next) {
    try {
      const cartItems = await CartItem.findByUserId(req.user.id);
      res.json(cartItems);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/cart:
   *   post:
   *     summary: Ajouter un produit au panier
   *     tags: [Cart]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - product_id
   *               - quantity
   *             properties:
   *               product_id:
   *                 type: integer
   *               quantity:
   *                 type: integer
   *                 minimum: 1
   *     responses:
   *       200:
   *         description: Produit ajouté au panier
   *       404:
   *         description: Produit non trouvé
   */
  static async addItem(req, res, next) {
    try {
      const { product_id, quantity } = req.body;

      // Vérifier que le produit existe
      const product = await Product.findById(product_id);
      if (!product) {
        return res.status(404).json({ error: 'Produit non trouvé' });
      }

      // Vérifier le stock
      if (product.stock < quantity) {
        return res.status(400).json({ error: 'Stock insuffisant' });
      }

      const cartItem = await CartItem.add(req.user.id, product_id, quantity);
      
      await ActivityLog.log({
        user_id: req.user.id,
        action: 'cart_item_added',
        details: { product_id, quantity },
      });

      res.json(cartItem);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/cart/{productId}:
   *   put:
   *     summary: Mettre à jour la quantité d'un article
   *     tags: [Cart]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: productId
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
   *               - quantity
   *             properties:
   *               quantity:
   *                 type: integer
   *                 minimum: 1
   *     responses:
   *       200:
   *         description: Quantité mise à jour
   */
  static async updateItem(req, res, next) {
    try {
      const { quantity } = req.body;
      const cartItem = await CartItem.updateQuantity(
        req.user.id,
        req.params.productId,
        quantity
      );

      if (!cartItem) {
        return res.status(404).json({ error: 'Article non trouvé dans le panier' });
      }

      res.json(cartItem);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/cart/{productId}:
   *   delete:
   *     summary: Supprimer un article du panier
   *     tags: [Cart]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: productId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Article supprimé
   */
  static async removeItem(req, res, next) {
    try {
      const cartItem = await CartItem.remove(req.user.id, req.params.productId);
      
      if (!cartItem) {
        return res.status(404).json({ error: 'Article non trouvé dans le panier' });
      }

      res.json({ message: 'Article supprimé du panier' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = CartController;

