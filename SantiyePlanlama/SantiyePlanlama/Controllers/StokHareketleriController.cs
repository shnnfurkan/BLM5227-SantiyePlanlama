using System.Linq;
using System.Web.Mvc;
using SantiyePlanlama.Models;
using SantiyePlanlama.Security;

namespace SantiyePlanlama.Controllers
{
    public class StokHareketleriController : Controller
    {
        // ADMIN - TÜM STOK HAREKETLERİNİ LİSTELE
        [HttpGet]
        [ApiAuthorize(Roles = "Admin")]
        public JsonResult Listele()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var liste = (
                    from h in db.stok_hareketleri

                    join st in db.stoklar
                    on h.stok_id equals st.stok_id

                    join s in db.santiyeler
                    on st.santiye_id equals s.santiye_id

                    join m in db.malzemeler
                    on st.malzeme_id equals m.malzeme_id

                    orderby h.tarih descending,
                            h.hareket_id descending

                    select new
                    {
                        h.hareket_id,
                        h.stok_id,
                        h.talep_id,
                        s.santiye_id,
                        s.santiye_adi,
                        m.malzeme_id,
                        m.malzeme_adi,
                        m.birim,
                        h.hareket_tipi,
                        h.miktar,
                        h.tarih
                    }
                ).ToList();

                var sonuc = liste.Select(h => new
                {
                    h.hareket_id,
                    h.stok_id,
                    h.talep_id,
                    h.santiye_id,
                    h.santiye_adi,
                    h.malzeme_id,
                    h.malzeme_adi,
                    h.birim,
                    h.hareket_tipi,
                    h.miktar,
                    tarih = h.tarih.ToString("yyyy-MM-dd")
                }).ToList();

                return Json(sonuc, JsonRequestBehavior.AllowGet);
            }
        }

        // ŞEF - KENDİ ŞANTİYESİNİN STOK HAREKETLERİ
        [HttpGet]
        [ApiAuthorize(Roles = "Sef")]
        public JsonResult Hareketlerim()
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
                    return Hata(
                        "Henüz bir şantiyeye atanmadınız.", 403);
                }

                var liste = (
                    from h in db.stok_hareketleri

                    join st in db.stoklar
                    on h.stok_id equals st.stok_id

                    join m in db.malzemeler
                    on st.malzeme_id equals m.malzeme_id

                    where st.santiye_id == santiye.santiye_id

                    orderby h.tarih descending,
                            h.hareket_id descending

                    select new
                    {
                        h.hareket_id,
                        h.stok_id,
                        h.talep_id,
                        m.malzeme_id,
                        m.malzeme_adi,
                        m.birim,
                        h.hareket_tipi,
                        h.miktar,
                        h.tarih
                    }
                ).ToList();

                var sonuc = liste.Select(h => new
                {
                    h.hareket_id,
                    h.stok_id,
                    h.talep_id,
                    h.malzeme_id,
                    h.malzeme_adi,
                    h.birim,
                    h.hareket_tipi,
                    h.miktar,
                    tarih = h.tarih.ToString("yyyy-MM-dd")
                }).ToList();

                return Json(sonuc, JsonRequestBehavior.AllowGet);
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