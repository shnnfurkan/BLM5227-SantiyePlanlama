import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../api";

function MalzemeTalepleri() {

    const [talepler, setTalepler] = useState([]);
    const [arama, setArama] = useState("");
    const [durum, setDurum] = useState("");
    const [hata, setHata] = useState("");
    const [mesaj, setMesaj] = useState("");
    const [islemYapiliyor, setIslemYapiliyor] = useState(false);
    const [yukleniyor, setYukleniyor] = useState(true);

    useEffect(() => {
        listele();
    }, []);

    async function listele() {

        try {
            const response = await apiGet("/MalzemeTalepleri/Listele");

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

    async function talepIslemi(talep, islem) {

        const onayMetni = islem === "Onayla"
            ? "Talep onaylansın mı? Talep teslimat için depoya gönderilecektir."
            : "Talep reddedilsin mi?";

        if (!window.confirm(onayMetni)) {
            return;
        }

        setHata("");
        setMesaj("");
        setIslemYapiliyor(true);

        try {

            const response = await apiPost(`/MalzemeTalepleri/${islem}`, {
                talep_id: talep.talep_id
            });

            if (response.status === 200) {
                setMesaj(response.data.mesaj);
                await listele();
            } else {
                setHata(response.data?.mesaj || "Bir hata oluştu.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        } finally {
            setIslemYapiliyor(false);
        }
    }

    const durumRenkleri = {
        "Bekliyor": "text-bg-warning",
        "Reddedildi": "text-bg-danger",
        "Teslimat Bekliyor": "text-bg-info",
        "Teslim Edildi": "text-bg-success",
        "Teslim Edilemedi": "text-bg-danger"
    };

    const filtrelenen = talepler.filter((talep) => {

        const aramaUyumlu =
            `${talep.santiye_adi} ${talep.malzeme_adi} ${talep.talep_eden}`
                .toLocaleLowerCase("tr")
                .includes(arama.toLocaleLowerCase("tr"));

        const durumUyumlu =
            durum === "" || talep.durum === durum;

        return aramaUyumlu && durumUyumlu;
    });

    return (
        <div>

            <h3 className="fw-bold mb-1">Malzeme Talepleri</h3>

            <p className="text-secondary mb-4">
                Şantiye şeflerinden gelen malzeme talepleri
            </p>

            {hata && (
                <div className="alert alert-danger">{hata}</div>
            )}

            {mesaj && (
                <div className="alert alert-success">{mesaj}</div>
            )}

            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                    <h5 className="fw-bold mb-4">Talep Listesi</h5>

                    <div className="row g-3 mb-4">

                        <div className="col-md-8">

                            <input
                                className="form-control"
                                placeholder="Şantiye, malzeme veya şef ara..."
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
                                    <th>Şantiye</th>
                                    <th>Talep Eden</th>
                                    <th>Malzeme</th>
                                    <th>Miktar</th>
                                    <th>Tarih</th>
                                    <th>Durum</th>
                                    <th>İşlemler</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrelenen.map((talep) => (
                                    <tr key={talep.talep_id}>

                                        <td>{talep.santiye_adi}</td>
                                        <td>{talep.talep_eden}</td>
                                        <td>{talep.malzeme_adi}</td>
                                        <td>{talep.miktar} {talep.birim}</td>
                                        <td>{talep.tarih}</td>

                                        <td>
                                            <span className={`badge ${durumRenkleri[talep.durum]}`}>
                                                {talep.durum}
                                            </span>
                                        </td>

                                        <td>

                                            {talep.durum === "Bekliyor" ? (

                                                <div className="d-flex gap-2">

                                                    <button
                                                        className="btn btn-sm btn-outline-success"
                                                        title="Onayla"
                                                        disabled={islemYapiliyor}
                                                        onClick={() => talepIslemi(talep, "Onayla")}
                                                    >
                                                        <i className="bi bi-check-lg"></i>
                                                    </button>

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        title="Reddet"
                                                        disabled={islemYapiliyor}
                                                        onClick={() => talepIslemi(talep, "Reddet")}
                                                    >
                                                        <i className="bi bi-x-lg"></i>
                                                    </button>

                                                </div>

                                            ) : (
                                                <span className="text-secondary">—</span>
                                            )}

                                        </td>

                                    </tr>
                                ))}

                                {filtrelenen.length === 0 && (
                                    <tr>
                                        <td colSpan="7"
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

export default MalzemeTalepleri;