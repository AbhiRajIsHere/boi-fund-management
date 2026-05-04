// Folder: Services
using System.Text;
using System.Xml;
using System.Xml.Serialization;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Security.Cryptography.Xml;

using Microsoft.Extensions.Options;

public class AadhaarService : IAadhaarService
{
    private readonly HttpClient _httpClient;
    private readonly AadhaarSettings _settings;

    public AadhaarService(HttpClient httpClient, IOptions<AadhaarSettings> settings)
    {
        _httpClient = httpClient;
        _settings = settings.Value;
    }

    // STEP 1: GENERATE OTP
    public async Task<(bool success, string txn, string errorMessage)> GenerateOtpAsync(string aadhaarNumber)
    {
        var txnId = Guid.NewGuid().ToString();

        // The OTP Request API spec is separate. This is an assumed structure.
        var otpRequestXml = $"<Otp uid=\"{aadhaarNumber}\" type=\"A\" txnId=\"{txnId}\"><Opts ch=\"01\"/></Otp>";

        // You would also need to digitally sign this request XML.
        // For simplicity, this step is omitted here but is required in reality.

        var requestUrl = _settings.IsStaging ? _settings.StagingOtpUrl : _settings.ProductionOtpUrl;

        // This is a placeholder. You must implement the actual call based on the OTP Request API spec.
        // var response = await _httpClient.PostAsync(requestUrl, new StringContent(otpRequestXml, Encoding.UTF8, "application/xml"));
        // if (response.IsSuccessStatusCode)
        // {
        //     // Parse response to confirm success
        //     return (true, txnId, null);
        // }

        // --- MOCK IMPLEMENTATION ---
        Console.WriteLine($"Mock OTP request sent for Aadhaar: {aadhaarNumber} with Txn: {txnId}");
        return (true, txnId, "OTP Sent Successfully (Mock)");
    }

    // STEP 2: VERIFY OTP
    public async Task<(bool isAuthenticated, string message)> VerifyOtpAsync(string aadhaarNumber, string otp, string txn)
    {
        try
        {
            // 1. Create PID Block (Page 10)
            var pid = new Pid
            {
                Ts = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss"),
                Ver = _settings.PidVersion,
                Pv = new Pv { Otp = otp }
            };

            var pidXml = SerializeToXmlString(pid);

            // 2. Encryption (Page 30)
            // Generate dynamic session key
            var sessionKey = Aes.Create().Key; // 256-bit AES key

            // Encrypt PID block with session key
            var encryptedPid = EncryptWithAes(pidXml, sessionKey);

            // Encrypt session key with UIDAI's public key
            var (encryptedSessionKey, uidaiCertIdentifier) = EncryptWithRsa(sessionKey);

            // 3. Create HMAC (Page 13)
            var hmac = CreateHmac(pidXml, sessionKey);

            // 4. Construct the Final Auth XML (Page 10)
            var authRequest = new AadhaarAuthRequest
            {
                Uid = aadhaarNumber,
                Ac = _settings.AuaCode,
                Sa = _settings.SubAuaCode,
                Ver = _settings.ApiVersion,
                Txn = txn, // Critical to link with OTP request
                Lk = _settings.AuaLicenseKey,
                Uses = new Uses { Otp = "y" },
                Device = new Device(), // Minimal device info for OTP
                Skey = new Skey { Ci = uidaiCertIdentifier, Value = encryptedSessionKey },
                Data = new Data { Value = encryptedPid },
                Hmac = hmac
            };

            var authXmlString = SerializeToXmlString(authRequest);

            // 5. Digital Signature (Page 14)
            var signedXmlDoc = SignXml(authXmlString);
            var finalRequestXml = signedXmlDoc.OuterXml;

            // 6. Make the API Call (Page 8-9)
            // URL Format: https://<host>/<ver>/<ac>/<uid[0]>/<uid[1]>/<asalk>
            var host = _settings.IsStaging ? _settings.StagingAuthUrl : _settings.ProductionAuthUrl;
            var url = $"{host}/{_settings.AuaCode}/{aadhaarNumber.Substring(0, 1)}/{aadhaarNumber.Substring(1, 1)}/{_settings.AsaLicenseKey}";

            var response = await _httpClient.PostAsync(url, new StringContent(finalRequestXml, Encoding.UTF8, "application/xml"));

            if (!response.IsSuccessStatusCode)
            {
                return (false, $"API call failed with status: {response.StatusCode}");
            }

            var responseXml = await response.Content.ReadAsStringAsync();

            // 7. Parse Response
            // A real implementation would deserialize this into an AuthRes object.
            // <AuthRes ret="y|n" code="..." txn="..." ... />
            if (responseXml.Contains("ret=\"y\""))
            {
                return (true, "Aadhaar Authentication Successful.");
            }
            else
            {
                // Extract error code from response for better message
                return (false, $"Aadhaar Authentication Failed. Response: {responseXml}");
            }
        }
        catch (Exception ex)
        {
            return (false, $"An exception occurred: {ex.Message}");
        }
    }

