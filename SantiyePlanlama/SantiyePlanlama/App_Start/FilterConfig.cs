using System.Web.Mvc;
using SantiyePlanlama.Security;

namespace SantiyePlanlama
{
    public class FilterConfig
    {
        public static void RegisterGlobalFilters(
            GlobalFilterCollection filters)
        {
            filters.Add(new HandleErrorAttribute());
            filters.Add(new ApiAuthorizeAttribute());
        }
    }
}