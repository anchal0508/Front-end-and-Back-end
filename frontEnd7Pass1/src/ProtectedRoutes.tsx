import type React from "react";
import { useEffect, useState } from "react";
import API from "./axiosConfig";
import { Navigate, Outlet } from "react-router-dom";


const ProtectedRoutes: React.FC = () => {
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

    useEffect(() => {
        const verifySession = async () => {
            try {
                const response = await API.get('/users/me');
                if (response.status === 200) {
                    setIsAuthenticated(true);
                }
            } catch (error) {
                setIsAuthenticated(false);
            } finally {
                setIsLoading(false);
            }
        }
        verifySession();
    }, [])

    if (isLoading) {
        return <div className="loading">Loading...</div>
    }

    if (!isAuthenticated) {
        return <Navigate to='/login' replace={true} />
    }

    return <Outlet />
}


export default ProtectedRoutes;