/**
 * BlokAgent Client Protection Script
 * Real bot detection and protection for websites
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    API_ENDPOINT: '/api/protect',
    BEACON_INTERVAL: 30000, // 30 seconds
    CHALLENGE_TIMEOUT: 10000, // 10 seconds
    MAX_RETRIES: 3,
    VERSION: '1.0.0'
  };

  // Browser fingerprinting
  const BrowserFingerprint = {
    // Get canvas fingerprint
    getCanvasFingerprint: function() {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillText('BlokAgent Canvas Test 🔒', 2, 2);
      return canvas.toDataURL();
    },

    // Get WebGL fingerprint
    getWebGLFingerprint: function() {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) return null;
      
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (!debugInfo) return null;
      
      return {
        vendor: gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
        renderer: gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      };
    },

    // Get audio fingerprint
    getAudioFingerprint: function() {
      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const analyser = audioContext.createAnalyser();
        const gainNode = audioContext.createGain();
        const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);

        gainNode.gain.value = 0; // No sound
        oscillator.type = 'triangle';
        oscillator.connect(analyser);
        analyser.connect(scriptProcessor);
        scriptProcessor.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.start(0);
        
        const audioData = new Float32Array(analyser.frequencyBinCount);
        analyser.getFloatFrequencyData(audioData);
        
        oscillator.stop();
        audioContext.close();
        
        return Array.from(audioData).slice(0, 10); // First 10 values
      } catch (e) {
        return null;
      }
    },

    // Get comprehensive fingerprint
    getFingerprint: function() {
      return {
        userAgent: navigator.userAgent,
        language: navigator.language,
        languages: navigator.languages,
        platform: navigator.platform,
        cookieEnabled: navigator.cookieEnabled,
        doNotTrack: navigator.doNotTrack,
        hardwareConcurrency: navigator.hardwareConcurrency,
        maxTouchPoints: navigator.maxTouchPoints,
        onLine: navigator.onLine,
        vendor: navigator.vendor,
        canvas: this.getCanvasFingerprint(),
        webgl: this.getWebGLFingerprint(),
        audio: this.getAudioFingerprint(),
        screen: {
          width: screen.width,
          height: screen.height,
          availWidth: screen.availWidth,
          availHeight: screen.availHeight,
          colorDepth: screen.colorDepth,
          pixelDepth: screen.pixelDepth
        },
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        plugins: Array.from(navigator.plugins).map(p => p.name),
        mimeTypes: Array.from(navigator.mimeTypes).map(m => m.type)
      };
    }
  };

  // Challenge system
  const ChallengeSystem = {
    // JavaScript challenge
    runJavaScriptChallenge: function() {
      return new Promise((resolve) => {
        const startTime = performance.now();
        
        // Simulate complex JavaScript execution
        let result = 0;
        for (let i = 0; i < 1000000; i++) {
          result += Math.sqrt(i) * Math.sin(i);
        }
        
        const endTime = performance.now();
        const executionTime = endTime - startTime;
        
        resolve({
          type: 'javascript',
          executionTime: executionTime,
          result: result,
          timestamp: Date.now()
        });
      });
    },

    // Mouse movement challenge
    runMouseChallenge: function() {
      return new Promise((resolve) => {
        let mouseMovements = 0;
        let startTime = Date.now();
        
        const mouseHandler = () => {
          mouseMovements++;
          if (mouseMovements >= 5) {
            document.removeEventListener('mousemove', mouseHandler);
            resolve({
              type: 'mouse',
              movements: mouseMovements,
              duration: Date.now() - startTime,
              timestamp: Date.now()
            });
          }
        };
        
        document.addEventListener('mousemove', mouseHandler);
        
        // Timeout after 10 seconds
        setTimeout(() => {
          document.removeEventListener('mousemove', mouseHandler);
          resolve({
            type: 'mouse',
            movements: mouseMovements,
            duration: Date.now() - startTime,
            timeout: true,
            timestamp: Date.now()
          });
        }, CONFIG.CHALLENGE_TIMEOUT);
      });
    }
  };

  // Protection API client
  const ProtectionAPI = {
    // Send protection request
    protect: async function(url, options = {}) {
      const requestData = {
        url: url,
        method: options.method || 'GET',
        headers: {
          'user-agent': navigator.userAgent,
          'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'accept-language': navigator.language,
          'accept-encoding': 'gzip, deflate, br',
          'dnt': navigator.doNotTrack || '0',
          'upgrade-insecure-requests': '1',
          ...options.headers
        },
        body: options.body
      };

      try {
        const response = await fetch(CONFIG.API_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-BlokAgent-Version': CONFIG.VERSION
          },
          body: JSON.stringify(requestData)
        });

        const result = await response.json();

        if (result.blocked) {
          throw new Error(`Access blocked: ${result.reason}`);
        }

        if (result.challenge) {
          // Run challenges
          const challenges = await Promise.all([
            ChallengeSystem.runJavaScriptChallenge(),
            ChallengeSystem.runMouseChallenge()
          ]);

          // Send challenge results
          const challengeResponse = await fetch('/api/challenge/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              challenges: challenges,
              originalUrl: url
            })
          });

          if (!challengeResponse.ok) {
            throw new Error('Challenge verification failed');
          }
        }

        return result;

      } catch (error) {
        console.error('BlokAgent protection error:', error);
        throw error;
      }
    },

    // Send beacon data
    sendBeacon: async function() {
      const beaconData = {
        fingerprint: BrowserFingerprint.getFingerprint(),
        timestamp: Date.now(),
        url: window.location.href,
        referrer: document.referrer,
        sessionId: this.getSessionId()
      };

      try {
        await fetch('/api/beacon', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(beaconData)
        });
      } catch (error) {
        console.warn('BlokAgent beacon failed:', error);
      }
    },

    // Get or create session ID
    getSessionId: function() {
      let sessionId = localStorage.getItem('blokagent_session');
      if (!sessionId) {
        sessionId = 'session_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('blokagent_session', sessionId);
      }
      return sessionId;
    }
  };

  // Honeypot system
  const HoneypotSystem = {
    // Create invisible honeypot links
    createHoneypots: function() {
      const honeypots = [
        { href: '/admin', text: 'Admin Panel' },
        { href: '/wp-admin', text: 'WordPress Admin' },
        { href: '/phpmyadmin', text: 'phpMyAdmin' },
        { href: '/api/users', text: 'User API' },
        { href: '/config', text: 'Configuration' }
      ];

      honeypots.forEach(honeypot => {
        const link = document.createElement('a');
        link.href = honeypot.href;
        link.textContent = honeypot.text;
        link.style.cssText = 'position:absolute;left:-9999px;top:-9999px;opacity:0;pointer-events:none;';
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.reportHoneypotClick(honeypot);
        });
        document.body.appendChild(link);
      });
    },

    // Report honeypot clicks
    reportHoneypotClick: function(honeypot) {
      fetch('/api/honeypot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'click',
          honeypot: honeypot,
          timestamp: Date.now(),
          sessionId: ProtectionAPI.getSessionId()
        })
      }).catch(console.warn);
    }
  };

  // Main BlokAgent class
  class BlokAgent {
    constructor(config = {}) {
      this.config = { ...CONFIG, ...config };
      this.isInitialized = false;
      this.sessionId = ProtectionAPI.getSessionId();
    }

    // Initialize protection
    async init() {
      if (this.isInitialized) return;

      try {
        // Create honeypots
        HoneypotSystem.createHoneypots();

        // Send initial beacon
        await ProtectionAPI.sendBeacon();

        // Set up periodic beacons
        setInterval(() => {
          ProtectionAPI.sendBeacon();
        }, this.config.BEACON_INTERVAL);

        // Monitor for suspicious behavior
        this.monitorBehavior();

        this.isInitialized = true;
        console.log('BlokAgent initialized successfully');

      } catch (error) {
        console.error('BlokAgent initialization failed:', error);
      }
    }

    // Monitor user behavior
    monitorBehavior() {
      let suspiciousActions = 0;
      const suspiciousPatterns = [
        'rapid clicking',
        'automated scrolling',
        'form filling speed',
        'mouse movement patterns'
      ];

      // Monitor rapid clicking
      let clickCount = 0;
      let clickTimer = null;
      
      document.addEventListener('click', () => {
        clickCount++;
        if (clickTimer) clearTimeout(clickTimer);
        
        clickTimer = setTimeout(() => {
          if (clickCount > 10) {
            this.reportSuspiciousBehavior('rapid_clicking', { clicks: clickCount });
          }
          clickCount = 0;
        }, 1000);
      });

      // Monitor scrolling patterns
      let scrollEvents = 0;
      let scrollTimer = null;
      
      window.addEventListener('scroll', () => {
        scrollEvents++;
        if (scrollTimer) clearTimeout(scrollTimer);
        
        scrollTimer = setTimeout(() => {
          if (scrollEvents > 50) {
            this.reportSuspiciousBehavior('automated_scrolling', { events: scrollEvents });
          }
          scrollEvents = 0;
        }, 2000);
      });
    }

    // Report suspicious behavior
    reportSuspiciousBehavior(type, data) {
      fetch('/api/behavior', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: type,
          data: data,
          timestamp: Date.now(),
          sessionId: this.sessionId
        })
      }).catch(console.warn);
    }

    // Protect a specific URL
    async protect(url, options = {}) {
      return await ProtectionAPI.protect(url, options);
    }

    // Get protection status
    getStatus() {
      return {
        initialized: this.isInitialized,
        sessionId: this.sessionId,
        version: this.config.VERSION,
        timestamp: Date.now()
      };
    }
  }

  // Initialize BlokAgent when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.BlokAgent = new BlokAgent();
      window.BlokAgent.init();
    });
  } else {
    window.BlokAgent = new BlokAgent();
    window.BlokAgent.init();
  }

  // Export for module systems
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BlokAgent;
  }

})();
