using System.Linq;
using System.Web.Mvc;
using System.Data.Entity.Infrastructure;
using SantiyePlanlama.Models;
using SantiyePlanlama.Security;

namespace SantiyePlanlama.Controllers
{
    [ApiAuthorize(Roles = "Admin,Sef")]
    public class MalzemelerController : Controller
    {
        // MALZEMELERİ LİSTELE
        [HttpGet]
        public JsonResult Listele()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var liste = db.malzemeler
                    .Select(m => new
                    {
                        m.malzeme_id,
                        m.malzeme_adi,
                        m.kategori,
                        m.birim
                    })
                    .OrderBy(m => m.malzeme_id)
                    .ToList();

                return Json(liste, JsonRequestBehavior.AllowGet);
            }
        }

        // MALZEME EKLE
        [HttpPost]
        [ApiAuthorize(Roles = "Admin")]
        public JsonResult Ekle(
            string malzeme_adi,
            string kategori,
            string birim)
        {
            if (string.IsNullOrWhiteSpace(malzeme_adi) ||
                string.IsNullOrWhiteSpace(kategori) ||
                string.IsNullOrWhiteSpace(birim))
            {
                return Hata("Tüm alanları doldurunuz.");
            }

            malzeme_adi = malzeme_adi.Trim();
            kategori = kategori.Trim();
            birim = birim.Trim();

            if (malzeme_adi.Length > 100 ||
                kategori.Length > 50 ||
                birim.Length > 20)
            {
                return Hata("Alan uzunlukları geçersiz.");
            }

            using (var db = new SantiyePlanlamaEntities())
            {
                bool malzemeVar = db.malzemeler.Any(m =>
                    m.malzeme_adi == malzeme_adi);

                if (malzemeVar)
                {
                    return Hata("Bu malzeme zaten kayıtlı.");
                }

                var malzeme = new malzemeler
                {
                    malzeme_adi = malzeme_adi,
                    kategori = kategori,
                    birim = birim
                };

                db.malzemeler.Add(malzeme);

                try
                {
                    db.SaveChanges();
                }
                catch (DbUpdateException)
                {
                    return Hata("Malzeme kaydedilemedi.");
                }

                return Json(new
                {
                    mesaj = "Malzeme başarıyla eklendi.",
                    malzeme_id = malzeme.malzeme_id
                });
            }
        }

        // MALZEME GÜNCELLE
        [HttpPost]
        [ApiAuthorize(Roles = "Admin")]
        public JsonResult Guncelle(
            int malzeme_id,
            string malzeme_adi,
            string kategori,
            string birim)
        {
            if (string.IsNullOrWhiteSpace(malzeme_adi) ||
                string.IsNullOrWhiteSpace(kategori) ||
                string.IsNullOrWhiteSpace(birim))
            {
                return Hata("Tüm alanları doldurunuz.");
            }

            malzeme_adi = malzeme_adi.Trim();
            kategori = kategori.Trim();
            birim = birim.Trim();

            if (malzeme_adi.Length > 100 ||
                kategori.Length > 50 ||
                birim.Length > 20)
            {
                return Hata("Alan uzunlukları geçersiz.");
            }

            using (var db = new SantiyePlanlamaEntities())
            {
                var malzeme = db.malzemeler.Find(malzeme_id);

                if (malzeme == null)
                {
                    return Hata("Malzeme bulunamadı.");
                }

                bool malzemeVar = db.malzemeler.Any(m =>
                    m.malzeme_adi == malzeme_adi &&
                    m.malzeme_id != malzeme_id);

                if (malzemeVar)
                {
                    return Hata("Bu malzeme adı zaten kullanılıyor.");
                }

                bool stokVar = db.stoklar.Any(s =>
                    s.malzeme_id == malzeme_id);

                bool talepVar = db.malzeme_talepleri.Any(t =>
                    t.malzeme_id == malzeme_id);

                if (malzeme.birim != birim && (stokVar || talepVar))
                {
                    return Hata(
                        "Kullanılmış malzemenin birimi değiştirilemez.");
                }

                malzeme.malzeme_adi = malzeme_adi;
                malzeme.kategori = kategori;
                malzeme.birim = birim;

                try
                {
                    db.SaveChanges();
                }
                catch (DbUpdateException)
                {
                    return Hata("Malzeme güncellenemedi.");
                }

                return Json(new
                {
                    mesaj = "Malzeme başarıyla güncellendi."
                });
            }
        }

        // MALZEME SİL
        [HttpPost]
        [ApiAuthorize(Roles = "Admin")]
        public JsonResult Sil(int malzeme_id)
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var malzeme = db.malzemeler.Find(malzeme_id);

                if (malzeme == null)
                {
                    return Hata("Malzeme bulunamadı.");
                }

                bool stokVar = db.stoklar.Any(s =>
                    s.malzeme_id == malzeme_id);

                bool talepVar = db.malzeme_talepleri.Any(t =>
                    t.malzeme_id == malzeme_id);

                if (stokVar || talepVar)
                {
                    return Hata(
                        "İlişkili kayıtları olan malzeme silinemez.");
                }

                db.malzemeler.Remove(malzeme);

                try
                {
                    db.SaveChanges();
                }
                catch (DbUpdateException)
                {
                    return Hata("Malzeme silinemedi.");
                }

                return Json(new
                {
                    mesaj = "Malzeme başarıyla silindi."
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