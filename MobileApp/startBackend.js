#!/usr/bin/env node

/**
 * React Native App Backend Starter
 * 
 * This script automatically starts the Instagram API proxy backend server
 * when the React Native app is launched. It ensures the backend is running
 * before the frontend attempts to connect.
 * 
 * Usage:
 * 1. Run this script before starting the React Native app
 * 2. Or integrate it into your app startup process
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 React Native App Backend Starter');
console.log('📱 Starting Instagram API proxy server...');

// Check if backend directory exists
const backendPath = path.join(__dirname, 'backend');
if (!fs.existsSync(backendPath)) {
  console.error('❌ Backend directory not found. Please ensure the backend folder exists.');
  process.exit(1);
}

// Check if autoStart.js exists
const autoStartPath = path.join(backendPath, 'autoStart.js');
if (!fs.existsSync(autoStartPath)) {
  console.error('❌ autoStart.js not found in backend directory.');
  process.exit(1);
}

// Start the backend auto-starter
console.log('🔧 Launching backend auto-starter...');
const backendProcess = spawn('node', ['autoStart.js'], {
  cwd: backendPath,
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'development' }
});

backendProcess.on('error', (error) => {
  console.error('❌ Failed to start backend:', error.message);
  process.exit(1);
});

backendProcess.on('exit', (code) => {
  if (code !== 0) {
    console.error(`❌ Backend process exited with code ${code}`);
    process.exit(code);
  }
});

// Handle process signals
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down backend...');
  backendProcess.kill('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down backend...');
  backendProcess.kill('SIGTERM');
  process.exit(0);
});

console.log('✅ Backend starter launched successfully!');
console.log('📋 The backend server will start automatically.');
console.log('⏳ Wait for "Server is healthy and running" message before launching the React Native app.');
console.log('🔄 To stop the backend, press Ctrl+C');
