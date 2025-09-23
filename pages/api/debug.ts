// pages/api/debug.ts - Test API route
import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check environment variables
    const hasAnthropicKey = !!process.env.ANTHROPIC_API_KEY;
    const anthropicKeyFormat = process.env.ANTHROPIC_API_KEY?.startsWith('sk-ant-') || false;
    
    res.status(200).json({
      status: 'API route working',
      environment: process.env.NODE_ENV,
      hasAnthropicKey,
      anthropicKeyFormat,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Debug API failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}