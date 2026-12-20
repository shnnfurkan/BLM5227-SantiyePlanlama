import { useEffect, useState } from "react";
import { apiGet } from "../../api";

function SefStokHareketleri() {

    const [hareketler, setHareketler] = useState([]);
    const [arama, setArama] = useState("");
    const [hareketTipi, setHareketTipi] = useState("");
    const [hata, setHata] = useState("");
    const [yukleniyor, setYukleniyor] = useState(true);

    useEffect(() => {

        async function listele() {
            try {
                const response = await apiGet("/StokHareketleri/Hareketlerim");

                if (response.status === 200) {
                    setHareketler(response.data);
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

    const filtrelenen = hareketler.filter((hareket) => {

        const aramaUyumlu = hareket.malzeme_adi
            .toLocaleLowerCase("tr")
            .includes(arama.toLocaleLowerCase("tr"));

        const tipUyumlu =
            hareketTipi === "" ||
            hareket.hareket_tipi === hareketTipi;

        return aramaUyumlu && tipUyumlu;
    });

    return (
        <div>

            <h3 className="fw-bold mb-1">Stok Hareketleri</h3>

            <p className="text-secondary mb-4">
                Şantiyenize ait stok giriş ve çıkış kayıtları
            </p>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                    <h5 className="fw-bold mb-4">Hareket Listesi</h5>

                    <div className="row g-3 mb-4">

                        <div className="col-md-8">

                            <input
                                className="form-control"
                                placeholder="Malzeme ara..."
                                value={arama}
                                onChange={(e) => setArama(e.target.value)}
                            />

                        </div>

                        <div className="col-md-4">

                            <select
                                className="form-select"
                                value={hareketTipi}
                                onChange={(e) => setHareketTipi(e.target.value)}
                            >

                                <option value="">Tüm Hareketler</option>
                                <option value="Giriş">Giriş</option>
                                <option value="Çıkış">Çıkış</option>

                            </select>

                        </div>

                    </div>

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>Malzeme</th>
                                    <th>Hareket Tipi</th>
                                    <th>Miktar</th>
                                    <th>Birim</th>
                                    <th>Tarih</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrelenen.map((hareket) => (
                                    <tr key={hareket.hareket_id}>

                                        <td>{hareket.malzeme_adi}</td>

                                        <td>

                                            <span className={
                                                hareket.hareket_tipi === "Giriş"
                                                    ? "badge text-bg-success"
                                                    : "badge text-bg-danger"
                                            }>
                                                {hareket.hareket_tipi}
                                            </span>

                                        </td>

                                        <td className={
                                            hareket.hareket_tipi === "Giriş"
                                                ? "text-success fw-semibold"
                                                : "text-danger fw-semibold"
                                        }>
                                            {hareket.hareket_tipi === "Giriş" ? "+" : "-"}
                                            {hareket.miktar}
                                        </td>

                                        <td>{hareket.birim}</td>
                                        <td>{hareket.tarih}</td>

                                    </tr>
                                ))}

                                {filtrelenen.length === 0 && (
                                    <tr>
                                        <td colSpan="5"
                                            className="text-center text-secondary py-4">

                                            {yukleniyor
                                                ? "Yükleniyor..."
                                                : "Hareket bulunamadı."}

                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                    <small className="text-secondary">
                        Toplam {filtrelenen.length} stok hareketi
                    </small>

                </div>
            </div>

        </div>
    );
}

export default SefStokHareketleri;