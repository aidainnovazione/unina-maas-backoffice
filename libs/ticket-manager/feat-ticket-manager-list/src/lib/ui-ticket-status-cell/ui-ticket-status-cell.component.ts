import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateService } from '@ngx-translate/core';
import { TicketStatus } from '@proto';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

interface StatusCellParams extends ICellRendererParams {
  onStatusChange: (id: string, status: TicketStatus) => void;
}

@Component({
  selector: 'ui-ticket-status-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatMenuModule, MatIconModule],
  template: `
    <div class="flex items-center h-full">
      <button
        class="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer border-0 bg-transparent outline-none"
        [class.bg-red-100]="currentStatus === TicketStatus.TICKET_STATUS_OPEN"
        [class.text-red-700]="currentStatus === TicketStatus.TICKET_STATUS_OPEN"
        [class.bg-amber-100]="currentStatus === TicketStatus.TICKET_STATUS_IN_PROGRESS"
        [class.text-amber-700]="currentStatus === TicketStatus.TICKET_STATUS_IN_PROGRESS"
        [class.bg-green-100]="currentStatus === TicketStatus.TICKET_STATUS_RESOLVED"
        [class.text-green-700]="currentStatus === TicketStatus.TICKET_STATUS_RESOLVED"
        [matMenuTriggerFor]="statusMenu"
        (click)="$event.stopPropagation()"
      >
        {{ currentLabel }}
        <mat-icon class="!text-[14px] !w-[14px] !h-[14px] !leading-[14px]">arrow_drop_down</mat-icon>
      </button>

      <mat-menu #statusMenu="matMenu">
        <button mat-menu-item (click)="selectStatus(TicketStatus.TICKET_STATUS_OPEN)">
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
            {{ labels.open }}
          </span>
        </button>
        <button mat-menu-item (click)="selectStatus(TicketStatus.TICKET_STATUS_IN_PROGRESS)">
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
            {{ labels.inProgress }}
          </span>
        </button>
        <button mat-menu-item (click)="selectStatus(TicketStatus.TICKET_STATUS_RESOLVED)">
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
            {{ labels.resolved }}
          </span>
        </button>
      </mat-menu>
    </div>
  `,
  styles: [':host { display: block; }'],
})
export class UiTicketStatusCellComponent implements ICellRendererAngularComp {
  private readonly translate = inject(TranslateService);
  public TicketStatus = TicketStatus;

  public currentStatus!: TicketStatus;
  public currentLabel = '';
  public ticketId!: string;
  private onStatusChangeCb!: (id: string, status: TicketStatus) => void;

  public labels = {
    open: '',
    inProgress: '',
    resolved: '',
  };

  agInit(params: StatusCellParams): void {
    this.currentStatus = params.value;
    this.ticketId = params.data?.id ?? '';
    this.onStatusChangeCb = params.onStatusChange;
    this.labels = {
      open: this.translate.instant('ticket-manager.status_open'),
      inProgress: this.translate.instant('ticket-manager.status_in_progress'),
      resolved: this.translate.instant('ticket-manager.status_resolved'),
    };
    this.currentLabel = this.getLabelForStatus(this.currentStatus);
  }

  refresh(params: StatusCellParams): boolean {
    this.currentStatus = params.value;
    this.currentLabel = this.getLabelForStatus(this.currentStatus);
    return true;
  }

  selectStatus(newStatus: TicketStatus): void {
    if (newStatus !== this.currentStatus) {
      this.currentStatus = newStatus;
      this.currentLabel = this.getLabelForStatus(newStatus);
      this.onStatusChangeCb(this.ticketId, newStatus);
    }
  }

  private getLabelForStatus(status: TicketStatus): string {
    switch (status) {
      case TicketStatus.TICKET_STATUS_OPEN:
        return this.labels.open;
      case TicketStatus.TICKET_STATUS_IN_PROGRESS:
        return this.labels.inProgress;
      case TicketStatus.TICKET_STATUS_RESOLVED:
        return this.labels.resolved;
      default:
        return '';
    }
  }
}
