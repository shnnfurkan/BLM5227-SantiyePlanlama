using System;
using System.Linq;
using System.Data;
using System.Data.Entity.Infrastructure;
using System.Web.Mvc;
using SantiyePlanlama.Models;
using SantiyePlanlama.Security;

namespace SantiyePlanlama.Controllers
{
    public class MalzemeTalepleriController : Controller
    {
        // ADMIN - TÜM TALEPLERİ LİSTELE
        [HttpGet]
        [ApiAuthorize(Roles = "Admin")]
        public JsonResult Listele()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var liste = (
                    from t in db.malzeme_talepleri

                    join s in db.santiyeler
                    on t.santiye_id equals s.santiye_id

                    join m in db.malzemeler
                    on t.malzeme_id equals m.malzeme_id

                    join k in db.kullanicilar
                    on t.talep_eden_id equals k.kullanici_id

                    orderby t.talep_id descending

                    select new
                    {
                        t.talep_id,
                        t.santiye_id,
                        s.santiye_adi,
                        t.malzeme_id,
                        m.malzeme_adi,
                        m.birim,
                        t.talep_eden_id,
                        talep_eden = k.ad_soyad,
                        t.miktar,
                        t.tarih,
                        t.durum
                    }
                ).ToList();

                var sonuc = liste.Select(t => new
                {
                    t.talep_id,
                    t.santiye_id,
                    t.santiye_adi,
                    t.malzeme_id,
                    t.malzeme_adi,
                    t.birim,
                    t.talep_eden_id,
                    t.talep_eden,
                    t.miktar,
                    tarih = t.tarih.ToString("yyyy-MM-dd"),
                    t.durum
                }).ToList();

                return Json(sonuc, JsonRequestBehavior.AllowGet);
            }
        }

        // ŞEF - KENDİ TALEPLERİNİ LİSTELE
        [HttpGet]
        [ApiAuthorize(Roles = "Sef")]
        public JsonResult Taleplerim()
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
                    from t in db.malzeme_talepleri

                    join m in db.malzemeler
                    on t.malzeme_id equals m.malzeme_id

                    where t.santiye_id == santiye.santiye_id &&
                          t.talep_eden_id == kullanici.kullanici_id

                    orderby t.talep_id descending

                    select new
                    {
                        t.talep_id,
                        t.malzeme_id,
                        m.malzeme_adi,
                        m.birim,
                        t.miktar,
                        t.tarih,
                        t.durum
                    }
                ).ToList();

                var sonuc = liste.Select(t => new
                {
                    t.talep_id,
                    t.malzeme_id,
                    t.malzeme_adi,
                    t.birim,
                    t.miktar,
                    tarih = t.tarih.ToString("yyyy-MM-dd"),
                    t.durum
                }).ToList();

                return Json(sonuc, JsonRequestBehavior.AllowGet);
            }
        }

        // ŞEF - MALZEME TALEBİ OLUŞTUR
        [HttpPost]
        [ApiAuthorize(Roles = "Sef")]
        public JsonResult Olustur(int malzeme_id, int miktar)
        {
            if (!ModelState.IsValid || miktar <= 0)
            {
                return Hata("Miktar sıfırdan büyük olmalıdır.");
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

                bool malzemeVar = db.malzemeler.Any(m =>
                    m.malzeme_id == malzeme_id);

                if (!malzemeVar)
                {
                    return Hata("Malzeme bulunamadı.");
                }

                var talep = new malzeme_talepleri
                {
                    santiye_id = santiye.santiye_id,
                    malzeme_id = malzeme_id,
                    talep_eden_id = kullanici.kullanici_id,
                    miktar = miktar,
                    tarih = DateTime.Today,
                    durum = "Bekliyor"
                };

                db.malzeme_talepleri.Add(talep);

                try
                {
                    db.SaveChanges();
                }
                catch (DbUpdateException)
                {
                    return Hata("Talep oluşturulamadı.");
                }

                return Json(new
                {
                    mesaj = "Malzeme talebi oluşturuldu.",
                    talep_id = talep.talep_id
                });
            }
        }

        // ADMIN - TALEBİ ONAYLA
        [HttpPost]
        [ApiAuthorize(Roles = "Admin")]
        public JsonResult Onayla(int talep_id)
        {
            using (var db = new SantiyePlanlamaEntities())
            using (var transaction = db.Database.BeginTransaction(
                IsolationLevel.Serializable))
            {
                try
                {
                    var talep = db.malzeme_talepleri.Find(talep_id);

                    if (talep == null)
                    {
                        return Hata("Talep bulunamadı.");
                    }

                    if (talep.durum != "Bekliyor")
                    {
                        return Hata("Bu talep daha önce değerlendirilmiş.");
                    }

                    talep.durum = "Teslimat Bekliyor";

                    db.SaveChanges();

                    transaction.Commit();

                    return Json(new
                    {
                        mesaj = "Talep onaylandı ve depoya gönderildi."
                    });
                }
                catch (Exception)
                {
                    transaction.Rollback();

                    return Hata("Onay işlemi tamamlanamadı.");
                }
            }
        }

        // ADMIN - TALEBİ REDDET
        [HttpPost]
        [ApiAuthorize(Roles = "Admin")]
        public JsonResult Reddet(int talep_id)
        {
            using (var db = new SantiyePlanlamaEntities())
            using (var transaction = db.Database.BeginTransaction(
                IsolationLevel.Serializable))
            {
                try
                {
                    var talep = db.malzeme_talepleri.Find(talep_id);

                    if (talep == null)
                    {
                        return Hata("Talep bulunamadı.");
                    }

                    if (talep.durum != "Bekliyor")
                    {
                        return Hata("Bu talep daha önce değerlendirilmiş.");
                    }

                    talep.durum = "Reddedildi";

                    db.SaveChanges();

                    transaction.Commit();

                    return Json(new
                    {
                        mesaj = "Malzeme talebi reddedildi."
                    });
                }
                catch (Exception)
                {
                    transaction.Rollback();

                    return Hata("Talep reddedilemedi.");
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