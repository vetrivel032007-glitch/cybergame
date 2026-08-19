const router = require('express').Router();
const { register, login, registerValidation, loginValidation } = require('../controllers/authController');
const validate = require('../middleware/validate');

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);

module.exports = router;
