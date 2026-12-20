using System;
using System.Security.Cryptography;

namespace SantiyePlanlama.Security
{
    public static class PasswordHelper
    {
        private const int Iterations = 600000;

        public static string HashPassword(string password)
        {
            byte[] salt = new byte[16];

            using (var rng = RandomNumberGenerator.Create())
            {
                rng.GetBytes(salt);
            }

            using (var pbkdf2 = new Rfc2898DeriveBytes(
                password, salt, Iterations, HashAlgorithmName.SHA256))
            {
                byte[] hash = pbkdf2.GetBytes(32);

                return Convert.ToBase64String(salt) + ":" +
                       Convert.ToBase64String(hash);
            }
        }

        public static bool VerifyPassword(
            string password, string storedPassword)
        {
            if (string.IsNullOrEmpty(password) ||
                string.IsNullOrEmpty(storedPassword))
                return false;

            string[] parts = storedPassword.Split(':');

            if (parts.Length != 2)
                return false;

            try
            {
                byte[] salt = Convert.FromBase64String(parts[0]);
                byte[] storedHash = Convert.FromBase64String(parts[1]);

                if (salt.Length != 16 || storedHash.Length != 32)
                    return false;

                using (var pbkdf2 = new Rfc2898DeriveBytes(
                    password, salt, Iterations, HashAlgorithmName.SHA256))
                {
                    byte[] newHash = pbkdf2.GetBytes(32);

                    int difference = 0;

                    for (int i = 0; i < storedHash.Length; i++)
                    {
                        difference |= storedHash[i] ^ newHash[i];
                    }

                    return difference == 0;
                }
            }
            catch (FormatException)
            {
                return false;
            }
        }
    }
}