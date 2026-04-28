import { Component, inject, signal, ViewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import {
  OtpBuilderService,
  OtpManagerService,
} from '@otp-manager/data-access-otp-manager';
import {
  Build,
  BuildConfig,
  DeleteBuildRequest,
  StartBuildRequest,
  StopBuildRequest,
  TransitFeed,
  UpdateBuildRequest,
} from '@proto';
import { UiPopupLoaderComponent } from '@shared/ui';
import { EMPTY } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { UiTableBuildComponent } from '../ui-table-build/ui-table-build.component';

@Component({
  selector: 'feat-otp-manager-builder',
  imports: [TranslatePipe, UiTableBuildComponent, UiPopupLoaderComponent],
  templateUrl: './feat-otp-manager-builder.component.html',
  styleUrl: './feat-otp-manager-builder.component.css',
})
export class FeatOtpManagerBuilderComponent {
  readonly otpManagerService = inject(OtpManagerService);
  readonly otpBuilderService = inject(OtpBuilderService);

  @ViewChild(UiTableBuildComponent) tableBuild?: UiTableBuildComponent;

  public transitFeeds = rxResource({
    loader: () =>
      this.otpManagerService
        .listTransitFeeds()
        .pipe(map((res) => res.transitFeeds ?? [])),
    defaultValue: [] as TransitFeed[],
  });
  public builds = rxResource({
    loader: () =>
      this.otpBuilderService.listBuilds().pipe(map((res) => res.builds ?? [])),
    defaultValue: [] as Build[],
  });

  public isDownloading = signal(false);
  public downloadProgress = signal(0);

  private reloadTimerInterval: ReturnType<typeof setInterval> | null = null;

  ngOnDestroy(): void {
    if (this.reloadTimerInterval) {
      clearInterval(this.reloadTimerInterval);
      this.reloadTimerInterval = null;
    }
  }

  public onUpdatedTimeChange(seconds: number | null): void {
    // stop existing timer
    if (this.reloadTimerInterval) {
      clearInterval(this.reloadTimerInterval);
      this.reloadTimerInterval = null;
    }

    if (seconds && seconds > 0) {
      // set periodic reload
      this.reloadTimerInterval = setInterval(
        () => this.builds.reload(),
        seconds * 1000
      );
    }
  }

  public createBuild(config: BuildConfig): void {
    this.otpBuilderService
      .createBuild(config)
      .pipe(
        tap(() => this.builds.reload()),
        catchError((err) => {
          console.error('Failed to create build', err);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public startBuild(buildId: number): void {
    const req: StartBuildRequest = { id: buildId };

    this.otpBuilderService
      .startBuild(req)
      .pipe(
        tap(() => this.builds.reload()),
        catchError((err) => {
          console.error('Failed to start build', err);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public stopBuild(buildId: number): void {
    const req: StopBuildRequest = { id: buildId };

    this.otpBuilderService
      .stopBuild(req)
      .pipe(
        tap(() => this.builds.reload()),
        catchError((err) => {
          console.error('Failed to stop build', err);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public updateBuild(req: UpdateBuildRequest): void {
    this.otpBuilderService
      .updateBuild(req)
      .pipe(
        tap(() => this.builds.reload()),
        catchError((err) => {
          console.error('Failed to update build', err);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public deleteBuild(buildId: number): void {
    const req: DeleteBuildRequest = { id: buildId };
    this.otpBuilderService
      .deleteBuild(req)
      .pipe(
        tap(() => this.builds.reload()),
        catchError((err) => {
          console.error('Failed to delete build', err);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public downloadBuild(buildId: number): void {
    const req = { id: buildId };

    this.isDownloading.set(true);
    this.downloadProgress.set(0);

    this.otpBuilderService.downloadBuild(req).subscribe({
      next: (progress: number) => {
        this.downloadProgress.set(progress);
      },
      error: (err) => {
        console.error('Failed to download build', err);
        this.isDownloading.set(false);
      },
      complete: () => {
        this.isDownloading.set(false);
      },
    });
  }
}
