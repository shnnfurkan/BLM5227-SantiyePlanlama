import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../api";

function Stoklarim() {

    const [stoklar, setStoklar] = useState([]);
    const [arama, setArama] = useState("");
    const [durum, setDurum] = useState("");
    const [seciliStok, setSeciliStok] = useState(null);
    const [minimumMiktar, setMinimumMiktar] = useState("");
    const [hata, setHata] = useState("");
    const [mesaj, setMesaj] = useState("");
    const [kaydediliyor, setKaydediliyor] = useState(false);
    const [yukleniyor, setYukleniyor] = useState(true);

    useEffect(() => {
        listele();
    }, []);

    async function listele() {

        try {
            const response = await apiGet("/Stoklar/Stoklarim");

            if (response.status === 200) {
                setStoklar(response.data);
            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        } finally {
            setYukleniyor(false);
        }
    }

    function formAc(stok) {

        setHata("");
        setMesaj("");
        setSeciliStok(stok);
        setMinimumMiktar(stok.minimum_miktar);
    }

    async function minimumGuncelle(e) {

        e.preventDefault();
        setHata("");
        setMesaj("");

        const miktar = Number(minimumMiktar);

        if (minimumMiktar === "" || !Number.isInteger(miktar) || miktar < 0) {
            setHata("Geçerli bir minimum miktar giriniz.");
            return;
        }

        setKaydediliyor(true);

        try {

            const response = await apiPost("/Stoklar/MinimumGuncelle", {
                stok_id: seciliStok.stok_id,
                minimum_miktar: miktar
            });

            if (response.status === 200) {
                setMesaj(response.data.mesaj);
                setSeciliStok(null);
                await listele();
            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        } finally {
            setKaydediliyor(false);
        }
    }

    const filtrelenen = stoklar.filter((stok) => {

        const aramaUyumlu =
            `${stok.malzeme_adi} ${stok.kategori}`
                .toLocaleLowerCase("tr")
                .includes(arama.toLocaleLowerCase("tr"));

        const durumUyumlu =
            durum === "" || stok.durum === durum;

        return aramaUyumlu && durumUyumlu;
    });

    return (
        <div>

            <h3 className="fw-bold mb-1">Stoklarım</h3>

            <p className="text-secondary mb-4">
                Şantiyenize ait mevcut stoklar
            </p>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            {mesaj && (
                <div className="alert alert-success">{mesaj}</div>
            )}

            {seciliStok && (

                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body p-4">

                        <h5 className="fw-bold mb-3">
                            Minimum Stok Miktarını Güncelle
                        </h5>

                        <p className="text-secondary">
                            {seciliStok.malzeme_adi}
                            {" — Mevcut miktar: "}
                            {seciliStok.miktar} {seciliStok.birim}
                        </p>

                        <form onSubmit={minimumGuncelle}>

                            <div className="row">

                                <div className="col-md-6">

                                    <label className="form-label">
                                        Minimum Miktar
                                    </label>

                                    <div className="input-group">

                                        <input
                                            type="number"
                                            className="form-control"
                                            min="0"
                                            max="2147483647"
                                            step="1"
                                            value={minimumMiktar}
                                            onChange={(e) => setMinimumMiktar(e.target.value)}
                                            required
                                        />

                                        <span className="input-group-text">
                                            {seciliStok.birim}
                                        </span>

                                    </div>

                                </div>

                            </div>

                            <div className="d-flex justify-content-end gap-2 mt-4">

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    disabled={kaydediliyor}
                                    onClick={() => setSeciliStok(null)}
                                >
                                    Vazgeç
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={kaydediliyor}
                                >
                                    {kaydediliyor ? "Kaydediliyor..." : "Kaydet"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                    <h5 className="fw-bold mb-4">Stok Listesi</h5>

                    <div className="row g-3 mb-4">

                        <div className="col-md-8">

                            <input
                                className="form-control"
                                placeholder="Malzeme veya kategori ara..."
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
                                <option value="Kritik">Kritik</option>
                                <option value="Yeterli">Yeterli</option>

                            </select>

                        </div>

                    </div>

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>Malzeme</th>
                                    <th>Kategori</th>
                                    <th>Mevcut Miktar</th>
                                    <th>Minimum Miktar</th>
                                    <th>Birim</th>
                                    <th>Durum</th>
                                    <th>İşlemler</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrelenen.map((stok) => (
                                    <tr key={stok.stok_id}>

                                        <td>{stok.malzeme_adi}</td>
                                        <td>{stok.kategori}</td>

                                        <td className="fw-semibold">
                                            {stok.miktar}
                                        </td>

                                        <td>{stok.minimum_miktar}</td>
                                        <td>{stok.birim}</td>

                                        <td>

                                            <span className={
                                                stok.durum === "Kritik"
                                                    ? "badge text-bg-danger"
                                                    : "badge text-bg-success"
                                            }>
                                                {stok.durum}
                                            </span>

                                        </td>

                                        <td>

                                            <button
                                                className="btn btn-sm btn-outline-primary"
                                                title="Minimum miktarı düzenle"
                                                disabled={kaydediliyor}
                                                onClick={() => formAc(stok)}
                                            >
                                                <i className="bi bi-pencil"></i>
                                            </button>

                                        </td>

                                    </tr>
                                ))}

                                {filtrelenen.length === 0 && (
                                    <tr>
                                        <td colSpan="7"
                                            className="text-center text-secondary py-4">

                                            {yukleniyor
                                                ? "Yükleniyor..."
                                                : "Stok bulunamadı."}

                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                    <small className="text-secondary">
                        Toplam {filtrelenen.length} stok kaydı
                    </small>

                </div>
            </div>

        </div>
    );
}

export default Stoklarim;