

const router = require('express').Router();
const {forgotReq, passwordverification, updatePassword} = require('../controller/forgotPassController');

router.post('/forgotReq', forgotReq);
router.get('/passwordverification/:id', passwordverification);
router.post('/updatepassword/:resetPasswordId', updatePassword);




module.exports = router;