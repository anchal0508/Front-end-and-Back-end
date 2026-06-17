import React, { useState, useEffect } from "react";
import API from "../axiosConfig";

// Expense ke data structure ke liye interface definition
interface Expense {
    id: string | number;
    date: string;
    description: string;
    category: string;
    income: number;
    expense: number;
}

const Dashboard: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>('');
    const [isPremium, setIsPremium] = useState<boolean | null>(null);

    // --- Pagination and Table States ---
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [tableLoading, setTableLoading] = useState<boolean>(false);
    const [tableMessage, setTableMessage] = useState<string>('');
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const itemsPerPage = 5; 

    const handlePayment = async () => {
        setLoading(true);
        setMessage('');

        try {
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

    // --- Expense Table and Pagination Handling ---
    const handleExpenses = async (page: number = 1) => {
        setTableMessage('');
        setTableLoading(true);
        try {
            // 1. Premium Check API
            const premiumRes = await API.get('/premium/ispremium');
            
            if (premiumRes.status === 200) {
                const userIsPremium = premiumRes.data.ispremium;
                setIsPremium(userIsPremium);

                if (userIsPremium) {
                    // 2. Agar user premium hai to expenses load karein query params ke sath
                    // Apne backend route ke mutabik url badlein (jaise: /premium/expenses)
                    const response = await API.get(`/premium/expenses?page=${page}&limit=${itemsPerPage}`);
                    
                    // Backend se array data aur total count dono aana chahiye
                    setExpenses(response.data.expenses || []);
                    setTotalPages(Math.ceil((response.data.totalCount || 0) / itemsPerPage));
                }
            }
        } catch (error: any) {
            setTableMessage(error.response?.data?.message || error.message);
        } finally {
            setTableLoading(false);
        }
    };

    // Jab bhi page change hoga, ye effect firse backend se data mangwayega
    useEffect(() => {
        if (isPremium === true) {
            handleExpenses(currentPage);
        }
    }, [currentPage]);

    return (
        <div className="page">
            <div className="card">
                <header>
                    <h1>Welcome to Dashboard</h1>
                </header>

                <div className="premium-section">
                    <h3>Become a Premium Member ⭐</h3>
                    <p>Unlock exclusive content and advanced features.</p>

                    {message && <div className="dashboard-msg">{message}</div>}

                    <button onClick={handlePayment} disabled={loading} className="premium-btn">
                        {loading ? "Processing..." : "Buy Premium (₹25)"}
                    </button>
                </div>
            </div>

            {/* Expense Table Section */}
            <div className="leaderboard">
                <button onClick={() => { setCurrentPage(1); handleExpenses(1); }}>
                    Show all Expenses
                </button>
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
                            </tr>
                        </thead>
                        <tbody>
                            {/* Array Loop karke data table rows me display kiya */}
                            {isPremium && expenses.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.date}</td>
                                    <td>{item.description}</td>
                                    <td>{item.category}</td>
                                    <td>{item.income}</td>
                                    <td>{item.expense}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {tableLoading && <p>Loading...</p>}
                    {isPremium === null && <p>--</p>}
                    {isPremium === false && <p>Please buy subscription</p>}

                    {/* Pagination UX Controls */}
                    {isPremium && expenses.length > 0 && (
                        <div className="pagination-controls" style={{ marginTop: "15px", display: "flex", gap: "10px", alignItems: "center" }}>
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1 || tableLoading}
                            >
                                Previous
                            </button>
                            
                            <span>Page {currentPage} of {totalPages}</span>
                            
                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages || tableLoading}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
