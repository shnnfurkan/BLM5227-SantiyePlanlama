using System.Linq;
using System.Web.Mvc;
using SantiyePlanlama.Models;
using SantiyePlanlama.Security;

namespace SantiyePlanlama.Controllers
{
    [ApiAuthorize(Roles = "Admin")]
    public class SantiyeSefleriController : Controller
    {
        [HttpGet]
        public JsonResult Listele()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                var sefler = (
                    from k in db.kullanicilar
                    where k.rol == "Sef"

                    join s in db.santiyeler
                    on (int?)k.kullanici_id equals s.santiye_sefi_id
                    into santiyeGrubu

                    from s in santiyeGrubu.DefaultIfEmpty()

                    select new
                    {
                        k.kullanici_id,
                        k.ad_soyad,
                        k.e_posta,
                        santiye_adi = s.santiye_adi
                    }
                ).ToList();

                return Json(sefler, JsonRequestBehavior.AllowGet);
            }
        }
    }
}