// scripts/setup-db.js
const fs = require('fs');
const path = require('path');

// Create data directory if it doesn't exist
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('✅ Created data directory');
} else {
  console.log('📁 Data directory already exists');
}

// Create .env.local if it doesn't exist
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  const envContent = `# Add your Anthropic API key here
ANTHROPIC_API_KEY=sk-ant-your-api-key-here

# Database (leave empty for SQLite in development)
DATABASE_URL=

# Security
IP_SALT=your-random-salt-string-here

# Node Environment
NODE_ENV=development
`;
  
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env.local file');
  console.log('🔑 Please add your Anthropic API key to .env.local');
} else {
  console.log('🔐 Environment file already exists');
}

console.log('\n🚀 Setup complete! Next steps:');
console.log('1. Add your Anthropic API key to .env.local');
console.log('2. Run: npm install');
console.log('3. Run: npm run dev');
console.log('\nGet your API key from: https://console.anthropic.com/');