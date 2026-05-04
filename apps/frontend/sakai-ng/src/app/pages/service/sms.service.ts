// src/app/services/sms.service.ts
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class SmsService {

  private baseUrl = environment.smsApiBaseUrl; // Store base URL in environment.ts

  constructor(private http: HttpClient) {}

  sendSms(options: {
    dcode: string;
    subuid: string;
    pwd: string;
    sender: string;
    pno: string;
    msgtxt: string;
    intflag: string;
    msgtype: string;
    alert: string;
  }) {
    const params = new HttpParams()
      .set('dcode', options.dcode)
      .set('subuid', options.subuid)
      .set('pwd', options.pwd)
      .set('sender', options.sender)
      .set('pno', options.pno)
      .set('msgtxt', options.msgtxt)
      .set('intflag', options.intflag)
      .set('msgtype', options.msgtype)
      .set('alert', options.alert);

    return this.http.get(this.baseUrl, { params });
  }
}
