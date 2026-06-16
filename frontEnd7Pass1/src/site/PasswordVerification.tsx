import type React from "react";
import { useEffect, useState } from "react";
import API from "../axiosConfig";
import { useParams } from "react-router-dom";




const PasswordVerification: React.FC = () => {
    const [newPassword, setNewPassword] = useState<string>('');
    const [confirmPass, setConfirmPass] = useState<string>('');
    const [message, setMessage] = useState<string>('');


    const [linkValidation, setLinkValidation] = useState<boolean | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const { id } = useParams<{ id: string }>();

    useEffect(() => {
        if (!id) {
            setLinkValidation(false);
            setIsLoading(false);
            return;
        }

        const verifyLink = async () => {
            try {
                const response = await API.get(`/password/passwordverification/${id}`);
                console.log(response);
                if (response.status === 200) {
                    setLinkValidation(true);
                    setMessage(response.data?.message);

                }
            } catch (error: any) {
                setMessage(error.response?.data?.message);
                setLinkValidation(false);
            } finally {
                setIsLoading(false);
            }
        };

        verifyLink();
    }, [id]);

    if (isLoading) {
        return <div className="loading">Loading...</div>
    }

    const handleFormSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (newPassword !== confirmPass) {
            setMessage("Both passwords should be same.. Please check and try again...");
            return;
        }

        try {
            const response = await API.post(`/password/updatepassword/${id}`, { newPassword });
            if (response.status === 200) {
                setMessage(response.data.message || "Password Has been Updated successfully... Front");
            }
        } catch (error: any) {
            if (error.response && error.response.data.message) {
                setMessage(error.response?.data?.message);
            }
        }
    }


    return (
        <div className="page">
            <div className="card">
                {linkValidation ?
                    (<>
                        <header>
                            <h1>Enter New Password</h1>
                            {message ?
                                (
                                    <p>{message}</p>
                                ) : (
                                    <p>Enter your password</p>
                                )}
                        </header>
                        <form className="form-field" onSubmit={handleFormSubmit}>
                            <div className="form-group">
                                <label htmlFor="newPassword">Password</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    id="newPassword"
                                    required
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="    : Password"
                                />
                            </div>


                            <div className="form-group">
                                <label htmlFor="confirmPass">Re-Enter Password</label>
                                <input
                                    type="password"
                                    name="confirmPass"
                                    id="confirmPass"
                                    required
                                    value={confirmPass}
                                    onChange={(e) => setConfirmPass(e.target.value)}
                                    placeholder="    : Confirm Password"
                                />
                            </div>

                            <button type="submit">Reset your Password</button>
                        </form></>) : (
                        <p>Link is not valid or Expired</p>
                    )}
            </div>
        </div>
    );
}


export default PasswordVerification;