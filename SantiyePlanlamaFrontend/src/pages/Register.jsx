import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPost } from "../api";

function Register() {

    const navigate = useNavigate();

    const [adSoyad, setAdSoyad] = useState("");
    const [eposta, setEposta] = useState("");
    const [sifre, setSifre] = useState("");
    const [hata, setHata] = useState("");
    const [yukleniyor, setYukleniyor] = useState(false);

    async function kayitOl(e) {

        e.preventDefault();
        setHata("");
        setYukleniyor(true);

        try {
            const response = await apiPost("/Security/Register", {
                ad_soyad: adSoyad,
                e_posta: eposta,
                sifre: sifre
            });

            if (response.status === 200) {

                navigate("/login", {
                    state: {
                        mesaj: response.data.mesaj
                    }
                });

            } else {
                setHata(response.data?.mesaj || "Kayıt başarısız.");
            }

        } catch (error) {
            setHata("Sunucuya bağlanılamadı.");
        } finally {
            setYukleniyor(false);
        }
    }

    return (
        <div className="auth-sayfa">
            <div className="card auth-kutu shadow-sm border-0">
                <div className="card-body p-4 p-md-5">

                    <div className="text-center mb-4">

                        <div className="auth-logo">
                            <i className="bi bi-buildings"></i>
                        </div>

                        <h4 className="fw-bold mt-3">
                            Şantiye Planlama Sistemi
                        </h4>

                        <p className="text-secondary mb-0">
                            Yeni hesap oluşturun
                        </p>

                    </div>

                    <hr />

                    <h5 className="fw-bold mb-3">Kayıt Ol</h5>

                    {hata && (
                        <div className="alert alert-danger">
                            {hata}
                        </div>
                    )}

                    <form onSubmit={kayitOl}>

                        <div className="mb-3">

                            <label className="form-label">Ad Soyad</label>

                            <input
                                className="form-control"
                                type="text"
                                value={adSoyad}
                                onChange={(e) => setAdSoyad(e.target.value)}
                                placeholder="Adınız ve soyadınız"
                                autoComplete="name"
                                required
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">E-posta</label>

                            <input
                                className="form-control"
                                type="email"
                                value={eposta}
                                onChange={(e) => setEposta(e.target.value)}
                                placeholder="E-posta adresiniz"
                                autoComplete="email"
                                required
                            />

                        </div>

                        <div className="mb-4">

                            <label className="form-label">Şifre</label>

                            <input
                                className="form-control"
                                type="password"
                                value={sifre}
                                onChange={(e) => setSifre(e.target.value)}
                                placeholder="Şifreniz"
                                autoComplete="new-password"
                                required
                            />

                        </div>

                        <button
                            className="btn btn-dark w-100 py-2"
                            type="submit"
                            disabled={yukleniyor}
                        >
                            {yukleniyor ? "Kayıt yapılıyor..." : "Kayıt Ol"}
                        </button>

                    </form>

                    <p className="text-center mt-4 mb-0">
                        Zaten hesabınız var mı?{" "}
                        <Link to="/login" className="text-decoration-none fw-semibold">
                            Giriş Yap
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
}

export default Register;