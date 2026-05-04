import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

/**
 * Your original config keys…
 */
export interface IAppConfig {
  apiUrl: string;
  apiBaseUrl: string;
  impsApiBaseUrl: string;
  smsApiBaseUrl: string;
  impsHmacKey: string;
  isoApiUrl: string;

  /**
   * NEW (optional) flags for iframe/static-token embedding scenarios.
   * If not present in config.json, they simply remain undefined.
   */
  useStaticToken?: boolean;  // when true, prefer staticToken for Authorization
  staticToken?: string;      // the long-lived bearer token value
  iframeModeOnly?: boolean;  // if you want to run in iframe-only behavior in FE
}

@Injectable({
  providedIn: 'root'
})
export class AppConfigService {
  private static settings: IAppConfig;

  constructor(private http: HttpClient) {}

  /**
   * Load /assets/config/config.json once at bootstrap (APP_INITIALIZER).
   */
  public loadAppConfig() {
    return firstValueFrom(
      this.http.get<IAppConfig>('/assets/config/config.json')
    )
      .then(config => {
        // Basic normalization/sanity checks
        if (!config || typeof config !== 'object') {
          throw new Error('Invalid config.json structure.');
        }
        const env = (window as any).__env || {};
        AppConfigService.settings = { ...config, ...env };
        // Optional log to verify static-token wiring in dev
        if (config.useStaticToken) {
          if (!config.staticToken) {
            console.warn(
              '[AppConfig] useStaticToken=true but staticToken is empty/undefined. ' +
              'Auth header may be missing unless a runtime token is supplied.'
            );
          } else {
            // Do NOT log token value. Just confirm presence.
            console.info('[AppConfig] staticToken detected (value hidden).');
          }
        }

        AppConfigService.settings = config;
      })
      .catch((err: any) => {
        console.error('CRITICAL ERROR: Could not load configuration file from /assets/config/config.json');
        console.error(err);
        throw new Error('Application configuration could not be loaded.');
      });
  }

  /**
   * Access the loaded configuration anywhere:
   *   AppConfigService.config.apiUrl
   */
  public static get config(): IAppConfig {
    if (!this.settings) {
      throw new Error('Configuration has not been loaded! Ensure AppConfigService.loadAppConfig() is called via APP_INITIALIZER.');
    }
    return this.settings;
  }

  /**
   * Convenience: are we in static-token mode?
   */
  public static isStaticTokenMode(): boolean {
    return !!this.config.useStaticToken && !!this.config.staticToken;
  }

  /**
   * Convenience: iframe-only behavior flag
   */
  public static isIframeModeOnly(): boolean {
    return !!this.config.iframeModeOnly;
  }

  /**
   * Resolve the token your interceptors can use:
   * - If useStaticToken=true and staticToken present → return staticToken
   * - Else → try localStorage: access_token → authToken
   * - Else → return empty string
   */
  public static resolveAuthToken(): string {
    const cfg = this.config;

    if (cfg.useStaticToken && cfg.staticToken) {
      return cfg.staticToken;
    }

    // Fallback to tokens set by login flows / parent postMessage
    const ls =
      localStorage.getItem('access_token') ??
      localStorage.getItem('authToken') ??
      '';

    return ls || '';
  }
}
