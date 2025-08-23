#!/usr/bin/env node
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Test the modern server implementation
async function testModernServer() {
  console.log('Testing modern MCP server implementation...\n');
  
  // Start the server
  const serverPath = join(__dirname, 'dist', 'index-modern.js');
  const server = spawn('node', [serverPath], {
    stdio: ['pipe', 'pipe', 'pipe']
  });
  
  let output = '';
  let errorOutput = '';
  
  server.stdout.on('data', (data) => {
    output += data.toString();
  });
  
  server.stderr.on('data', (data) => {
    errorOutput += data.toString();
  });
  
  // Send initialization request
  const initRequest = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '0.1.0',
      capabilities: {},
      clientInfo: {
        name: 'test-client',
        version: '1.0.0'
      }
    }
  };
  
  server.stdin.write(JSON.stringify(initRequest) + '\n');
  
  // Send tools/list request
  setTimeout(() => {
    const listRequest = {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
      params: {}
    };
    server.stdin.write(JSON.stringify(listRequest) + '\n');
  }, 500);
  
  // Send a test tool call
  setTimeout(() => {
    const toolCall = {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'tractatus_think',
        arguments: {
          operation: 'start',
          concept: 'What is truth?',
          depth_limit: 3
        }
      }
    };
    server.stdin.write(JSON.stringify(toolCall) + '\n');
  }, 1000);
  
  // Wait for responses and close
  setTimeout(() => {
    server.kill();
    
    console.log('Server output:');
    if (output) {
      try {
        const lines = output.split('\n').filter(l => l.trim());
        lines.forEach(line => {
          try {
            const json = JSON.parse(line);
            console.log(JSON.stringify(json, null, 2));
          } catch {
            console.log(line);
          }
        });
      } catch {
        console.log(output);
      }
    }
    
    if (errorOutput) {
      console.log('\nServer logs:');
      console.log(errorOutput);
    }
    
    console.log('\n✅ Test completed');
  }, 2000);
}

// First build the modern implementation
console.log('Building modern implementation...');
const build = spawn('npx', ['tsup', 'src/index-modern.ts', '--format', 'esm', '--outDir', 'dist'], {
  stdio: 'inherit'
});

build.on('close', (code) => {
  if (code === 0) {
    console.log('Build successful!\n');
    testModernServer();
  } else {
    console.error('Build failed with code', code);
    process.exit(1);
  }
});