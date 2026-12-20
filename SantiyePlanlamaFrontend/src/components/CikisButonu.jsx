import { useNavigate } from "react-router-dom";

function CikisButonu() {

    const navigate = useNavigate();

    function cikisYap() {

        localStorage.removeItem("token");

        navigate("/login", { replace: true });
    }

    return (
        <button
            className="menu-link cikis-buton"
            onClick={cikisYap}
        >
            <i className="bi bi-box-arrow-right"></i>
            <span>Çıkış</span>
        </button>
    );
}

export default CikisButonu;