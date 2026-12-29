import axios from 'axios';

const { VITE_API_DEV_URL, MODE } = import.meta.env;

const axiosInstance = axios.create({
  baseURL: MODE === 'development' ? VITE_API_DEV_URL : `${window.location.origin}/api`,
  withCredentials: true,
});

export default axiosInstance;
