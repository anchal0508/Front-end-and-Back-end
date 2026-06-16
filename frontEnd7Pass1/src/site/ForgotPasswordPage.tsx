import type React from "react";
import { useState } from "react";
import API from "../axiosConfig";



const ForgotPasswordPage: React.FC = () => {
    const [email, setEmail] = useState<string>('');
    const [message, setMessage] = useState<string>('');






    const handleformSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!email) {
            setMessage('Email is required');
        }
        try {
            const response = await API.post('/password/forgotReq', { email });
            if (response.status === 200) {
                setMessage('Password reset link has been sent Successfully...!');
            }

        } catch (error: any) {
            setMessage(error.response?.data?.message);
        }

    }




    return (
        <div className="page">
            <div className="card">
                <form className="form-field" onSubmit={handleformSubmit}>
                    <header>
                        <h1>Forgot Password</h1>
                        {message ?
                            (
                                <p>{message}</p>
                            ) : (
                                <p>Enter your email</p>
                            )
                        }
                    </header>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            name="email"
                            id="email"
                            required
                            value={email}
                            placeholder="   : 555@xyz.com"
                            autoComplete="email"
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <button type="submit">Forgot Password</button>
                </form>
            </div>
        </div>
    );

};





export default ForgotPasswordPage;