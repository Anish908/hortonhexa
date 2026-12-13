// Vercel Web Analytics initialization
// This script loads and initializes Vercel Web Analytics for the site

(function() {
  // Initialize the analytics queue
  window.va = window.va || function () { 
    (window.vaq = window.vaq || []).push(arguments); 
  };

  // Create and inject the analytics script
  var script = document.createElement('script');
  script.defer = true;
  script.src = '/_vercel/insights/script.js';
  
  // Add error handling
  script.onerror = function() {
    console.log('[Vercel Web Analytics] Analytics script could not be loaded. This is expected in development.');
  };
  
  document.head.appendChild(script);
})();
