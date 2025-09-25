import React, { useState, useEffect } from 'react';
import './App.css';
import NetworkList from './components/NetworkList';
import ScanButton from './components/ScanButton';
import PasswordModal from './components/PasswordModal';
import { toast, Toaster } from 'react-hot-toast';
import wifiService from './services/wifiService';

function App() {
  const [networks, setNetworks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState(null);

  useEffect(() => {
    checkConnectionStatus();
    // Check status every 10 seconds
    const interval = setInterval(checkConnectionStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkConnectionStatus = async () => {
    try {
      const status = await wifiService.getStatus();
      setConnectionStatus(status);
    } catch (error) {
      console.error('Failed to check status:', error);
    }
  };

  const handleScanNetworks = async () => {
    setLoading(true);
    try {
      const result = await wifiService.scanNetworks();
      setNetworks(result.networks || []);
      toast.success(`Found ${result.networks?.length || 0} networks`);
    } catch (error) {
      toast.error('Failed to scan networks');
      console.error('Scan error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectNetwork = (network) => {
    setSelectedNetwork(network);
    if (network.authentication === 'Open') {
      connectToNetwork(network.ssid);
    } else {
      setShowPasswordModal(true);
    }
  };

  const connectToNetwork = async (ssid, password = null) => {
    try {
      toast.loading(`Connecting to ${ssid}...`, { id: 'connecting' });
      
      const result = await wifiService.connectToNetwork(ssid, password);
      
      toast.dismiss('connecting');
      
      if (result.success) {
        toast.success(`Connected to ${ssid}`);
        checkConnectionStatus();
      } else {
        toast.error(result.message || 'Connection failed');
      }
    } catch (error) {
      toast.dismiss('connecting');
      toast.error('Connection failed');
      console.error('Connection error:', error);
    }
  };

  const handlePasswordSubmit = (password) => {
    if (selectedNetwork) {
      connectToNetwork(selectedNetwork.ssid, password);
    }
    setShowPasswordModal(false);
    setSelectedNetwork(null);
  };

  const handleDisconnect = async () => {
    try {
      toast.loading('Disconnecting...', { id: 'disconnecting' });
      await wifiService.disconnect();
      toast.dismiss('disconnecting');
      toast.success('Disconnected');
      checkConnectionStatus();
    } catch (error) {
      toast.dismiss('disconnecting');
      toast.error('Failed to disconnect');
    }
  };

  return (
    <div className="App">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e3c72',
            color: '#fff',
          },
        }}
      />
      
      <div className="container">
        <div className="header">
          <h1>🛜 Wi-Fi Network Scanner</h1>
          <p>Scan and connect to available networks</p>
          
          {connectionStatus?.connected && (
            <div className="current-connection">
              <span>Connected to: <strong>{connectionStatus.ssid}</strong></span>
              <button onClick={handleDisconnect} className="disconnect-btn">
                Disconnect
              </button>
            </div>
          )}
        </div>

        <div className="interface-info">
          <strong>Interface:</strong> Wi-Fi
          <br />
          <span>
            {loading 
              ? 'Scanning...' 
              : `${networks.length} networks available`
            }
          </span>
        </div>

        <ScanButton onScan={handleScanNetworks} loading={loading} />

        <NetworkList 
          networks={networks} 
          loading={loading}
          onConnect={handleConnectNetwork}
          connectedSSID={connectionStatus?.ssid}
        />

        <PasswordModal
          show={showPasswordModal}
          network={selectedNetwork}
          onSubmit={handlePasswordSubmit}
          onClose={() => {
            setShowPasswordModal(false);
            setSelectedNetwork(null);
          }}
        />
      </div>
    </div>
  );
}

export default App;
