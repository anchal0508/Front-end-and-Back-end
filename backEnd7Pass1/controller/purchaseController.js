const Razorpay = require('razorpay');
const Order = require('../modules/orders');

// रेज़रपे इंस्टेंस को बार-बार बनाने के बजाय एक ही बार ऊपर इनिशियलाइज़ करें
const rzp = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_x3NCp1d1RlR0lp',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'EqOY1R60kIztSQlafnqQczhl'
});

/**
 * प्रीमियम परचेस ऑर्डर बनाने के लिए
 */
const purchasepremium = async (req, res) => {
    try {
        const amount = 55500; 

        const order = await rzp.orders.create({ amount, currency: "INR" });

        await req.user.createOrder({
            orderid: order.id,
            status: 'PENDING'
        });

        return res.status(201).json({
            success: true,
            order: order,
            key_id: rzp.key_id
        });

    } catch (err) {
        console.error("Purchase Premium Error:", err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error or order creation failed',
            error: err.message
        });
    }
};


const updateTransactionStatus = async (req, res) => {
    try {
        const { payment_id, order_id } = req.body;

        const order = await Order.findOne({ where: { orderid: order_id } });

        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        await order.update({
            paymentid: payment_id,
            status: 'SUCCESSFUL'
        });

        return res.status(200).json({
            success: true,
            message: "Transaction Successful"
        });

    } catch (err) {
        console.error("Update Transaction Error:", err);
        return res.status(500).json({
            success: false,
            message: 'Something went wrong while updating transaction',
            error: err.message
        });
    }
};

const isPremium = async (req, res) => {
    try {
        const premiumUser = await Order.findOne({
            where: {
                userId: req.user.id,
                status: "SUCCESSFUL"
            }
        });

        const userIsPremium = premiumUser ? true : false;
        return res.status(200).json({
            success: true,
            isPremium: userIsPremium
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong while updating transaction',
            error: error.message
        });
    }
}

module.exports = {
    purchasepremium,
    updateTransactionStatus,
    isPremium
};
