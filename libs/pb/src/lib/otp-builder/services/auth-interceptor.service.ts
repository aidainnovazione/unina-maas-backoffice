import { inject, Injectable } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { InitReq } from '../../fetch.pb';

@Injectable({
  providedIn: 'root',
})
export class AuthInterceptorService {
  private readonly oauthService = inject(OAuthService);

  public interceptor(pathPrefix: string): InitReq {
    const authHeader = `Bearer ${this.oauthService.getAccessToken()}`;
    return {
      pathPrefix: pathPrefix,
      headers: {
        Authorization: authHeader,
      },
    };
  }
}

export const OTP_BUILDER_PATH_PREFIX = 'otpbuilder';
export const POI_PATH_PREFIX = 'poi';
export const TRIP_PATH_PREFIX = 'trip';
export const CAR_POOLING_PATH_PREFIX = 'car-pooling';
export const TICKET_MANAGER_PATH_PREFIX = 'tickets';
