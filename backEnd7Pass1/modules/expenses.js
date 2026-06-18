const { Sequelize } = require('sequelize');
const db = require('../configDB/connection');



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
        defaultValue: 0
    },
    amount: {
        type: Sequelize.INTEGER,
        defaultValue: 0
    },
    balance: {
        type: Sequelize.INTEGER,
        defaultValue: 0
    },
    notes: {
        type: Sequelize.STRING,
        allowNull: false 
    }

});

module.exports = Expenses;


