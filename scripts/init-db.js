/**
 * Script d'initialisation de la base de données
 * Crée un utilisateur admin par défaut pour les tests
 */

const { pgPool } = require('../src/config/database');
const bcrypt = require('bcryptjs');

async function initDatabase() {
  try {
    console.log('🔧 Initialisation de la base de données...');

    // Vérifier si un admin existe déjà
    const existingAdmin = await pgPool.query(
      "SELECT id FROM users WHERE email = 'admin@ecommerce.com'"
    );

    if (existingAdmin.rows.length > 0) {
      console.log('✅ Admin déjà existant');
      return;
    }

    // Créer un utilisateur admin par défaut
    const passwordHash = await bcrypt.hash('admin123', 10);
    
    await pgPool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)`,
      ['admin@ecommerce.com', passwordHash, 'Admin', 'E-Commerce', 'admin']
    );

    console.log('✅ Utilisateur admin créé:');
    console.log('   Email: admin@ecommerce.com');
    console.log('   Password: admin123');

    // Créer quelques produits de démonstration
    await pgPool.query(
      `INSERT INTO products (name, description, price, stock, category, image_url)
       VALUES
       ('Laptop Gaming', 'Ordinateur portable gaming haute performance', 1299.99, 50, 'Electronique', 'https://example.com/laptop.jpg'),
       ('Smartphone Pro', 'Smartphone dernière génération', 899.99, 100, 'Electronique', 'https://example.com/phone.jpg'),
       ('Casque Audio', 'Casque audio sans fil premium', 199.99, 200, 'Audio', 'https://example.com/headphones.jpg'),
       ('Clavier Mécanique', 'Clavier mécanique RGB', 149.99, 150, 'Accessoires', 'https://example.com/keyboard.jpg'),
       ('Souris Gaming', 'Souris gaming précision', 79.99, 300, 'Accessoires', 'https://example.com/mouse.jpg')`
    );

    console.log('✅ Produits de démonstration créés');

    await pgPool.end();
    console.log('✅ Initialisation terminée');
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
    process.exit(1);
  }
}

initDatabase();

