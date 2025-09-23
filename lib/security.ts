// lib/security.ts
import crypto from 'crypto';

// Generate session ID for tracking
export function generateSessionId(): string {
  return crypto.randomBytes(16).toString('hex');
}

// Hash IP address for privacy
export function hashIP(ip: string): string {
  return crypto
    .createHash('sha256')
    .update(ip + (process.env.IP_SALT || 'default-salt'))
    .digest('hex')
    .slice(0, 16);
}

// Validate environment variables
export function validateEnvironment(): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!process.env.ANTHROPIC_API_KEY) {
    errors.push('ANTHROPIC_API_KEY is required');
  }

  if (process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY.startsWith('sk-ant-')) {
    errors.push('ANTHROPIC_API_KEY appears to be invalid format');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Middleware for API security
export function withSecurity(handler: any) {
  return async (req: any, res: any) => {
    // Validate environment
    const envValidation = validateEnvironment();
    if (!envValidation.isValid) {
      console.error('Environment validation failed:', envValidation.errors);
      return res.status(500).json({ error: 'Server configuration error' });
    }

    // Add security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // CORS for development
    if (process.env.NODE_ENV === 'development') {
      res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }

    return handler(req, res);
  };
}

// API monitoring class
export class APIMonitor {
  private static instance: APIMonitor;
  private metrics = {
    requests: 0,
    errors: 0,
    totalTokens: 0,
    averageResponseTime: 0,
    responses: [] as number[]
  };

  static getInstance(): APIMonitor {
    if (!APIMonitor.instance) {
      APIMonitor.instance = new APIMonitor();
    }
    return APIMonitor.instance;
  }

  recordRequest(responseTime: number, tokens: number = 0, success: boolean = true): void {
    this.metrics.requests++;
    this.metrics.totalTokens += tokens;
    
    if (!success) {
      this.metrics.errors++;
    }

    this.metrics.responses.push(responseTime);
    
    // Keep only last 100 response times for average calculation
    if (this.metrics.responses.length > 100) {
      this.metrics.responses.shift();
    }

    this.metrics.averageResponseTime = 
      this.metrics.responses.reduce((a, b) => a + b, 0) / this.metrics.responses.length;
  }

  getMetrics() {
    return {
      ...this.metrics,
      errorRate: this.metrics.requests > 0 ? this.metrics.errors / this.metrics.requests : 0,
      averageTokensPerRequest: this.metrics.requests > 0 ? this.metrics.totalTokens / this.metrics.requests : 0
    };
  }

  reset(): void {
    this.metrics = {
      requests: 0,
      errors: 0,
      totalTokens: 0,
      averageResponseTime: 0,
      responses: []
    };
  }
}