using System;
using System.Linq;
using System.Net.Http;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Security.Cryptography.Xml;
using System.Text;
using System.Threading.Tasks;
using System.Xml;
using BoiApi.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;

namespace BoiApi.Services
{
    public class AadhaarOptions
    {
        public string AuaCode { get; set; } = "";
        public string SubAuaCode { get; set; } = "";
        public string LicenseKey { get; set; } = "";
        public string UidaiHost { get; set; } = "";
        public string SigningCertPath { get; set; } = "";
        public string SigningCertPassword { get; set; } = "";
        public string EncryptionCertPath { get; set; } = "";
    }

    public class AadhaarService : IAadhaarService
    {
        private readonly AadhaarOptions _opts;
        private readonly X509Certificate2 _signCert;
        private readonly X509Certificate2 _encCert;
        private readonly IHttpClientFactory _httpFactory;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public AadhaarOptions Options => _opts;

        public AadhaarService(
            IOptions<AadhaarOptions> options,
            IHttpClientFactory httpFactory,
            IHttpContextAccessor httpContextAccessor)
        {
            _opts = options.Value;
            _httpFactory = httpFactory;
            _httpContextAccessor = httpContextAccessor!;

            _signCert = new X509Certificate2(
                _opts.SigningCertPath,
                _opts.SigningCertPassword,
                X509KeyStorageFlags.MachineKeySet
            );
            _encCert = new X509Certificate2(_opts.EncryptionCertPath);
        }

        public async Task<(bool Success, string Error)> RequestOtpAsync(string aadhaar)
        {
            // 1) Build XML
            var txn = Guid.NewGuid().ToString();
            var xml = BuildOtpXml(aadhaar, txn);

            // 2) Store txn in session
            _httpContextAccessor.HttpContext!.Session.SetString("TxnId", txn);

            // 3) Call UIDAI
            var client = _httpFactory.CreateClient();
            var url = $"{Options.UidaiHost}/otp/2.5/" +
                      $"{Options.AuaCode}/{aadhaar[0]}/{aadhaar[1]}/" +
                      $"{Uri.EscapeDataString(Options.LicenseKey)}";
            var resp = await client.PostAsync(url, new StringContent(xml, Encoding.UTF8, "application/xml"));
            var body = await resp.Content.ReadAsStringAsync();

            if (!resp.IsSuccessStatusCode)
                return (false, body);

            // 4) Parse XML
            var doc = new XmlDocument();
            doc.LoadXml(body.Trim());
            var el = doc.DocumentElement!;
            var ret = el.GetAttribute("ret");
            var err = el.GetAttribute("err");
            return (ret == "y", err);
        }

        public async Task<(bool Success, string Error)> AuthenticateAsync(string aadhaar, string otp)
        {
            // 1) Retrieve txn & build PID
            var txn = _httpContextAccessor.HttpContext!.Session.GetString("TxnId")!;
            var pidXml = BuildPidBlock(aadhaar, otp, txn);
            var pidBase64 = Convert.ToBase64String(Encoding.UTF8.GetBytes(pidXml));

            // 2) Cache PID for e-KYC
            _httpContextAccessor.HttpContext!.Session.SetString("PidData", pidBase64);

            // 3) Build Auth XML & call UIDAI
            var xml = BuildAuthXml(aadhaar, txn, pidBase64);
            var client = _httpFactory.CreateClient();
            var url = $"{Options.UidaiHost}/2.5/" +
                      $"{Options.AuaCode}/{aadhaar[0]}/{aadhaar[1]}/" +
                      $"{Uri.EscapeDataString(Options.LicenseKey)}";
            var resp = await client.PostAsync(url, new StringContent(xml, Encoding.UTF8, "application/xml"));
            var body = await resp.Content.ReadAsStringAsync();

            if (!resp.IsSuccessStatusCode)
                return (false, body);

            // 4) Parse XML
            var doc = new XmlDocument();
            doc.LoadXml(body.Trim());
            var el = doc.DocumentElement!;
            var ret = el.GetAttribute("ret");
            var err = el.GetAttribute("err");
            return (ret == "y", err);
        }

