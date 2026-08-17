import express from 'express';
import { pool } from '../database/connection';

const router = express.Router();

// GET /api/health
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    if (result.rows.length > 0) {
      res.status(200).json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        database: 'connected'
      });
    } else {
      res.status(503).json({
        status: 'error',
        timestamp: new Date().toISOString(),
        message: 'Database connection failed'
      });
    }
  } catch (error) {
    console.error('Health check error:', error);
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      message: 'Health check failed'
    });
  }
});

export default router;
