import { AlertsApiService } from '@alerts/data-access-alerts';
import { Component, inject, signal } from '@angular/core';
import { Alert, CreateAlertRequest, UpdateAlertRequest } from '@proto';
import { catchError, EMPTY, tap } from 'rxjs';
import { UiAlertsTableComponent } from '../ui-alerts-table/ui-alerts-table.component';

@Component({
  selector: 'feat-alerts-list',
  standalone: true,
  imports: [UiAlertsTableComponent],
  templateUrl: './feat-alerts-list.component.html',
  styleUrl: './feat-alerts-list.component.scss',
})
export class FeatAlertsListComponent {
  private readonly alertsService = inject(AlertsApiService);

  public isLoading = signal(false);
  public alertList = signal<Alert[]>([]);

  constructor() {
    this.loadAlerts();
  }

  public loadAlerts(): void {
    this.isLoading.set(true);
    this.alertsService
      .listAlerts()
      .pipe(
        tap((alerts) => {
          this.alertList.set(alerts);
          this.isLoading.set(false);
        }),
        catchError(() => {
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public createAlert(req: CreateAlertRequest): void {
    this.isLoading.set(true);
    this.alertsService
      .createAlert(req)
      .pipe(
        tap(() => this.loadAlerts()),
        catchError(() => {
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public updateAlert(req: UpdateAlertRequest): void {
    this.isLoading.set(true);
    this.alertsService
      .updateAlert(req)
      .pipe(
        tap(() => this.loadAlerts()),
        catchError(() => {
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public deleteAlert(alert: Alert): void {
    if (!alert.id) {
      return;
    }
    this.isLoading.set(true);
    this.alertsService
      .deleteAlert(alert.id)
      .pipe(
        tap(() => this.loadAlerts()),
        catchError(() => {
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }
}
