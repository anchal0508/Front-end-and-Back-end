import React, { useEffect, useState } from "react";
import API from "../axiosConfig";

const Dashboard: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>('');
    const [isPremium, setIsPremium] = useState<boolean | null>(null);

    const [expenses, setExpenses] = useState<any[]>([]);
    const [tableLoading, setTableLoading] = useState<boolean>(false);
    const [tableMessage, setTableMessage] = useState<string>('');

    // 👇 1. Pagination States (Nayi States)
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const itemsPerPage = 5; // Ek page par kitne items chahiye


    useEffect(() => {
        const checkPremium = async () => {
            setLoading(true);
            setIsPremium(false);
            try {
                const response = await API.get('/purchase/ispremium');

                if (response.status === 200) {
                    const userPremiumStatus = response.data.isPremium;
                    setIsPremium(userPremiumStatus);
                }
            } catch (error: any) {
                setMessage(error.response?.data?.message || error.message || "Failed to fetch data.");
                setIsPremium(false);
            } finally {
                setLoading(false);
            }
        };
        checkPremium();
    }, []);

    // 👇 2. Page Change Handle karne ke liye useEffect
    // Jab bhi currentPage badlega, automatic naya data fetch hoga (agar user premium hai to)
    useEffect(() => {
        if (isPremium === true) {
            fetchExpenses(currentPage);
        }
    }, [currentPage, isPremium]);


    const handlePayment = async () => {
        setLoading(true);
        setMessage('');

        try {
            const response = await API.get('/purchase/premiummembership');
            console.log("Full Backend Response:", response);

            if (!response || !response.data) {
                throw new Error("No data received from backend server");
            }

            const { order, key_id } = response.data;

            if (!order || !key_id) {
                throw new Error(`Missing order or key_id from server.`);
            }

            const options = {
                key: key_id,
                order_id: order.id,
                name: "ABCROB Nexus",
                description: "Buy Premium Membership",
                handler: async function (razorpayResponse: any) {
                    try {
                        setLoading(true);
                        const updateRes = await API.post('/purchase/updatetransactionstatus', {
                            order_id: order.id,
                            payment_id: razorpayResponse.razorpay_payment_id,
                        });

                        setMessage(updateRes.data.message || "Premium activated successfully!");
                        setIsPremium(true);
                    } catch (err: any) {
                        setMessage(err.response?.data?.message || "Failed to update payment status.");
                    } finally {
                        setLoading(false);
                    }
                },
                theme: { color: "#2563eb" },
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

    // 👇 3. Modified Fetch Function (Ab yeh page parameter leta hai)
    const fetchExpenses = async (pageNumber: number) => {
        setTableMessage('');
        if (isPremium === false) {
            setTableMessage("Access Denied: Please buy premium membership.");
            return;
        }

        setTableLoading(true);

        try {
            // URL me page aur limit bhej rahe hain query params ke roop me
            const response = await API.get(`/expense/getall?page=${pageNumber}&limit=${itemsPerPage}`);
            if (response.status === 200) {
                setExpenses(response.data.data || []);

                // Backend se mili pagination details ko state me save karna
                setTotalPages(response.data.pagination.totalPages || 1);
                setTableMessage("Transactions loaded successfully!");
            }
        } catch (error: any) {
            console.error("Table fetch crash log:", error);
            setTableMessage(error.response?.data?.message || error.message || "Failed to fetch data.");
        } finally {
            setTableLoading(false);
        }
    }

    // Button click handler jo pehla page load karega
    const handleExpensesClick = () => {
        setCurrentPage(1); // Page status 1 reset karega
        fetchExpenses(1);
    };

    return (
        <div className="page">
            <div className="card">
                <header>
                    <h1>Welcome to Dashboard</h1>
                </header>
                <div className="premium-section" >
                    {isPremium ? (
                        <h3>Congratulations...! you are a Premium User ⭐</h3>
                    ) : (
                        <>
                            <h3>Become a Premium Member ⭐</h3>
                            <p>Unlock exclusive content and advanced features.</p>

                            {message && (
                                <div className="dashboard-msg" >
                                    {message}
                                </div>
                            )}

                            <button
                                onClick={handlePayment}
                                disabled={loading}
                                className="premium-btn"
                            >
                                {loading ? "Processing..." : "Buy Premium (₹555)"}
                            </button>
                        </>
                    )}
                </div>
            </div>

                        <div className="leaderboard">
                {/* Agar data loaded nahi hai to button dikhao */}
                {expenses.length === 0 && (
                    <button onClick={handleExpensesClick} disabled={tableLoading}>
                        {tableLoading ? "Loading..." : "Show my Expenses"}
                    </button>
                )}
                <div>{tableMessage}</div>
                <div className="card-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Description</th>
                                <th>Category</th>
                                <th>Income</th>
                                <th>Expense</th>
                                <th>Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isPremium === true && expenses.map((item: any) => (
                                <tr key={item.id}>
                                    <td>{new Date(item.date).toLocaleDateString('en-GB', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric'
                                    })}</td>
                                    <td>{item.description}</td>
                                    <td>{item.category}</td>
                                    <td>₹{item.income}</td>
                                    <td>₹{item.amount}</td>
                                    <td>₹{item.balance}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    
                    {tableLoading && <p>Loading...</p>}
                    {(isPremium === null) && !tableLoading && <p>--</p>}
                    {(isPremium === false) && !tableLoading && <p style={{ color: '#b91c1c' }}>Please buy subscription</p>}

                    {/* 👇 4. Pagination UI Controls (Sahi kiya hua Section) */}
                    {isPremium === true && expenses.length > 0 && (
                        <div className="pagination-controls" style={{ marginTop: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                            <button
                                disabled={currentPage === 1 || tableLoading}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                                style={{ padding: '5px 10px', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
                            >
                                Previous
                            </button>

                            <span>
                                Page <strong>{currentPage}</strong> of {totalPages}
                            </span>

                            <button
                                disabled={currentPage === totalPages || tableLoading}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                                style={{ padding: '5px 10px', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div> // main page div close
    );
}

export default Dashboard;
