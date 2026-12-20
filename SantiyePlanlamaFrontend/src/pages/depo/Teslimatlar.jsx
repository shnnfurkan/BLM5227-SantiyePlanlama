import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../api";

function Teslimatlar() {

    const [teslimatlar, setTeslimatlar] = useState([]);
    const [arama, setArama] = useState("");
    const [durum, setDurum] = useState("");
    const [mesaj, setMesaj] = useState("");
    const [hata, setHata] = useState("");
    const [yukleniyor, setYukleniyor] = useState(true);
    const [islemYapiliyor, setIslemYapiliyor] = useState(false);

    async function teslimatlariGetir() {

        try {

            const response = await apiGet("/Depo/Listele");

            if (response.status === 200) {
                setTeslimatlar(response.data);
            } else {
                setHata(response.data?.mesaj || "Teslimatlar alınamadı.");
            }

        } catch {
            setHata("Sunucuya bağlantı kurulamadı.");
        } finally {
            setYukleniyor(false);
        }

    }

    useEffect(() => {
        teslimatlariGetir();
    }, []);

    async function teslimatGuncelle(talep_id, islem) {

        setMesaj("");
        setHata("");
        setIslemYapiliyor(true);

        try {

            const response = await apiPost(`/Depo/${islem}`, {
                talep_id: talep_id
            });

            if (response.status === 200) {

                setMesaj(response.data.mesaj);

                await teslimatlariGetir();

            } else {

                setHata(response.data?.mesaj || "İşlem başarısız.");

            }

        } catch {
            setHata("Sunucuya bağlantı kurulamadı.");
        } finally {
            setIslemYapiliyor(false);
        }

    }

    const filtrelenenTeslimatlar = teslimatlar.filter((teslimat) => {

        const aramaUyumlu =
            teslimat.malzeme_adi.toLowerCase()
                .includes(arama.toLowerCase());

        const durumUyumlu =
            durum === "" || teslimat.durum === durum;

        return aramaUyumlu && durumUyumlu;

    });

    const durumRenkleri = {
        "Teslimat Bekliyor": "warning",
        "Teslim Edildi": "success",
        "Teslim Edilemedi": "danger"
    };

    return (

        <div>

            <h3 className="fw-bold mb-1">Teslimatlar</h3>

            <p className="text-secondary mb-4">
                Onaylanan malzeme taleplerinin teslimat işlemleri
            </p>

            {mesaj && (
                <div className="alert alert-success">{mesaj}</div>
            )}

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            <div className="card shadow-sm border-0">

                <div className="card-body p-4">

                    <h5 className="fw-bold mb-4">Teslimat Listesi</h5>

                    <div className="row g-3 mb-4">

                        <div className="col-md-8">

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Malzeme ara..."
                                value={arama}
                                onChange={(e) => setArama(e.target.value)}
                            />

                        </div>

                        <div className="col-md-4">

                            <select
                                className="form-select"
                                value={durum}
                                onChange={(e) => setDurum(e.target.value)}
                            >

                                <option value="">Tüm Durumlar</option>

                                <option value="Teslimat Bekliyor">
                                    Teslimat Bekliyor
                                </option>

                                <option value="Teslim Edildi">
                                    Teslim Edildi
                                </option>

                                <option value="Teslim Edilemedi">
                                    Teslim Edilemedi
                                </option>

                            </select>

                        </div>

                    </div>

                    {yukleniyor ? (

                        <p className="text-secondary">Yükleniyor...</p>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle">

                                <thead className="table-light">

                                    <tr>
                                        <th>Şantiye</th>
                                        <th>Malzeme</th>
                                        <th>Miktar</th>
                                        <th>Birim</th>
                                        <th>Tarih</th>
                                        <th>Durum</th>
                                        <th>İşlemler</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filtrelenenTeslimatlar.map((teslimat) => (

                                        <tr key={teslimat.talep_id}>

                                            <td>{teslimat.santiye_adi}</td>
                                            <td>{teslimat.malzeme_adi}</td>
                                            <td>{teslimat.miktar}</td>
                                            <td>{teslimat.birim}</td>
                                            <td>{teslimat.tarih}</td>

                                            <td>

                                                <span className={`badge bg-${durumRenkleri[teslimat.durum]}`}>

                                                    {teslimat.durum}

                                                </span>

                                            </td>

                                            <td>

                                                {teslimat.durum === "Teslimat Bekliyor" ? (

                                                    <div className="d-flex gap-2">

                                                        <button
                                                            className="btn btn-success btn-sm"
                                                            disabled={islemYapiliyor}
                                                            onClick={() => teslimatGuncelle(
                                                                teslimat.talep_id,
                                                                "TeslimEt"
                                                            )}
                                                        >
                                                            Teslim Edildi
                                                        </button>

                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            disabled={islemYapiliyor}
                                                            onClick={() => teslimatGuncelle(
                                                                teslimat.talep_id,
                                                                "TeslimEdilemedi"
                                                            )}
                                                        >
                                                            Teslim Edilemedi
                                                        </button>

                                                    </div>

                                                ) : "-"}

                                            </td>

                                        </tr>

                                    ))}

                                    {filtrelenenTeslimatlar.length === 0 && (

                                        <tr>

                                            <td colSpan="7" className="text-center text-secondary">
                                                Teslimat bulunamadı.
                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                    <small className="text-secondary">
                        Toplam {filtrelenenTeslimatlar.length} teslimat
                    </small>

                </div>

            </div>

        </div>

    );

}

export default Teslimatlar;