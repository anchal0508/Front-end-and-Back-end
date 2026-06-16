import type React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../axiosConfig";


const Login: React.FC = () => {
    const [message, setMessage] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');

    const navigate = useNavigate();

    const handleFormSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const loginUser = {
            email,
            password
        };


        try {
            const response = await API.post('/users/login', loginUser);
            if (response.status === 200) {
                navigate('/dashboard');
            }

        } catch (error: any) {
            setMessage(error.response?.data?.message);
        }


    };
    return (
        <div className="page">
            <div className="card">
                <header>
                    <h1>Welcome Back</h1>
                    {message ?
                        (<>
                            <p>{message}</p>
                        </>) : (<>
                            <p>Please fill all fields</p>
                        </>)
                    }
                </header>
                <form className="form-field" onSubmit={handleFormSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            name="email"
                            id="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="   : 555@xyz.com"
                            autoComplete="email"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            name="password"
                            id="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="   : Password"
                            autoComplete="password"
                        />
                    </div>
                    <button type="submit">LogIn</button>
                </form>
                <Link to='/forgotpassword'>Forgot Password</Link>
            </div>
        </div>
    );
};


export default Login;