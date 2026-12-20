using System;
using System.Linq;
using System.Web.Mvc;
using System.Data.Entity.Infrastructure;
using SantiyePlanlama.Models;
using SantiyePlanlama.Security;

namespace SantiyePlanlama.Controllers
{
    [ApiAuthorize(Roles = "Admin")]
    public class SantiyelerController : Controller
    {
        // ŞANTİYELERİ LİSTELE
        [HttpGet]
        public JsonResult Listele()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var liste = (
                    from s in db.santiyeler

                    join k in db.kullanicilar
                    on s.santiye_sefi_id equals (int?)k.kullanici_id
                    into sefGrubu

                    from k in sefGrubu.DefaultIfEmpty()

                    select new
                    {
                        s.santiye_id,
                        s.santiye_adi,
                        s.adres,
                        s.santiye_sefi_id,
                        sef_adi = k.ad_soyad,
                        s.baslangic_tarihi,
                        s.bitis_tarihi
                    }
                ).ToList();

                var sonuc = liste.Select(s => new
                {
                    s.santiye_id,
                    s.santiye_adi,
                    s.adres,
                    s.santiye_sefi_id,
                    s.sef_adi,
                    baslangic_tarihi = s.baslangic_tarihi.ToString("yyyy-MM-dd"),
                    bitis_tarihi = s.bitis_tarihi.ToString("yyyy-MM-dd")
                }).ToList();

