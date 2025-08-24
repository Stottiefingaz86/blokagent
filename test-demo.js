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

async function runTests() {
  console.log('🥷 AI Ninja Demo Tests\n');
  console.log('Testing protection features...\n');

  // Test 1: Normal browser request (should pass)
  console.log('1. Testing normal browser request...');
  try {
    const response = await makeRequest(`${BASE_URL}/pricing`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      }
    });
    console.log(`   Status: ${response.statusCode}`);
    console.log(`   Result: ${response.statusCode === 200 ? '✅ PASS' : '❌ BLOCKED'}`);
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }

  // Test 2: Headless browser request (should be blocked)
  console.log('\n2. Testing headless browser request...');
  try {
    const response = await makeRequest(`${BASE_URL}/pricing`, {
      headers: {
        'User-Agent': 'HeadlessChrome/91.0.4472.124',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      }
    });
    console.log(`   Status: ${response.statusCode}`);
    console.log(`   Result: ${response.statusCode === 403 ? '✅ BLOCKED (Expected)' : '❌ PASSED (Unexpected)'}`);
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }

  // Test 3: cURL request (should be blocked)
  console.log('\n3. Testing cURL request...');
  try {
    const response = await makeRequest(`${BASE_URL}/api/protected/data`, {
      headers: {
        'User-Agent': 'curl/7.68.0',
      }
    });
    console.log(`   Status: ${response.statusCode}`);
    console.log(`   Result: ${response.statusCode === 403 ? '✅ BLOCKED (Expected)' : '❌ PASSED (Unexpected)'}`);
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }

  // Test 4: Honeypot access (should mark IP)
  console.log('\n4. Testing honeypot access...');
  try {
    const response = await makeRequest(`${BASE_URL}/__probe__`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GPTBot/1.0)',
      }
    });
    console.log(`   Status: ${response.statusCode}`);
    console.log(`   Result: ${response.statusCode === 200 ? '✅ Honeypot accessed' : '❌ Honeypot blocked'}`);
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }

  // Test 5: Protected API without token
  console.log('\n5. Testing protected API without token...');
  try {
    const response = await makeRequest(`${BASE_URL}/api/protected/data`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
      }
    });
    console.log(`   Status: ${response.statusCode}`);
    console.log(`   Result: ${response.statusCode === 403 ? '✅ PROTECTED (Expected)' : '❌ ACCESSED (Unexpected)'}`);
    if (response.data) {
      const data = JSON.parse(response.data);
      console.log(`   Message: ${data.error}`);
    }
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }

  console.log('\n🎯 Demo completed!');
  console.log('\nTo see the full protection in action:');
  console.log('1. Visit http://localhost:3000 in your browser');
  console.log('2. Try accessing http://localhost:3000/pricing');
  console.log('3. Check the dashboard at http://localhost:3000/dashboard');
  console.log('4. Test with different User-Agents using browser dev tools');
}

runTests().catch(console.error);
