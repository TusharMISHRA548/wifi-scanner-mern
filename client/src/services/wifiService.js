import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000, // 30 seconds for network operations
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} - ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

const wifiService = {
  // Scan for available networks
  async scanNetworks() {
    try {
      const response = await api.get('/wifi/scan');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to scan networks');
    }
  },

  // Get current connection status
  async getStatus() {
    try {
      const response = await api.get('/wifi/status');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get status');
    }
  },

  // Connect to a network
  async connectToNetwork(ssid, password = null) {
    try {
      const payload = { ssid };
      if (password) {
        payload.password = password;
      }

      const response = await api.post('/wifi/connect', payload);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Connection failed');
    }
  },

  // Disconnect from current network
  async disconnect() {
    try {
      const response = await api.post('/wifi/disconnect');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Disconnect failed');
    }
  },

  // Get interface information
  async getInterfaceInfo() {
    try {
      const response = await api.get('/wifi/interface');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get interface info');
    }
  },

  // Health check
  async healthCheck() {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw new Error('API health check failed');
    }
  }
};

export default wifiService;
