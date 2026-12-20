using System;
using System.Configuration;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;

namespace SantiyePlanlama.Security
{
    public static class JwtHelper
    {
        private static readonly SymmetricSecurityKey key =
            new SymmetricSecurityKey(
                Convert.FromBase64String(
                    ConfigurationManager.AppSettings["JwtKey"]));

        public static string TokenOlustur(string e_posta, string rol)
        {
            var claims = new[]
            {
                new Claim("e_posta", e_posta),
                new Claim("rol", rol)
            };

            var token = new JwtSecurityToken(
                issuer: "SantiyePlanlama",
                audience: "SantiyePlanlama",
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: new SigningCredentials(
                    key, SecurityAlgorithms.HmacSha256)
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public static ClaimsPrincipal TokenDogrula(string token)
        {
            var ayarlar = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = key,

                ValidateIssuer = true,
                ValidIssuer = "SantiyePlanlama",

                ValidateAudience = true,
                ValidAudience = "SantiyePlanlama",

                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero,

                ValidAlgorithms = new[] { SecurityAlgorithms.HmacSha256 },

                NameClaimType = "e_posta",
                RoleClaimType = "rol"
            };

            try
            {
                var handler = new JwtSecurityTokenHandler();

                handler.MapInboundClaims = false;

                return handler.ValidateToken(token, ayarlar, out _);
            }
            catch (SecurityTokenException)
            {
                return null;
            }
            catch (ArgumentException)
            {
                return null;
            }
        }
    }
}