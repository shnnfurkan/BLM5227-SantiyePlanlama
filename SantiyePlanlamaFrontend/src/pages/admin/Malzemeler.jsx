import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../api";

const bosForm = {
    malzeme_id: null,
    malzeme_adi: "",
    kategori: "",
    birim: ""
};

function Malzemeler() {

    const [malzemeler, setMalzemeler] = useState([]);
    const [form, setForm] = useState(null);
    const [arama, setArama] = useState("");
    const [hata, setHata] = useState("");
    const [mesaj, setMesaj] = useState("");
    const [kaydediliyor, setKaydediliyor] = useState(false);

    const duzenleme = form?.malzeme_id != null;

    useEffect(() => {
        listele();
    }, []);

    async function listele() {

        try {
            const response = await apiGet("/Malzemeler/Listele");

            if (response.status === 200) {
                setMalzemeler(response.data);
            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        }
    }

    function formAc(malzeme = null) {

        setHata("");
        setMesaj("");

        if (malzeme) {
            setForm({
                malzeme_id: malzeme.malzeme_id,
                malzeme_adi: malzeme.malzeme_adi,
                kategori: malzeme.kategori,
                birim: malzeme.birim
            });
        } else {
            setForm({ ...bosForm });
        }
    }

    function formDegistir(e) {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function kaydet(e) {

        e.preventDefault();
        setHata("");
        setMesaj("");
        setKaydediliyor(true);

        try {

            const adres = duzenleme
                ? "/Malzemeler/Guncelle"
                : "/Malzemeler/Ekle";

            const veriler = { ...form };

            if (!duzenleme) {
                delete veriler.malzeme_id;
            }

            const response = await apiPost(adres, veriler);

            if (response.status === 200) {
                setMesaj(response.data.mesaj);
                setForm(null);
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

    async function sil(malzeme) {

        if (!window.confirm(`${malzeme.malzeme_adi} silinsin mi?`)) {
            return;
        }

        setHata("");
        setMesaj("");

        try {

            const response = await apiPost("/Malzemeler/Sil", {
                malzeme_id: malzeme.malzeme_id
            });

            if (response.status === 200) {
                setMesaj(response.data.mesaj);
                await listele();
            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        }
    }

    const filtrelenen = malzemeler.filter((malzeme) =>
        `${malzeme.malzeme_adi} ${malzeme.kategori} ${malzeme.birim}`
            .toLocaleLowerCase("tr")
            .includes(arama.toLocaleLowerCase("tr"))
    );

    return (
        <div>

            <div className="sayfa-baslik">

                <div>
                    <h3 className="fw-bold mb-1">Malzemeler</h3>

                    <p className="text-secondary mb-0">
                        Malzeme kataloğunun yönetimi
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={() => formAc()}
                >
                    <i className="bi bi-plus-lg me-2"></i>
                    Malzeme Ekle
                </button>

            </div>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            {mesaj && (
                <div className="alert alert-success">{mesaj}</div>
            )}

            {form && (
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body p-4">

                        <h5 className="fw-bold mb-4">
                            {duzenleme ? "Malzeme Düzenle" : "Yeni Malzeme"}
                        </h5>

                        <form onSubmit={kaydet}>

                            <div className="row g-3">

                                <div className="col-md-4">

                                    <label className="form-label">Malzeme Adı</label>

                                    <input
                                        className="form-control"
                                        name="malzeme_adi"
                                        value={form.malzeme_adi}
                                        onChange={formDegistir}
                                        required
                                    />

                                </div>

                                <div className="col-md-4">

                                    <label className="form-label">Kategori</label>

                                    <input
                                        className="form-control"
                                        name="kategori"
                                        value={form.kategori}
                                        onChange={formDegistir}
                                        required
                                    />

                                </div>

                                <div className="col-md-4">

                                    <label className="form-label">Birim</label>

                                    <input
                                        className="form-control"
                                        name="birim"
                                        value={form.birim}
                                        onChange={formDegistir}
                                        required
                                    />

                                </div>

                            </div>

                            <div className="d-flex justify-content-end gap-2 mt-4">

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => setForm(null)}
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

                    <div className="liste-baslik">

                        <h5 className="fw-bold mb-0">Malzeme Listesi</h5>

                        <input
                            className="form-control arama-input"
                            placeholder="Malzeme ara..."
                            value={arama}
                            onChange={(e) => setArama(e.target.value)}
                        />

                    </div>

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>Malzeme Adı</th>
                                    <th>Kategori</th>
                                    <th>Birim</th>
                                    <th>İşlemler</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrelenen.map((malzeme) => (
                                    <tr key={malzeme.malzeme_id}>

                                        <td>{malzeme.malzeme_adi}</td>
                                        <td>{malzeme.kategori}</td>
                                        <td>{malzeme.birim}</td>

                                        <td>
                                            <div className="d-flex gap-2">

                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    title="Düzenle"
                                                    onClick={() => formAc(malzeme)}
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>

                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    title="Sil"
                                                    onClick={() => sil(malzeme)}
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}

                                {filtrelenen.length === 0 && (
                                    <tr>
                                        <td colSpan="4"
                                            className="text-center text-secondary py-4">
                                            Kayıt bulunamadı.
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                    <small className="text-secondary">
                        Toplam {filtrelenen.length} malzeme
                    </small>

                </div>
            </div>

        </div>
    );
}

export default Malzemeler;