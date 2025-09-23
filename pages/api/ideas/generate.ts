// pages/api/ideas/generate.ts - Simplified with full context to AI
import { NextApiRequest, NextApiResponse } from 'next';

interface GenerateIdeasRequest {
  count?: number;
  category?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  refresh?: boolean;
  existingIdeas?: Array<{
    name: string;
    problem?: string;
    solution?: string;
    category?: string;
  }>; // Full idea objects instead of just names
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  console.log('API route called with:', {
    ...req.body,
    existingIdeas: req.body.existingIdeas ? `${req.body.existingIdeas.length} ideas` : 'none'
  });

  try {
    const { count = 5, category, difficulty, existingIdeas = [] }: GenerateIdeasRequest = req.body;
    
    console.log('Generating ideas with params:', { 
      count, 
      category, 
      difficulty, 
      existingCount: existingIdeas.length 
    });

    // Create comprehensive prompt with full existing ideas context
    const prompt = createComprehensivePrompt(count, category, difficulty, existingIdeas);
    console.log('Generated prompt length:', prompt.length);

    let ideas = [];
    
    try {
      ideas = await generateIdeasWithAnthropic(prompt);
      console.log('Generated ideas from Anthropic:', ideas.length);
    } catch (anthropicError) {
      const errorMessage = anthropicError instanceof Error ? anthropicError.message : String(anthropicError);
      console.log('Anthropic API failed:', errorMessage);
      // Still provide fallback, but it will be much simpler now
      return res.status(500).json({ 
        error: 'AI service temporarily unavailable. Please try again.',
        details: errorMessage 
      });
    }

    // Minimal validation - trust the AI to avoid duplicates
    const validIdeas = ideas.filter(idea => 
      idea && 
      idea.name && 
      typeof idea.name === 'string' && 
      idea.name.trim().length > 0 &&
      idea.problem &&
      idea.solution
    );

    console.log('Valid ideas after filtering:', validIdeas.length);

    if (validIdeas.length === 0) {
      return res.status(200).json({
        ideas: [],
        message: 'Unable to generate ideas at the moment. Please try again.',
        cached: false,
        timestamp: new Date().toISOString(),
        count: 0
      });
    }

    console.log('Returning', validIdeas.length, 'ideas');

    res.status(200).json({
      ideas: validIdeas,
      cached: false,
      timestamp: new Date().toISOString(),
      count: validIdeas.length
    });

  } catch (error) {
    console.error('Detailed error in API route:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack');
    
    return res.status(500).json({ 
      error: 'Failed to generate ideas',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function generateIdeasWithAnthropic(prompt: string): Promise<any[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    console.log('No API key found, using mock data for development');
    return generateMockIdeasFromPrompt(prompt);
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022', // Updated to current model
      max_tokens: 3000, // Increased for more comprehensive responses
      messages: [{
        role: 'user',
        content: prompt
      }]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.log('Anthropic API failed, falling back to mock data');
    return generateMockIdeasFromPrompt(prompt);
  }

  const data = await response.json();
  const content = data.content[0]?.text || '';
  
  try {
    // Try to extract JSON from the response
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No JSON array found in response');
    }
    
    const ideas = JSON.parse(jsonMatch[0]);
    
    if (!Array.isArray(ideas)) {
      throw new Error('Response is not an array');
    }
    
    return ideas.map((idea, index) => ({
      ...idea,
      id: `anthropic_${Date.now()}_${index}`,
      category: idea.category || 'general',
      difficulty: idea.difficulty || 'intermediate',
      tags: extractTags(idea.solution || idea.description || ''),
    }));
    
  } catch (parseError) {
    console.error('Failed to parse Anthropic response:', parseError);
    console.error('Raw content:', content.substring(0, 500) + '...');
    return generateMockIdeasFromPrompt(prompt);
  }
}

// Fallback mock function
function generateMockIdeasFromPrompt(prompt: string): any[] {
  const mockIdeas = [
    {
      name: "Voice Memory Journal",
      problem: "People forget important thoughts and ideas throughout the day because writing them down is inconvenient and interrupts their flow.",
      solution: "A voice-activated app that captures quick thoughts and ideas throughout the day, automatically transcribes and categorizes them, and surfaces relevant insights at the right moments.",
      category: "productivity",
      difficulty: "intermediate"
    },
    {
      name: "Micro Adventure Planner", 
      problem: "Busy professionals want to explore and have adventures but don't have time to plan elaborate trips or research activities in their local area.",
      solution: "An AI-powered app that suggests 1-3 hour micro-adventures within 30 minutes of your location, considering your interests, schedule, and current weather conditions.",
      category: "lifestyle",
      difficulty: "intermediate"
    },
    {
      name: "Skill Swap Scheduler",
      problem: "People have valuable skills to share but struggle to find time and partners for meaningful knowledge exchange in their busy schedules.",
      solution: "A calendar-integrated platform that automatically suggests 30-minute skill swap sessions with matched partners based on complementary skills and mutual availability.",
      category: "education",
      difficulty: "advanced"
    },
    {
      name: "Energy Flow Tracker",
      problem: "People struggle to understand their natural energy patterns and optimize their daily activities around when they feel most productive or creative.",
      solution: "A biometric and activity tracking app that learns your energy patterns and suggests the optimal timing for different types of work, exercise, and rest.",
      category: "health",
      difficulty: "advanced"
    },
    {
      name: "Neighborhood Resource Share",
      problem: "Neighbors own many items they rarely use while others nearby need those same items, leading to unnecessary purchases and waste.",
      solution: "A hyperlocal sharing platform with smart logistics that makes borrowing and lending tools, equipment, and resources between neighbors as easy as ordering food delivery.",
      category: "social",
      difficulty: "intermediate"
    }
  ];

  return mockIdeas.map((idea, index) => ({
    ...idea,
    id: `mock_${Date.now()}_${index}`,
    tags: extractTags(idea.solution)
  }));
}

function createComprehensivePrompt(
  count: number, 
  category?: string, 
  difficulty?: string, 
  existingIdeas: any[] = []
): string {
  const categoryText = category ? ` in the ${category} category` : '';
  const difficultyText = difficulty ? ` suitable for ${difficulty} developers` : '';
  
  let existingIdeasText = '';
  if (existingIdeas.length > 0) {
    // Include full details of existing ideas so AI can avoid similar concepts
    existingIdeasText = `\n\nEXISTING IDEAS TO AVOID (${existingIdeas.length} total):\n`;
    existingIdeas.forEach((idea, index) => {
      existingIdeasText += `${index + 1}. "${idea.name}"\n`;
      if (idea.problem) existingIdeasText += `   Problem: ${idea.problem}\n`;
      if (idea.solution) existingIdeasText += `   Solution: ${idea.solution}\n`;
      if (idea.category) existingIdeasText += `   Category: ${idea.category}\n`;
      existingIdeasText += '\n';
    });
    
    existingIdeasText += `CRITICAL: Your new ideas must be COMPLETELY DIFFERENT from all the above. Avoid similar:\n- Problem domains\n- Solution approaches\n- Target audiences\n- Core concepts\n- Technology focus areas\n\nBe creative and explore entirely different problem spaces.`;
  }

  return `You are a creative product manager tasked with generating ${count} completely unique and innovative web application ideas${categoryText}${difficultyText}.

${existingIdeasText}

Requirements for each new idea:
- Must solve a DIFFERENT problem than any existing idea
- Should target a DIFFERENT user need or market
- Must use a DIFFERENT core approach or technology focus
- Should be technically feasible with modern web technologies
- Must address a genuine, underserved user need
- Should be commercially viable

For each idea, provide:
1. A compelling name (2-4 words)
2. A clear problem statement (2-3 sentences explaining the pain point)
3. A detailed solution description (3-4 sentences explaining how it works)
4. Target category (productivity, health, social, finance, education, entertainment, lifestyle, utility)
5. Development difficulty (beginner, intermediate, advanced)

Think creatively about:
- Emerging technologies (AI, AR/VR, IoT, blockchain)
- Underserved demographics and niches
- Cross-industry opportunities
- Modern lifestyle challenges
- Remote work and digital nomad trends
- Sustainability and social impact
- Mental health and wellness
- Community building and social connection

Format your response as a valid JSON array:
[
  {
    "name": "Innovative App Name",
    "problem": "Clear, specific problem statement that's different from existing ideas...",
    "solution": "Detailed explanation of the unique solution approach...",
    "category": "one of the categories above",
    "difficulty": "beginner|intermediate|advanced"
  }
]

Be bold, creative, and ensure each idea explores genuinely different territory from the existing ones. Return ONLY the JSON array.`;
}

function extractTags(text: string): string[] {
  const techKeywords = [
    'ai', 'ml', 'machine learning', 'blockchain', 'api', 'database', 'mobile', 'web', 'cloud',
    'react', 'nextjs', 'nodejs', 'python', 'typescript', 'firebase', 'websocket',
    'realtime', 'social', 'ecommerce', 'productivity', 'health', 'finance', 'ar', 'vr',
    'iot', 'voice', 'chat', 'automation', 'analytics', 'geolocation', 'camera'
  ];
  
  const lowerText = text.toLowerCase();
  return techKeywords.filter(keyword => lowerText.includes(keyword)).slice(0, 5);
}