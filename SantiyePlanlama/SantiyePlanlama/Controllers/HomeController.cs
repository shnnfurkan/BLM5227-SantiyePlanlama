using System.Linq;
using System.Web.Mvc;
using SantiyePlanlama.Models;

namespace SantiyePlanlama.Controllers
{
    public class HomeController : Controller
    {
        public ActionResult Index()
        {
            using (var db = new SantiyePlanlamaEntities())
            {
                int kullaniciSayisi = db.kullanicilar.Count();
                int santiyeSayisi = db.santiyeler.Count();
                int malzemeSayisi = db.malzemeler.Count();

                return Content(
                    "Veritabani baglantisi basarili!" +
                    "\nKullanici sayisi: " + kullaniciSayisi +
                    "\nSantiye sayisi: " + santiyeSayisi +
                    "\nMalzeme sayisi: " + malzemeSayisi,
                    "text/plain"
                );
            }
        }
    }
}