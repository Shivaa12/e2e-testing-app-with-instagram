#!/usr/bin/env node

/**
 * Auto-start Backend Server
 * 
 * This script automatically starts the Instagram API proxy server
 * and ensures it's running when the React Native app launches.
 * 
 * Features:
 * - Automatic server startup
 * - Port availability checking
 * - Process management
 * - Health monitoring
 * - Auto-restart on failure
 */

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

class BackendAutoStarter {
  constructor() {
    this.serverProcess = null;
    this.port = process.env.PORT || 3000;
    this.maxRestartAttempts = 5;
    this.restartAttempts = 0;
    this.isRunning = false;
  }

  /**
   * Check if port is available
   */
  async checkPortAvailability() {
    return new Promise((resolve) => {
      const server = http.createServer();
      server.listen(this.port, () => {
        server.close();
        resolve(true);
      });
      server.on('error', () => {
        resolve(false);
      });
    });
  }

  /**
   * Kill any existing process using the port
   */
  async killExistingProcess() {
    return new Promise((resolve) => {
      if (process.platform === 'win32') {
        // Windows
        exec(`netstat -ano | findstr :${this.port}`, (error, stdout) => {
          if (stdout) {
            const lines = stdout.split('\n');
            lines.forEach(line => {
              const parts = line.trim().split(/\s+/);
              if (parts.length > 4) {
                const pid = parts[4];
                exec(`taskkill /PID ${pid} /F`, () => {
                  console.log(`Killed process ${pid} using port ${this.port}`);
                });
              }
            });
          }
          resolve();
        });
      } else {
        // Unix/Linux/Mac
        exec(`lsof -ti:${this.port}`, (error, stdout) => {
          if (stdout) {
            const pids = stdout.trim().split('\n');
            pids.forEach(pid => {
              exec(`kill -9 ${pid}`, () => {
                console.log(`Killed process ${pid} using port ${this.port}`);
              });
            });
          }
          resolve();
        });
      }
    });
  }

  /**
   * Start the backend server
   */
  startServer() {
    console.log('🚀 Starting Instagram API Proxy Server...');
    
    // Check if .env file exists
    const envPath = path.join(__dirname, '.env');
    if (!fs.existsSync(envPath)) {
      console.log('⚠️  .env file not found, creating with default values...');
      this.createDefaultEnvFile();
    }

    // Start the server
    this.serverProcess = spawn('node', ['server.js'], {
      stdio: 'inherit',
      cwd: __dirname,
      env: { ...process.env, NODE_ENV: 'development' }
    });

    this.serverProcess.on('error', (error) => {
      console.error('❌ Failed to start server:', error.message);
      this.handleServerError();
    });

    this.serverProcess.on('exit', (code) => {
      console.log(`⚠️  Server process exited with code ${code}`);
      if (code !== 0) {
        this.handleServerError();
      }
    });

    this.serverProcess.on('close', (code) => {
      console.log(`⚠️  Server process closed with code ${code}`);
      if (code !== 0) {
        this.handleServerError();
      }
    });

    // Set a timeout to check if server started successfully
    setTimeout(() => {
      this.checkServerHealth();
    }, 3000);
  }

  /**
   * Create default .env file if it doesn't exist
   */
  createDefaultEnvFile() {
    const envContent = `# Instagram Graph API Configuration
# Replace these values with your actual Instagram credentials
INSTAGRAM_USER_ID=test_user_id
INSTAGRAM_ACCESS_TOKEN=test_token
PORT=3000
NODE_ENV=development

# Note: This is a test configuration. For production use:
# 1. Convert Instagram to Business/Creator account
# 2. Link to Facebook Page
# 3. Generate access token in Meta Developers Console
# 4. Update these values with real credentials
`;

    const envPath = path.join(__dirname, '.env');
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created default .env file');
  }

  /**
   * Check if server is healthy
   */
  async checkServerHealth() {
    try {
      const response = await this.makeHealthRequest();
      if (response.success) {
        console.log('✅ Server is healthy and running');
        this.isRunning = true;
        this.restartAttempts = 0;
        this.startHealthMonitoring();
      } else {
        throw new Error('Server health check failed');
      }
    } catch (error) {
      console.error('❌ Server health check failed:', error.message);
      this.handleServerError();
    }
  }

  /**
   * Make health request to server
   */
  makeHealthRequest() {
    return new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: this.port,
        path: '/api/health',
        method: 'GET',
        timeout: 5000
      }, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          try {
            const response = JSON.parse(data);
            resolve(response);
          } catch (error) {
            reject(new Error('Invalid JSON response'));
          }
        });
      });

      req.on('error', reject);
      req.on('timeout', () => reject(new Error('Request timeout')));
      req.end();
    });
  }

  /**
   * Start health monitoring
   */
  startHealthMonitoring() {
    setInterval(async () => {
      if (this.isRunning) {
        try {
          await this.makeHealthRequest();
        } catch (error) {
          console.log('⚠️  Server health check failed, attempting restart...');
          this.isRunning = false;
          this.handleServerError();
        }
      }
    }, 30000); // Check every 30 seconds
  }

  /**
   * Handle server errors and restart if needed
   */
  handleServerError() {
    if (this.restartAttempts < this.maxRestartAttempts) {
      this.restartAttempts++;
      console.log(`🔄 Restarting server (attempt ${this.restartAttempts}/${this.maxRestartAttempts})...`);
      
      if (this.serverProcess) {
        this.serverProcess.kill();
      }
      
      setTimeout(() => {
        this.startServer();
      }, 2000);
    } else {
      console.error('❌ Max restart attempts reached. Server failed to start.');
      console.log('🔧 Please check the following:');
      console.log('   1. Ensure port 3000 is available');
      console.log('   2. Check if all dependencies are installed');
      console.log('   3. Verify .env file configuration');
      console.log('   4. Check console for specific error messages');
      process.exit(1);
    }
  }

  /**
   * Graceful shutdown
   */
  async shutdown() {
    console.log('🛑 Shutting down backend server...');
    
    if (this.serverProcess) {
      this.serverProcess.kill();
    }
    
    process.exit(0);
  }

  /**
   * Initialize the auto-starter
   */
  async init() {
    console.log('🔧 Backend Auto-Starter Initializing...');
    console.log(`📍 Target port: ${this.port}`);
    
    // Check if port is available
    const portAvailable = await this.checkPortAvailability();
    if (!portAvailable) {
      console.log(`⚠️  Port ${this.port} is in use, attempting to free it...`);
      await this.killExistingProcess();
      
      // Wait a bit and check again
      await new Promise(resolve => setTimeout(resolve, 1000));
      const portNowAvailable = await this.checkPortAvailability();
      if (!portNowAvailable) {
        console.error(`❌ Port ${this.port} is still in use. Please free it manually.`);
        process.exit(1);
      }
    }
    
    console.log(`✅ Port ${this.port} is available`);
    
    // Start the server
    this.startServer();
    
    // Handle process signals
    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
    process.on('SIGUSR2', () => this.shutdown()); // For nodemon
  }
}

// Start the auto-starter
const autoStarter = new BackendAutoStarter();
autoStarter.init().catch(error => {
  console.error('❌ Auto-starter initialization failed:', error);
  process.exit(1);
});
