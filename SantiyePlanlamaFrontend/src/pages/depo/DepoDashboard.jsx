import { useEffect, useState } from "react";
import { apiGet } from "../../api";

function DepoDashboard() {

    const [ozet, setOzet] = useState(null);
    const [hata, setHata] = useState("");
    const [yukleniyor, setYukleniyor] = useState(true);

    useEffect(() => {

        async function verileriGetir() {

            try {

                const response = await apiGet("/Depo/Ozet");

                if (response.status === 200) {
                    setOzet(response.data);
                } else {
                    setHata(response.data?.mesaj || "Veriler alınamadı.");
                }

            } catch {
                setHata("Sunucuya bağlantı kurulamadı.");
            } finally {
                setYukleniyor(false);
            }

        }

        verileriGetir();

    }, []);

    const kartlar = [
        {
            baslik: "Toplam Teslimat",
            deger: ozet?.toplam_teslimat,
            ikon: "bi-truck",
            renk: "primary"
        },
        {
            baslik: "Bekleyen Teslimatlar",
            deger: ozet?.bekleyen_teslimat,
            ikon: "bi-clock",
            renk: "warning"
        },
        {
            baslik: "Teslim Edilenler",
            deger: ozet?.teslim_edilen,
            ikon: "bi-check-circle",
            renk: "success"
        },
        {
            baslik: "Teslim Edilemeyenler",
            deger: ozet?.teslim_edilemeyen,
            ikon: "bi-x-circle",
            renk: "danger"
        }
    ];

    return (

        <div>

            <h3 className="fw-bold mb-1">Dashboard</h3>

            <p className="text-secondary mb-4">
                Teslimatların genel durumu
            </p>

            {yukleniyor && (
                <p className="text-secondary">Yükleniyor...</p>
            )}

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            {ozet && (

                <div className="row g-4">

                    {kartlar.map((kart) => (

                        <div
                            className="col-12 col-md-6 col-xl-3"
                            key={kart.baslik}
                        >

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

export default DepoDashboard;