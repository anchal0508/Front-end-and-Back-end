import type React from "react";
import { useState } from "react";
import API from "../axiosConfig";
import { useNavigate } from "react-router-dom";


const SignUp: React.FC = () => {
    const [message, setMessage] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [name, setName] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirmPass, setConfirmPass] = useState<string>('');

    const navigate = useNavigate();

    const handleFormSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (password !== confirmPass) {
            setMessage("Both Passwords should be same..:Please try again");
            return;
        }

        const newUser = {
            name,
            email,
            password
        };


        try {
            const response = await API.post('/users/addUser', newUser);
            if (response.status === 201) {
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
                    <h1>Join Us Today</h1>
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
                        <label htmlFor="name">Name</label>
                        <input
                            type="text"
                            name="name"
                            id="name"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="   : Ram ji"
                            autoComplete="name"
                        />
                    </div>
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
                    <div className="form-group">
                        <label htmlFor="confirmPass">Confirm Password</label>
                        <input
                            type="password"
                            name="confirmPass"
                            id="confirmPass"
                            required
                            value={confirmPass}
                            onChange={(e) => setConfirmPass(e.target.value)}
                            placeholder="   : Confirm Password"
                            autoComplete="confirmPass"
                        />
                    </div>
                    <button type="submit">SignUp</button>
                </form>
            </div>
        </div>
    );
};


export default SignUp;