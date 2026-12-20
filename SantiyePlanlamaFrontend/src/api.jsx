import axios from "axios";

export async function apiGet(adres) {
    const token = localStorage.getItem("token");

    const response = await axios.get(`/api${adres}`, {
        headers: {
            Authorization: `Bearer ${token}`
        },
        validateStatus: () => true
    });

    return response;
}

export async function apiPost(adres, veriler = {}) {
    const token = localStorage.getItem("token");

    const response = await axios.post(`/api${adres}`, veriler, {
        headers: token ? {
            Authorization: `Bearer ${token}`
        } : {},
        validateStatus: () => true
    });

    return response;
}