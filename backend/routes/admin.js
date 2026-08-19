const router = require('express').Router();
const { getStats, getUsers } = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

router.get('/stats', auth, roleAuth('admin'), getStats);
router.get('/users', auth, roleAuth('admin'), getUsers);

module.exports = router;
