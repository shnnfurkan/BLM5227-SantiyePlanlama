import { useEffect, useState } from "react";
import { apiGet } from "../../api";

function AdminDashboard() {

    const [ozet, setOzet] = useState(null);
    const [hata, setHata] = useState("");

    useEffect(() => {

        async function verileriGetir() {
            try {
                const response = await apiGet("/Dashboard/AdminOzet");

                if (response.status === 200) {
                    setOzet(response.data);
                } else {
                    setHata(response.data?.mesaj || "Bir hata oluştu.");
                }

            } catch (error) {
                setHata("Sunucuya bağlanılamadı.");
            }
        }

        verileriGetir();

    }, []);

    const kartlar = [
        {
            baslik: "Toplam Şantiye",
            deger: ozet?.toplam_santiye,
            ikon: "bi-buildings",
            renk: "primary"
        },
        {
            baslik: "Şantiye Şefleri",
            deger: ozet?.toplam_sef,
            ikon: "bi-people",
            renk: "primary"
        },
        {
            baslik: "Toplam Malzeme",
            deger: ozet?.toplam_malzeme,
            ikon: "bi-box-seam",
            renk: "info"
        },
        {
            baslik: "Bekleyen Talepler",
            deger: ozet?.bekleyen_talep,
            ikon: "bi-clock",
            renk: "warning"
        },
        {
            baslik: "Teslimat Bekleyenler",
            deger: ozet?.teslimat_bekleyen_talep,
            ikon: "bi-truck",
            renk: "info"
        },
        {
            baslik: "Teslim Edilenler",
            deger: ozet?.teslim_edilen_talep,
            ikon: "bi-check-circle",
            renk: "success"
        },
        {
            baslik: "Teslim Edilemeyenler",
            deger: ozet?.teslim_edilemeyen_talep,
            ikon: "bi-x-circle",
            renk: "danger"
        },
        {
            baslik: "Reddedilen Talepler",
            deger: ozet?.reddedilen_talep,
            ikon: "bi-x-circle",
            renk: "danger"
        }
    ];

    return (
        <div>

            <h3 className="fw-bold mb-1">Dashboard</h3>
            <p className="text-secondary mb-4">Sistemin genel durumu</p>

            {hata && (
                <div className="alert alert-danger">
                    {hata}
                </div>
            )}

            {!ozet && !hata && <p>Yükleniyor...</p>}

            {ozet && (
                <div className="row g-4">

                    {kartlar.map((kart) => (
                        <div className="col-12 col-md-6 col-xl-4" key={kart.baslik}>

                            <div className="card dashboard-kart shadow-sm border-0">

                                <div className="card-body p-4">

                                    <div className="d-flex justify-content-between align-items-center">

                                        <div>
                                            <p className="text-secondary mb-2">
                                                {kart.baslik}
                                            </p>

                                            <h2 className="fw-bold mb-0">
                                                {kart.deger}
                                            </h2>
                                        </div>

                                        <div className={`dashboard-ikon bg-${kart.renk}-subtle text-${kart.renk}`}>
                                            <i className={`bi ${kart.ikon}`}></i>
                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default AdminDashboard;