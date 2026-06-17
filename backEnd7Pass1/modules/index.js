
const UserTable = require('../modules/user');
const ForgotPass = require('../modules/forgotPass');
const Orders = require('../modules/orders');
const Expenses = require('../modules/expenses');


UserTable.hasMany(ForgotPass, {foreignKey: 'userId'});
ForgotPass.belongsTo(UserTable, {foreignKey: 'userId'});


UserTable.hasMany(Orders, {foreignKey: 'userId'});
Orders.belongsTo(UserTable, {foreignKey: 'userId'});

UserTable.hasMany(Expenses, {foreignKey: 'userId'});
Expenses.belongsTo(UserTable, {foreignKey: 'userId'});

module.exports = {
    UserTable,
    ForgotPass,
    Orders,
    Expenses
}