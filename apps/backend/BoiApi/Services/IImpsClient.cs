using System.Threading.Tasks;

namespace BoiApi.Services
{
    public interface IImpsClient
    {
        Task<ListAccPvdResponse> ListAccountProvidersAsync();
        // ... add other methods here as you mock them (NameEnq, P2A, etc.)
        Task<P2aResponse> ProcessP2ATxnAsync(P2aRequest request);
        Task<P2pResponse> ProcessP2PTxnAsync(P2pRequest request);
        Task<P2aFirResponse> ProcessP2AFirTxnAsync(P2aFirRequest request);
        Task<P2pFirResponse> ProcessP2pFirTxnAsync(P2pFirRequest request);
        Task<NameEnquiryP2AResponse> ProcessNameEnquiryP2AAsync(NameEnquiryP2ARequest request);
        Task<NameEnquiryP2PResponse> ProcessNameEnquiryP2PAsync(NameEnquiryP2PRequest request);
        Task<CheckTxnResponse> ProcessChkTxnAsync(CheckTxnRequest request);
        Task<MmidGenResponse> GenerateMmidAsync(MmidGenRequest request);
        Task<MmidCanResponse> CancelMmidAsync(MmidCanRequest request);
        Task<MmidInqResponse> InquireMmidAsync(MmidInqRequest request);
        Task<ListAccPvdResponse> ProcessListAccPvdAsync(ListAccPvdRequest request);
    }
}
