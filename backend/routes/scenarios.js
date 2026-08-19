const router = require('express').Router();
const { getScenarios, getScenario, createScenario, updateScenario, deleteScenario } = require('../controllers/scenarioController');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

router.get('/', auth, getScenarios);
router.get('/:id', auth, getScenario);
router.post('/', auth, roleAuth('admin'), createScenario);
router.put('/:id', auth, roleAuth('admin'), updateScenario);
router.delete('/:id', auth, roleAuth('admin'), deleteScenario);

module.exports = router;
