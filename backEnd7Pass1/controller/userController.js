const UserTable = require('../modules/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');



const addUser = async (req, res) => {
    try {

        const { name, email, password } = req.body;

        if (!email || !name || !password) {
            return res.status(401).json({
                success: false,
                message: "All fields are required"
            });
        }

        const isUserAvailable = await UserTable.findOne({
            where: {
                email: email
            }
        });

        if (isUserAvailable) {
            return res.status(401).json({
                success: false,
                message: "User is already registered: please try with another email ID"
            });
        }

        const saltaround = 10;
        const hashedPass = await bcrypt.hash(password, saltaround);

        const newUser = await UserTable.create({
            name,
            email,
            password: hashedPass
        });

        const token = jwt.sign(
            { userId: newUser.id, name: newUser.name, email: newUser.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE_IN }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(201).json({
            success: true,
            message: "User Registered Successfully",
        });


    } catch (error) {
        return res.status(500).json({
            success: true,
            message: 'Server side error: ' + error.message
        });
    }
}

const getMe = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Token not verified in getMe"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Token Verified Successfully...!",
            user: req.user
        });

    } catch (error) {
        return res.status(500).json({
            success: true,
            message: 'Server side error: ' + error.message
        });
    }
}

const login = async (req, res) => {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(401).json({
                success: false,
                message: "All fields are required"
            });
        }

        const isUserAvailable = await UserTable.findOne({
            where: {
                email: email
            }
        });
       

        if (!isUserAvailable) {
            return res.status(404).json({
                success: false,
                message: "Email id Or Password is wrong"
            });
        }

        const isMached = await bcrypt.compare(password, isUserAvailable.password);

        if (!isMached) {
            return res.status(404).json({
                success: false,
                message: "Email id Or Password is wrong"
            });
        }

        const token = jwt.sign(
            { userId: isUserAvailable.id, name: isUserAvailable.name, email: isUserAvailable.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE_IN }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: 'Successfully LoggedIn',

        });


    } catch (error) {
        return res.status(500).json({
            success: true,
            message: 'Server side error: ' + error.message
        });
    }
};


const logout = async (req, res) => {
    try {

        res.clearCookie('token', {
            httpOnly: true,
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            secure: process.env.NODE_ENV === 'production'
        });

        return res.status(200).json({
            success: true,
            message: "Successfull LoggedOut"
        })

    } catch (error) {
        return res.status(500).json({
            success: true,
            message: 'Server side error: ' + error.message
        });
    }
}
module.exports = {
    addUser,
    getMe,
    login,
    logout
}