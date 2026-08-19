const router = require('express').Router();
const { getProfile, updateProfile, getPerformance } = require('../controllers/userController');
const auth = require('../middleware/auth');

router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.get('/performance', auth, getPerformance);

module.exports = router;