                return Json(sonuc, JsonRequestBehavior.AllowGet);
            }
        }

        // BOŞTAKİ ŞEFLER
        [HttpGet]
        public JsonResult BosSefler(int? santiye_id = null)
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var sefler = db.kullanicilar
                    .Where(k => k.rol == "Sef" &&
                        !db.santiyeler.Any(s =>
                            s.santiye_sefi_id == k.kullanici_id &&
                            (santiye_id == null ||
                             s.santiye_id != santiye_id)))
                    .Select(k => new
                    {
                        k.kullanici_id,
                        k.ad_soyad
                    })
                    .ToList();

                return Json(sefler, JsonRequestBehavior.AllowGet);
            }
        }

        // ŞANTİYE EKLE
        [HttpPost]
        public JsonResult Ekle(
            string santiye_adi,
            string adres,
            int? santiye_sefi_id,
            DateTime? baslangic_tarihi,
            DateTime? bitis_tarihi)
        {
            if (!ModelState.IsValid ||
                string.IsNullOrWhiteSpace(santiye_adi) ||
                string.IsNullOrWhiteSpace(adres) ||
                !baslangic_tarihi.HasValue ||
                !bitis_tarihi.HasValue)
            {
                return Hata("Zorunlu alanları doldurunuz.");
            }

            if (santiye_adi.Trim().Length > 150 ||
                adres.Trim().Length > 250)
            {
                return Hata("Şantiye adı veya adres çok uzun.");
            }

            if (bitis_tarihi.Value.Date < baslangic_tarihi.Value.Date)
            {
                return Hata(
                    "Bitiş tarihi başlangıç tarihinden önce olamaz.");
            }

            using (var db = new SantiyePlanlamaEntities())
            {
                if (santiye_sefi_id.HasValue)
                {
                    bool uygunSef = db.kullanicilar.Any(k =>
                        k.kullanici_id == santiye_sefi_id &&
                        k.rol == "Sef");

                    if (!uygunSef)
                    {
                        return Hata("Geçersiz şantiye şefi.");
                    }

                    bool atanmis = db.santiyeler.Any(s =>
                        s.santiye_sefi_id == santiye_sefi_id);

                    if (atanmis)
                    {
                        return Hata(
                            "Bu şef başka bir şantiyeye atanmış.");
                    }
                }

                var santiye = new santiyeler
                {
                    santiye_adi = santiye_adi.Trim(),
                    adres = adres.Trim(),
                    santiye_sefi_id = santiye_sefi_id,
                    baslangic_tarihi = baslangic_tarihi.Value.Date,
                    bitis_tarihi = bitis_tarihi.Value.Date
                };

                db.santiyeler.Add(santiye);

                try
                {
                    db.SaveChanges();
                }
                catch (DbUpdateException)
                {
                    return Hata("Şantiye kaydedilemedi.");
                }

                return Json(new
                {
                    mesaj = "Şantiye başarıyla oluşturuldu.",
                    santiye_id = santiye.santiye_id
                });
            }
        }

        // ŞANTİYE GÜNCELLE
        [HttpPost]
        public JsonResult Guncelle(
            int santiye_id,
            string santiye_adi,
            string adres,
            int? santiye_sefi_id,
            DateTime? baslangic_tarihi,
            DateTime? bitis_tarihi)
        {
            if (!ModelState.IsValid ||
                string.IsNullOrWhiteSpace(santiye_adi) ||
                string.IsNullOrWhiteSpace(adres) ||
                !baslangic_tarihi.HasValue ||
                !bitis_tarihi.HasValue)
            {
                return Hata("Zorunlu alanları doldurunuz.");
            }

            if (santiye_adi.Trim().Length > 150 ||
                adres.Trim().Length > 250)
            {
                return Hata("Şantiye adı veya adres çok uzun.");
            }

            if (bitis_tarihi.Value.Date < baslangic_tarihi.Value.Date)
            {
                return Hata(
                    "Bitiş tarihi başlangıç tarihinden önce olamaz.");
            }

            using (var db = new SantiyePlanlamaEntities())
            {
                var santiye = db.santiyeler.Find(santiye_id);

                if (santiye == null)
                {
                    return Hata("Şantiye bulunamadı.");
                }

                if (santiye_sefi_id.HasValue)
                {
                    bool uygunSef = db.kullanicilar.Any(k =>
                        k.kullanici_id == santiye_sefi_id &&
                        k.rol == "Sef");

                    if (!uygunSef)
                    {
                        return Hata("Geçersiz şantiye şefi.");
                    }

                    bool atanmis = db.santiyeler.Any(s =>
                        s.santiye_sefi_id == santiye_sefi_id &&
                        s.santiye_id != santiye_id);

                    if (atanmis)
                    {
                        return Hata(
                            "Bu şef başka bir şantiyeye atanmış.");
                    }
                }

                santiye.santiye_adi = santiye_adi.Trim();
                santiye.adres = adres.Trim();
                santiye.santiye_sefi_id = santiye_sefi_id;
                santiye.baslangic_tarihi = baslangic_tarihi.Value.Date;
                santiye.bitis_tarihi = bitis_tarihi.Value.Date;

                try
                {
                    db.SaveChanges();
                }
                catch (DbUpdateException)
                {
                    return Hata("Şantiye güncellenemedi.");
                }

                return Json(new
                {
                    mesaj = "Şantiye başarıyla güncellendi."
                });
            }
        }

        // ŞANTİYE SİL
        [HttpPost]
        public JsonResult Sil(int santiye_id)
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var santiye = db.santiyeler.Find(santiye_id);

                if (santiye == null)
                {
                    return Hata("Şantiye bulunamadı.");
                }

                bool stokVar = db.stoklar.Any(s =>
                    s.santiye_id == santiye_id);

                bool talepVar = db.malzeme_talepleri.Any(t =>
                    t.santiye_id == santiye_id);

                if (stokVar || talepVar)
                {
                    return Hata(
                        "İlişkili kayıtları olan şantiye silinemez.");
                }

                db.santiyeler.Remove(santiye);

                try
                {
                    db.SaveChanges();
                }
                catch (DbUpdateException)
                {
                    return Hata("Şantiye silinemedi.");
                }

                return Json(new
                {
                    mesaj = "Şantiye başarıyla silindi."
                });
            }
        }

        // HATA
        private JsonResult Hata(string mesaj)
        {
            Response.StatusCode = 400;
            Response.TrySkipIisCustomErrors = true;

            return Json(new
            {
                mesaj = mesaj
            }, JsonRequestBehavior.AllowGet);
        }
    }
}