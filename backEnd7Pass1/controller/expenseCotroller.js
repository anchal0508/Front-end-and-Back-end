const Expenses = require('../modules/expenses');

const addExpense = async (req, res) => {
    try {
        const { date, description, category, income, amount, notes } = req.body;
        if (!date || !description || !category) {
            return res.status(401).json({
                success: false,
                message: "* fields are required"
            });
        }

        // testing if user is comming from middleWare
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
            userId: req.user.id,             // comming from middleware
            notes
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
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;

        const offset = (page - 1) * limit;

        const { count, rows } = await Expenses.findAndCountAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
            limit: limit,
            offset: offset
        });

        // Calculate total pages
        const totalPages = Math.ceil(count / limit) || 1;

        return res.status(200).json({
            success: true,
            message: "Successfully fetched paginated transactions",
            data: rows,
            pagination: {
                totalItems: count,
                totalPages: totalPages,
                currentPage: page,
                itemsPerPage: limit,
                hasNextPage: totalPages > page,
                hasPreviousPage: page > 1
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        });
    }
}


const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params; 

        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: User session missing"
            });
        }

        const transactionToDelete = await Expenses.findOne({
            where: { id: id, userId: req.user.id }
        });

        if (!transactionToDelete) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found or unauthorized"
            });
        }

        const deletionTime = transactionToDelete.createdAt;

        await transactionToDelete.destroy();

        const subsequentTransactions = await Expenses.findAll({
            where: { 
                userId: req.user.id,
                createdAt: { [require('sequelize').Op.gt]: deletionTime } 
            },
            order: [['createdAt', 'ASC']] 
        });

        const lastTransactionBefore = await Expenses.findOne({
            where: { 
                userId: req.user.id,
                createdAt: { [require('sequelize').Op.lt]: deletionTime } 
            },
            order: [['createdAt', 'DESC']],
            limit: 1
        });

        let runningBalance = lastTransactionBefore ? lastTransactionBefore.balance : 0;

        for (let transaction of subsequentTransactions) {
            runningBalance = runningBalance + transaction.income - transaction.amount;
            transaction.balance = runningBalance;
            await transaction.save(); 
        }

        return res.status(200).json({
            success: true,
            message: "Transaction deleted and balances updated successfully!"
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
    deleteExpense
}
