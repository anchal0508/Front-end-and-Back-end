import React, { useState } from "react";
import API from "../axiosConfig"; // अपनी फ़ाइल के स्ट्रक्चर के हिसाब से पाथ सही कर लें

const Dashboard: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>('');

   const handlePayment = async () => {
    setLoading(true);
    setMessage('');

    try {
        // स्टेप 1: बैकएंड से डेटा मंगवाएं
        const response = await API.get('../purchase/premiummembership');
        
        console.log("Full Backend Response:", response); // डीबगिंग के लिए

        // जांचें कि क्या रिस्पॉन्स में डेटा मौजूद है
        if (!response || !response.data) {
            throw new Error("No data received from backend server");
        }

        const { order, key_id } = response.data;

        if (!order || !key_id) {
            throw new Error(`Missing order or key_id from server. Order: ${order}, Key: ${key_id}`);
        }

        // स्टेप 2: Razorpay के ऑप्शंस सेट करें
        const options = {
            key: key_id, 
            order_id: order.id, 
            name: "ABCROB Nexus",
            description: "Buy Premium Membership",
            handler: async function (razorpayResponse: any) {
                try {
                    setLoading(true);
                    const updateRes = await API.post('../purchase/updatetransactionstatus', {
                        order_id: order.id,
                        payment_id: razorpayResponse.razorpay_payment_id,
                    });

                    setMessage(updateRes.data.message || "Premium activated successfully!");
                } catch (err: any) {
                    setMessage(err.response?.data?.message || "Failed to update payment status.");
                } finally {
                    setLoading(false);
                }
            },
            theme: {
                color: "#2563eb"
            },
            modal: {
                ondismiss: function() {
                    setLoading(false);
                    setMessage("Payment cancelled by user.");
                }
            }
        };

        // स्टेप 3: Razorpay पॉप-अप खोलें
        if (typeof (window as any).Razorpay === 'undefined') {
            throw new Error("Razorpay SDK not loaded. Did you forget to add the script tag in index.html?");
        }

        const rzp = new (window as any).Razorpay(options);
        rzp.open();

    } catch (error: any) {
        console.error("Exact FrontEnd Error Catch:", error);
        // एरर मैसेज को स्क्रीन पर विस्तार से दिखाएं ताकि असल गड़बड़ पकड़ी जा सके
        setMessage(error.message || error.response?.data?.message || "Something went wrong while creating order.");
        setLoading(false);
    }
};

    return (
        <div className="page">
            <div className="card">
                <header>
                    <h1>Welcome to Dashboard</h1>
                </header>

                <div className="premium-section" style={{ marginTop: '20px', textAlign: 'center' }}>
                    <h3>Become a Premium Member ⭐</h3>
                    <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '15px' }}>
                        Unlock exclusive content and advanced features.
                    </p>

                    {message && (
                        <div className="dashboard-msg" style={{
                            padding: '10px',
                            borderRadius: '6px',
                            fontSize: '14px',
                            marginBottom: '15px',
                            fontWeight: '500',
                            backgroundColor: message.includes('Successful') || message.includes('activated') ? '#d1fae5' : '#fee2e2',
                            color: message.includes('Successful') || message.includes('activated') ? '#065f46' : '#991b1b'
                        }}>
                            {message}
                        </div>
                    )}

                    <button 
                        onClick={handlePayment} 
                        disabled={loading}
                        className="premium-btn"
                        style={{
                            width: '100%',
                            color: '#fff',
                            border: 'none',
                            padding: '12px',
                            borderRadius: '8px',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            backgroundColor: loading ? '#9ca3af' : '#2563eb',
                            cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {loading ? "Processing..." : "Buy Premium (₹25)"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
