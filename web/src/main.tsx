import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import axios from 'axios';

// ✅ Global Axios Config
// Same address the page was opened from, so it also works from a phone.
// Vite forwards /api to the backend (see vite.config.ts). Set VITE_API_URL if the API is hosted elsewhere.
axios.defaults.baseURL = import.meta.env.VITE_API_URL || '/api';
const token = localStorage.getItem('token');
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

createRoot(document.getElementById("root")!).render(<App />);
  