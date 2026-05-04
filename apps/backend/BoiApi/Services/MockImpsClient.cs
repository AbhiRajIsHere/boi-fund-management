using System;
using System.Threading.Tasks;

namespace BoiApi.Services
{
    public class MockImpsClient : IImpsClient
    {
        public Task<ListAccPvdResponse> ListAccountProvidersAsync()
        {
            var response = new ListAccPvdResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = "INBMOCK123",
                    ReqType = "LISTACCPVD",
                    Timestamp = DateTime.UtcNow.ToString("o"),
                    Version = "1",
                    Hmac = "MOCK-HMAC"
                },
                Body = new Body
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    AcctPvdList = new[]
                    {
                        new BankProvider { BankName = "BANK OF INDIA", Nbin = "1234" },
                        new BankProvider { BankName = "Aryavart Bank",  Nbin = "5678" }
                    }
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(response);
        }

        public Task<P2aResponse> ProcessP2ATxnAsync(P2aRequest request)
        {
            var resp = new P2aResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "P2A",
                    Timestamp = DateTime.UtcNow.ToString("o"),
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new P2aResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    TxnId = "MOCKTXN123456789",
                    Rrn = "727032349765",
                    BeneName = request.Body.BeneDetails.BeneName
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }

        public Task<P2pResponse> ProcessP2PTxnAsync(P2pRequest request)
        {
            var resp = new P2pResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "P2P",
                    Timestamp = DateTime.UtcNow.ToString("o"),
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new P2pResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    TxnId = "MOCKTXN987654321",
                    Rrn = "727032349765",
                    BeneName = request.Body.BeneDetails.BeneName
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }

        public Task<P2aFirResponse> ProcessP2AFirTxnAsync(P2aFirRequest request)
        {
            var resp = new P2aFirResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "P2AFIR",
                    Timestamp = DateTime.UtcNow.ToString("o"),
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new P2aFirResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    TxnId = "MOCKTXN-FIR-123456",
                    Rrn = "727032349765",
                    BeneName = request.Body.BeneDetails.BeneName
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }
        public Task<P2pFirResponse> ProcessP2pFirTxnAsync(P2pFirRequest request)
        {
            var resp = new P2pFirResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "P2PFIR",
                    Timestamp = DateTime.UtcNow.ToString("o"),
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new P2pFirResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    TxnId = "MOCKTXN-PFIR-123456",
                    Rrn = "727032349765",
                    BeneName = request.Body.BeneDetails.BeneName
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }
        public Task<NameEnquiryP2AResponse> ProcessNameEnquiryP2AAsync(NameEnquiryP2ARequest request)
        {
            var resp = new NameEnquiryP2AResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "NAMEENQP2A",
                    Timestamp = DateTime.UtcNow.ToString("o"),
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new NameEnquiryP2AResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    BeneName = request.Body.BeneDetails.BeneName
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }
        public Task<NameEnquiryP2PResponse> ProcessNameEnquiryP2PAsync(NameEnquiryP2PRequest request)
        {
            var resp = new NameEnquiryP2PResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "NAMEENQP2P",
                    Timestamp = DateTime.UtcNow.ToString("o"),
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new NameEnquiryP2PResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    // echo back or use fixed value
                    BeneName = request.Body.BeneDetails.BeneName
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }
        public Task<CheckTxnResponse> ProcessChkTxnAsync(CheckTxnRequest request)
        {
            var now = DateTime.UtcNow.ToString("o");
            var resp = new CheckTxnResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "CHKTXN",
                    Timestamp = now,
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new CheckTxnResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    OrgReqId = request.Body.Txn.OrgReqId,
                    Rrn = request.Body.Txn.Rrn,
                    TxnDetails = new CheckTxnDetails
                    {
                        RemitterDetails = new ChkRemitterDetails
                        {
                            RemName = "Pankaj Tripathi",
                            RemMobNum = "+919814741111",
                            RemAccNum = "005010000000"
                        },
                        BeneDetails = new ChkBeneficiaryDetails
                        {
                            BeneName = "Arun Srivastava",
                            BeneAccIfsc = "XYBA0000123",
                            BeneAccNum = "005010000000"
                        },
                        Txn = new ChkTxnInfo
                        {
                            Remarks = "Bill Payment",
                            Amount = 120121.10m,
                            OrgReqId = request.Body.Txn.OrgReqId,
                            TxnDateTime = now
                        },
                        RespBody = new ChkInnerRespBody
                        {
                            RespCode = "000",
                            RespMsg = "Success",
                            TxnId = "MOCKCHKTXN123",
                            Rrn = request.Body.Txn.Rrn,
                            BeneName = "Ram Kumar"
                        }
                    }
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }

        public Task<MmidGenResponse> GenerateMmidAsync(MmidGenRequest request)
        {
            var now = DateTime.UtcNow.ToString("o");
            var resp = new MmidGenResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "MMIDGEN",
                    Timestamp = now,
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new MmidGenResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    Mmid = "MOCKMMID123"    // mock 7-digit value
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }

        // … other mocked methods …

        public Task<MmidCanResponse> CancelMmidAsync(MmidCanRequest request)
        {
            var now = DateTime.UtcNow.ToString("o");
            var resp = new MmidCanResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "MMIDCAN",
                    Timestamp = now,
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new MmidCanResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    Mmid = "MOCKMMID123"  // mock value
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }

        public Task<MmidInqResponse> InquireMmidAsync(MmidInqRequest request)
        {
            var now = DateTime.UtcNow.ToString("o");
            var resp = new MmidInqResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "MMIDINQ",
                    Timestamp = now,
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new MmidInqResponseBody
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    Mmid = "MOCKMMID456"    // mock 7-digit MMID
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };

            return Task.FromResult(resp);
        }

        public Task<ListAccPvdResponse> ProcessListAccPvdAsync(ListAccPvdRequest request)
        {
            var now = DateTime.UtcNow.ToString("o");
            var resp = new ListAccPvdResponse
            {
                Header = new Header
                {
                    Channel = "INB",
                    ReqId = request.Header.ReqId,
                    ReqType = "LISTACCPVD",
                    Timestamp = now,
                    Version = request.Header.Version,
                    Hmac = "MOCK-HMAC"
                },
                Body = new Body
                {
                    RespCode = "000",
                    RespMsg = "Success",
                    AcctPvdList = new[]
                    {
                        new BankProvider { BankName = "BANK OF INDIA", Nbin = "1234" },
                        new BankProvider { BankName = "Aryavart Bank",  Nbin = "5678" }
                    }
                },
                Footer = new Footer
                {
                    NodeName = "MockNode"
                }
            };
            return Task.FromResult(resp);
        }

    }
}
