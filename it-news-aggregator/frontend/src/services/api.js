import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api', //baseURL: 'http://192.168.1.105:5000/api',
    // headers: {
    //     'Content-Type': 'application/json',
    // },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            // Опціонально: можна автоматично редиректити на сторінку логіну
            // window.location.href = '/login'; 
        }
        return Promise.reject(error);
    }
);

export default api;