import React, { useEffect, useState } from "react";
import API from "../axiosConfig";

const Dashboard: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>('');
    const [isPremium, setIsPremium] = useState<boolean | null>(null);

    const [expenses, setExpenses] = useState<any[]>([]);
    const [tableLoading, setTableLoading] = useState<boolean>(false);
    const [tableMessage, setTableMessage] = useState<string>('');

    // Pagination States 
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [itemsPerPage, setItemsPerPage] = useState<number>(5);


    useEffect(() => {
        const checkPremium = async () => {
            setLoading(true);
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

    useEffect(() => {
        if (isPremium === true) {
            fetchExpenses(currentPage);
        }
    }, [currentPage, isPremium, itemsPerPage]);



    const handleLimitChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const newLimit = Number(event.target.value);
        setItemsPerPage(newLimit);
        setCurrentPage(1);
    };


    const handleDelete = async (id: string) => {
        const isConfirmed = window.confirm("Are you sure you want to delete this expense?");
        if (!isConfirmed) return;

        try {
            setTableLoading(true);
            const response = await API.delete(`/expense/delete/${id}`);

            if (response.status === 200) {
                fetchExpenses(currentPage);
            }
        } catch (error: any) {
            console.error("Delete failed:", error);
            setTableMessage(error.response?.data?.message || "Failed to delete item.");
            setTableLoading(false);
        }
    };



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

    const fetchExpenses = async (pageNumber: number) => {

        setTableMessage('');

        if (isPremium === false) {
            setTableMessage("Access Denied: Please buy premium membership.");
            return;
        }

        setTableLoading(true);

        try {
            const response = await API.get(`/expense/getall?page=${pageNumber}&limit=${itemsPerPage}`);
            if (response.status === 200) {

                const fetchedExpenses = response.data.data || [];
                const backendTotalPages = response.data.pagination?.totalPages || 1;

                if (fetchedExpenses.length === 0 && pageNumber > 1 && pageNumber > backendTotalPages) {
                    setCurrentPage(backendTotalPages); // यह स्टेट अपडेट होकर useEffect को दोबारा ट्रिगर कर देगा
                    return;
                }

                setExpenses(response.data.data || []);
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

    // when ever we click on Show All Expenses button: will show expenses from start...
    const handleExpensesClick = () => {
        if (isPremium !== true) {
            setTableMessage("Please buy premium subscription to view expenses.");
            return;
        }

        if (currentPage === 1) {
            fetchExpenses(1);
        } else {
            setCurrentPage(1);
        }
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

                {/* Show button if data is not loaded */}

                {expenses.length === 0 && (
                    <button onClick={handleExpensesClick} disabled={tableLoading}>
                        {tableLoading ? "Loading..." : "Show my Expenses"}
                    </button>
                )}

                <div>{tableMessage}</div>
                <div className="form-field">
                    <label htmlFor="itemsOnPage">Select Items per Page</label>
                    <select name="itemsOnPage" id="itemsOnPage" value={itemsPerPage} onChange={handleLimitChange}>
                        <option value="5">5</option>
                        <option value="10">10</option>
                        <option value="15">15</option>
                        <option value="20">20</option>
                    </select>


                </div>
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
                                <th>Notes</th>
                                <th>Actions</th> 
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
                                    <td>{item.notes}</td>
                                    <td> 
                                        <button
                                            className="delete-btn"
                                            onClick={() => handleDelete(item.id)}
                                            disabled={tableLoading}
                                            style={{
                                                backgroundColor: '#dc2626',
                                                color: 'white',
                                                border: 'none',
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {tableLoading && <p>Loading...</p>}
                    {(isPremium === null) && !tableLoading && <p>--</p>}
                    {(isPremium === false) && !tableLoading && <p style={{ color: '#b91c1c' }}>Please buy subscription</p>}

                    {/*  Pagination UI Controls */}
                    {isPremium === true && expenses.length > 0 && (
                        <div className="pagination-controls" >
                            <button
                                disabled={currentPage === 1 || tableLoading}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                                className="np-btn"
                            >
                                Previous
                            </button>

                            <span>
                                Page <strong>{currentPage}</strong> of {totalPages}
                            </span>

                            <button
                                disabled={currentPage === totalPages || tableLoading}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                                className="np-btn"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

export default Dashboard;
