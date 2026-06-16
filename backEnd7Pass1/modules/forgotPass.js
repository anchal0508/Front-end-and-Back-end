const { Sequelize } = require("sequelize");
const db = require('../config/connection');


const ForgotPass = db.define('ForgotPassword', {
    id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false
    },
    isActive: { type: Sequelize.BOOLEAN },
    expireBy: { type: Sequelize.DATE },

});



module.exports = ForgotPass;