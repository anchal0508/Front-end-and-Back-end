
const router = require('express').Router();
const {addUser, getMe, login, logout} = require('../controller/userController');
const auth = require('../middleWare/auth');

router.post('/addUser', addUser);
router.get('/me', auth, getMe);
router.post('/login',  login);
router.post('/logout', auth, logout);



module.exports = router;