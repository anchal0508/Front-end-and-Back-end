const { Sequelize } = require('sequelize');
const db = require('../config/connection');



const Expenses = db.define('Expenses', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    date: Sequelize.DATE,
    description: Sequelize.STRING,
    category: Sequelize.STRING,
    income: {
        type: Sequelize.INTEGER,
        default: 0
    },
    amount: {
        type: Sequelize.INTEGER,
        default: 0
    },
    balance: {
        type: Sequelize.INTEGER,
        default: 0
    }
});

module.exports = Expenses;


