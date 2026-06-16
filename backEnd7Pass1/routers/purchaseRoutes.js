const express = require('express');

const {updateTransactionStatus, purchasepremium} = require('../controller/purchaseController');

const auth = require('../middleWare/auth');

const router = express.Router();

router.get('/premiummembership', auth, purchasepremium);

router.post('/updatetransactionstatus', auth, updateTransactionStatus)

module.exports = router;