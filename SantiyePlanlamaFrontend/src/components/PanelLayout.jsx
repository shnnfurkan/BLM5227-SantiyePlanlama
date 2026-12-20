import { NavLink, Outlet, useOutletContext } from "react-router-dom";
import CikisButonu from "./CikisButonu";
import "../styles/Panel.css";

const adminMenu = [
    { adres: "/admin", baslik: "Dashboard", ikon: "bi-speedometer2" },
    { adres: "/admin/santiye-sefleri", baslik: "Şantiye Şefleri", ikon: "bi-people" },
    { adres: "/admin/santiyeler", baslik: "Şantiyeler", ikon: "bi-buildings" },
    { adres: "/admin/malzemeler", baslik: "Malzemeler", ikon: "bi-box-seam" },
    { adres: "/admin/stoklar", baslik: "Stok Yönetimi", ikon: "bi-boxes" },
    { adres: "/admin/talepler", baslik: "Malzeme Talepleri", ikon: "bi-clipboard-check" },
    { adres: "/admin/hareketler", baslik: "Stok Hareketleri", ikon: "bi-arrow-left-right" }
];

const sefMenu = [
    { adres: "/sef", baslik: "Dashboard", ikon: "bi-speedometer2" },
    { adres: "/sef/stoklar", baslik: "Stoklarım", ikon: "bi-boxes" },
    { adres: "/sef/stok-cikisi", baslik: "Stok Çıkışı", ikon: "bi-box-arrow-up" },
    { adres: "/sef/malzeme-talebi", baslik: "Malzeme Talebi", ikon: "bi-clipboard-plus" },
    { adres: "/sef/talepler", baslik: "Taleplerim", ikon: "bi-clipboard-check" },
    { adres: "/sef/hareketler", baslik: "Stok Hareketleri", ikon: "bi-arrow-left-right" }
];

const depoMenu = [
    { adres: "/depo", baslik: "Dashboard", ikon: "bi-speedometer2" },
    { adres: "/depo/teslimatlar", baslik: "Teslimatlar", ikon: "bi-truck" }
];


function PanelLayout({ rol }) {

    const kullanici = useOutletContext();

    const menuler = {
        Admin: adminMenu,
        Sef: sefMenu,
        Depo: depoMenu
    };

    const menu = menuler[rol];

    const panelBasliklari = {
        Admin: "Admin Paneli",
        Sef: "Şantiye Şefi Paneli",
        Depo: "Depo Sorumlusu Paneli"
    };

    const panelBaslik = panelBasliklari[rol];

    return (
        <div className="panel">

            <aside className="panel-menu">

                <div className="panel-logo">
                    <i className="bi bi-buildings"></i>
                    <span>Şantiye Planlama</span>
                </div>

                <div className="menu-baslik">
                    {panelBaslik}
                </div>

                <nav className="panel-nav">

                    {menu.map((item) => (
                        <NavLink
                            key={item.adres}
                            to={item.adres}
                            end
                            className={({ isActive }) =>
                                isActive ? "menu-link aktif" : "menu-link"
                            }
                        >
                            <i className={`bi ${item.ikon}`}></i>
                            <span>{item.baslik}</span>
                        </NavLink>
                    ))}

                </nav>

                <div className="panel-cikis">
                    <CikisButonu />
                </div>

            </aside>

            <div className="panel-sag">

                <header className="panel-header">

                    <span className="fw-semibold">
                        {panelBaslik}
                    </span>

                    <div className="panel-kullanici">
                        <i className="bi bi-person-circle fs-5"></i>
                        <span>{kullanici.ad_soyad}</span>
                    </div>

                </header>

                <main className="panel-icerik">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default PanelLayout;