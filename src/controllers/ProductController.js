const Product = require('../models/Product');
const ActivityLog = require('../models/ActivityLog');

class ProductController {
  /**
   * @swagger
   * /api/products:
   *   get:
   *     summary: Lister tous les produits
   *     tags: [Products]
   *     parameters:
   *       - in: query
   *         name: category
   *         schema:
   *           type: string
   *       - in: query
   *         name: minPrice
   *         schema:
   *           type: number
   *       - in: query
   *         name: maxPrice
   *         schema:
   *           type: number
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Liste des produits
   */
  static async getAll(req, res, next) {
    try {
      const products = await Product.findAll(req.query);
      res.json(products);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/products/{id}:
   *   get:
   *     summary: Obtenir les détails d'un produit
   *     tags: [Products]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Détails du produit
   *       404:
   *         description: Produit non trouvé
   */
  static async getById(req, res, next) {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: 'Produit non trouvé' });
      }
      res.json(product);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/products:
   *   post:
   *     summary: Créer un nouveau produit (admin uniquement)
   *     tags: [Products]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *               - price
   *               - stock
   *             properties:
   *               name:
   *                 type: string
   *               description:
   *                 type: string
   *               price:
   *                 type: number
   *               stock:
   *                 type: integer
   *               category:
   *                 type: string
   *               image_url:
   *                 type: string
   *     responses:
   *       201:
   *         description: Produit créé
   *       401:
   *         description: Non authentifié
   *       403:
   *         description: Accès refusé
   */
  static async create(req, res, next) {
    try {
      const product = await Product.create(req.body);
      
      await ActivityLog.log({
        user_id: req.user.id,
        action: 'product_created',
        details: { product_id: product.id, name: product.name },
      });
      
      res.status(201).json(product);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/products/{id}:
   *   put:
   *     summary: Mettre à jour un produit (admin uniquement)
   *     tags: [Products]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Produit mis à jour
   *       404:
   *         description: Produit non trouvé
   */
  static async update(req, res, next) {
    try {
      const product = await Product.update(req.params.id, req.body);
      if (!product) {
        return res.status(404).json({ error: 'Produit non trouvé' });
      }
      
      await ActivityLog.log({
        user_id: req.user.id,
        action: 'product_updated',
        details: { product_id: product.id },
      });
      
      res.json(product);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/products/{id}:
   *   delete:
   *     summary: Supprimer un produit (admin uniquement)
   *     tags: [Products]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Produit supprimé
   *       404:
   *         description: Produit non trouvé
   */
  static async delete(req, res, next) {
    try {
      const product = await Product.delete(req.params.id);
      if (!product) {
        return res.status(404).json({ error: 'Produit non trouvé' });
      }
      
      await ActivityLog.log({
        user_id: req.user.id,
        action: 'product_deleted',
        details: { product_id: req.params.id },
      });
      
      res.json({ message: 'Produit supprimé avec succès' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ProductController;

