// Helper script to start Expo with IP from config.js
const { spawn } = require('child_process');
const config = require('./config.js');

const ip = config.NETWORK_CONFIG.IP_ADDRESS;

console.log(`🚀 Starting Expo with IP: ${ip}`);
console.log(`📱 Connect using: exp://${ip}:8081\n`);

// Set environment variable and start Expo
process.env.EXPO_DEVTOOLS_LISTEN_ADDRESS = ip;

const args = process.argv.slice(2);
const expoArgs = ['start', '--clear', '--lan'];
if (args.includes('--android')) {
  expoArgs.push('--android');
} else if (args.includes('--ios')) {
  expoArgs.push('--ios');
}

const expo = spawn('npx', ['expo', ...expoArgs], {
  stdio: 'inherit',
  shell: true
});

expo.on('error', (err) => {
  console.error('Failed to start Expo:', err);
  process.exit(1);
});

expo.on('exit', (code) => {
  process.exit(code);
});
