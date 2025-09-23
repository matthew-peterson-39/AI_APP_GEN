// lib/database.ts
import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database | null = null;

export interface AppIdea {
  id?: number;
  name: string;
  problem: string;
  solution: string;
  category: string;
  difficulty: string;
  tags: string;
  created_at?: string;
  usage_count?: number;
}

// Initialize database connection
export async function initDatabase(): Promise<Database> {
  if (db) return db;

  const dbPath = process.env.NODE_ENV === 'production' 
    ? process.env.DATABASE_URL || ':memory:'
    : path.join(process.cwd(), 'data', 'app_ideas.db');

  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  // Create tables if they don't exist
  await createTables();
  
  return db;
}

async function createTables() {
  if (!db) throw new Error('Database not initialized');

  // App Ideas table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS app_ideas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      problem TEXT NOT NULL,
      solution TEXT NOT NULL,
      category TEXT DEFAULT 'general',
      difficulty TEXT DEFAULT 'any',
      tags TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      usage_count INTEGER DEFAULT 0,
      created_by TEXT DEFAULT 'ai'
    )
  `);

  // Usage tracking table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS idea_usage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      idea_id INTEGER,
      session_id TEXT,
      action TEXT, -- 'viewed', 'discarded', 'liked'
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (idea_id) REFERENCES app_ideas(id)
    )
  `);

  // API usage tracking for rate limiting and analytics
  await db.exec(`
    CREATE TABLE IF NOT EXISTS api_usage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ip_address TEXT,
      endpoint TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      tokens_used INTEGER DEFAULT 0,
      success BOOLEAN DEFAULT true
    )
  `);

  // Create indexes for performance
  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_app_ideas_category ON app_ideas(category);
    CREATE INDEX IF NOT EXISTS idx_app_ideas_difficulty ON app_ideas(difficulty);
    CREATE INDEX IF NOT EXISTS idx_app_ideas_created_at ON app_ideas(created_at);
    CREATE INDEX IF NOT EXISTS idx_usage_idea_id ON idea_usage(idea_id);
    CREATE INDEX IF NOT EXISTS idx_api_usage_timestamp ON api_usage(timestamp);
  `);
}

// Save generated ideas to database
export async function saveIdeasToDb(ideas: Omit<AppIdea, 'id' | 'created_at'>[]): Promise<void> {
  const database = await initDatabase();
  
  const insertStmt = await database.prepare(`
    INSERT OR IGNORE INTO app_ideas 
    (name, problem, solution, category, difficulty, tags)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  try {
    await database.run('BEGIN TRANSACTION');
    
    for (const idea of ideas) {
      await insertStmt.run(
        idea.name,
        idea.problem,
        idea.solution,
        idea.category,
        idea.difficulty,
        Array.isArray(idea.tags) ? idea.tags.join(',') : idea.tags
      );
    }
    
    await database.run('COMMIT');
  } catch (error) {
    await database.run('ROLLBACK');
    throw error;
  } finally {
    await insertStmt.finalize();
  }
}

// Get recent ideas to avoid duplicates
export async function getRecentIdeas(limit: number = 50): Promise<AppIdea[]> {
  const database = await initDatabase();
  
  const ideas = await database.all(`
    SELECT * FROM app_ideas 
    ORDER BY created_at DESC 
    LIMIT ?
  `, limit);

  return ideas.map(idea => ({
    ...idea,
    tags: idea.tags ? idea.tags.split(',').filter(Boolean) : []
  }));
}

// Get random ideas for the frontend
export async function getRandomIdeas(
  count: number = 5,
  category?: string,
  difficulty?: string,
  excludeIds: number[] = []
): Promise<AppIdea[]> {
  const database = await initDatabase();
  
  let query = `
    SELECT * FROM app_ideas 
    WHERE 1=1
  `;
  const params: any[] = [];

  if (category && category !== 'general') {
    query += ` AND category = ?`;
    params.push(category);
  }

  if (difficulty && difficulty !== 'any') {
    query += ` AND difficulty = ?`;
    params.push(difficulty);
  }

  if (excludeIds.length > 0) {
    query += ` AND id NOT IN (${excludeIds.map(() => '?').join(',')})`;
    params.push(...excludeIds);
  }

  query += ` ORDER BY RANDOM() LIMIT ?`;
  params.push(count);

  const ideas = await database.all(query, params);

  return ideas.map(idea => ({
    ...idea,
    tags: idea.tags ? idea.tags.split(',').filter(Boolean) : []
  }));
}

// Track idea usage for analytics
export async function trackIdeaUsage(
  ideaId: number,
  sessionId: string,
  action: 'viewed' | 'discarded' | 'liked'
): Promise<void> {
  const database = await initDatabase();
  
  await database.run(`
    INSERT INTO idea_usage (idea_id, session_id, action)
    VALUES (?, ?, ?)
  `, ideaId, sessionId, action);

  // Update usage count on the idea
  if (action === 'viewed') {
    await database.run(`
      UPDATE app_ideas 
      SET usage_count = usage_count + 1 
      WHERE id = ?
    `, ideaId);
  }
}

// Track API usage for rate limiting and analytics
export async function trackApiUsage(
  ipAddress: string,
  endpoint: string,
  tokensUsed: number = 0,
  success: boolean = true
): Promise<void> {
  const database = await initDatabase();
  
  await database.run(`
    INSERT INTO api_usage (ip_address, endpoint, tokens_used, success)
    VALUES (?, ?, ?, ?)
  `, ipAddress, endpoint, tokensUsed, success ? 1 : 0);
}