import React from 'react';

const NetworkCard = ({ network, onConnect, isConnected }) => {
  const getSignalBars = (strength) => {
    const bars = [];
    const activeBars = Math.ceil(strength / 20);
    
    for (let i = 1; i <= 5; i++) {
      bars.push(
        <div
          key={i}
          className={`signal-bar ${i <= activeBars ? 'active' : ''}`}
          style={{ height: `${i * 4 + 4}px` }}
        />
      );
    }
    
    return bars;
  };

  const getBandClass = (band) => {
    return band?.includes('2.4') ? 'band-2_4' : 'band-5';
  };

  const getSecurityColor = (auth) => {
    if (auth === 'Open') return 'security-open';
    if (auth?.includes('WPA3')) return 'security-wpa3';
    if (auth?.includes('WPA2')) return 'security-wpa2';
    return 'security-other';
  };

  return (
    <div className={`network-card ${isConnected ? 'connected' : ''}`}>
      <div className="network-header">
        <div className="ssid">
          {network.ssid}
          {isConnected && <span className="connected-badge">✓ Connected</span>}
        </div>
        <div className="signal-strength">
          <div className="signal-bars">
            {getSignalBars(network.signalStrength)}
          </div>
          <span className="signal-text">{network.signalStrength}%</span>
        </div>
      </div>

      <div className="network-details">
        <div className="detail-row">
          <span className="detail-label">BSSID:</span>
          <span className="detail-value">{network.bssid}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Band:</span>
          <span className={`band-badge ${getBandClass(network.band)}`}>
            {network.band}
          </span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Channel:</span>
          <span className="detail-value">{network.channel}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Security:</span>
          <span className={`security-badge ${getSecurityColor(network.authentication)}`}>
            {network.authentication}
          </span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Encryption:</span>
          <span className="detail-value">{network.encryption}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Type:</span>
          <span className="detail-value">{network.radioType}</span>
        </div>
      </div>

      <div className="network-actions">
        {!isConnected && (
          <button
            className="connect-button"
            onClick={() => onConnect(network)}
          >
            {network.authentication === 'Open' ? '🔓 Connect' : '🔒 Connect'}
          </button>
        )}
      </div>
    </div>
  );
};

export default NetworkCard;
