import { Component, inject, OnInit, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { OtpManagerService } from '@otp-manager/data-access-otp-manager';
import {
  CreateTransitFeedRequest,
  TransitFeed,
  TransitFeedFileRequest,
  UpdateTransitFeedRequest,
} from '@proto';
import { UiPopupLoaderComponent } from '@shared/ui';
import { catchError, EMPTY, tap } from 'rxjs';
import { UiTableSourcesListComponent } from '../ui-table-sources-list/ui-table-sources-list.component';

@Component({
  selector: 'feat-otp-manager-sources',
  imports: [TranslatePipe, UiTableSourcesListComponent, UiPopupLoaderComponent],
  templateUrl: './feat-otp-manager-sources.component.html',
  styleUrl: './feat-otp-manager-sources.component.css',
})
export class FeatOtpManagerSourcesComponent implements OnInit {
  readonly otpManagerService = inject(OtpManagerService);

  // reference to child UI table to control its modal
  public sourcesTable = viewChild<UiTableSourcesListComponent>(
    UiTableSourcesListComponent
  );

  public transitFeeds = signal<TransitFeed[]>([]);
  public isLoading = signal<boolean>(false);

  public isUploading = signal(false);
  public uploadProgress = signal(0);

  ngOnInit(): void {
    this.loadTransitFeeds();
  }

  public loadTransitFeeds(): void {
    this.isLoading.set(true);
    this.otpManagerService
      .listTransitFeeds()
      .pipe(
        tap((response) => {
          this.transitFeeds.set(response.transitFeeds ?? []);
          this.isLoading.set(false);
        }),
        catchError((error) => {
          this.isLoading.set(false);
          console.error('Failed to load transit feeds:', error);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public createTransitFeed(feed: TransitFeed): void {
    const req: CreateTransitFeedRequest = {
      transitFeed: {
        feedId: feed.feedId,
        snapshotURL: feed.snapshotURL,
        type: feed.type,
        region: feed.region,
      },
    };

    this.otpManagerService
      .createTransitFeed(req)
      .pipe(
        tap(() => {
          this.loadTransitFeeds();
        }),
        catchError((error) => {
          console.error('Failed to create transit feed:', error);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public updateTransitFeed(feed: TransitFeed): void {
    const req: UpdateTransitFeedRequest = {
      id: feed.id,
      transitFeed: {
        id: feed.id,
        feedId: feed.feedId,
        snapshotURL: feed.snapshotURL,
        type: feed.type,
        region: feed.region,
        createdAt: feed.created_at,
      },
    };

    this.otpManagerService
      .updateTransitFeed(req)
      .pipe(
        tap(() => {
          this.loadTransitFeeds();
        }),
        catchError((error) => {
          console.error('Failed to update transit feed:', error);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public deleteTransitFeed(id: number): void {
    if (!id) {
      console.error('Invalid feed id for deletion');
      return;
    }

    this.otpManagerService
      .deleteTransitFeed(id)
      .pipe(
        tap(() => {
          this.loadTransitFeeds();
        }),
        catchError((error) => {
          console.error('Failed to delete transit feed:', error);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public uploadTransitFeedFile(transitfeed: TransitFeedFileRequest): void {
    if (!transitfeed?.file || !transitfeed?.feed_id) {
      console.error('Invalid upload request: missing file or feedId');
      return;
    }

    this.isUploading.set(true);
    this.uploadProgress.set(0);

    this.otpManagerService
      .uploadFile(
        transitfeed.file,
        transitfeed.feed_id,
        transitfeed.type,
        transitfeed.region
      )
      .subscribe({
        next: (progress: number) => {
          this.uploadProgress.set(progress);
        },
        error: (error) => {
          console.error('Failed to upload transit feed file:', error);
          this.isUploading.set(false);
        },
        complete: () => {
          this.isUploading.set(false);
          this.loadTransitFeeds();
          this.sourcesTable()?.uploadModal()?.closeModal();
          this.sourcesTable()?.resetUploadWidget();
        },
      });
  }
}
