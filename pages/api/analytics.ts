// pages/api/analytics.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { initDatabase } from '../../lib/database';
import { withSecurity } from '../../lib/security';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const database = await initDatabase();
    
    // Get total ideas count
    const totalIdeas = await database.get(`
      SELECT COUNT(*) as count FROM app_ideas
    `);

    // Get new ideas today
    const newIdeasToday = await database.get(`
      SELECT COUNT(*) as count FROM app_ideas 
      WHERE DATE(created_at) = DATE('now')
    `);

    // Get top categories
    const topCategories = await database.all(`
      SELECT category, COUNT(*) as count 
      FROM app_ideas 
      GROUP BY category 
      ORDER BY count DESC 
      LIMIT 5
    `);

    // Get API usage in last 7 days
    const apiUsage = await database.get(`
      SELECT COUNT(*) as count FROM api_usage 
      WHERE timestamp >= datetime('now', '-7 days')
    `);

    // Get recent activity
    const recentActivity = await database.all(`
      SELECT action, COUNT(*) as count
      FROM idea_usage 
      WHERE timestamp >= datetime('now', '-24 hours')
      GROUP BY action
    `);

    res.status(200).json({
      totalIdeas: totalIdeas.count,
      newIdeasToday: newIdeasToday.count,
      topCategories,
      apiUsage: apiUsage.count,
      recentActivity,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}

export default withSecurity(handler);