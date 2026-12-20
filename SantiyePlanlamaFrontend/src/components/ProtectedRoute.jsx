import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { apiGet } from "../api";
import CikisButonu from "./CikisButonu";

function ProtectedRoute({ rol }) {

    const token = localStorage.getItem("token");

    const [kullanici, setKullanici] = useState(null);
    const [yukleniyor, setYukleniyor] = useState(true);
    const [hata, setHata] = useState("");

    const panelAdresleri = {
        Admin: "/admin",
        Sef: "/sef",
        Depo: "/depo"
    };

    useEffect(() => {

        async function kullaniciGetir() {
            try {
                const response = await apiGet("/Security/Me");

                if (response.status === 200) {
                    setKullanici(response.data.kullanici);
                } else if (response.status === 401) {
                    localStorage.removeItem("token");
                } else {
                    setHata(response.data?.mesaj || "Bir hata oluştu.");
                }

            } catch (error) {
                setHata("Sunucuya bağlanılamadı.");
            } finally {
                setYukleniyor(false);
            }
        }

        if (token) {
            kullaniciGetir();
        }

    }, [token]);

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (yukleniyor) {
        return <p>Yükleniyor...</p>;
    }

    if (hata) {
        return <p>{hata}</p>;
    }

    if (!kullanici) {
        return <Navigate to="/login" replace />;
    }

    if (kullanici.rol !== rol) {
        return <Navigate
            to={panelAdresleri[kullanici.rol]}
            replace
        />;
    }

    if (kullanici.rol === "Sef" && kullanici.santiye_id == null) {
        return (
            <div className="auth-sayfa">
                <div className="card auth-kutu p-5 text-center">

                    <h4>Şantiye Ataması Bekleniyor</h4>

                    <p>Henüz bir şantiyeye atanmadınız.</p>

                    <CikisButonu />

                </div>
            </div>
        );
    }

    return <Outlet context={kullanici} />;
}

export default ProtectedRoute;