const router = require('express').Router();
const { classify, predictRiskEndpoint, recommend, mentor } = require('../controllers/aiController');
const auth = require('../middleware/auth');

router.post('/classify', auth, classify);
router.post('/predict-risk', auth, predictRiskEndpoint);
router.post('/recommend', auth, recommend);
router.post('/mentor', auth, mentor);

module.exports = router;
