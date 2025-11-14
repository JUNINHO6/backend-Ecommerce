const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthController {
  /**
   * @swagger
   * /api/auth/register:
   *   post:
   *     summary: Inscription d'un nouvel utilisateur
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *               - first_name
   *               - last_name
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   *               first_name:
   *                 type: string
   *               last_name:
   *                 type: string
   *     responses:
   *       201:
   *         description: Utilisateur créé avec succès
   *       409:
   *         description: Email déjà utilisé
   */
  static async register(req, res, next) {
    try {
      const { email, password, first_name, last_name } = req.body;

      // Vérifier si l'utilisateur existe déjà
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: 'Cet email est déjà utilisé' });
      }

      // Créer l'utilisateur
      const user = await User.create({ email, password, first_name, last_name });

      // Générer les tokens
      const accessToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      const refreshToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        user,
        accessToken,
        refreshToken,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     summary: Connexion d'un utilisateur
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   *     responses:
   *       200:
   *         description: Connexion réussie
   *       401:
   *         description: Identifiants incorrects
   */
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Trouver l'utilisateur
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
      }

      // Vérifier le mot de passe
      const isValidPassword = await User.verifyPassword(password, user.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
      }

      // Générer les tokens
      const accessToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      const refreshToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        accessToken,
        refreshToken,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/refresh:
   *   post:
   *     summary: Rafraîchir le token d'accès
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - refreshToken
   *             properties:
   *               refreshToken:
   *                 type: string
   *     responses:
   *       200:
   *         description: Nouveau token généré
   *       403:
   *         description: Token invalide ou expiré
   */
  static async refresh(req, res, next) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token requis' });
      }

      // Vérifier le refresh token
      const decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
      );

      // Vérifier que decoded est un objet et contient userId
      if (typeof decoded === 'string' || !decoded.userId) {
        return res.status(403).json({ error: 'Token invalide' });
      }

      // Vérifier que l'utilisateur existe toujours
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(403).json({ error: 'Utilisateur non trouvé' });
      }

      // Générer un nouveau token d'accès
      const accessToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      res.json({ accessToken });
    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        return res.status(403).json({ error: 'Token invalide ou expiré' });
      }
      next(error);
    }
  }
}

module.exports = AuthController;

