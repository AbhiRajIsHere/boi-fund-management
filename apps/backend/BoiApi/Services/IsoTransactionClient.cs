using System;
using System.IO;
using System.Net.Sockets;
using System.Text;
using System.Threading.Tasks;
using BoiApi.Models; // <-- ADD THIS: Assumes your IsoClientSettings class is in this namespace
using Microsoft.Extensions.Options; // <-- ADD THIS

// The namespace should match your project's structure
namespace BoiApi.Services
{
    public interface IIsoTransactionClient
    {
        Task<string> SendTransactionAsync(string actnum, string amt, string scheme, string urn);
        Task<string> SendReversalAsync(string actnum, string originalAmount, string field2, string urn, long originalRrn, string originalSystemDateTime, string solId);
    }

    public class IsoTransactionClient : IIsoTransactionClient
    {
        // --- Configuration is now stored here ---
        private readonly IsoClientSettings _settings;
        // ----------------------------------------

        private static readonly Random _random = new Random();
        private readonly Encoding _encoding = Encoding.GetEncoding("ISO-8859-1");

        // --- The constructor is updated to receive IOptions<T> via Dependency Injection ---
        public IsoTransactionClient(IOptions<IsoClientSettings> settings)
        {
            // The .Value property gives you the actual instance of IsoClientSettings
            _settings = settings.Value;
        }

        /// <summary>
        /// Sends a Financial Transaction Request (MTI 1200)
        /// </summary>
        /// <returns>A string in the format "response_code|transaction_id"</returns>
        public async Task<string> SendTransactionAsync(string actnum, string amt, string scheme, string urn)
        {
            Console.WriteLine("--- Building Financial Transaction (1200) ---");

            string totalAmount = long.Parse(amt).ToString("D12") + "00";
            Console.WriteLine($"Formatted Amount (Field 4): {totalAmount}");

            string hexBitmap = "F0308101000080000000000006000028";
            string bitmap = HexToAscii(hexBitmap);

            string mti = "1200";
            string solId = actnum.Substring(0, 4);

            string field002;
            if (scheme.Equals("PMJJBY", StringComparison.OrdinalIgnoreCase))
            {
                field002 = solId + "0JANBIMAJBY";
            }
            else
            {
                field002 = solId + "0JANBIMASBY";
            }

            long field011_rrn = GetRandomStan();
            string field012_dateTime = DateTime.Now.ToString("yyyyMMdd") + "050000";

            var messageBuilder = new StringBuilder();
            messageBuilder.Append(mti);
            messageBuilder.Append(bitmap);
            messageBuilder.Append(field002.Length.ToString("D2") + field002);
            messageBuilder.Append("400000");
            messageBuilder.Append(totalAmount);
            messageBuilder.Append(field011_rrn);
            messageBuilder.Append(field012_dateTime);
            messageBuilder.Append(DateTime.Now.ToString("yyyyMMdd"));
            messageBuilder.Append("200");
            messageBuilder.Append("06" + "200001");
            messageBuilder.Append("INR");

            string field102 = $"013        01220   {actnum}    ";
            messageBuilder.Append(field102.Length.ToString("D3") + field102);

            string field103 = $"  013        01220   {field002}      ";
            messageBuilder.Append(field103.Length.ToString("D3") + field103);

            messageBuilder.Append("003" + "FSS");

            string field125 = "J" + urn;
            messageBuilder.Append(field125.Length.ToString("D3") + field125);

            string messagePayload = messageBuilder.ToString();
            string finalMessage = messagePayload.Length.ToString("D4") + messagePayload;
            Console.WriteLine($"Final Message to Send: {finalMessage}");

            try
            {
                string response = await SendAndReceiveAsync(finalMessage);

                string responseCode = response.Substring(111, 3);
                string transactionId = response.Substring(response.Length - 9);

                Console.WriteLine($"Response Code: {responseCode}");
                Console.WriteLine($"Transaction ID: {transactionId}");

                // In case of timeout from switch, initiate reversal
                if (responseCode.Equals("91"))
                {
                    await SendReversalAsync(actnum, totalAmount, field002, urn, field011_rrn, field012_dateTime, solId);
                }

                return $"{responseCode}|{transactionId}";
            }
            catch (SocketException ex) when (ex.SocketErrorCode == SocketError.TimedOut)
            {
                Console.WriteLine($"Transaction Timed Out: {ex.Message}");
                // On timeout, we must attempt a reversal.
                await SendReversalAsync(actnum, totalAmount, field002, urn, field011_rrn, field012_dateTime, solId);
                throw new TimeoutException("The transaction timed out. A reversal has been attempted.", ex);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"An error occurred: {ex.Message}");
                throw;
            }
        }

