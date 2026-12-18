import axios from "axios";

const API = axios.create({
    baseURL: "https://subscription-control-management-system-i020.onrender.com/api",
    headers: {
        "Content-Type": "application/json",
    },
});

export default API;