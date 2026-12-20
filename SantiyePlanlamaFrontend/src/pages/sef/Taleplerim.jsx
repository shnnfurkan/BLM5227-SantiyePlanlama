import { useEffect, useState } from "react";
import { apiGet } from "../../api";

function Taleplerim() {

    const [talepler, setTalepler] = useState([]);
    const [arama, setArama] = useState("");
    const [durum, setDurum] = useState("");
    const [hata, setHata] = useState("");
    const [yukleniyor, setYukleniyor] = useState(true);

    useEffect(() => {

        async function listele() {
            try {
                const response = await apiGet("/MalzemeTalepleri/Taleplerim");

                if (response.status === 200) {
                    setTalepler(response.data);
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

    const durumRenkleri = {
        "Bekliyor": "text-bg-warning",
        "Reddedildi": "text-bg-danger",
        "Teslimat Bekliyor": "text-bg-info",
        "Teslim Edildi": "text-bg-success",
        "Teslim Edilemedi": "text-bg-danger"
    };

    const filtrelenen = talepler.filter((talep) => {

        const aramaUyumlu = talep.malzeme_adi
            .toLocaleLowerCase("tr")
            .includes(arama.toLocaleLowerCase("tr"));

        const durumUyumlu =
            durum === "" || talep.durum === durum;

        return aramaUyumlu && durumUyumlu;
    });

    return (
        <div>

            <h3 className="fw-bold mb-1">Taleplerim</h3>

            <p className="text-secondary mb-4">
                Oluşturduğunuz malzeme taleplerinin durumları
            </p>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                    <h5 className="fw-bold mb-4">Talep Listesi</h5>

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
                                value={durum}
                                onChange={(e) => setDurum(e.target.value)}
                            >

                                <option value="">Tüm Durumlar</option>
                                <option value="Bekliyor">Bekliyor</option>
                                <option value="Reddedildi">Reddedildi</option>
                                <option value="Teslimat Bekliyor">Teslimat Bekliyor</option>
                                <option value="Teslim Edildi">Teslim Edildi</option>
                                <option value="Teslim Edilemedi">Teslim Edilemedi</option>

                            </select>

                        </div>

                    </div>

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>Malzeme</th>
                                    <th>Miktar</th>
                                    <th>Birim</th>
                                    <th>Tarih</th>
                                    <th>Durum</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrelenen.map((talep) => (
                                    <tr key={talep.talep_id}>

                                        <td>{talep.malzeme_adi}</td>
                                        <td>{talep.miktar}</td>
                                        <td>{talep.birim}</td>
                                        <td>{talep.tarih}</td>

                                        <td>

                                            <span className={`badge ${durumRenkleri[talep.durum]}`}>
                                                {talep.durum}
                                            </span>

                                        </td>

                                    </tr>
                                ))}

                                {filtrelenen.length === 0 && (
                                    <tr>
                                        <td colSpan="5"
                                            className="text-center text-secondary py-4">

                                            {yukleniyor
                                                ? "Yükleniyor..."
                                                : "Talep bulunamadı."}

                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                    <small className="text-secondary">
                        Toplam {filtrelenen.length} talep
                    </small>

                </div>
            </div>

        </div>
    );
}

export default Taleplerim;