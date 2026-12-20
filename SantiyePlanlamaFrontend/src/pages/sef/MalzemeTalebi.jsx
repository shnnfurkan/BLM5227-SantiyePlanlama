import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../api";

function MalzemeTalebi() {

    const [malzemeler, setMalzemeler] = useState([]);
    const [malzemeId, setMalzemeId] = useState("");
    const [miktar, setMiktar] = useState("");
    const [hata, setHata] = useState("");
    const [mesaj, setMesaj] = useState("");
    const [yukleniyor, setYukleniyor] = useState(true);
    const [kaydediliyor, setKaydediliyor] = useState(false);

    useEffect(() => {

        async function malzemeleriGetir() {
            try {
                const response = await apiGet("/Malzemeler/Listele");

                if (response.status === 200) {
                    setMalzemeler(response.data);
                } else {
                    setHata(response.data?.mesaj || "Bir hata oluştu.");
                }

            } catch (error) {
                setHata("Sunucuya bağlanılamadı.");
            } finally {
                setYukleniyor(false);
            }
        }

        malzemeleriGetir();

    }, []);

    const seciliMalzeme = malzemeler.find(
        malzeme => String(malzeme.malzeme_id) === malzemeId
    );

    function temizle() {
        setMalzemeId("");
        setMiktar("");
        setHata("");
        setMesaj("");
    }

    async function talepOlustur(e) {

        e.preventDefault();
        setHata("");
        setMesaj("");

        const talepMiktari = Number(miktar);

        if (!seciliMalzeme) {
            setHata("Malzeme seçiniz.");
            return;
        }

        if (!Number.isInteger(talepMiktari) || talepMiktari <= 0) {
            setHata("Geçerli bir talep miktarı giriniz.");
            return;
        }

        setKaydediliyor(true);

        try {

            const response = await apiPost("/MalzemeTalepleri/Olustur", {
                malzeme_id: Number(malzemeId),
                miktar: talepMiktari
            });

            if (response.status === 200) {

                setMesaj(response.data.mesaj);

                setMalzemeId("");
                setMiktar("");

            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        } finally {
            setKaydediliyor(false);
        }
    }

    return (
        <div>

            <h3 className="fw-bold mb-1">Malzeme Talebi</h3>

            <p className="text-secondary mb-4">
                Şantiyeniz için yeni malzeme talebi oluşturun.
            </p>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            {mesaj && (
                <div className="alert alert-success">{mesaj}</div>
            )}

            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                    <h5 className="fw-bold mb-4">Yeni Malzeme Talebi</h5>

                    <form onSubmit={talepOlustur}>

                        <div className="mb-4">

                            <label className="form-label">Malzeme</label>

                            <select
                                className="form-select"
                                value={malzemeId}
                                disabled={yukleniyor || kaydediliyor}
                                onChange={(e) => {
                                    setMalzemeId(e.target.value);
                                    setMiktar("");
                                    setHata("");
                                    setMesaj("");
                                }}
                                required
                            >

                                <option value="">
                                    {yukleniyor ? "Yükleniyor..." : "Malzeme seçiniz"}
                                </option>

                                {malzemeler.map((malzeme) => (
                                    <option
                                        key={malzeme.malzeme_id}
                                        value={malzeme.malzeme_id}
                                    >
                                        {malzeme.malzeme_adi}
                                    </option>
                                ))}

                            </select>

                        </div>

                        {seciliMalzeme && (

                            <div className="row g-3 mb-4">

                                <div className="col-md-6">
                                    <div className="bg-light rounded p-3">

                                        <small className="text-secondary">
                                            Kategori
                                        </small>

                                        <h6 className="fw-bold mt-2 mb-0">
                                            {seciliMalzeme.kategori}
                                        </h6>

                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="bg-light rounded p-3">

                                        <small className="text-secondary">
                                            Birim
                                        </small>

                                        <h6 className="fw-bold mt-2 mb-0">
                                            {seciliMalzeme.birim}
                                        </h6>

                                    </div>
                                </div>

                            </div>
                        )}

                        <div className="mb-4">

                            <label className="form-label">Talep Miktarı</label>

                            <div className="input-group">

                                <input
                                    type="number"
                                    className="form-control"
                                    min="1"
                                    max="2147483647"
                                    step="1"
                                    value={miktar}
                                    placeholder="Talep miktarını giriniz"
                                    disabled={!seciliMalzeme || kaydediliyor}
                                    onChange={(e) => setMiktar(e.target.value)}
                                    required
                                />

                                {seciliMalzeme && (
                                    <span className="input-group-text">
                                        {seciliMalzeme.birim}
                                    </span>
                                )}

                            </div>

                        </div>

                        <hr />

                        <div className="d-flex justify-content-end gap-2">

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                disabled={kaydediliyor}
                                onClick={temizle}
                            >
                                Temizle
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={!seciliMalzeme || kaydediliyor}
                            >

                                <i className="bi bi-send me-2"></i>

                                {kaydediliyor ? "Gönderiliyor..." : "Talep Oluştur"}

                            </button>

                        </div>

                    </form>

                </div>
            </div>

        </div>
    );
}

export default MalzemeTalebi;