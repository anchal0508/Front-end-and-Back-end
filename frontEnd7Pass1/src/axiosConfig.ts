import axios from "axios";


const API = axios.create({
    baseURL: 'http://localhost:3000/api',
    timeout: 10000,
    withCredentials: true
});



API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            console.log(error.response?.data?.message || "Unable to authenticate though axios configuration");
        }
        return Promise.reject(error);
    }
)



export default API;