// src/app/pages/check-transaction/check-transaction.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ImpsService,
  P2aRequest,
  P2aResponse,
  CheckTxnResponseBody,
  Header
} from '../service/imps.service';

@Component({
  selector: 'app-check-transaction',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- ── P2A Section ─────────────────────────────────────────────── -->
    <div class="p2a-txn">
      <h3>IMPS P2A Transaction</h3>
      <div class="form-row">
        <label>Remitter Name:    <input #remName    /></label>
        <label>Remitter Mobile:  <input #remMobNum /></label>
        <label>Remitter Account: <input #remAccNum /></label>
      </div>
      <div class="form-row">
        <label>Bene IFSC:        <input #beneIfsc   /></label>
        <label>Bene Acc Num:     <input #beneAccNum /></label>
      </div>
      <div class="form-row">
        <label>Amount:           <input type="number" #amount /></label>
        <label>Remarks:          <input #remarks /></label>
        <button
          (click)="onP2a(
            remName.value,
            remMobNum.value,
            remAccNum.value,
            beneIfsc.value,
            beneAccNum.value,
            +amount.value,
            remarks.value
          )"
          [disabled]="p2aLoading"
        >
          {{ p2aLoading ? 'Processing…' : 'Process P2A' }}
        </button>
      </div>

      <div *ngIf="p2aError" class="error">{{ p2aError }}</div>
      <div *ngIf="p2aResult" class="result">
        <h4>P2A Result:</h4>
        <p><strong>{{ p2aResult.respCode }}</strong> – {{ p2aResult.respMsg }}</p>
        <p>TxnId: {{ p2aResult.txnId }} | RRN: {{ p2aResult.rrn }} | BeneName: {{ p2aResult.beneName }}</p>
      </div>
    </div>

    <hr />

    <!-- ── CHKTXN Section ─────────────────────────────────────────── -->
    <div class="check-txn">
      <h3>IMPS Check Transaction Status</h3>
      <div class="form-row">
        <label>orgReqId: <input #orgReqId /></label>
        <label>RRN:       <input #rrn /></label>
        <button (click)="onCheck(orgReqId.value, rrn.value)" [disabled]="checkLoading">
          {{ checkLoading ? 'Checking…' : 'Check Status' }}
        </button>
      </div>

      <div *ngIf="checkError" class="error">{{ checkError }}</div>
      <div *ngIf="checkResult" class="result">
        <h4>CHKTXN Result:</h4>
        <p><strong>{{ checkResult.respCode }}</strong> – {{ checkResult.respMsg }}</p>
        <h5>Remitter</h5>
        <p>
          {{ checkResult.txnDetails.remitterDetails.remName }} |
          {{ checkResult.txnDetails.remitterDetails.remMobNum }} |
          {{ checkResult.txnDetails.remitterDetails.remAccNum }}
        </p>
        <h5>Beneficiary</h5>
        <p>
          {{ checkResult.txnDetails.beneDetails.beneName }} |
          {{ checkResult.txnDetails.beneDetails.beneAccIfsc }} |
          {{ checkResult.txnDetails.beneDetails.beneAccNum }}
        </p>
        <h5>Txn Info</h5>
        <p>
          {{ checkResult.txnDetails.txn.remarks }} |
          {{ checkResult.txnDetails.txn.amount }} |
          {{ checkResult.txnDetails.txn.txnDateTime }}
        </p>
        <h5>Response Body</h5>
        <p>
          TxnId: {{ checkResult.txnDetails.respBody.txnId }} |
          RRN:   {{ checkResult.txnDetails.respBody.rrn }} |
          BeneName: {{ checkResult.txnDetails.respBody.beneName }}
        </p>
      </div>
    </div>
  `
})
export class CheckTransactionComponent implements OnInit {
  // P2A state
  p2aLoading = false;
  p2aError: string | null = null;
  p2aResult: P2aResponse['body'] | null = null;

  // CHKTXN state
  checkLoading = false;
  checkError: string | null = null;
  checkResult: CheckTxnResponseBody | null = null;

  constructor(private imps: ImpsService) {}

  ngOnInit() {
    // nothing to init
  }

  onP2a(
    remName: string,
    remMobNum: string,
    remAccNum: string,
    beneIfsc: string,      // <-- note the name here
    beneAccNum: string,
    amount: number,
    remarks: string
  ) {
    this.p2aLoading = true;
    this.p2aError = null;
    this.p2aResult = null;

    // Build header
    const reqId = 'INB' + Math.random().toString(36).substr(2, 12);
    const header: Header = {
      channel: 'INB',
      reqId,
      reqType: 'P2A',
      timestamp: new Date().toISOString(),
      version: '1',
      hmac: '' // will be set by the service
    };

    // Build body—note the mapping below:
    const body = {
      remitterDetails: { remName, remMobNum, remAccNum },
      beneDetails:     { beneAccIfsc: beneIfsc, beneAccNum },
      txn:             { remarks, amount }
    };

    const req: P2aRequest = { header, body };

    this.imps.processP2a(req).subscribe({
      next: (res) => {
        this.p2aResult = res.body;
        this.p2aLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.p2aError = 'Failed to process P2A transaction';
        this.p2aLoading = false;
      }
    });
  }


  onCheck(orgReqIdInput: string, rrnInput: string) {
    this.checkLoading = true;
    this.checkError = null;
    this.checkResult = null;

    this.imps.checkTransaction(orgReqIdInput, rrnInput).subscribe({
      next: (res) => {
        this.checkResult = res.body;
        this.checkLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.checkError = 'Failed to fetch transaction status';
        this.checkLoading = false;
      }
    });
  }
}
