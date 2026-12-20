import { useEffect, useState } from "react";
import { apiGet } from "../../api";

function SantiyeSefleri() {

    const [sefler, setSefler] = useState([]);
    const [arama, setArama] = useState("");
    const [hata, setHata] = useState("");

    useEffect(() => {

        async function listele() {
            try {
                const response = await apiGet("/SantiyeSefleri/Listele");

                if (response.status === 200) {
                    setSefler(response.data);
                } else {
                    setHata(response.data?.mesaj || "Bir hata oluştu.");
                }

            } catch (error) {
                setHata("Sunucuya bağlanılamadı.");
            }
        }

        listele();

    }, []);

    const filtrelenen = sefler.filter((sef) =>
        `${sef.ad_soyad} ${sef.e_posta} ${sef.santiye_adi || "Boşta"}`
            .toLocaleLowerCase("tr")
            .includes(arama.toLocaleLowerCase("tr"))
    );

    return (
        <div>

            <h3 className="fw-bold mb-1">Şantiye Şefleri</h3>

            <p className="text-secondary mb-4">
                Sisteme kayıtlı şantiye şefleri
            </p>

            {hata && (
                <div className="alert alert-danger">
                    {hata}
                </div>
            )}

            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                    <div className="liste-baslik">

                        <h5 className="fw-bold mb-0">
                            Şantiye Şefleri Listesi
                        </h5>

                        <input
                            className="form-control arama-input"
                            placeholder="Şef ara..."
                            value={arama}
                            onChange={(e) => setArama(e.target.value)}
                        />

                    </div>

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">
                                <tr>
                                    <th>Ad Soyad</th>
                                    <th>E-posta</th>
                                    <th>Şantiye</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrelenen.map((sef) => (
                                    <tr key={sef.kullanici_id}>

                                        <td>{sef.ad_soyad}</td>

                                        <td>{sef.e_posta}</td>

                                        <td>
                                            {sef.santiye_adi ? (
                                                sef.santiye_adi
                                            ) : (
                                                <span className="badge text-bg-warning">
                                                    Boşta
                                                </span>
                                            )}
                                        </td>

                                    </tr>
                                ))}

                                {filtrelenen.length === 0 && (
                                    <tr>
                                        <td colSpan="3"
                                            className="text-center text-secondary py-4">
                                            Kayıt bulunamadı.
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                    <small className="text-secondary">
                        Toplam {filtrelenen.length} şantiye şefi
                    </small>

                </div>
            </div>
        </div>
    );
}

export default SantiyeSefleri;