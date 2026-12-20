using System;
using System.Threading;
using System.Web;
using System.Web.Mvc;

namespace SantiyePlanlama.Security
{
    public class ApiAuthorizeAttribute : AuthorizeAttribute
    {
        protected override bool AuthorizeCore(HttpContextBase httpContext)
        {
            string header = httpContext.Request.Headers["Authorization"];

            if (string.IsNullOrEmpty(header) ||
                !header.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }

            string token = header.Substring(7);

            var kullanici = JwtHelper.TokenDogrula(token);

            if (kullanici == null)
            {
                return false;
            }

            httpContext.User = kullanici;
            Thread.CurrentPrincipal = kullanici;

            return base.AuthorizeCore(httpContext);
        }

        protected override void HandleUnauthorizedRequest(
            AuthorizationContext filterContext)
        {
            bool girisYapmis = filterContext.HttpContext
                .User.Identity.IsAuthenticated;

            var response = filterContext.HttpContext.Response;

            response.StatusCode = girisYapmis ? 403 : 401;
            response.TrySkipIisCustomErrors = true;

            filterContext.Result = new JsonResult
            {
                Data = new
                {
                    mesaj = girisYapmis
                        ? "Bu işlemi yapmaya yetkiniz yok."
                        : "Lütfen giriş yapınız."
                },
                JsonRequestBehavior = JsonRequestBehavior.AllowGet
            };
        }
    }
}