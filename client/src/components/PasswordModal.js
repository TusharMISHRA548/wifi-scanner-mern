import React, { useState, useEffect } from 'react';

const PasswordModal = ({ show, network, onSubmit, onClose }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (show) {
      setPassword('');
      setShowPassword(false);
    }
  }, [show]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password.trim()) {
      onSubmit(password);
      setPassword('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!show) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="password-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Connect to "{network?.ssid}"</h3>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="network-info">
            <div className="info-item">
              <span>Security:</span>
              <span className="security-type">{network?.authentication}</span>
            </div>
            <div className="info-item">
              <span>Signal:</span>
              <span>{network?.signalStrength}%</span>
            </div>
          </div>

          <div className="password-input-group">
            <label htmlFor="password">Network Password:</label>
            <div className="input-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="password-input"
                autoFocus
                onKeyDown={handleKeyDown}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={!password.trim()}
            >
              Connect
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PasswordModal;
