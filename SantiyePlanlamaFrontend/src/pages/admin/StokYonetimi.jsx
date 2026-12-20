import { useEffect, useState } from "react";
import { apiGet } from "../../api";

function StokYonetimi() {

    const [stoklar, setStoklar] = useState([]);
    const [arama, setArama] = useState("");
    const [santiyeId, setSantiyeId] = useState("");
    const [hata, setHata] = useState("");
    const [yukleniyor, setYukleniyor] = useState(true);

    useEffect(() => {

        async function listele() {
            try {
                const response = await apiGet("/Stoklar/Listele");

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

        listele();

    }, []);

    const santiyeler = [];

    for (const stok of stoklar) {

        if (!santiyeler.some(s => s.santiye_id === stok.santiye_id)) {

            santiyeler.push({
                santiye_id: stok.santiye_id,
                santiye_adi: stok.santiye_adi
            });

        }
    }

    const filtrelenen = stoklar.filter((stok) => {

        const aramaUyumlu =
            `${stok.malzeme_adi} ${stok.kategori}`
                .toLocaleLowerCase("tr")
                .includes(arama.toLocaleLowerCase("tr"));

        const santiyeUyumlu =
            santiyeId === "" ||
            String(stok.santiye_id) === santiyeId;

        return aramaUyumlu && santiyeUyumlu;
    });

    return (
        <div>

            <h3 className="fw-bold mb-1">Stok Yönetimi</h3>

            <p className="text-secondary mb-4">
                Tüm şantiyelerin mevcut stok durumları
            </p>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                    <h5 className="fw-bold mb-4">Stok Listesi</h5>

                    <div className="row g-3 mb-4">

                        <div className="col-md-6">

                            <input
                                className="form-control"
                                placeholder="Malzeme veya kategori ara..."
                                value={arama}
                                onChange={(e) => setArama(e.target.value)}
                            />

                        </div>

                        <div className="col-md-6">

                            <select
                                className="form-select"
                                value={santiyeId}
                                onChange={(e) => setSantiyeId(e.target.value)}
                            >

                                <option value="">Tüm Şantiyeler</option>

                                {santiyeler.map((santiye) => (
                                    <option
                                        key={santiye.santiye_id}
                                        value={santiye.santiye_id}
                                    >
                                        {santiye.santiye_adi}
                                    </option>
                                ))}

                            </select>

                        </div>

                    </div>

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>Şantiye</th>
                                    <th>Malzeme</th>
                                    <th>Kategori</th>
                                    <th>Miktar</th>
                                    <th>Birim</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrelenen.map((stok) => (
                                    <tr key={stok.stok_id}>

                                        <td>{stok.santiye_adi}</td>
                                        <td>{stok.malzeme_adi}</td>
                                        <td>{stok.kategori}</td>

                                        <td className="fw-semibold">
                                            {stok.miktar}
                                        </td>

                                        <td>{stok.birim}</td>

                                    </tr>
                                ))}

                                {filtrelenen.length === 0 && (
                                    <tr>
                                        <td colSpan="5"
                                            className="text-center text-secondary py-4">

                                            {yukleniyor
                                                ? "Yükleniyor..."
                                                : "Kayıt bulunamadı."}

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

export default StokYonetimi;