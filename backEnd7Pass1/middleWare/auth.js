const jwt = require('jsonwebtoken');
const UserTable = require('../modules/user');

const auth = async (req, res, next) => {
    try {
        // कुकीज़ से टोकन निकालें
        const token = req.cookies.token;
        if (!token) {
            console.log('Token not available in cookies.');
            return res.status(401).json({
                success: false,
                message: "Authentication token missing. Please login."
            });
        }

        let decoded;
        try {
            // टोकन को वेरीफाई करें
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (jwtError) {
            return res.status(401).json({
                success: false,
                message: "Session expired or invalid token. Please login again."
            });
        }

        // ⚠️ यहाँ ध्यान दें: अगर आपने Login के समय टोकन में 'id' सेव किया था, 
        // तो इसे decoded.id कर दें। अगर 'userId' किया था, तो इसे ऐसे ही रहने दें।
        const dbUser = await UserTable.findByPk(decoded.userId || decoded.id);

        if (!dbUser) {
            console.log('User not found in DB with this token.');
            return res.status(401).json({
                success: false,
                message: "User account no longer exists. Token invalid."
            });
        }

        // Sequelize instance को request object में अटैच करें
        req.user = dbUser;
        next();

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error in auth.js middleware: " + error.message
        });
    }
}

module.exports = auth;
