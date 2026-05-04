// Services/IIsoTcpClient.cs

namespace IsoProcessor.Services
{
    public interface IIsoTcpClient
    {
        Task<string?> SendAndReceiveAsync(string message);
    }
}