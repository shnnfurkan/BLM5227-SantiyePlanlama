import { useEffect, useState } from "react";
import { apiGet } from "../../api";

function SefDashboard() {

    const [ozet, setOzet] = useState(null);
    const [hata, setHata] = useState("");

    useEffect(() => {

        async function verileriGetir() {
            try {
                const response = await apiGet("/Dashboard/SefOzet");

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
            baslik: "Stoktaki Malzeme Çeşidi",
            deger: ozet?.toplam_stok,
            ikon: "bi-box-seam",
            renk: "primary"
        },
        {
            baslik: "Kritik Stok",
            deger: ozet?.kritik_stok,
            ikon: "bi-exclamation-triangle",
            renk: "danger"
        },
        {
            baslik: "Yeterli Stok",
            deger: ozet?.yeterli_stok,
            ikon: "bi-check-circle",
            renk: "success"
        },
        {
            baslik: "Bekleyen Taleplerim",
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
            baslik: "Reddedilen Taleplerim",
            deger: ozet?.reddedilen_talep,
            ikon: "bi-x-circle",
            renk: "danger"
        }
    ];

    return (
        <div>

            <h3 className="fw-bold mb-1">Dashboard</h3>

            <p className="text-secondary mb-4">
                Şantiyenizin genel durumu
            </p>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            {!ozet && !hata && <p>Yükleniyor...</p>}

            {ozet && (
                <>
                    <div className="card border-0 shadow-sm mb-4">

                        <div className="card-body d-flex align-items-center gap-3">

                            <i className="bi bi-buildings fs-3"></i>

                            <div>

                                <small className="text-secondary">
                                    Atandığınız Şantiye
                                </small>

                                <h5 className="fw-bold mb-0">
                                    {ozet.santiye_adi}
                                </h5>

                            </div>

                        </div>

                    </div>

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
                </>
            )}

        </div>
    );
}

export default SefDashboard;