    #region Security Helpers (Simplified)

    private string SerializeToXmlString<T>(T value)
    {
        var emptyNamespaces = new XmlSerializerNamespaces(new[] { XmlQualifiedName.Empty });
        var serializer = new XmlSerializer(typeof(T));
        var settings = new XmlWriterSettings { OmitXmlDeclaration = true, Indent = false };
        using var stream = new StringWriter();
        using var writer = XmlWriter.Create(stream, settings);
        serializer.Serialize(writer, value, emptyNamespaces);
        return stream.ToString();
    }

    private string EncryptWithAes(string plainText, byte[] key)
    {
        // AES/GCM/NoPadding is specified on Page 30. This is a simplified AES implementation.
        // A proper implementation must use GCM mode and handle the IV/nonce and Auth Tag correctly.
        using var aes = Aes.Create();
        aes.Key = key;
        aes.GenerateIV();
        aes.Mode = CipherMode.CBC; // Note: Doc specifies GCM. This is a simplification.
        aes.Padding = PaddingMode.PKCS7;

        var encryptor = aes.CreateEncryptor(aes.Key, aes.IV);
        using var ms = new MemoryStream();
        ms.Write(aes.IV, 0, aes.IV.Length); // Prepend IV
        using (var cs = new CryptoStream(ms, encryptor, CryptoStreamMode.Write))
        {
            using var sw = new StreamWriter(cs);
            sw.Write(plainText);
        }
        return Convert.ToBase64String(ms.ToArray());
    }

    private (string encryptedKey, string certIdentifier) EncryptWithRsa(byte[] dataToEncrypt)
    {
        // RSA/ECB/PKCS1Padding is specified on Page 30
        var uidaiCert = new X509Certificate2(_settings.UidaiPublicKeyCertPath);
        using var rsa = uidaiCert.GetRSAPublicKey();
        var encryptedData = rsa.Encrypt(dataToEncrypt, RSAEncryptionPadding.Pkcs1);

        // ci attribute is the expiry date of the certificate in YYYYMMDD format (Page 13)
        var certIdentifier = uidaiCert.NotAfter.ToString("yyyyMMdd");

        return (Convert.ToBase64String(encryptedData), certIdentifier);
    }

    private string CreateHmac(string data, byte[] key)
    {
        using var hmac = new HMACSHA256(key);
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(data));
        return Convert.ToBase64String(hash);
    }

    private XmlDocument SignXml(string xmlString)
    {
        var doc = new XmlDocument();
        doc.PreserveWhitespace = true;
        doc.LoadXml(xmlString);

        using var store = new X509Store(StoreName.My, StoreLocation.LocalMachine);
        store.Open(OpenFlags.ReadOnly);
        var certs = store.Certificates.Find(X509FindType.FindByThumbprint, _settings.DigitalCertThumbprint, false);
        if (certs.Count == 0) throw new Exception("Signing Certificate not found.");

        var signingCert = certs[0];

        var signedXml = new SignedXml(doc);
        signedXml.SigningKey = signingCert.GetRSAPrivateKey();

        // As per W3C standards for XML Signature
        var reference = new Reference { Uri = "" };
        reference.AddTransform(new XmlDsigEnvelopedSignatureTransform());
        signedXml.AddReference(reference);

        var keyInfo = new KeyInfo();
        keyInfo.AddClause(new KeyInfoX509Data(signingCert));
        signedXml.KeyInfo = keyInfo;

        signedXml.ComputeSignature();
        var xmlDigitalSignature = signedXml.GetXml();

        doc.DocumentElement.AppendChild(doc.ImportNode(xmlDigitalSignature, true));

        return doc;
    }

    #endregion
}