        public async Task<UidData> FetchEKycAsync(string aadhaar)
        {
            // 1) Get cached PID
            var pidBase64 = _httpContextAccessor.HttpContext!.Session.GetString("PidData");
            if (pidBase64 is null)
                throw new InvalidOperationException("No prior Auth data for e-KYC");

            // 2) Build KYC XML & call UIDAI
            var xml = BuildKycXml(pidBase64);
            var client = _httpFactory.CreateClient();
            var url = $"{Options.UidaiHost}/kyc/2.0/" +
                      $"{Options.AuaCode}/{aadhaar[0]}/{aadhaar[1]}/" +
                      $"{Uri.EscapeDataString(Options.LicenseKey)}";
            var resp = await client.PostAsync(url, new StringContent(xml, Encoding.UTF8, "application/xml"));
            var body = await resp.Content.ReadAsStringAsync();

            if (!resp.IsSuccessStatusCode)
                throw new Exception($"e-KYC failed: {body}");

            // 3) Decrypt & parse
            var plain = DecryptKycResponse(body);
            return ParseUidData(plain);
        }

        // --- existing XML/crypto helpers below ---

        public string BuildOtpXml(string aadhaar, string txn)
        {
            var doc = new XmlDocument();
            var otp = doc.CreateElement("Otp");
            otp.SetAttribute("uid", aadhaar);
            otp.SetAttribute("ac", _opts.AuaCode);
            otp.SetAttribute("sa", _opts.SubAuaCode);
            otp.SetAttribute("ver", "2.5");
            otp.SetAttribute("txn", txn);
            otp.SetAttribute("ts", DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss"));
            otp.SetAttribute("lk", _opts.LicenseKey);
            otp.SetAttribute("type", "A");

            var optsEl = doc.CreateElement("Opts");
            optsEl.SetAttribute("ch", "00"); // SMS+Email
            otp.AppendChild(optsEl);

            doc.AppendChild(otp);
            SignXml(doc, "Otp");
            return doc.OuterXml;
        }

        public string BuildPidBlock(string aadhaar, string otp, string txn)
        {
            var doc = new XmlDocument();
            var pid = doc.CreateElement("Pid");
            pid.SetAttribute("ts", DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss"));
            pid.SetAttribute("ver", "1.0");

            var demo = doc.CreateElement("Demo");
            var pi = doc.CreateElement("Pi");
            pi.SetAttribute("ms", "E");
            pi.SetAttribute("mv", DateTime.UtcNow.ToString("yyyy-MM-dd"));
            pi.InnerText = aadhaar;
            demo.AppendChild(pi);
            pid.AppendChild(demo);

            var pv = doc.CreateElement("Pv");
            pv.SetAttribute("otp", otp);
            pid.AppendChild(pv);

            byte[] plain = Encoding.UTF8.GetBytes(pid.OuterXml);
            byte[] sessionKey = new byte[32];
            RandomNumberGenerator.Fill(sessionKey);

            using var aesGcm = new AesGcm(sessionKey);
            byte[] nonce = new byte[12];
            RandomNumberGenerator.Fill(nonce);
            byte[] cipher = new byte[plain.Length];
            byte[] tag = new byte[16];
            aesGcm.Encrypt(nonce, plain, cipher, tag);

            var dataEl = doc.CreateElement("Data");
            dataEl.SetAttribute("type", "X");
            dataEl.InnerText = Convert.ToBase64String(nonce.Concat(cipher).Concat(tag).ToArray());
            pid.AppendChild(dataEl);

            using var rsaEnc = _encCert.GetRSAPublicKey();
            var wrappedKey = rsaEnc.Encrypt(sessionKey, RSAEncryptionPadding.Pkcs1);
            var skeyEl = doc.CreateElement("Skey");
            skeyEl.SetAttribute("ci", DateTime.UtcNow.ToString("yyyyMMdd"));
            skeyEl.InnerText = Convert.ToBase64String(wrappedKey);
            pid.AppendChild(skeyEl);

            using var hmac = new HMACSHA256(sessionKey);
            byte[] hmacValue = hmac.ComputeHash(Encoding.UTF8.GetBytes(pid.OuterXml));
            var hmacEl = doc.CreateElement("Hmac");
            hmacEl.InnerText = Convert.ToBase64String(hmacValue);
            pid.AppendChild(hmacEl);

            return pid.OuterXml;
        }

        public string BuildAuthXml(string aadhaar, string txn, string pidBase64)
        {
            var doc = new XmlDocument();
            var auth = doc.CreateElement("Auth");
            auth.SetAttribute("uid", aadhaar);
            auth.SetAttribute("tid", "public");
            auth.SetAttribute("ac", _opts.AuaCode);
            auth.SetAttribute("sa", _opts.SubAuaCode);
            auth.SetAttribute("ver", "2.5");
            auth.SetAttribute("txn", "UKC:" + txn);
            auth.SetAttribute("lk", _opts.LicenseKey);
            auth.SetAttribute("ts", DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss"));
            auth.SetAttribute("rc", "Y");

            var data = doc.CreateElement("Data");
            data.InnerText = pidBase64;
            auth.AppendChild(data);

            doc.AppendChild(auth);
            SignXml(doc, "Auth");
            return doc.OuterXml;
        }

        public string BuildKycXml(string pidBase64)
        {
            var doc = new XmlDocument();
            var kyc = doc.CreateElement("Kyc");
            kyc.SetAttribute("ver", "2.0");
            kyc.SetAttribute("ts", DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss"));
            kyc.SetAttribute("ra", "FO");
            kyc.SetAttribute("rc", "Y");

            var rad = doc.CreateElement("Rad");
            rad.InnerText = pidBase64;
            kyc.AppendChild(rad);

            doc.AppendChild(kyc);
            SignXml(doc, "Kyc");
            return doc.OuterXml;
        }

        public string DecryptKycResponse(string rawXml)
        {
            var doc = new XmlDocument();
            doc.LoadXml(rawXml);

            var resp = doc.DocumentElement!;
            var cipher64 = resp.InnerText.Trim();
            var cipher = Convert.FromBase64String(cipher64);

            var rsa = _signCert.GetRSAPrivateKey();
            var plain = rsa.Decrypt(cipher, RSAEncryptionPadding.Pkcs1);
            return Encoding.UTF8.GetString(plain);
        }

        public UidData ParseUidData(string kycResXml)
        {
            var doc = new XmlDocument();
            doc.LoadXml(kycResXml);

            var uidNode = doc.GetElementsByTagName("UidData")[0];
            var poi = uidNode.SelectSingleNode("Poi");
            var poa = uidNode.SelectSingleNode("Poa");
            var pht = uidNode.SelectSingleNode("Pht");

            return new UidData
            {
                Name = poi?.Attributes?["name"]?.Value ?? "",
                Address = poa?.InnerText ?? "",
                Photo = pht?.InnerText ?? ""
            };
        }

        private void SignXml(XmlDocument doc, string elementName)
        {
            var signedXml = new SignedXml(doc)
            {
                SigningKey = _signCert.GetRSAPrivateKey()
            };
            var reference = new Reference(string.Empty);
            reference.AddTransform(new XmlDsigEnvelopedSignatureTransform());
            signedXml.AddReference(reference);
            signedXml.ComputeSignature();
            var sigXml = signedXml.GetXml();
            doc.DocumentElement!.AppendChild(doc.ImportNode(sigXml, true));
        }
    }
}
