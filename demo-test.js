#!/usr/bin/env node

const https = require('https');
const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Helper function to make HTTP requests
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: options.headers || {},
    };

    const req = client.request(requestOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (options.body) {
      req.write(options.body);
    }
    
    req.end();
  });
}

async function demoTestSite() {
  console.log('🧪 BlokAgent Demo - Site Testing\n');
  
  const testCases = [
    {
      name: 'Normal Browser',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      expected: 'PASS'
    },
    {
      name: 'Headless Chrome',
      userAgent: 'HeadlessChrome/91.0.4472.124',
      expected: 'CHALLENGE'
    },
    {
      name: 'cURL',
      userAgent: 'curl/7.68.0',
      expected: 'CHALLENGE'
    },
    {
      name: 'GPTBot',
      userAgent: 'Mozilla/5.0 (compatible; GPTBot/1.0)',
      expected: 'BLOCK'
    }
  ];

  console.log('Testing bot detection for: https://example.com\n');

  for (const testCase of testCases) {
    try {
      console.log(`Testing: ${testCase.name}...`);
      
      const response = await makeRequest(`${BASE_URL}/api/test-site`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: 'https://example.com',
          userAgent: testCase.userAgent
        })
      });

      if (response.statusCode === 200) {
        const result = JSON.parse(response.data);
        const status = result.action === testCase.expected ? '✅' : '❌';
        
        console.log(`  ${status} Risk Score: ${result.riskScore}/100`);
        console.log(`  ${status} Action: ${result.action} (expected: ${testCase.expected})`);
        console.log(`  ${status} Reasons: ${result.reasons.join(', ')}`);
      } else {
        console.log(`  ❌ Error: ${response.statusCode}`);
      }
      
      console.log('');
      
      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 500));
      
    } catch (error) {
      console.log(`  ❌ Error: ${error.message}`);
      console.log('');
    }
  }

  console.log('🎯 Demo completed!');
  console.log('\nTo test interactively:');
  console.log('1. Visit http://localhost:3000');
  console.log('2. Click "🧪 Test Your Site Free"');
  console.log('3. Enter any website URL');
  console.log('4. See real-time bot detection results');
}

demoTestSite().catch(console.error);
