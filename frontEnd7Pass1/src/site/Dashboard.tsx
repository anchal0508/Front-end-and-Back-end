import React, { useState } from "react";
import API from "../axiosConfig";

const Dashboard: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>('');
    const [isPremium, setIsPremium] = useState<boolean | null>(null);


    const [tableLoading, setTableLoading] = useState<boolean>(false);
    const [tableMessage, setTableMessage] = useState<string>('');


    const handlePayment = async () => {
        setLoading(true);
        setMessage('');

        try {
            // स्टेप 1: बैकएंड से डेटा मंगवाएं
            const response = await API.get('../purchase/premiummembership');

            console.log("Full Backend Response:", response);

            if (!response || !response.data) {
                throw new Error("No data received from backend server");
            }

            const { order, key_id } = response.data;

            if (!order || !key_id) {
                throw new Error(`Missing order or key_id from server. Order: ${order}, Key: ${key_id}`);
            }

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
                    ondismiss: function () {
                        setLoading(false);
                        setMessage("Payment cancelled by user.");
                    }
                }
            };

            if (typeof (window as any).Razorpay === 'undefined') {
                throw new Error("Razorpay SDK not loaded. Did you forget to add the script tag in index.html?");
            }

            const rzp = new (window as any).Razorpay(options);
            rzp.open();

        } catch (error: any) {
            console.error("Exact FrontEnd Error Catch:", error);
            setMessage(error.message || error.response?.data?.message || "Something went wrong while creating order.");
            setLoading(false);
        }
    };

    // Expense Table handling 
    const handleExpenses = async () => {
        setTableMessage('');
        setTableLoading(true);
        try {
            const response = await API.get('/premium/ispremium');
            if (response.status === 200) {
                setIsPremium(response.data.ispremium);
            }
        } catch (error: any) {
            setTableMessage(error.message);

        } finally {
            setTableLoading(false);
        }
    }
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
                            backgroundColor: message.includes('Successful') || message.includes('activated') ? 'white' : 'whitesmoke',
                            color: message.includes('Successful') || message.includes('activated') ? 'green' : 'red'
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



            {/* Expense talble available here */}



            <div className="leaderboard">
                <button onClick={handleExpenses}>Show all Expenses</button>
                <div> {tableMessage}</div>
                <div className="card-table">
                    <table>
                        <tr>
                            <td>Date</td>
                            <td>Description</td>
                            <td>Category</td>
                            <td>Income</td>
                            <td>Expense</td>
                        </tr>

                        <div>

                        </div>
                    </table>
                    {tableLoading && <p>Loading...</p>}
                    {(isPremium === null) && <p>--</p>}
                    {(isPremium === false) && <p>Please buy subscription</p>}
                </div>
            </div>

        </div>
    );
}

export default Dashboard;
