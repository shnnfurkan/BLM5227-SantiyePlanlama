import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import ProtectedRoute from "./components/ProtectedRoute";
import PanelLayout from "./components/PanelLayout";

import AdminDashboard from "./pages/admin/AdminDashboard";
import SantiyeSefleri from "./pages/admin/SantiyeSefleri";
import Santiyeler from "./pages/admin/Santiyeler";
import Malzemeler from "./pages/admin/Malzemeler";
import StokYonetimi from "./pages/admin/StokYonetimi";
import MalzemeTalepleri from "./pages/admin/MalzemeTalepleri";
import StokHareketleri from "./pages/admin/StokHareketleri";

import SefDashboard from "./pages/sef/SefDashboard";
import Stoklarim from "./pages/sef/Stoklarim";
import StokCikisi from "./pages/sef/StokCikisi";
import MalzemeTalebi from "./pages/sef/MalzemeTalebi";
import Taleplerim from "./pages/sef/Taleplerim";
import SefStokHareketleri from "./pages/sef/SefStokHareketleri";

import DepoDashboard from "./pages/depo/DepoDashboard";
import Teslimatlar from "./pages/depo/Teslimatlar";

import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<Navigate to="/login" />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route element={<ProtectedRoute rol="Admin" />}>
                    <Route path="/admin" element={<PanelLayout rol="Admin" />}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="santiye-sefleri" element={<SantiyeSefleri />} />
                        <Route path="santiyeler" element={<Santiyeler />} />
                        <Route path="malzemeler" element={<Malzemeler />} />
                        <Route path="stoklar" element={<StokYonetimi />} />
                        <Route path="talepler" element={<MalzemeTalepleri />} />
                        <Route path="hareketler" element={<StokHareketleri />} />
                    </Route>
                </Route>

                <Route element={<ProtectedRoute rol="Sef" />}>
                    <Route path="/sef" element={<PanelLayout rol="Sef" />}>
                        <Route index element={<SefDashboard />} />
                        <Route path="stoklar" element={<Stoklarim />} />
                        <Route path="stok-cikisi" element={<StokCikisi />} />
                        <Route path="malzeme-talebi" element={<MalzemeTalebi />} />
                        <Route path="talepler" element={<Taleplerim />} />
                        <Route path="hareketler" element={<SefStokHareketleri />} />
                    </Route>
                </Route>

                <Route element={<ProtectedRoute rol="Depo" />}>
                    <Route path="/depo" element={<PanelLayout rol="Depo" />}>
                        <Route index element={<DepoDashboard />} />
                        <Route path="teslimatlar" element={<Teslimatlar />} />
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to="/login" />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;