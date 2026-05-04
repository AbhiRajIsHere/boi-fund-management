namespace BoiApi.Services
{
    // Root response for LISTACCPVD
    public class ListAccPvdResponse
    {
        public Header Header { get; set; } = new Header();
        public Body Body { get; set; } = new Body();
        public Footer Footer { get; set; } = new Footer();
    }

    public class Header
    {
        public string Channel { get; set; } = default!;
        public string ReqId { get; set; } = default!;
        public string ReqType { get; set; } = default!;
        public string Timestamp { get; set; } = default!;
        public string Version { get; set; } = default!;
        public string? Hmac { get; set; }
    }

    public class Body
    {
        public string RespCode { get; set; } = default!;
        public string RespMsg { get; set; } = default!;
        public BankProvider[] AcctPvdList { get; set; } = Array.Empty<BankProvider>();
    }

    public class BankProvider
    {
        public string BankName { get; set; } = default!;
        public string Nbin { get; set; } = default!;
    }

    public class Footer
    {
        public string NodeName { get; set; } = default!;
    }


    public class P2aRequest
    {
        public Header Header { get; set; } = new Header();
        public P2aBody Body { get; set; } = new P2aBody();
    }

    public class P2aBody
    {
        public RemitterDetails RemitterDetails { get; set; } = new RemitterDetails();
        public BeneDetails BeneDetails { get; set; } = new BeneDetails();
        public TxnDetails Txn { get; set; } = new TxnDetails();
    }

    public class RemitterDetails
    {
        public string RemName { get; set; } = default!;  // e.g. "Pankaj Tripathi"
        public string? RemUserId { get; set; }
        public string? RemCustId { get; set; }
        public string RemMobNum { get; set; } = default!;  // e.g. "+919814741111"
        public string RemAccNum { get; set; } = default!;  // e.g. "01590100000393"
    }

    public class BeneDetails
    {
        public string? BeneName { get; set; }
        public string BeneAccIfsc { get; set; } = default!;  // e.g. "SBIN0000001"
        public string BeneAccNum { get; set; } = default!;  // e.g. "01590100000393"
    }

    public class TxnDetails
    {
        public string Remarks { get; set; } = default!;     // e.g. "Bill Payment"
        public decimal Amount { get; set; }                // e.g. 120121.10
    }

    public class P2aResponse
    {
        public Header Header { get; set; } = new Header();
        public P2aResponseBody Body { get; set; } = new P2aResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class P2aResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public string TxnId { get; set; } = default!;  // "BOId…"
        public string Rrn { get; set; } = default!;  // "727032349765"
        public string? BeneName { get; set; }              // "Arun Srivastava"
    }

    public class P2pRequest
    {
        public Header Header { get; set; } = new Header();
        public P2pBody Body { get; set; } = new P2pBody();
    }

    public class P2pBody
    {
        public RemitterDetails RemitterDetails { get; set; } = new RemitterDetails();
        public P2pBeneDetails BeneDetails { get; set; } = new P2pBeneDetails();
        public TxnDetails Txn { get; set; } = new TxnDetails();
    }

    public class P2pBeneDetails
    {
        public string? BeneName { get; set; }          // optional
        public string BeneMobNum { get; set; } = default!; // e.g. "919876543210"
        public string BeneMmid { get; set; } = default!; // e.g. "1234567"
    }

    public class P2pResponse
    {
        public Header Header { get; set; } = new Header();
        public P2pResponseBody Body { get; set; } = new P2pResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class P2pResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public string TxnId { get; set; } = default!;  // sample txnId :contentReference[oaicite:0]{index=0}&#8203;:contentReference[oaicite:1]{index=1}
        public string Rrn { get; set; } = default!;  // e.g. "727032349765"
        public string? BeneName { get; set; }             // optional
    }

    // --- P2AFIR Models ---

    public class P2aFirRequest
    {
        public Header Header { get; set; } = new Header();
        public P2aFirBody Body { get; set; } = new P2aFirBody();
    }

    public class P2aFirBody
    {
        public RemitterDetails RemitterDetails { get; set; } = new RemitterDetails();
        public BeneDetails BeneDetails { get; set; } = new BeneDetails();
        public InstitutionDetails InstitutionDetails { get; set; } = new InstitutionDetails();
        public TxnDetails Txn { get; set; } = new TxnDetails();
    }

    public class InstitutionDetails
    {
        public string? ForeignExchName { get; set; }           // optional
        public string ForeignExchAccNum { get; set; } = default!; // e.g. "01790700005901"
        public string InterBranchIfsc { get; set; } = default!; // e.g. "SBIN0003215"
        public string Originator { get; set; } = default!; // e.g. "John Doe"
        public string OriginatorRefNo { get; set; } = default!; // e.g. "1234567890"
        public string OriginatorAddress { get; set; } = default!; // e.g. "Delhi"
        public string PurposeCode { get; set; } = default!; // e.g. "01"
    }

    public class P2aFirResponse
    {
        public Header Header { get; set; } = new Header();
        public P2aFirResponseBody Body { get; set; } = new P2aFirResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class P2aFirResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public string TxnId { get; set; } = default!;  // spec sample :contentReference[oaicite:0]{index=0}&#8203;:contentReference[oaicite:1]{index=1}
        public string Rrn { get; set; } = default!;  // "727032349765"
        public string? BeneName { get; set; }             // optional
    }

    // --- P2P FIR Models ---

    public class P2pFirRequest
    {
        public Header Header { get; set; } = new Header();
        public P2pFirBody Body { get; set; } = new P2pFirBody();
    }

    public class P2pFirBody
    {
        public RemitterDetails RemitterDetails { get; set; } = new RemitterDetails();
        public P2pBeneDetails BeneDetails { get; set; } = new P2pBeneDetails();
        public InstitutionDetails InstitutionDetails { get; set; } = new InstitutionDetails();
        public TxnDetails Txn { get; set; } = new TxnDetails();
    }

    public class P2pFirResponse
    {
        public Header Header { get; set; } = new Header();
        public P2pFirResponseBody Body { get; set; } = new P2pFirResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class P2pFirResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public string TxnId { get; set; } = default!;  // e.g. "BOId…"
        public string Rrn { get; set; } = default!;  // e.g. "727032349765"
        public string? BeneName { get; set; }             // optional
    }

    // --- NAMEENQP2A Models ---

    public class NameEnquiryP2ARequest
    {
        public Header Header { get; set; } = new Header();
        public NameEnquiryP2ABody Body { get; set; } = new NameEnquiryP2ABody();
    }

    public class NameEnquiryP2ABody
    {
        public RemitterDetails RemitterDetails { get; set; } = new RemitterDetails();
        public BeneDetails BeneDetails { get; set; } = new BeneDetails();
        public TxnDetails Txn { get; set; } = new TxnDetails();
    }

    public class NameEnquiryP2AResponse
    {
        public Header Header { get; set; } = new Header();
        public NameEnquiryP2AResponseBody Body { get; set; } = new NameEnquiryP2AResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class NameEnquiryP2AResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public string? BeneName { get; set; }              // optional
    }
    // --- NAMEENQP2P Models ---

    public class NameEnquiryP2PRequest
    {
        public Header Header { get; set; } = new Header();
        public NameEnquiryP2PBody Body { get; set; } = new NameEnquiryP2PBody();
    }

    public class NameEnquiryP2PBody
    {
        public RemitterDetails RemitterDetails { get; set; } = new RemitterDetails();
        public P2pBeneDetails BeneDetails { get; set; } = new P2pBeneDetails();
        public TxnDetails Txn { get; set; } = new TxnDetails();
    }

    public class NameEnquiryP2PResponse
    {
        public Header Header { get; set; } = new Header();
        public NameEnquiryP2PResponseBody Body { get; set; } = new NameEnquiryP2PResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class NameEnquiryP2PResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public string? BeneName { get; set; }              // optional
    }

    // --- CHKTXN Models ---

    public class CheckTxnRequest
    {
        public Header Header { get; set; } = new Header();
        public CheckTxnRequestBody Body { get; set; } = new CheckTxnRequestBody();
    }

    public class CheckTxnRequestBody
    {
        public CheckTxnRequestTxn Txn { get; set; } = new CheckTxnRequestTxn();
    }

    public class CheckTxnRequestTxn
    {
        public string OrgReqId { get; set; } = default!;  // e.g. "INBCAC0E32D90C57"
        public string Rrn { get; set; } = default!;  // e.g. "727032349765"
    }

    public class CheckTxnResponse
    {
        public Header Header { get; set; } = new Header();
        public CheckTxnResponseBody Body { get; set; } = new CheckTxnResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class CheckTxnResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public CheckTxnDetails TxnDetails { get; set; } = new CheckTxnDetails();
        public string OrgReqId { get; set; } = default!;  // echo back
        public string Rrn { get; set; } = default!;  // echo back
    }

    public class CheckTxnDetails
    {
        public ChkRemitterDetails RemitterDetails { get; set; } = new ChkRemitterDetails();
        public ChkBeneficiaryDetails BeneDetails { get; set; } = new ChkBeneficiaryDetails();
        public ChkTxnInfo Txn { get; set; } = new ChkTxnInfo();
        public ChkInnerRespBody RespBody { get; set; } = new ChkInnerRespBody();
    }

    public class ChkRemitterDetails
    {
        public string RemName { get; set; } = default!;  // e.g. "Pankaj Tripathi"
        public string RemMobNum { get; set; } = default!;  // e.g. "+919814741111"
        public string RemAccNum { get; set; } = default!;  // e.g. "005010000000"
    }

    public class ChkBeneficiaryDetails
    {
        public string BeneName { get; set; } = default!; // e.g. "Arun Srivastava"
        public string BeneAccIfsc { get; set; } = default!; // e.g. "XYBA0000123"
        public string BeneAccNum { get; set; } = default!; // e.g. "005010000000"
    }

    public class ChkTxnInfo
    {
        public string Remarks { get; set; } = default!; // "Bill Payment"
        public decimal Amount { get; set; }            // 120121.10
        public string OrgReqId { get; set; } = default!; // same as request
        public string TxnDateTime { get; set; } = default!; // e.g. "2023-10-13T07:10:56.872Z"
    }

    public class ChkInnerRespBody
    {
        public string RespCode { get; set; } = default!; // "000"
        public string RespMsg { get; set; } = default!; // "Success"
        public string TxnId { get; set; } = default!; // "BOIf6d16d2f3b7c462e8bdc3243f5c421ed"
        public string Rrn { get; set; } = default!; // same as request
        public string BeneName { get; set; } = default!; // e.g. "Ram Kumar"
    }
    // --- MMIDGEN Models ---

    public class MmidGenRequest
    {
        public Header Header { get; set; } = new Header();
        public MmidGenRequestBody Body { get; set; } = new MmidGenRequestBody();
    }

    public class MmidGenRequestBody
    {
        public CustomerDetails CustomerDetails { get; set; } = new CustomerDetails();
    }

    public class CustomerDetails
    {
        public string CustName { get; set; } = default!;  // e.g. "Pankaj Tripathi"
        public string CustMobNum { get; set; } = default!;  // e.g. "+919814741111"
        public string CustAccNum { get; set; } = default!;  // e.g. "01590100000393"
    }

    public class MmidGenResponse
    {
        public Header Header { get; set; } = new Header();
        public MmidGenResponseBody Body { get; set; } = new MmidGenResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class MmidGenResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public string Mmid { get; set; } = default!;  // e.g. "1234567"
    }

    // --- MMIDCAN Models ---

    public class MmidCanRequest
    {
        public Header Header { get; set; } = new Header();
        public MmidCanRequestBody Body { get; set; } = new MmidCanRequestBody();
    }

    public class MmidCanRequestBody
    {
        // reuse CustomerDetails from MMIDGEN
        public CustomerDetails CustomerDetails { get; set; } = new CustomerDetails();
    }

    public class MmidCanResponse
    {
        public Header Header { get; set; } = new Header();
        public MmidCanResponseBody Body { get; set; } = new MmidCanResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class MmidCanResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public string Mmid { get; set; } = default!;  // e.g. "1234567"
    }

    // --- MMIDINQ Models ---

    public class MmidInqRequest
    {
        public Header Header { get; set; } = new Header();
        public MmidInqRequestBody Body { get; set; } = new MmidInqRequestBody();
    }

    public class MmidInqRequestBody
    {
        // reuse CustomerDetails from MMIDGEN/MMIDCAN
        public CustomerDetails CustomerDetails { get; set; } = new CustomerDetails();
    }

    public class MmidInqResponse
    {
        public Header Header { get; set; } = new Header();
        public MmidInqResponseBody Body { get; set; } = new MmidInqResponseBody();
        public Footer Footer { get; set; } = new Footer();
    }

    public class MmidInqResponseBody
    {
        public string RespCode { get; set; } = default!;  // "000"
        public string RespMsg { get; set; } = default!;  // "Success"
        public string Mmid { get; set; } = default!;  // e.g. "1234567"
    }

    // --- LISTACCPVD Models ---

    public class ListAccPvdRequest
    {
        public Header Header { get; set; } = new Header();
        public ListAccPvdRequestBody Body { get; set; } = new ListAccPvdRequestBody();
    }

    public class ListAccPvdRequestBody
    {
        /// <summary> Optional; when true returns simplified list </summary>
        public bool? Simplified { get; set; }
    }
}
