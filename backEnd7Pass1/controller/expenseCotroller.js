const Expenses = require('../modules/expenses');



const addExpense = async (req, res) => {
    try {
        const { date, description, category, income, amount } = req.body;
        if (!date || !description || !category) {
            return res.status(401).json({
                success: false,
                message: "* fields are required"
            });
        }

        // testing is user is comming from middleWare
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: User session missing"
            });
        }


        const parsedIncome = Number(income) || 0;
        const parsedExpense = Number(amount) || 0;

        const lastTransaction = await Expenses.findOne({
            where: { userId: req.user.id }, 
            order: [['createdAt', 'DESC']],
            limit: 1
        });

        const previousBalance = lastTransaction ? lastTransaction.balance : 0;

        const currentBalance = previousBalance + parsedIncome - parsedExpense;

        const newEntry = await Expenses.create({
            date,
            description,
            category,
            income: parsedIncome,
            amount: parsedExpense,
            balance: currentBalance,
            userId: req.user.id             // comming from middleware
        });

        return res.status(201).json({
            success: true,
            message: "Transaction details added successfully!",
            data: newEntry
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        });
    }
}

const getAll = async (req, res) => {
    try {
        const response = await Expenses.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']]
        });
        return res.status(200).json({
            status: true,
            message: "Successfully fetched all trasactions",
            data: response

        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        });
    }
}

module.exports = {
    addExpense,
    getAll,
}