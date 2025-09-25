import React from 'react';
import NetworkCard from './NetworkCard';

const NetworkList = ({ networks, loading, onConnect, connectedSSID }) => {
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Scanning for networks...</p>
      </div>
    );
  }

  if (!networks || networks.length === 0) {
    return (
      <div className="empty-state">
        <p>Click "Scan Networks" to discover available Wi-Fi networks</p>
      </div>
    );
  }

  const sortedNetworks = [...networks].sort((a, b) => b.signalStrength - a.signalStrength);

  return (
    <div className="networks-container">
      {sortedNetworks.map((network, index) => (
        <NetworkCard
          key={`${network.ssid}-${network.bssid}-${index}`}
          network={network}
          onConnect={onConnect}
          isConnected={connectedSSID === network.ssid}
        />
      ))}
    </div>
  );
};

export default NetworkList;
