const PowerShellService = require('../services/powershellService');
const NetworkParser = require('../utils/networkParser');

class WiFiController {
  // GET /api/wifi/scan - Scan for networks
  static async scanNetworks(req, res) {
    try {
      console.log('📡 API: Scanning for networks...');
      
      const rawOutput = await PowerShellService.scanNetworks();
      const networks = NetworkParser.parseNetworks(rawOutput);
      
      console.log(`✅ Found ${networks.length} networks`);
      
      res.json({
        success: true,
        count: networks.length,
        networks: networks,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('❌ Scan failed:', error.message);
      res.status(500).json({
        success: false,
        error: 'Failed to scan networks',
        message: error.message
      });
    }
  }

  // GET /api/wifi/status - Get connection status
  static async getStatus(req, res) {
    try {
      const status = await PowerShellService.getConnectionStatus();
      
      res.json({
        success: true,
        ...status,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to get status',
        message: error.message
      });
    }
  }

  // POST /api/wifi/connect - Connect to network
  static async connectToNetwork(req, res) {
    try {
      const { ssid, password } = req.body;
      
      if (!ssid) {
        return res.status(400).json({
          success: false,
          error: 'SSID is required'
        });
      }

      console.log(`🔌 API: Connecting to ${ssid}...`);
      
      const result = await PowerShellService.connectToNetwork(ssid, password);
      
      if (result.success) {
        console.log(`✅ Connected to ${ssid}`);
        res.json({
          success: true,
          message: `Successfully connected to ${ssid}`,
          status: result.status
        });
      } else {
        console.log(`❌ Failed to connect to ${ssid}`);
        res.status(400).json({
          success: false,
          error: 'Connection failed',
          message: result.message
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Connection error',
        message: error.message
      });
    }
  }

  // POST /api/wifi/disconnect - Disconnect from network
  static async disconnect(req, res) {
    try {
      const result = await PowerShellService.disconnect();
      
      res.json({
        success: result.success,
        message: result.message
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Disconnect failed',
        message: error.message
      });
    }
  }

  // GET /api/wifi/interface - Get interface information
  static async getInterfaceInfo(req, res) {
    try {
      const info = await PowerShellService.getInterfaceInfo();
      
      res.json({
        success: true,
        info: info,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to get interface info',
        message: error.message
      });
    }
  }
}

module.exports = WiFiController;
