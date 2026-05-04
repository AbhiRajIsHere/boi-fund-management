import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { AppConfigService } from "../../core/services/app-config.service";
import { ApiEndpoints, ApiQueryParams } from "../../core/constants/api-endpoints.constants";

// 1. REMOVE the old import for the environment file
// import { environment } from "../../../environments/environment";

// 2. IMPORT the new AppConfigService that loads config.json

// (Optional but Recommended) Import your endpoint constants


@Injectable({ providedIn: 'root' })
export class UserService {
  // 3. CHANGE the source of the apiUrl to come from the static AppConfigService
  private apiUrl = AppConfigService.config.apiUrl;

  constructor(private http: HttpClient) {}

  getUserByEmail(email: string) {
    // No change needed here, as it's already using the this.apiUrl property
    // For even better code, we use the ApiEndpoints constant
    const endpoint = `${ApiEndpoints.USERS.BY_EMAIL}/${encodeURIComponent(email)}`;
    return this.http.get<any>(`${this.apiUrl}/${endpoint}`);
  }

  getUserRoles(userId: number) {
    // Using constants for both the endpoint and the query parameter key
    const endpoint = `${ApiEndpoints.USER_ROLES}?${ApiQueryParams.USER_ID}=${userId}`;
    return this.http.get<any[]>(`${this.apiUrl}/${endpoint}`);
  }

  getRole(roleId: number) {
    const endpoint = `${ApiEndpoints.ROLES}/${roleId}`;
    return this.http.get<any>(`${this.apiUrl}/${endpoint}`);
  }
}