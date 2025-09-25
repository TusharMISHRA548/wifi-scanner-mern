const express = require('express');
const router = express.Router();
const WiFiController = require('../controllers/wifiController');

// GET /api/wifi/scan - Scan for available networks
router.get('/scan', WiFiController.scanNetworks);

// GET /api/wifi/status - Get current connection status
router.get('/status', WiFiController.getStatus);

// GET /api/wifi/interface - Get interface information
router.get('/interface', WiFiController.getInterfaceInfo);

// POST /api/wifi/connect - Connect to a network
router.post('/connect', WiFiController.connectToNetwork);

// POST /api/wifi/disconnect - Disconnect from current network
router.post('/disconnect', WiFiController.disconnect);

module.exports = router;
