const express = require('express');

const {updateTransactionStatus, purchasepremium, isPremium} = require('../controller/purchaseController');

const auth = require('../middleWare/auth');

const router = express.Router();

router.get('/premiummembership', auth, purchasepremium);

router.post('/updatetransactionstatus', auth, updateTransactionStatus)
router.get('/ispremium', auth, isPremium);

module.exports = router;