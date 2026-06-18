

const router = require('express').Router();
const {addExpense, getAll, deleteExpense} = require('../controller/expenseCotroller');
const auth = require('../middleWare/auth');

router.post('/addexpense', auth, addExpense);
router.get('/getAll', auth, getAll);
router.delete('/delete/:id', auth, deleteExpense);


module.exports = router;