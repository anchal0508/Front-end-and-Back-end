

const router = require('express').Router();
const {addExpense, getAll} = require('../controller/expenseCotroller');
const auth = require('../middleWare/auth');

router.post('/addexpense', auth, addExpense);
router.get('/getAll', auth, getAll);


module.exports = router;