import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AppConfigService } from '../../core/services/app-config.service';
import { ApiEndpoints } from '../../core/constants/api-endpoints.constants';

// 1. REMOVE the old import for the environment file
// import { environment } from '../../../environments/environment';

// 2. IMPORT the AppConfigService and your ApiEndpoints constants

@Injectable({ providedIn: 'root' })
export class TransactionReceiverService {
  // 3. CONSTRUCT the URL using AppConfigService and the new constant
  private transactionApiUrl = `${AppConfigService.config.apiUrl}/${ApiEndpoints.TRANSACTIONS.BASE}`;

  constructor(private http: HttpClient) {}

  sendTransaction(data: any) {
    // 4. USE the specific endpoint constant for the POST request
    const endpoint = `${this.transactionApiUrl}/${ApiEndpoints.TRANSACTIONS.RECEIVE}`;
    return this.http.post(endpoint, data);
  }

  getAllTransactions() {
    // This method already uses the correctly constructed base URL, so no change is needed here.
    return this.http.get(this.transactionApiUrl);
  }
}