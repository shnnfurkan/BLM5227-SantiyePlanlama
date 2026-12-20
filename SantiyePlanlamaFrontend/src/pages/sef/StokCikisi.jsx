import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../api";

function StokCikisi() {

    const [stoklar, setStoklar] = useState([]);
    const [stokId, setStokId] = useState("");
    const [miktar, setMiktar] = useState("");
    const [hata, setHata] = useState("");
    const [mesaj, setMesaj] = useState("");
    const [kaydediliyor, setKaydediliyor] = useState(false);
    const [yukleniyor, setYukleniyor] = useState(true);

    useEffect(() => {
        stoklariGetir();
    }, []);

    async function stoklariGetir() {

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

    const seciliStok = stoklar.find(
        stok => String(stok.stok_id) === stokId
    );

    function temizle() {
        setStokId("");
        setMiktar("");
        setHata("");
        setMesaj("");
    }

    async function stokCikisiYap(e) {

        e.preventDefault();
        setHata("");
        setMesaj("");

        const cikisMiktari = Number(miktar);

        if (!seciliStok) {
            setHata("Malzeme seçiniz.");
            return;
        }

        if (!Number.isInteger(cikisMiktari) || cikisMiktari <= 0) {
            setHata("Miktar sıfırdan büyük bir tam sayı olmalıdır.");
            return;
        }

        if (cikisMiktari > seciliStok.miktar) {
            setHata("Yetersiz stok miktarı.");
            return;
        }

        if (!window.confirm(
            `${seciliStok.malzeme_adi} malzemesinden ${cikisMiktari} ${seciliStok.birim} stok çıkışı yapılsın mı?`
        )) {
            return;
        }

        setKaydediliyor(true);

        try {

            const response = await apiPost("/Stoklar/Cikis", {
                stok_id: Number(stokId),
                miktar: cikisMiktari
            });

            if (response.status === 200) {

                setMesaj(
                    `${response.data.mesaj} Kalan miktar: ${response.data.kalan_miktar} ${seciliStok.birim}`
                );

                setMiktar("");
                await stoklariGetir();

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

            <h3 className="fw-bold mb-1">Stok Çıkışı</h3>

            <p className="text-secondary mb-4">
                Şantiyede kullanılan malzemeleri stoktan düşebilirsiniz.
            </p>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            {mesaj && (
                <div className="alert alert-success">{mesaj}</div>
            )}

            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                    <h5 className="fw-bold mb-4">Yeni Stok Çıkışı</h5>

                    <form onSubmit={stokCikisiYap}>

                        <div className="mb-4">

                            <label className="form-label">Malzeme</label>

                            <select
                                className="form-select"
                                value={stokId}
                                disabled={yukleniyor || kaydediliyor}
                                onChange={(e) => {
                                    setStokId(e.target.value);
                                    setMiktar("");
                                    setHata("");
                                    setMesaj("");
                                }}
                                required
                            >

                                <option value="">
                                    {yukleniyor ? "Yükleniyor..." : "Malzeme seçiniz"}
                                </option>

                                {stoklar.map((stok) => (
                                    <option
                                        key={stok.stok_id}
                                        value={stok.stok_id}
                                        disabled={stok.miktar === 0}
                                    >
                                        {stok.malzeme_adi} — {stok.miktar} {stok.birim}
                                    </option>
                                ))}

                            </select>

                        </div>

                        {seciliStok && (

                            <div className="row g-3 mb-4">

                                <div className="col-md-6">
                                    <div className="bg-light rounded p-3">

                                        <small className="text-secondary">
                                            Mevcut Stok
                                        </small>

                                        <h4 className="fw-bold mb-0 mt-2">
                                            {seciliStok.miktar} {seciliStok.birim}
                                        </h4>

                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="bg-light rounded p-3">

                                        <small className="text-secondary">
                                            Minimum Miktar
                                        </small>

                                        <h4 className="fw-bold mb-0 mt-2">
                                            {seciliStok.minimum_miktar} {seciliStok.birim}
                                        </h4>

                                    </div>
                                </div>

                            </div>
                        )}

                        <div className="mb-4">

                            <label className="form-label">Çıkış Miktarı</label>

                            <div className="input-group">

                                <input
                                    type="number"
                                    className="form-control"
                                    min="1"
                                    max={seciliStok?.miktar}
                                    step="1"
                                    value={miktar}
                                    placeholder="Kullanılan miktarı giriniz"
                                    disabled={!seciliStok || kaydediliyor}
                                    onChange={(e) => setMiktar(e.target.value)}
                                    required
                                />

                                {seciliStok && (
                                    <span className="input-group-text">
                                        {seciliStok.birim}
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
                                disabled={!seciliStok || kaydediliyor || seciliStok.miktar === 0}
                            >

                                <i className="bi bi-box-arrow-up me-2"></i>

                                {kaydediliyor ? "İşlem yapılıyor..." : "Stok Çıkışı Yap"}

                            </button>

                        </div>

                    </form>

                </div>
            </div>

        </div>
    );
}

export default StokCikisi;