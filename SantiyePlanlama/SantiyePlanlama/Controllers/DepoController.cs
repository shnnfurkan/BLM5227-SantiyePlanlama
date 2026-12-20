using System;
using System.Linq;
using System.Data;
using System.Web.Mvc;
using SantiyePlanlama.Models;
using SantiyePlanlama.Security;

namespace SantiyePlanlama.Controllers
{
    [ApiAuthorize(Roles = "Depo")]
    public class DepoController : Controller
    {
        // DEPO DASHBOARD
        [HttpGet]
        public JsonResult Ozet()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var teslimatlar = db.malzeme_talepleri
                    .Where(x => x.durum == "Teslimat Bekliyor" ||
                                x.durum == "Teslim Edildi" ||
                                x.durum == "Teslim Edilemedi");

                var sonuc = new
                {
                    toplam_teslimat = teslimatlar.Count(),

                    bekleyen_teslimat = teslimatlar
                        .Count(x => x.durum == "Teslimat Bekliyor"),

                    teslim_edilen = teslimatlar
                        .Count(x => x.durum == "Teslim Edildi"),

                    teslim_edilemeyen = teslimatlar
                        .Count(x => x.durum == "Teslim Edilemedi")
                };

                return Json(sonuc, JsonRequestBehavior.AllowGet);
            }
        }

        // TESLİMATLARI LİSTELE
        [HttpGet]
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

                    where t.durum == "Teslimat Bekliyor" ||
                          t.durum == "Teslim Edildi" ||
                          t.durum == "Teslim Edilemedi"

                    orderby t.talep_id descending

                    select new
                    {
                        t.talep_id,
                        s.santiye_adi,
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
                    t.santiye_adi,
                    t.malzeme_adi,
                    t.birim,
                    t.miktar,
                    tarih = t.tarih.ToString("yyyy-MM-dd"),
                    t.durum
                }).ToList();

                return Json(sonuc, JsonRequestBehavior.AllowGet);
            }
        }

        // MALZEMEYİ TESLİM ET
        [HttpPost]
        public JsonResult TeslimEt(int talep_id)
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

                    if (talep.durum != "Teslimat Bekliyor")
                    {
                        return Hata("Bu talep teslimat beklemiyor.");
                    }

                    var stok = db.stoklar.FirstOrDefault(s =>
                        s.santiye_id == talep.santiye_id &&
                        s.malzeme_id == talep.malzeme_id);

                    // STOK YOKSA OLUŞTUR
                    if (stok == null)
                    {
                        stok = new stoklar
                        {
                            santiye_id = talep.santiye_id,
                            malzeme_id = talep.malzeme_id,
                            miktar = talep.miktar,
                            minimum_miktar = 0
                        };

                        db.stoklar.Add(stok);
                    }
                    else
                    {
                        // STOK VARSA MİKTARI ARTIR
                        stok.miktar = checked(
                            stok.miktar + talep.miktar);
                    }

                    db.SaveChanges();

                    // STOK GİRİŞ HAREKETİ OLUŞTUR
                    var hareket = new stok_hareketleri
                    {
                        stok_id = stok.stok_id,
                        talep_id = talep.talep_id,
                        hareket_tipi = "Giriş",
                        miktar = talep.miktar,
                        tarih = DateTime.Today
                    };

                    db.stok_hareketleri.Add(hareket);

                    talep.durum = "Teslim Edildi";

                    db.SaveChanges();

                    transaction.Commit();

                    return Json(new
                    {
                        mesaj = "Malzeme teslim edildi ve stok güncellendi."
                    });
                }
                catch (Exception)
                {
                    transaction.Rollback();

                    return Hata("Teslimat işlemi tamamlanamadı.");
                }
            }
        }

        // MALZEME TESLİM EDİLEMEDİ
        [HttpPost]
        public JsonResult TeslimEdilemedi(int talep_id)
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

                    if (talep.durum != "Teslimat Bekliyor")
                    {
                        return Hata("Bu talep teslimat beklemiyor.");
                    }

                    talep.durum = "Teslim Edilemedi";

                    db.SaveChanges();

                    transaction.Commit();

                    return Json(new
                    {
                        mesaj = "Teslimat gerçekleştirilemedi."
                    });
                }
                catch (Exception)
                {
                    transaction.Rollback();

                    return Hata("İşlem tamamlanamadı.");
                }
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