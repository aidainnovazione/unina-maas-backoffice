import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthInterceptorService,
  CAR_POOLING_PATH_PREFIX,
  CarPooling,
  DailyTrip,
  ReportService as ReportServiceProto,
  TRIP_PATH_PREFIX,
  WeeklyTrip,
} from '@proto';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, map, Observable, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly authInterceptor = inject(AuthInterceptorService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

  public getPublicTransportTripTotal(): Observable<number> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(ReportServiceProto.GetTotalTrips({}, initReq)).pipe(
      map((response) => Number(response.totalTrips) || 0),
      catchError((error) => {
        this.toastr.error(
          this.translate.instant('report.toastr.load_public_transport_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => error);
      })
    );
  }

  public getCarPoolingTripTotal(): Observable<number> {
    const initReq = this.authInterceptor.interceptor(CAR_POOLING_PATH_PREFIX);
    return from(CarPooling.ReportService.GetTotalTrips({}, initReq)).pipe(
      map((response) => Number(response.totalTrips) || 0),
      catchError((error) => {
        this.toastr.error(
          this.translate.instant('report.toastr.load_car_pooling_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => error);
      })
    );
  }

  public getPublicTransportDailyTripsByMonth(
    month: string
  ): Observable<DailyTrip[]> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(ReportServiceProto.DailyTripsByMonth({ month }, initReq)).pipe(
      map((response) =>
        (response.trips || []).map((trip) => ({
          day: trip.day,
          total_trips: trip.totalTrips,
        }))
      ),
      catchError((error) => {
        this.toastr.error(
          this.translate.instant('report.toastr.load_public_transport_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => error);
      })
    );
  }

  public getCarPoolingDailyTripsByMonth(
    month: string
  ): Observable<DailyTrip[]> {
    const initReq = this.authInterceptor.interceptor(CAR_POOLING_PATH_PREFIX);
    return from(
      CarPooling.ReportService.DailyTripsByMonth({ month }, initReq)
    ).pipe(
      map((response) =>
        (response.trips || []).map((trip) => ({
          day: trip.day,
          total_trips: trip.totalTrips,
        }))
      ),
      catchError((error) => {
        this.toastr.error(
          this.translate.instant('report.toastr.load_car_pooling_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => error);
      })
    );
  }

  public getPublicTransportWeeklyTripsByMonth(
    month: string
  ): Observable<WeeklyTrip[]> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(ReportServiceProto.WeeklyTripsByMonth({ month }, initReq)).pipe(
      map((response) =>
        (response.weeks || []).map((week) => ({
          week_start: week.weekStart,
          week_number: week.weekNumber,
          total_trips: week.totalTrips,
        }))
      ),
      catchError((error) => {
        this.toastr.error(
          this.translate.instant('report.toastr.load_public_transport_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => error);
      })
    );
  }

  public getCarPoolingWeeklyTripsByMonth(
    month: string
  ): Observable<WeeklyTrip[]> {
    const initReq = this.authInterceptor.interceptor(CAR_POOLING_PATH_PREFIX);
    return from(
      CarPooling.ReportService.WeeklyTripsByMonth({ month }, initReq)
    ).pipe(
      map((response) =>
        (response.weeks || []).map((week) => ({
          week_start: week.weekStart,
          week_number: week.weekNumber,
          total_trips: week.totalTrips,
        }))
      ),
      catchError((error) => {
        this.toastr.error(
          this.translate.instant('report.toastr.load_car_pooling_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => error);
      })
    );
  }
}
