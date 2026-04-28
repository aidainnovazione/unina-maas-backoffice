import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthInterceptorService,
  CreateSurveyRequest,
  CreateSurveyResponse,
  DeleteSurveyResponse,
  GetActiveSurveysResponse,
  GetSurveyResponse,
  ListSurveysResponse,
  SurveyService,
  TRIP_PATH_PREFIX,
  UpdateSurveyRequest,
  UpdateSurveyResponse,
} from '@proto';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SurveyManagerService {
  private readonly authInterceptor = inject(AuthInterceptorService);
  private readonly translateService = inject(TranslateService);
  private readonly toastrService = inject(ToastrService);

  public createSurvey(
    req: CreateSurveyRequest
  ): Observable<CreateSurveyResponse> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(SurveyService.CreateSurvey(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('SURVEY.CREATED')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('SURVEY.CREATE_FAILED')
        );
        throw error;
      })
    );
  }

  public getSurvey(id: string): Observable<GetSurveyResponse> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(SurveyService.GetSurvey({ id }, initReq)).pipe(
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('SURVEY.GET_FAILED')
        );
        throw error;
      })
    );
  }

  public listSurveys(): Observable<ListSurveysResponse> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(SurveyService.ListSurveys({}, initReq)).pipe(
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('SURVEY.LIST_FAILED')
        );
        throw error;
      })
    );
  }

  public updateSurvey(
    updateSurvey: UpdateSurveyRequest
  ): Observable<UpdateSurveyResponse> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(SurveyService.UpdateSurvey(updateSurvey, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('SURVEY.UPDATED')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('SURVEY.UPDATE_FAILED')
        );
        throw error;
      })
    );
  }

  public deleteSurvey(id: string): Observable<DeleteSurveyResponse> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(SurveyService.DeleteSurvey({ id }, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('SURVEY.DELETED')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('SURVEY.DELETE_FAILED')
        );
        throw error;
      })
    );
  }

  public getActiveSurveys(): Observable<GetActiveSurveysResponse> {
    const initReq = this.authInterceptor.interceptor(TRIP_PATH_PREFIX);
    return from(SurveyService.GetActiveSurveys({}, initReq)).pipe(
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('SURVEY.GET_ACTIVE_FAILED')
        );
        throw error;
      })
    );
  }
}
