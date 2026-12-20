import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { apiPost } from "../api";

function Login() {

    const navigate = useNavigate();
    const location = useLocation();

    const [eposta, setEposta] = useState("");
    const [sifre, setSifre] = useState("");
    const [hata, setHata] = useState("");
    const [yukleniyor, setYukleniyor] = useState(false);

    async function girisYap(e) {

        e.preventDefault();
        setHata("");
        setYukleniyor(true);

        try {
            const response = await apiPost("/Security/Login", {
                e_posta: eposta,
                sifre: sifre
            });

            if (response.status === 200) {

                localStorage.setItem("token", response.data.token);

                if (response.data.rol === "Admin") {
                    navigate("/admin");
                }
                else if (response.data.rol === "Sef") {
                    navigate("/sef");
                }
                else if (response.data.rol === "Depo") {
                    navigate("/depo");
                }

            } else {
                setHata(response.data?.mesaj || "Giriş başarısız.");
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
                            Hesabınıza giriş yapın
                        </p>

                    </div>

                    <hr />

                    <h5 className="fw-bold mb-3">Giriş Yap</h5>

                    {location.state?.mesaj && (
                        <div className="alert alert-success">
                            {location.state.mesaj}
                        </div>
                    )}

                    {hata && (
                        <div className="alert alert-danger">
                            {hata}
                        </div>
                    )}

                    <form onSubmit={girisYap}>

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
                                autoComplete="current-password"
                                required
                            />

                        </div>

                        <button
                            className="btn btn-dark w-100 py-2"
                            type="submit"
                            disabled={yukleniyor}
                        >
                            {yukleniyor ? "Giriş yapılıyor..." : "Giriş Yap"}
                        </button>

                    </form>

                    <p className="text-center mt-4 mb-0">
                        Hesabınız yok mu?{" "}
                        <Link to="/register" className="text-decoration-none fw-semibold">
                            Kayıt Ol
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
}

export default Login;