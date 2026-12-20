using System.Linq;
using System.Web.Mvc;
using System.Data.Entity.Infrastructure;
using System.ComponentModel.DataAnnotations;
using SantiyePlanlama.Models;
using SantiyePlanlama.Security;

namespace SantiyePlanlama.Controllers
{
    public class SecurityController : Controller
    {
        // REGISTER
        [HttpPost]
        [AllowAnonymous]
        public JsonResult Register(
            string ad_soyad, string e_posta, string sifre)
        {
            if (string.IsNullOrWhiteSpace(ad_soyad) ||
                string.IsNullOrWhiteSpace(e_posta) ||
                string.IsNullOrWhiteSpace(sifre))
            {
                return Hata(400, "Tüm alanları doldurunuz.");
            }

            ad_soyad = ad_soyad.Trim();
            e_posta = e_posta.Trim().ToLowerInvariant();

            if (ad_soyad.Length > 100 ||
                e_posta.Length > 150 ||
                !new EmailAddressAttribute().IsValid(e_posta))
            {
                return Hata(400, "Geçersiz kullanıcı bilgileri.");
            }

            if (sifre.Length < 8 || sifre.Length > 128)
            {
                return Hata(400,
                    "Şifre 8-128 karakter arasında olmalıdır.");
            }

            using (var db = new SantiyePlanlamaEntities())
            {
                bool kayitVar = db.kullanicilar
                    .Any(x => x.e_posta == e_posta);

                if (kayitVar)
                {
                    return Hata(400, "Bu e-posta zaten kayıtlı.");
                }

                var kullanici = new kullanicilar
                {
                    ad_soyad = ad_soyad,
                    e_posta = e_posta,
                    sifre = PasswordHelper.HashPassword(sifre),
                    rol = "Sef"
                };

                db.kullanicilar.Add(kullanici);

                try
                {
                    db.SaveChanges();
                }
                catch (DbUpdateException)
                {
                    return Hata(500, "Kayıt işlemi tamamlanamadı.");
                }

                return Json(new
                {
                    mesaj = "Kayıt başarıyla tamamlandı."
                });
            }
        }

        // LOGIN
        [HttpPost]
        [AllowAnonymous]
        public JsonResult Login(string e_posta, string sifre)
        {
            if (string.IsNullOrWhiteSpace(e_posta) ||
                string.IsNullOrWhiteSpace(sifre) ||
                e_posta.Length > 150 ||
                sifre.Length > 128)
            {
                return Hata(400, "Geçersiz giriş bilgileri.");
            }

            e_posta = e_posta.Trim().ToLowerInvariant();

            using (var db = new SantiyePlanlamaEntities())
            {
                var kullanici = db.kullanicilar
                    .FirstOrDefault(x => x.e_posta == e_posta);

                if (kullanici == null ||
                    !PasswordHelper.VerifyPassword(sifre, kullanici.sifre))
                {
                    return Hata(401, "E-posta veya şifre hatalı.");
                }

                string token = JwtHelper.TokenOlustur(
                    kullanici.e_posta,
                    kullanici.rol
                );

                Response.Cache.SetNoStore();

                return Json(new
                {
                    token = token,
                    rol = kullanici.rol
                });
            }
        }

        // ME
        [HttpGet]
        public JsonResult Me()
        {
            Response.Cache.SetNoStore();

            string e_posta = User.Identity.Name;

            using (var db = new SantiyePlanlamaEntities())
            {
                var kullanici = db.kullanicilar
                    .FirstOrDefault(x => x.e_posta == e_posta);

                if (kullanici == null)
                {
                    return Hata(401, "Kullanıcı bulunamadı.");
                }

                int? santiye_id = db.santiyeler
                    .Where(x => x.santiye_sefi_id == kullanici.kullanici_id)
                    .Select(x => (int?)x.santiye_id)
                    .FirstOrDefault();

                return Json(new
                {
                    kullanici = new
                    {
                        kullanici.kullanici_id,
                        kullanici.ad_soyad,
                        kullanici.e_posta,
                        kullanici.rol,
                        santiye_id = santiye_id
                    }
                }, JsonRequestBehavior.AllowGet);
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