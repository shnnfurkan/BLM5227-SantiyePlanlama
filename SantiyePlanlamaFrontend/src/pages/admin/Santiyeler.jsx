import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../api";

const bosForm = {
    santiye_id: null,
    santiye_adi: "",
    adres: "",
    santiye_sefi_id: "",
    baslangic_tarihi: "",
    bitis_tarihi: ""
};

function Santiyeler() {

    const [santiyeler, setSantiyeler] = useState([]);
    const [bosSefler, setBosSefler] = useState([]);
    const [form, setForm] = useState(null);
    const [arama, setArama] = useState("");
    const [hata, setHata] = useState("");
    const [mesaj, setMesaj] = useState("");
    const [kaydediliyor, setKaydediliyor] = useState(false);

    const duzenleme = form?.santiye_id != null;

    useEffect(() => {
        listele();
    }, []);

    async function listele() {
        try {
            const response = await apiGet("/Santiyeler/Listele");

            if (response.status === 200) {
                setSantiyeler(response.data);
            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        }
    }

    async function formAc(santiye = null) {

        setHata("");
        setMesaj("");

        try {
            const response = await apiGet("/Santiyeler/BosSefler");

            if (response.status === 200) {

                const sefler = response.data;

                if (santiye?.santiye_sefi_id) {
                    sefler.push({
                        kullanici_id: santiye.santiye_sefi_id,
                        ad_soyad: santiye.sef_adi
                    });
                }

                setBosSefler(sefler);

                if (santiye) {
                    setForm({
                        santiye_id: santiye.santiye_id,
                        santiye_adi: santiye.santiye_adi,
                        adres: santiye.adres,
                        santiye_sefi_id: santiye.santiye_sefi_id ?? "",
                        baslangic_tarihi: santiye.baslangic_tarihi,
                        bitis_tarihi: santiye.bitis_tarihi
                    });
                } else {
                    setForm({ ...bosForm });
                }

            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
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

        if (form.bitis_tarihi < form.baslangic_tarihi) {
            setHata("Bitiş tarihi başlangıç tarihinden önce olamaz.");
            return;
        }

        setKaydediliyor(true);

        try {

            const adres = duzenleme
                ? "/Santiyeler/Guncelle"
                : "/Santiyeler/Ekle";

            const veriler = {
                ...form,
                santiye_sefi_id: form.santiye_sefi_id
                    ? Number(form.santiye_sefi_id)
                    : null
            };

            if (!duzenleme) {
                delete veriler.santiye_id;
            }

            const response = await apiPost(adres, veriler);

            if (response.status === 200) {
                setMesaj(response.data.mesaj);
                setForm(null);
                listele();
            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        } finally {
            setKaydediliyor(false);
        }
    }

    async function sil(santiye) {

        if (!window.confirm(`${santiye.santiye_adi} silinsin mi?`)) {
            return;
        }

        setHata("");
        setMesaj("");

        try {
            const response = await apiPost("/Santiyeler/Sil", {
                santiye_id: santiye.santiye_id
            });

            if (response.status === 200) {
                setMesaj(response.data.mesaj);
                listele();
            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        }
    }

    const filtrelenen = santiyeler.filter((santiye) =>
        `${santiye.santiye_adi} ${santiye.adres} ${santiye.sef_adi || ""}`
            .toLocaleLowerCase("tr")
            .includes(arama.toLocaleLowerCase("tr"))
    );

    return (
        <div>

            <div className="sayfa-baslik">

                <div>
                    <h3 className="fw-bold mb-1">Şantiyeler</h3>
                    <p className="text-secondary mb-0">
                        Şantiye kayıtlarının yönetimi
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={() => formAc()}
                >
                    <i className="bi bi-plus-lg me-2"></i>
                    Şantiye Ekle
                </button>

            </div>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            {mesaj && (
                <div className="alert alert-success">{mesaj}</div>
            )}

            {form && (
                <div className="card shadow-sm border-0 mb-4">
                    <div className="card-body p-4">

                        <h5 className="fw-bold mb-4">
                            {duzenleme ? "Şantiye Düzenle" : "Yeni Şantiye"}
                        </h5>

                        <form onSubmit={kaydet}>

                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label">Şantiye Adı</label>

                                    <input
                                        className="form-control"
                                        name="santiye_adi"
                                        value={form.santiye_adi}
                                        onChange={formDegistir}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Şantiye Şefi</label>

                                    <select
                                        className="form-select"
                                        name="santiye_sefi_id"
                                        value={form.santiye_sefi_id}
                                        onChange={formDegistir}
                                    >

                                        <option value="">Şef seçilmedi</option>

                                        {bosSefler.map((sef) => (
                                            <option
                                                key={sef.kullanici_id}
                                                value={sef.kullanici_id}
                                            >
                                                {sef.ad_soyad}
                                            </option>
                                        ))}

                                    </select>
                                </div>

                                <div className="col-12">
                                    <label className="form-label">Adres</label>

                                    <textarea
                                        className="form-control"
                                        name="adres"
                                        rows="2"
                                        value={form.adres}
                                        onChange={formDegistir}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Başlangıç Tarihi</label>

                                    <input
                                        type="date"
                                        className="form-control"
                                        name="baslangic_tarihi"
                                        value={form.baslangic_tarihi}
                                        onChange={formDegistir}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Bitiş Tarihi</label>

                                    <input
                                        type="date"
                                        className="form-control"
                                        name="bitis_tarihi"
                                        value={form.bitis_tarihi}
                                        min={form.baslangic_tarihi}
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

                        <h5 className="fw-bold mb-0">Şantiye Listesi</h5>

                        <input
                            className="form-control arama-input"
                            placeholder="Şantiye ara..."
                            value={arama}
                            onChange={(e) => setArama(e.target.value)}
                        />

                    </div>

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>Şantiye Adı</th>
                                    <th>Adres</th>
                                    <th>Şantiye Şefi</th>
                                    <th>Başlangıç</th>
                                    <th>Bitiş</th>
                                    <th>İşlemler</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrelenen.map((santiye) => (
                                    <tr key={santiye.santiye_id}>

                                        <td>{santiye.santiye_adi}</td>
                                        <td>{santiye.adres}</td>
                                        <td>{santiye.sef_adi || "Atanmadı"}</td>
                                        <td>{santiye.baslangic_tarihi}</td>
                                        <td>{santiye.bitis_tarihi}</td>

                                        <td>

                                            <div className="d-flex gap-2">

                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => formAc(santiye)}
                                                    title="Düzenle"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>

                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => sil(santiye)}
                                                    title="Sil"
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>

                                            </div>

                                        </td>

                                    </tr>
                                ))}

                                {filtrelenen.length === 0 && (
                                    <tr>
                                        <td colSpan="6"
                                            className="text-center text-secondary py-4">
                                            Kayıt bulunamadı.
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                    <small className="text-secondary">
                        Toplam {filtrelenen.length} şantiye
                    </small>

                </div>
            </div>

        </div>
    );
}

export default Santiyeler;