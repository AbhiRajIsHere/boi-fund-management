public class SmsService
{
    private readonly HttpClient _httpClient;

    public SmsService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<bool> SendSmsAsync(string phoneNumber, string message)
    {
        try
        {
            var baseUrl = "https://172.1.75.28/axiomdbrec/pushlistener";
            var queryParams = new Dictionary<string, string>
            {
                { "dcode", "17" },
                { "subuid", "CRQ13661" },
                { "pwd", "SVvObIykNhTmaTI3DvhB4g==" },
                { "sender", "BOIIND" },
                { "pno", phoneNumber },
                { "msgtxt", Uri.EscapeDataString(message) },
                { "intflag", "1" },
                { "msgtype", "S" },
                { "alert", "0XXXX" }  // Replace this with valid value
            };

            var fullUrl = $"{baseUrl}?{string.Join("&", queryParams.Select(kv => $"{kv.Key}={kv.Value}"))}";
            var response = await _httpClient.GetAsync(fullUrl);
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            // Log the exception
            Console.WriteLine(ex.Message);
            return false;
        }
    }
}
