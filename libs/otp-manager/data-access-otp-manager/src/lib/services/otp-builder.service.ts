import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthInterceptorService,
  BuildConfig,
  BuildRequest,
  BuildResponse,
  DeleteBuildRequest,
  DeleteBuildResponse,
  ListBuildsResponse,
  OTP_BUILDER_PATH_PREFIX,
  OTPBuilderService,
  StartBuildRequest,
  StopBuildRequest,
  UpdateBuildRequest,
} from '@proto';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, map, Observable, tap, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OtpBuilderService {
  private readonly http = inject(HttpClient);
  private readonly authInterceptor = inject(AuthInterceptorService);
  private readonly translateService = inject(TranslateService);
  private readonly toastrService = inject(ToastrService);

  public createBuild(req: BuildConfig): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.CreateBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.CREATED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.CREATED_FAILED')
        );
        throw err;
      })
    );
  }

  public startBuild(req: StartBuildRequest): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.StartBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.STARTED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.STARTED_FAILED')
        );
        throw err;
      })
    );
  }

  public stopBuild(req: StopBuildRequest): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.StopBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.STOPPED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.STOPPED_FAILED')
        );
        throw err;
      })
    );
  }

  public getBuild(req: BuildRequest): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.GetBuild(req, initReq)).pipe(
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.FETCH_FAILED')
        );
        throw err;
      })
    );
  }

  public listBuilds(): Observable<ListBuildsResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.ListBuilds({}, initReq)).pipe(
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.LIST_FAILED')
        );
        throw err;
      })
    );
  }

  public updateBuild(req: UpdateBuildRequest): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.UpdateBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.UPDATED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.UPDATED_FAILED')
        );
        throw err;
      })
    );
  }

  public deleteBuild(req: DeleteBuildRequest): Observable<DeleteBuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.DeleteBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.DELETED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.DELETED_FAILED')
        );
        throw err;
      })
    );
  }

  public downloadBuild(req: BuildRequest): Observable<number> {
    const url = `${OTP_BUILDER_PATH_PREFIX}/api/v1/build/${req.id}/download`;

    return this.http
      .get(url, {
        responseType: 'blob',
        observe: 'events',
        reportProgress: true,
      })
      .pipe(
        map((event: HttpEvent<Blob>) => {
          switch (event.type) {
            case HttpEventType.DownloadProgress:
              if (event.total) {
                return Math.round((100 * event.loaded) / event.total);
              }
              return 0;

            case HttpEventType.Response:
              const blob = event.body!;
              const contentDisposition = event.headers.get(
                'content-disposition'
              );

              // filename extraction
              let filename = 'graph.obj';

              if (contentDisposition) {
                const fnStar = contentDisposition.match(
                  /filename\*\s*=\s*UTF-8''([^;,\s]+)/i
                )?.[1];

                if (fnStar) {
                  try {
                    filename = decodeURIComponent(fnStar.replace(/^"|"$/g, ''));
                  } catch {
                    filename = fnStar.replace(/^"|"$/g, '');
                  }
                } else {
                  const fnMatch = contentDisposition.match(
                    /filename\s*=\s*"([^"]+)"|filename\s*=\s*([^;,\s]+)/i
                  );
                  if (fnMatch) {
                    filename = (fnMatch[1] || fnMatch[2])
                      .replace(/^"|"$/g, '')
                      .replace(/_+$/g, '');
                  }
                }
              }

              // save file
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = filename;
              document.body.appendChild(a);
              a.click();
              a.remove();
              window.URL.revokeObjectURL(url);
              this.toastrService.success(
                this.translateService.instant('BUILD.DOWNLOAD_SUCCESS')
              );
              return 100;

            default:
              return 0;
          }
        }),
        catchError((err) => {
          this.toastrService.error(
            this.translateService.instant('BUILD.DOWNLOAD_FAILED')
          );
          return throwError(() => err);
        })
      );
  }
}
