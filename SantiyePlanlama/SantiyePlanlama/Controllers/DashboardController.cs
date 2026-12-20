using System.Linq;
using System.Web.Mvc;
using SantiyePlanlama.Models;
using SantiyePlanlama.Security;

namespace SantiyePlanlama.Controllers
{
    public class DashboardController : Controller
    {
        // ADMIN DASHBOARD
        [HttpGet]
        [ApiAuthorize(Roles = "Admin")]
        public JsonResult AdminOzet()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var sonuc = new
                {
                    toplam_santiye = db.santiyeler.Count(),

                    toplam_sef = db.kullanicilar
                        .Count(x => x.rol == "Sef"),

                    toplam_malzeme = db.malzemeler.Count(),

                    bekleyen_talep = db.malzeme_talepleri
                        .Count(x => x.durum == "Bekliyor"),

                    teslimat_bekleyen_talep = db.malzeme_talepleri
                        .Count(x => x.durum == "Teslimat Bekliyor"),

                    teslim_edilen_talep = db.malzeme_talepleri
                        .Count(x => x.durum == "Teslim Edildi"),

                    teslim_edilemeyen_talep = db.malzeme_talepleri
                        .Count(x => x.durum == "Teslim Edilemedi"),

                    reddedilen_talep = db.malzeme_talepleri
                        .Count(x => x.durum == "Reddedildi")
                };

                return Json(sonuc, JsonRequestBehavior.AllowGet);
            }
        }

        // ŞEF DASHBOARD
        [HttpGet]
        [ApiAuthorize(Roles = "Sef")]
        public JsonResult SefOzet()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                string e_posta = User.Identity.Name;

                var kullanici = db.kullanicilar
                    .FirstOrDefault(x => x.e_posta == e_posta);

                if (kullanici == null)
                {
                    return Hata(401, "Kullanıcı bulunamadı.");
                }

                var santiye = db.santiyeler
                    .FirstOrDefault(x =>
                        x.santiye_sefi_id == kullanici.kullanici_id);

                if (santiye == null)
                {
                    return Hata(403, "Henüz bir şantiyeye atanmadınız.");
                }

                var stoklar = db.stoklar
                    .Where(x => x.santiye_id == santiye.santiye_id);

                var talepler = db.malzeme_talepleri
                    .Where(x =>
                        x.santiye_id == santiye.santiye_id &&
                        x.talep_eden_id == kullanici.kullanici_id);

                var sonuc = new
                {
                    santiye_id = santiye.santiye_id,

                    santiye_adi = santiye.santiye_adi,

                    toplam_stok = stoklar.Count(),

                    kritik_stok = stoklar
                        .Count(x => x.miktar < x.minimum_miktar),

                    yeterli_stok = stoklar
                        .Count(x => x.miktar >= x.minimum_miktar),

                    bekleyen_talep = talepler
                        .Count(x => x.durum == "Bekliyor"),

                    teslimat_bekleyen_talep = talepler
                        .Count(x => x.durum == "Teslimat Bekliyor"),

                    teslim_edilen_talep = talepler
                        .Count(x => x.durum == "Teslim Edildi"),

                    teslim_edilemeyen_talep = talepler
                        .Count(x => x.durum == "Teslim Edilemedi"),

                    reddedilen_talep = talepler
                        .Count(x => x.durum == "Reddedildi")
                };

                return Json(sonuc, JsonRequestBehavior.AllowGet);
            }
        }

        // HATA
        private JsonResult Hata(int durumKodu, string mesaj)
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