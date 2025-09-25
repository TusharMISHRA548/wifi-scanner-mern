class NetworkParser {
  static parseNetworks(powershellOutput) {
    const networks = [];
    const lines = powershellOutput.split('\n');
    let currentNetwork = null;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Check for SSID line
      if (line.startsWith('SSID') && line.includes(':')) {
        if (currentNetwork && currentNetwork.ssid) {
          networks.push(currentNetwork);
        }
        
        const ssid = line.split(':').slice(1).join(':').trim();
        if (ssid) {
          currentNetwork = {
            ssid: ssid,
            bssids: [],
            networkType: null,
            authentication: null,
            encryption: null
          };
        }
      }
      
      // Parse network details
      if (currentNetwork && line.includes(':')) {
        const [key, ...valueParts] = line.split(':');
        const value = valueParts.join(':').trim();
        
        switch (key.trim()) {
          case 'Network type':
            currentNetwork.networkType = value;
            break;
          case 'Authentication':
            currentNetwork.authentication = value;
            break;
          case 'Encryption':
            currentNetwork.encryption = value;
            break;
          case 'BSSID 1':
          case 'BSSID 2':
          case 'BSSID 3':
          case 'BSSID 4':
          case 'BSSID 5':
            const bssidInfo = this.parseBSSIDSection(lines, i);
            if (bssidInfo) {
              currentNetwork.bssids.push(bssidInfo);
            }
            break;
        }
      }
    }
    
    // Add the last network
    if (currentNetwork && currentNetwork.ssid) {
      networks.push(currentNetwork);
    }
    
    // Process and format networks
    return this.formatNetworks(networks);
  }
  
  static parseBSSIDSection(lines, startIndex) {
    const bssidInfo = {
      bssid: null,
      signal: null,
      radioType: null,
      channel: null,
      basicRates: null,
      otherRates: null,
      band: null
    };
    
    // Extract BSSID
    const bssidLine = lines[startIndex].trim();
    const bssidMatch = bssidLine.match(/BSSID \d+\s*:\s*(.+)/);
    if (bssidMatch) {
      bssidInfo.bssid = bssidMatch[1].trim();
    }
    
    // Look for signal, radio type, etc. in the next few lines
    for (let i = startIndex + 1; i < Math.min(startIndex + 10, lines.length); i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith('SSID') || line.startsWith('BSSID')) break;
      
      if (line.includes(':')) {
        const [key, value] = line.split(':').map(s => s.trim());
        
        switch (key) {
          case 'Signal':
            bssidInfo.signal = value;
            break;
          case 'Radio type':
            bssidInfo.radioType = value;
            break;
          case 'Channel':
            bssidInfo.channel = parseInt(value);
            break;
          case 'Basic rates (Mbps)':
            bssidInfo.basicRates = value;
            break;
          case 'Other rates (Mbps)':
            bssidInfo.otherRates = value;
            break;
          case 'Band':
            bssidInfo.band = value;
            break;
        }
      }
    }
    
    // Determine band from channel if not specified
    if (!bssidInfo.band && bssidInfo.channel) {
      bssidInfo.band = bssidInfo.channel <= 14 ? '2.4 GHz' : '5 GHz';
    }
    
    return bssidInfo.bssid ? bssidInfo : null;
  }
  
  static formatNetworks(networks) {
    return networks.map(network => {
      // Get the strongest signal BSSID
      const strongestBSSID = network.bssids.reduce((strongest, current) => {
        const currentSignal = this.parseSignalStrength(current.signal);
        const strongestSignal = this.parseSignalStrength(strongest?.signal);
        return currentSignal > strongestSignal ? current : strongest;
      }, network.bssids[0]);
      
      return {
        ssid: network.ssid,
        bssid: strongestBSSID?.bssid || 'Unknown',
        signal: strongestBSSID?.signal || '0%',
        signalStrength: this.parseSignalStrength(strongestBSSID?.signal),
        band: strongestBSSID?.band || 'Unknown',
        channel: strongestBSSID?.channel || 0,
        authentication: network.authentication || 'Unknown',
        encryption: network.encryption || 'Unknown',
        radioType: strongestBSSID?.radioType || 'Unknown',
        basicRates: strongestBSSID?.basicRates || '',
        otherRates: strongestBSSID?.otherRates || '',
        networkType: network.networkType || 'Infrastructure',
        allBSSIDs: network.bssids
      };
    });
  }
  
  static parseSignalStrength(signalString) {
    if (!signalString) return 0;
    const match = signalString.match(/(\d+)%/);
    return match ? parseInt(match[1]) : 0;
  }
}

module.exports = NetworkParser;
