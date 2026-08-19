const router = require('express').Router();
const { submitAnswer, submitAssessment, getHistory } = require('../controllers/gameController');
const auth = require('../middleware/auth');

router.post('/answer', auth, submitAnswer);
router.post('/assessment', auth, submitAssessment);
router.get('/history', auth, getHistory);

module.exports = router;
