const { Sequelize } = require("sequelize");
const db = require('../configDB/connection');


const UserTable = db.define('UserTables', {
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: { type: Sequelize.STRING },
    email: {
        type: Sequelize.STRING,
        validate: {
            isEmail: true
        }
    },
    password: { type: Sequelize.STRING },

});



module.exports = UserTable;