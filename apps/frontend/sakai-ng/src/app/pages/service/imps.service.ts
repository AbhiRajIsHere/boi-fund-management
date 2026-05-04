// src/app/services/imps.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import * as CryptoJS from 'crypto-js';
import { Observable } from 'rxjs';
import { AppConfigService } from '../../core/services/app-config.service';
 // ⬅️ adjust if your path differs

//
// ─── SHARED TYPES ─────────────────────────────────────────────────────────────
//
export interface Header {
  channel:   string;
  hmac:      string;
  reqId:     string;
  reqType:   string;
  timestamp: string;
  version:   string;
}

export interface Footer {
  nodeName: string;
}

//
// ─── P2A TYPES ─────────────────────────────────────────────────────────────────
//
export interface RemitterDetails {
  remName:    string;
  remUserId?: string;
  remCustId?: string;
  remMobNum:  string;
  remAccNum:  string;
}

export interface BeneDetails {
  beneName?:    string;
  beneAccIfsc:  string;
  beneAccNum:   string;
}

export interface TxnDetails {
  remarks: string;
  amount:  number;
}

export interface P2aRequest {
  header: Header;
  body: {
    remitterDetails: RemitterDetails;
    beneDetails:     BeneDetails;
    txn:             TxnDetails;
  };
}

export interface P2aResponse {
  header: Header;
  body: {
    respCode: string;
    respMsg:  string;
    txnId:    string;
    rrn:      string;
    beneName?: string;
  };
  footer: Footer;
}

//
// ─── CHKTXN TYPES ──────────────────────────────────────────────────────────────
//
export interface CheckTxnRequest {
  header: Header;
  body: { txn: { orgReqId: string; rrn: string } };
}

export interface ChkRemitterDetails {
  remName:   string;
  remMobNum: string;
  remAccNum: string;
}

export interface ChkBeneficiaryDetails {
  beneName?:    string;
  beneAccIfsc:  string;
  beneAccNum:   string;
}

export interface ChkTxnInfo {
  remarks:     string;
  amount:      number;
  orgReqId:    string;
  txnDateTime: string;
}

export interface ChkInnerRespBody {
  respCode: string;
  respMsg:  string;
  txnId:    string;
  rrn:      string;
  beneName: string;
}

export interface CheckTxnDetails {
  remitterDetails: ChkRemitterDetails;
  beneDetails:     ChkBeneficiaryDetails;
  txn:             ChkTxnInfo;
  respBody:        ChkInnerRespBody;
}

export interface CheckTxnResponseBody {
  respCode: string;
  respMsg:  string;
  txnDetails: CheckTxnDetails;
  orgReqId: string;
  rrn:      string;
}

export interface CheckTxnResponse {
  header: Header;
  body:   CheckTxnResponseBody;
  footer: Footer;
}

@Injectable({ providedIn: 'root' })
export class ImpsService {
  // Read from external /assets/config/config.json (loaded at bootstrap by AppConfigService)
  private readonly base: string    = AppConfigService.config.impsApiBaseUrl || '';
  private readonly hmacKey: string = AppConfigService.config.impsHmacKey    || '';

  private readonly p2aUrl    = `${this.base}/p2a`;
  private readonly chktxnUrl = `${this.base}/chktxn`;

  constructor(private http: HttpClient) {}

  //
  // ─── P2A METHOD ───────────────────────────────────────────────────────────────
  //
  processP2a(req: P2aRequest): Observable<P2aResponse> {
    // Compute HMAC over the body JSON (do NOT include the header in the MAC)
    const bodyJson = JSON.stringify(req.body);
    req.header.hmac = CryptoJS.HmacSHA256(bodyJson, this.hmacKey).toString();

    return this.http.post<P2aResponse>(
      this.p2aUrl,
      req,
      { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
    );
  }

  //
  // ─── CHKTXN METHOD ────────────────────────────────────────────────────────────
  //
  checkTransaction(orgReqId: string, rrn: string): Observable<CheckTxnResponse> {
    const body = { txn: { orgReqId, rrn } };
    const bodyJson = JSON.stringify(body);

    // generate a unique reqId
    const reqId = 'INB' + Math.random().toString(36).slice(2, 14);

    const header: Header = {
      channel:   'INB',
      reqId,
      reqType:   'CHKTXN',
      timestamp: new Date().toISOString(),
      version:   '1',
      hmac:      CryptoJS.HmacSHA256(bodyJson, this.hmacKey).toString()
    };

    const payload: CheckTxnRequest = { header, body };

    return this.http.post<CheckTxnResponse>(
      this.chktxnUrl,
      payload,
      { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
    );
  }
}
