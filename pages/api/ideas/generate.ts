// pages/api/ideas/generate.ts - Simplified without database
import { NextApiRequest, NextApiResponse } from 'next';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

interface GenerateIdeasRequest {
  count?: number;
  category?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  refresh?: boolean;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  console.log('API route called with:', req.body);

  try {
    // Check if API key exists
    if (!process.env.ANTHROPIC_API_KEY) {
      console.error('ANTHROPIC_API_KEY is missing');
      return res.status(500).json({ error: 'API key not configured' });
    }

    const { count = 5, category, difficulty }: GenerateIdeasRequest = req.body;
    
    console.log('Generating ideas with params:', { count, category, difficulty });

    // Create prompt
    const prompt = createPrompt(count, category, difficulty);
    console.log('Generated prompt:', prompt);

    // Call Anthropic API
    console.log('Calling Anthropic API...');
    const message = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 2000,
      temperature: 0.8,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    console.log('Anthropic API response received');

    // Parse the response
    const rawContent = message.content[0];
    if (rawContent.type !== 'text') {
      throw new Error('Unexpected response format from Anthropic');
    }

    console.log('Raw response:', rawContent.text);

    const ideas = parseIdeasFromResponse(rawContent.text, category, difficulty);
    console.log('Parsed ideas:', ideas);
    
    if (ideas.length === 0) {
      throw new Error('Failed to parse ideas from API response');
    }

    // Return response (no database saving)
    res.status(200).json({
      ideas,
      cached: false,
      timestamp: new Date().toISOString(),
      count: ideas.length
    });

  } catch (error) {
    console.error('Detailed error in API route:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack');
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return res.status(500).json({ error: 'Invalid API key configuration' });
      }
      if (error.message.includes('rate limit')) {
        return res.status(429).json({ error: 'Rate limit exceeded' });
      }
    }
    
    return res.status(500).json({ 
      error: 'Failed to generate ideas',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

function createPrompt(count: number, category?: string, difficulty?: string): string {
  const categoryText = category ? ` focused on ${category}` : '';
  const difficultyText = difficulty ? ` suitable for ${difficulty} developers` : '';

  return `Generate ${count} unique and innovative web application ideas${categoryText}${difficultyText}. Each idea should solve a real problem and be technically feasible.

For each app idea, provide:
1. A catchy, descriptive name (2-5 words)
2. A clear problem statement (2-3 sentences describing the pain point)
3. A detailed solution description (3-4 sentences explaining how the app solves the problem)

Format your response as valid JSON array with this structure:
[
  {
    "name": "App Name",
    "problem": "Problem description...",
    "solution": "Solution description..."
  }
]

Make sure each idea is:
- As simple as possible; single feature / scope ideally
- Unique and creative
- Technically feasible with modern web technologies
- Addresses a real user need
- Has clear value proposition

Return ONLY the JSON array, no additional text.`;
}

function parseIdeasFromResponse(response: string, category?: string, difficulty?: string): any[] {
  try {
    // Clean the response (remove any markdown formatting)
    const cleanResponse = response
      .replace(/```json\s*/g, '')
      .replace(/```\s*$/g, '')
      .trim();

    const parsedIdeas = JSON.parse(cleanResponse);
    
    if (!Array.isArray(parsedIdeas)) {
      throw new Error('Response is not an array');
    }

    return parsedIdeas.map((idea: any, index: number) => ({
      id: index + 1, // Simple ID since no database
      name: idea.name?.trim() || '',
      problem: idea.problem?.trim() || '',
      solution: idea.solution?.trim() || '',
      category: category || 'general',
      difficulty: difficulty || 'any',
      tags: extractTags(idea.solution || ''),
    })).filter(idea => idea.name && idea.problem && idea.solution);

  } catch (error) {
    console.error('Failed to parse ideas from response:', error);
    console.error('Raw response:', response);
    throw new Error('Failed to parse API response');
  }
}

function extractTags(text: string): string[] {
  const techKeywords = [
    'ai', 'ml', 'blockchain', 'api', 'database', 'mobile', 'web', 'cloud',
    'react', 'nextjs', 'nodejs', 'python', 'typescript', 'firebase',
    'realtime', 'social', 'ecommerce', 'productivity', 'health', 'finance'
  ];
  
  const lowerText = text.toLowerCase();
  return techKeywords.filter(keyword => lowerText.includes(keyword));
}