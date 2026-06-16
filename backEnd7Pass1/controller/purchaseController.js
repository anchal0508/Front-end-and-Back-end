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
        const amount = 2500; // ₹25 (पैसे में)

        // Razorpay API को Promise में रैप किया ताकि async/await का उपयोग हो सके
        const order = await rzp.orders.create({ amount, currency: "INR" });

        // डेटाबेस में ऑर्डर लॉग सुरक्षित करें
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

/**
 * पेमेंट सफल होने पर ट्रांजैक्शन स्टेटस अपडेट करने के लिए
 */
const updateTransactionStatus = async (req, res) => {
    try {
        const { payment_id, order_id } = req.body;

        // .then() चैनिंग को हटाकर async/await का उपयोग किया
        const order = await Order.findOne({ where: { orderid: order_id } });

        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        // ऑर्डर स्टेटस और पेमेंट आईडी अपडेट करें
        await order.update({ 
            paymentid: payment_id, 
            status: 'SUCCESSFUL' 
        });

        return res.status(202).json({ 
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

module.exports = {
    purchasepremium,
    updateTransactionStatus
};
