
const UserTable = require('../modules/user');
const ForgotPass = require('../modules/forgotPass');
const { v4: uuidv4 } = require('uuid');
const nodemailer = require('nodemailer');

const bcrypt = require('bcryptjs');



const forgotReq = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(401).json({
                success: false,
                message: "Email is required"
            });
        }

        const isValidUser = await UserTable.findOne({
            where: {
                email: email
            }
        });

        if (!isValidUser) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            })
        }


        const requestId = uuidv4();

        // Inserting Data in the forgotTable
        await ForgotPass.create({
            id: requestId,
            isActive: true,
            expireBy: new Date(Date.now() + 60 * 60 * 1000),
            userId: isValidUser.id
        });


        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            tls: {
                rejectUnauthorized: false
            }
        });


        const resetLink = `${process.env.FRONTEND_URL}/reset-password/${requestId}`;
        console.log(resetLink);

        const mailOption = {
            from: `"ABCROB Nexus:" <${process.env.EMAIL_FROM}>`,
            to: email,
            subject: "Password Reset Requese",
            html: `
            <p> Click the link blow to reset your Password: </p>
            <a href="${resetLink}"> Reset Password </a>
            `
        };


        await transporter.sendMail(mailOption);

        return res.status(200).json({
            success: true,
            message: "Password Reset Link has been sent Successfully...!"
        });




    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error: " + error.message
        });
    }
};

const passwordverification = async (req, res) => {
    try {

        const { id } = req.params;

        const validateId = await ForgotPass.findByPk(id);
        if (!validateId) {
            return res.status(404).json({
                success: false,
                message: 'Link Expired or Invalid'
            });
        }

        return res.status(200).json({
            success: true,
            message: "Link has been verified Successfully...!"
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error: " + error.message
        });
    }
}


const updatePassword = async (req, res) => {
    const { newPassword } = req.body;
    const { resetPasswordId } = req.params;

    try {
        if (!resetPasswordId) {
            return res.status(404).json({
                success: false,
                message: 'Invalid Link'
            });
        }


        if (!newPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password is required'
            });
        }

        const checkId = await ForgotPass.findOne({
            where: {
                id: resetPasswordId,
                isActive: true
            }
        });

        if (!checkId) {
            return res.status(404).json({
                success: false,
                message: "Invalid or Expired Link"
            });
        }


        const findUser = await UserTable.findOne({
            where: {
                id: checkId.userId
            }
        });

        const saltAround = 10;
        const hashedpass = await bcrypt.hash(newPassword, saltAround);

        await findUser.update({
            password: hashedpass
        });


        await checkId.update({ isActive: false });

        return res.status(200).json({
            success: true,
            message: "Password Has been Updated Successfully...!"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error: Update Password: " + error.message
        });
    }
}
module.exports = {
    forgotReq,
    passwordverification,
    updatePassword

}