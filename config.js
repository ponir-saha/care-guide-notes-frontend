const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const apiBaseUrl = isLocalHost
  ? 'http://localhost:4000/api'
  : 'https://care-guide-notes-api-t2i2.onrender.com/api';

window.APP_CONFIG = { apiBaseUrl };
