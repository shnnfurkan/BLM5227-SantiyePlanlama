using System;
using System.Linq;
using System.Data;
using System.Data.Entity.Infrastructure;
using System.Web.Mvc;
using SantiyePlanlama.Models;
using SantiyePlanlama.Security;

namespace SantiyePlanlama.Controllers
{
    // ADMIN - TÜM STOKLARI LİSTELE
    public class StoklarController : Controller
    {
        [HttpGet]
        [ApiAuthorize(Roles = "Admin")]
        public JsonResult Listele()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var liste = (
                    from st in db.stoklar

                    join s in db.santiyeler
                    on st.santiye_id equals s.santiye_id

                    join m in db.malzemeler
                    on st.malzeme_id equals m.malzeme_id

                    select new
                    {
                        st.stok_id,
                        st.santiye_id,
                        s.santiye_adi,
                        st.malzeme_id,
                        m.malzeme_adi,
                        m.kategori,
                        m.birim,
                        st.miktar
                    }
                ).ToList();

                return Json(liste, JsonRequestBehavior.AllowGet);
            }
        }

        // ŞEF - KENDİ STOKLARINI LİSTELE
        [HttpGet]
        [ApiAuthorize(Roles = "Sef")]
        public JsonResult Stoklarim()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                string e_posta = User.Identity.Name;

                var kullanici = db.kullanicilar
                    .FirstOrDefault(k => k.e_posta == e_posta);

                if (kullanici == null)
                {
                    return Hata("Kullanıcı bulunamadı.", 401);
                }

                var santiye = db.santiyeler
                    .FirstOrDefault(s =>
                        s.santiye_sefi_id == kullanici.kullanici_id);

                if (santiye == null)
                {
                    return Hata("Henüz bir şantiyeye atanmadınız.", 403);
                }

                var liste = (
                    from st in db.stoklar

                    join m in db.malzemeler
                    on st.malzeme_id equals m.malzeme_id

                    where st.santiye_id == santiye.santiye_id

                    select new
                    {
                        st.stok_id,
                        st.malzeme_id,
                        m.malzeme_adi,
                        m.kategori,
                        m.birim,
                        st.miktar,
                        st.minimum_miktar,

                        durum = st.miktar < st.minimum_miktar
                            ? "Kritik"
                            : "Yeterli"
                    }
                ).ToList();

                return Json(liste, JsonRequestBehavior.AllowGet);
            }
        }

        // ŞEF - MİNİMUM STOK MİKTARINI GÜNCELLE
        [HttpPost]
        [ApiAuthorize(Roles = "Sef")]
        public JsonResult MinimumGuncelle(
            int stok_id,
            int minimum_miktar)
        {
            if (!ModelState.IsValid || minimum_miktar < 0)
            {
                return Hata("Minimum miktar geçersiz.");
            }

            using (var db = new SantiyePlanlamaEntities())
            {
                string e_posta = User.Identity.Name;

                var kullanici = db.kullanicilar
                    .FirstOrDefault(k => k.e_posta == e_posta);

                if (kullanici == null)
                {
                    return Hata("Kullanıcı bulunamadı.", 401);
                }

                var santiye = db.santiyeler
                    .FirstOrDefault(s =>
                        s.santiye_sefi_id == kullanici.kullanici_id);

                if (santiye == null)
                {
                    return Hata("Henüz bir şantiyeye atanmadınız.", 403);
                }

                var stok = db.stoklar.FirstOrDefault(st =>
                    st.stok_id == stok_id &&
                    st.santiye_id == santiye.santiye_id);

                if (stok == null)
                {
                    return Hata("Stok bulunamadı.");
                }

                stok.minimum_miktar = minimum_miktar;

                try
                {
                    db.SaveChanges();
                }
                catch (DbUpdateException)
                {
                    return Hata("Minimum miktar güncellenemedi.");
                }

                return Json(new
                {
                    mesaj = "Minimum miktar güncellendi."
                });
            }
        }

        // ŞEF - STOK ÇIKIŞI YAP
        [HttpPost]
        [ApiAuthorize(Roles = "Sef")]
        public JsonResult Cikis(int stok_id, int miktar)
        {
            if (!ModelState.IsValid || miktar <= 0)
            {
                return Hata("Miktar sıfırdan büyük olmalıdır.");
            }

            using (var db = new SantiyePlanlamaEntities())
            using (var transaction = db.Database.BeginTransaction(
                IsolationLevel.Serializable))
            {
                try
                {
                    string e_posta = User.Identity.Name;

                    var kullanici = db.kullanicilar
                        .FirstOrDefault(k => k.e_posta == e_posta);

                    if (kullanici == null)
                    {
                        return Hata("Kullanıcı bulunamadı.", 401);
                    }

                    var santiye = db.santiyeler
                        .FirstOrDefault(s =>
                            s.santiye_sefi_id == kullanici.kullanici_id);

                    if (santiye == null)
                    {
                        return Hata(
                            "Henüz bir şantiyeye atanmadınız.", 403);
                    }

                    var stok = db.stoklar.FirstOrDefault(s =>
                        s.stok_id == stok_id &&
                        s.santiye_id == santiye.santiye_id);

                    if (stok == null)
                    {
                        return Hata("Stok bulunamadı.");
                    }

                    if (stok.miktar < miktar)
                    {
                        return Hata("Yetersiz stok miktarı.");
                    }

                    stok.miktar -= miktar;

                    var hareket = new stok_hareketleri
                    {
                        stok_id = stok.stok_id,
                        talep_id = null,
                        hareket_tipi = "Çıkış",
                        miktar = miktar,
                        tarih = DateTime.Today
                    };

                    db.stok_hareketleri.Add(hareket);

                    db.SaveChanges();

                    transaction.Commit();

                    return Json(new
                    {
                        mesaj = "Stok çıkışı başarıyla gerçekleştirildi.",
                        kalan_miktar = stok.miktar
                    });
                }
                catch (Exception)
                {
                    transaction.Rollback();

                    return Hata(
                        "Stok çıkışı tamamlanamadı. Tekrar deneyiniz.");
                }
            }
        }

        // HATA
        private JsonResult Hata(string mesaj, int durumKodu = 400)
        {
            Response.StatusCode = durumKodu;
            Response.TrySkipIisCustomErrors = true;

            return Json(new
            {
                mesaj = mesaj
            }, JsonRequestBehavior.AllowGet);
        }
    }
}