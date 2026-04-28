import { HttpClient, HttpEventType } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthInterceptorService,
  CreateMultiTransitFeedRequest,
  CreateMultiTransitFeedResponse,
  CreateTransitFeedRequest,
  CreateTransitFeedResponse,
  ListTransitFeedRequest,
  ListTransitFeedResponse,
  OTP_BUILDER_PATH_PREFIX,
  TransitFeedFileResponse,
  TransitFeedResponse,
  TransitFeedService,
  UpdateTransitFeedRequest,
  UpdateTransitFeedResponse,
} from '@proto';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, map, Observable, tap, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OtpManagerService {
  private readonly authInterceptor = inject(AuthInterceptorService);
  private readonly http = inject(HttpClient);
  private readonly translateService = inject(TranslateService);
  private readonly toastrService = inject(ToastrService);

  public createTransitFeed(
    req: CreateTransitFeedRequest
  ): Observable<CreateTransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.CreateTransitFeed(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('TRANSIT_FEED.CREATED_SUCCESS')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.CREATED_FAILED')
        );
        throw error;
      })
    );
  }

  public createMultipleTransitFeeds(
    req: CreateMultiTransitFeedRequest
  ): Observable<CreateMultiTransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.CreateMultiTransitFeed(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('TRANSIT_FEED.MULTI_CREATED_SUCCESS')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.MULTI_CREATED_FAILED')
        );
        throw error;
      })
    );
  }

  public getTransitFeedById(id: number): Observable<TransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.GetTransitFeedById({ id }, initReq)).pipe(
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.FETCH_FAILED')
        );
        throw error;
      })
    );
  }

  public listTransitFeeds(
    req: ListTransitFeedRequest = {}
  ): Observable<ListTransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.ListTransitFeed(req, initReq)).pipe(
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.LIST_FAILED')
        );
        throw error;
      })
    );
  }

  public updateTransitFeed(
    req: UpdateTransitFeedRequest
  ): Observable<UpdateTransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.UpdateTransitFeed(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('TRANSIT_FEED.UPDATED_SUCCESS')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.UPDATED_FAILED')
        );
        throw error;
      })
    );
  }

  public uploadFile(
    file: File,
    feedId: string,
    type?: string,
    region?: string
  ): Observable<number> {
    // Validate that the uploaded file is a ZIP archive
    const fileName = file?.name || '';
    const fileType = file?.type || '';
    const lowerName = fileName.toLowerCase();
    const isZip =
      lowerName.endsWith('.zip') ||
      fileType === 'application/zip' ||
      fileType === 'application/x-zip-compressed';

    if (!isZip) {
      this.toastrService.error(
        this.translateService.instant('TRANSIT_FEED.FILE_MUST_BE_ZIP')
      );
      return throwError(() => new Error('File must be a zip archive'));
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('feed_id', feedId);
    if (type) formData.append('type', type);
    if (region) formData.append('region', region);

    return this.http
      .post<TransitFeedFileResponse>(
        `${OTP_BUILDER_PATH_PREFIX}/api/v1/transit_feed/upload`,
        formData,
        {
          reportProgress: true,
          observe: 'events',
        }
      )
      .pipe(
        map((event) => {
          switch (event.type) {
            case HttpEventType.UploadProgress:
              if (event.total) {
                return Math.round((100 * event.loaded) / event.total);
              }
              return 0;

            case HttpEventType.Response:
              this.toastrService.success(
                this.translateService.instant(
                  'TRANSIT_FEED.FILE_UPLOAD_SUCCESS'
                )
              );
              return 100;

            default:
              return 0;
          }
        }),
        catchError((err) => {
          this.toastrService.error(
            this.translateService.instant('TRANSIT_FEED.FILE_UPLOAD_FAILED')
          );
          return throwError(() => err);
        })
      );
  }

  public deleteTransitFeed(id: number): Observable<void> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.DeleteTransitFeed({ id }, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('TRANSIT_FEED.DELETED_SUCCESS')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.DELETED_FAILED')
        );
        throw error;
      })
    );
  }
}
