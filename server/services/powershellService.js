const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

class PowerShellService {
  // Scan for available networks
  static async scanNetworks() {
    try {
      console.log('🔍 Scanning for Wi-Fi networks...');
      const { stdout, stderr } = await execPromise('netsh wlan show networks mode=bssid');
      
      if (stderr) {
        throw new Error(`PowerShell error: ${stderr}`);
      }
      
      return stdout;
    } catch (error) {
      console.error('❌ Error scanning networks:', error.message);
      throw new Error(`Failed to scan networks: ${error.message}`);
    }
  }

  // Get interface information
  static async getInterfaceInfo() {
    try {
      const { stdout } = await execPromise('netsh wlan show interfaces');
      return stdout;
    } catch (error) {
      throw new Error(`Failed to get interface info: ${error.message}`);
    }
  }

  // Connect to network
  static async connectToNetwork(ssid, password = null) {
    try {
      console.log(`🔌 Attempting to connect to: ${ssid}`);
      
      let command;
      if (password) {
        // For secured networks
        command = `netsh wlan connect name="${ssid}" key="${password}"`;
      } else {
        // For open networks
        command = `netsh wlan connect name="${ssid}"`;
      }

      const { stdout, stderr } = await execPromise(command);
      
      if (stderr && stderr.includes('error')) {
        throw new Error(stderr);
      }

      // Wait a moment for connection to establish
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Check connection status
      const status = await this.getConnectionStatus();
      return { success: true, message: stdout, status };
      
    } catch (error) {
      console.error('❌ Connection failed:', error.message);
      return { 
        success: false, 
        message: error.message,
        error: 'Connection failed' 
      };
    }
  }

  // Get current connection status
  static async getConnectionStatus() {
    try {
      const { stdout } = await execPromise('netsh wlan show interfaces');
      
      const lines = stdout.split('\n');
      const statusLine = lines.find(line => line.includes('State'));
      const ssidLine = lines.find(line => line.includes('SSID') && !line.includes('BSSID'));
      
      const isConnected = statusLine && statusLine.includes('connected');
      const connectedSSID = ssidLine ? ssidLine.split(':')[1]?.trim() : null;
      
      return {
        connected: isConnected,
        ssid: connectedSSID,
        status: isConnected ? 'connected' : 'disconnected'
      };
    } catch (error) {
      return { connected: false, ssid: null, status: 'error' };
    }
  }

  // Disconnect from current network
  static async disconnect() {
    try {
      const { stdout } = await execPromise('netsh wlan disconnect');
      return { success: true, message: 'Disconnected successfully' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  // Create network profile (for WPA/WPA2 networks)
  static async createProfile(ssid, password, security = 'WPA2PSK') {
    const profileXml = `<?xml version="1.0"?>
<WLANProfile xmlns="http://www.microsoft.com/networking/WLAN/profile/v1">
  <name>${ssid}</name>
  <SSIDConfig>
    <SSID>
      <name>${ssid}</name>
    </SSID>
  </SSIDConfig>
  <connectionType>ESS</connectionType>
  <connectionMode>auto</connectionMode>
  <MSM>
    <security>
      <authEncryption>
        <authentication>${security}</authentication>
        <encryption>AES</encryption>
        <useOneX>false</useOneX>
      </authEncryption>
      <sharedKey>
        <keyType>passPhrase</keyType>
        <protected>false</protected>
        <keyMaterial>${password}</keyMaterial>
      </sharedKey>
    </security>
  </MSM>
</WLANProfile>`;

    try {
      // Write profile to temp file
      const fs = require('fs');
      const path = require('path');
      const tempFile = path.join(__dirname, `temp_${ssid}.xml`);
      
      fs.writeFileSync(tempFile, profileXml);
      
      // Add profile
      const { stdout } = await execPromise(`netsh wlan add profile filename="${tempFile}"`);
      
      // Clean up temp file
      fs.unlinkSync(tempFile);
      
      return { success: true, message: 'Profile created successfully' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

module.exports = PowerShellService;
