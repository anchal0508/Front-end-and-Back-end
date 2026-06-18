import type React from "react";
import { useState } from "react";
import API from "../axiosConfig";

interface ExpenseFormData {
    date: string;
    description: string;
    category: string;
    income: number | "";
    amount: number | "";
    notes: string;
};

const ExpenseManager: React.FC = () => {
    const [message, setMessage] = useState<string>('');
    const [loading, setIsLoading] = useState<boolean>(false);

    const [formData, setFormData] = useState<ExpenseFormData>({
        date: "",
        description: "",
        category: "",
        income: "",
        amount: "",
        notes: ""
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: e.target.type === "number" ? (value === "" ? "" : Number(value)) : value,
        }));
    };
    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        setMessage('');
        setIsLoading(true);
        e.preventDefault();

        if (!formData.amount && !formData.income) {
            setMessage("Please enter (Income/Expense) Amount");
            setIsLoading(false);
            return;


        }
        try {
            const newExpense = {
                date: formData.date,
                description: formData.description,
                category: formData.category,
                income: formData.income || 0,
                amount: formData.amount || 0,
                notes: formData.notes
            };

            const response = await API.post('/expense/addexpense', newExpense);
            if (response.status === 201) {
                setMessage("Expense detals has been added successfully...!");
                setFormData({
                    date: "",
                    description: "",
                    category: "",
                    income: "",
                    amount: "",
                    notes: ""
                });
            }
        } catch (error: any) {
            setMessage(error.response?.data?.error || error.message || "Failed to save transaction.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="page">
            <div className="card">
                <header>
                    <h1>Expense Manager</h1>
                    {message ? (
                        <p style={{ color: message.includes("success") ? "#166534" : "#b91c1c", fontWeight: 500 }}>
                            {message}
                        </p>
                    ) : (
                        <p>Fields are Required marked with (*)</p>
                    )}
                </header>
                <form className="form-field" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="date">Date*</label>
                        <input
                            type="date"
                            name="date"
                            id="date"
                            value={formData.date}
                            onChange={handleChange}
                            autoComplete="date"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description*</label>
                        <input
                            type="text"
                            name="description"
                            id="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            placeholder="    : Detail about the Expense"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="category">Category*</label>
                        <select
                            name="category"
                            id="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                        >
                            <option value="" disabled>----Select----</option>
                            <option value="milk">Milk</option>
                            <option value="salary">Salary</option>
                            <option value="fruits">Fruits</option>
                            <option value="health">Health</option>
                            <option value="education">Education</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="income">Income</label>
                        <input
                            type="text"
                            name="income"
                            id="income"
                            value={formData.income}
                            onChange={handleChange}
                            placeholder="    : Enter Income Amount"
                            min="0"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="amount">Expense</label>
                        <input
                            type="text"
                            name="amount"
                            id="amount"
                            value={formData.amount}
                            onChange={handleChange}
                            placeholder="    : Enter Expense Amount"
                            min="0"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="notes">Notes</label>
                        <input
                            type="text"
                            name="notes"
                            id="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            placeholder="    : Add your Note Here..."
                        />
                    </div>
                    <button type="submit" >
                        {loading ? (<>Loading...</>) : (<>Save Transaction</>)}


                    </button>
                </form>
            </div>
        </div >
    );
}

export default ExpenseManager;