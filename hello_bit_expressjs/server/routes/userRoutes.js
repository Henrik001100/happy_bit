const { getClaimStatus, claimReward } = require('../controllers/userController');
const express = require('express');
const { verifyAuth } = require('../middlewares/authMiddleware');
const csurf = require('csurf');
const csrfProtection = csurf({ cookie: true });

const router = express.Router();
// Получить статус вознаграждения (можно ли забрать 2%)
router.get('/claim-status', verifyAuth, getClaimStatus);

// Получить вознаграждение (2% от баланса)
router.post('/claim-reward', verifyAuth, claimReward);

module.exports = router;