        /// <summary>
        /// Sends a Reversal Request (MTI 1420)
        /// </summary>
        public async Task<string> SendReversalAsync(string actnum, string originalAmount, string field2, string urn, long originalRrn, string originalSystemDateTime, string solId)
        {
            Console.WriteLine("--- Building Reversal Transaction (1420) ---");

            string hexBitmap = "F0308101000081000000000006000028";
            string bitmap = HexToAscii(hexBitmap);

            string mti = "1420";

            var messageBuilder = new StringBuilder();
            messageBuilder.Append(mti);
            messageBuilder.Append(bitmap);
            messageBuilder.Append(field2.Length.ToString("D2") + field2);
            messageBuilder.Append("400000");
            messageBuilder.Append(originalAmount);
            messageBuilder.Append(GetRandomStan());
            messageBuilder.Append(DateTime.Now.ToString("yyyyMMddHHmmss"));
            messageBuilder.Append(DateTime.Now.ToString("yyyyMMdd"));
            messageBuilder.Append("400");
            messageBuilder.Append("03" + "013");
            messageBuilder.Append("INR");

            string field056 = $"1200{originalRrn}{originalSystemDateTime}013";
            messageBuilder.Append(field056.Length.ToString("D3") + field056);

            string field102 = $"013        01220   {actnum}    ";
            messageBuilder.Append(field102.Length.ToString("D3") + field102);

            string field103 = $"  013        01220   {field2}      ";
            messageBuilder.Append(field103.Length.ToString("D3") + field103);

            messageBuilder.Append("003" + "FSS");

            string field125 = "J" + urn;
            messageBuilder.Append(field125.Length.ToString("D3") + field125);

            string messagePayload = messageBuilder.ToString();
            string finalMessage = messagePayload.Length.ToString("D4") + messagePayload;

            Console.WriteLine($"Final Reversal Message to Send: {finalMessage}");

            try
            {
                string response = await SendAndReceiveAsync(finalMessage);

                string responseCode = response.Substring(107, 3);
                string transactionId = response.Substring(response.Length - 9);

                return $"{responseCode}|{transactionId}";
            }
            catch (Exception ex)
            {
                // If a reversal itself fails, there's not much more we can do automatically.
                // This needs to be logged critically for manual intervention.
                Console.WriteLine($"CRITICAL: Reversal transaction failed. Manual reconciliation required. Error: {ex.Message}");
                // Depending on requirements, you might re-throw or return a specific error code.
                throw;
            }
        }

        /// <summary>
        /// Handles the low-level socket communication.
        /// </summary>
        private async Task<string> SendAndReceiveAsync(string message)
        {
            using (var client = new TcpClient())
            {
                // --- USE THE INJECTED SETTINGS ---
                client.SendTimeout = _settings.TimeoutMilliseconds;
                client.ReceiveTimeout = _settings.TimeoutMilliseconds;

                await client.ConnectAsync(_settings.IpAddress, _settings.Port);
                // ---------------------------------

                using (var stream = client.GetStream())
                using (var writer = new StreamWriter(stream, _encoding) { AutoFlush = true })
                using (var reader = new StreamReader(stream, _encoding))
                {
                    await writer.WriteAsync(message);

                    char[] lengthBuffer = new char[4];
                    int bytesRead = await reader.ReadAsync(lengthBuffer, 0, 4);

                    if (bytesRead < 4)
                    {
                        throw new IOException("Failed to read response length header.");
                    }

                    int responseLength = int.Parse(new string(lengthBuffer));

                    char[] responseBuffer = new char[responseLength];
                    // Use ReadBlockAsync for more deterministic reading
                    int totalBytesRead = 0;
                    while (totalBytesRead < responseLength)
                    {
                        int bytesReadThisChunk = await reader.ReadBlockAsync(responseBuffer, totalBytesRead, responseLength - totalBytesRead);
                        if (bytesReadThisChunk == 0)
                        {
                            // The connection was closed before we could read the full message.
                            throw new EndOfStreamException("Connection closed prematurely while reading response body.");
                        }
                        totalBytesRead += bytesReadThisChunk;
                    }

                    return new string(responseBuffer);
                }
            }
        }

        private string HexToAscii(string hex)
        {
            var sb = new StringBuilder();
            for (int i = 0; i < hex.Length; i += 2)
            {
                string hexPair = hex.Substring(i, 2);
                sb.Append((char)Convert.ToByte(hexPair, 16));
            }
            return sb.ToString();
        }

        private long GetRandomStan()
        {
            byte[] buf = new byte[8];
            _random.NextBytes(buf);
            long longRand = BitConverter.ToInt64(buf, 0);
            return Math.Abs(longRand % 900000000000L) + 100000000000L;
        }
    }
}