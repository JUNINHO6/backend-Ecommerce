const { getMongoDB } = require('../config/database');

class ActivityLog {
  /**
   * Enregistrer une activité dans MongoDB
   */
  static async log(activityData) {
    const db = getMongoDB();
    const collection = db.collection('activity_logs');
    
    const logEntry = {
      ...activityData,
      timestamp: new Date(),
    };
    
    await collection.insertOne(logEntry);
    return logEntry;
  }

  /**
   * Récupérer les logs d'un utilisateur
   */
  static async findByUserId(userId, limit = 50) {
    const db = getMongoDB();
    const collection = db.collection('activity_logs');
    
    const logs = await collection
      .find({ user_id: userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();
    
    return logs;
  }

  /**
   * Récupérer tous les logs (admin)
   */
  static async findAll(limit = 100) {
    const db = getMongoDB();
    const collection = db.collection('activity_logs');
    
    const logs = await collection
      .find({})
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();
    
    return logs;
  }
}

module.exports = ActivityLog;

