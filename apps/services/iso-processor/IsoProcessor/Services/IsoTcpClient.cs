// Services/IsoTcpClient.cs

using System;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace IsoProcessor.Services
{
    public class IsoTcpClient : IIsoTcpClient
    {
        private readonly ILogger<IsoTcpClient> _logger;
        private readonly string _ipAddress;
        private readonly int _port;
        private readonly int _timeoutMilliseconds;
        private readonly int _expectedResponseLength;

        public IsoTcpClient(IConfiguration configuration, ILogger<IsoTcpClient> logger)
        {
            _logger = logger;
            _logger.LogDebug("Initializing IsoTcpClient constructor...");

            // Read configuration from appsettings.json or external.settings.json
            var hostConfig = configuration.GetSection("FinancialHost");
            _ipAddress = hostConfig["IpAddress"]!;
            _port = int.Parse(hostConfig["Port"]!);
            _timeoutMilliseconds = int.Parse(hostConfig["TimeoutSeconds"]!) * 1000;

            // Read the new setting for the response length check
            _expectedResponseLength = int.Parse(configuration["TransactionSettings:ExpectedResponseLength"]!);

            _logger.LogInformation(
                "IsoTcpClient configured for host {IpAddress}:{Port} with a timeout of {TimeoutSeconds} seconds and expected response length {ExpectedLength}.",
                _ipAddress, _port, _timeoutMilliseconds / 1000, _expectedResponseLength);
        }

        public async Task<string?> SendAndReceiveAsync(string message)
        {
            _logger.LogDebug("SendAndReceiveAsync called with message of length {Length}.", message.Length);
            using var client = new TcpClient();
            _logger.LogDebug("New TcpClient instance created.");

            try
            {
                using var cts = new CancellationTokenSource(_timeoutMilliseconds);
                _logger.LogDebug("Attempting to connect to {IpAddress}:{Port} with timeout {Timeout}ms.", _ipAddress, _port, _timeoutMilliseconds);

                await client.ConnectAsync(_ipAddress, _port, cts.Token);
                _logger.LogInformation("Connection established. Remote endpoint: {RemoteEndpoint}.", client.Client.RemoteEndPoint);

                using var stream = client.GetStream();
                var encoding = Encoding.GetEncoding("ISO-8859-1");

                // --- SEND REQUEST ---
                _logger.LogDebug("Sending message to host...");
                using (var writer = new StreamWriter(stream, encoding, 1024, leaveOpen: true))
                {
                    await writer.WriteAsync(message.AsMemory(), cts.Token);
                    await writer.FlushAsync();
                }
                _logger.LogInformation("Message of length {Length} sent successfully.", message.Length);

                // --- RECEIVE RESPONSE ---
                _logger.LogDebug("Beginning to read response up to {ExpectedLength} characters.", _expectedResponseLength);
                var responseBuilder = new StringBuilder();
                using (var reader = new StreamReader(stream, encoding, true, 1024, leaveOpen: true))
                {
                    var buffer = new char[1];
                    var timeoutTask = Task.Delay(_timeoutMilliseconds, cts.Token);

                    while (responseBuilder.Length < _expectedResponseLength)
                    {
                        _logger.LogTrace("Attempting to read next character. Current length: {CurrentLength}.", responseBuilder.Length);
                        var readTask = reader.ReadAsync(buffer, 0, 1);
                        var completedTask = await Task.WhenAny(readTask, timeoutTask);

                        if (completedTask == timeoutTask)
                        {
                            _logger.LogWarning("Read timeout reached after {TimeoutSeconds} seconds.", _timeoutMilliseconds / 1000);
                            throw new OperationCanceledException("Timeout while reading response from host.");
                        }

                        int charsRead = await readTask;
                        if (charsRead == 0)
                        {
                            _logger.LogWarning("End of stream reached before expected length.");
                            break;
                        }
                        responseBuilder.Append(buffer[0]);
                    }
                }

                string responseMessage = responseBuilder.ToString();
                _logger.LogInformation("Received {Length} characters from host.", responseMessage.Length);
                _logger.LogDebug("Response content (truncated to 200 chars): {ResponseSnippet}...",
                    responseMessage.Length > 200 ? responseMessage.Substring(0, 200) : responseMessage);

                return responseMessage;
            }
            catch (OperationCanceledException ex)
            {
                _logger.LogError(ex, "Operation canceled: timeout after {TimeoutSeconds} seconds while communicating with {IpAddress}:{Port}.",
                    _timeoutMilliseconds / 1000, _ipAddress, _port);
                return null;
            }
            catch (SocketException ex)
            {
                _logger.LogError(ex, "SocketException when communicating with {IpAddress}:{Port}.", _ipAddress, _port);
                return null;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unexpected exception in SendAndReceiveAsync.");
                return null;
            }
            finally
            {
                _logger.LogDebug("SendAndReceiveAsync finished for message of length {Length}.", message.Length);
            }
        }
    }
}
