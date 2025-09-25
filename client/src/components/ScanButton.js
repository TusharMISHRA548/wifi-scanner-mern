import React from 'react';

const ScanButton = ({ onScan, loading }) => {
  return (
    <button
      className={`scan-button ${loading ? 'loading' : ''}`}
      onClick={onScan}
      disabled={loading}
    >
      {loading ? (
        <>
          <div className="button-spinner"></div>
          Scanning...
        </>
      ) : (
        <>
          🔍 Scan Networks
        </>
      )}
    </button>
  );
};

export default ScanButton;
