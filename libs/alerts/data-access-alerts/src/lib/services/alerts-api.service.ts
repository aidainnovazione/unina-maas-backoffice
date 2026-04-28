import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  Alert,
  AlertService,
  AuthInterceptorService,
  CreateAlertRequest,
  TRIP_PATH_PREFIX,
  UpdateAlertRequest,
} from '@proto';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, map, Observable, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AlertsApiService {
  private readonly authInterceptor = inject(AuthInterceptorService);
  private readonly translate = inject(TranslateService);
  private readonly toastr = inject(ToastrService);

  public listAlerts(): Observable<Alert[]> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(AlertService.ListAlerts({}, initReq)).pipe(
      map((response) => response?.alerts ?? []),
      catchError((err) => {
        this.toastr.error(
          this.translate.instant('alert.toastr.load_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => err);
      })
    );
  }

  public createAlert(req: CreateAlertRequest): Observable<Alert> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(AlertService.CreateAlert(req, initReq)).pipe(
      map((response) => {
        this.toastr.success(
          this.translate.instant('alert.toastr.create_success'),
          this.translate.instant('common.success')
        );
        return response.alert ?? {};
      }),
      catchError((err) => {
        this.toastr.error(
          this.translate.instant('alert.toastr.create_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => err);
      })
    );
  }

  public updateAlert(req: UpdateAlertRequest): Observable<Alert> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(AlertService.UpdateAlert(req, initReq)).pipe(
      map((response) => {
        this.toastr.success(
          this.translate.instant('alert.toastr.update_success'),
          this.translate.instant('common.success')
        );
        return response.alert ?? {};
      }),
      catchError((err) => {
        this.toastr.error(
          this.translate.instant('alert.toastr.update_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => err);
      })
    );
  }

  public deleteAlert(id: string): Observable<void> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(AlertService.DeleteAlert({ id }, initReq)).pipe(
      map(() => {
        this.toastr.success(
          this.translate.instant('alert.toastr.delete_success'),
          this.translate.instant('common.success')
        );
      }),
      catchError((err) => {
        this.toastr.error(
          this.translate.instant('alert.toastr.delete_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => err);
      })
    );
  }
}
