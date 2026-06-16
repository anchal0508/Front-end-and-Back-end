const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('myFirstDb', 'root', '1234', {
    host: 'localhost',
    dialect: 'mysql'
});





(async () => {
    try {
        sequelize.authenticate();
        console.log('Connected with DB...');
    } catch (error) {
        console.log('Unable to connect with DB' + error.message);
    }
})();





module.exports = sequelize;