import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import {
  takeUntilDestroyed,
  toObservable,
  toSignal,
} from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Ticket, TicketOperator, TicketStatus, TicketType } from '@proto';
import { TicketManagerService } from '@ticket-manager/data-access';
import { catchError, finalize, map, of, switchMap } from 'rxjs';

const OPERATOR_LABELS: Record<string, string> = {
  [TicketOperator.TICKET_OPERATOR_EAV]: 'ticket-manager.operator_eav',
  [TicketOperator.TICKET_OPERATOR_ANM]: 'ticket-manager.operator_anm',
  [TicketOperator.TICKET_OPERATOR_TRENITALIA]:
    'ticket-manager.operator_trenitalia',
  [TicketOperator.TICKET_OPERATOR_CTP]: 'ticket-manager.operator_ctp',
  [TicketOperator.TICKET_OPERATOR_CARPOOLING]:
    'ticket-manager.operator_carpooling',
};

const TYPE_LABELS: Record<string, string> = {
  [TicketType.TICKET_TYPE_COMPLAINT]: 'ticket-manager.type_complaint',
  [TicketType.TICKET_TYPE_SUGGESTION]: 'ticket-manager.type_suggestion',
  [TicketType.TICKET_TYPE_OTHER]: 'ticket-manager.type_issue',
};

const STATUS_LABELS: Record<string, string> = {
  [TicketStatus.TICKET_STATUS_OPEN]: 'ticket-manager.status_open',
  [TicketStatus.TICKET_STATUS_IN_PROGRESS]: 'ticket-manager.status_in_progress',
  [TicketStatus.TICKET_STATUS_RESOLVED]: 'ticket-manager.status_resolved',
};

@Component({
  selector: 'ui-ticket-detail-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './ui-ticket-detail-panel.component.html',
})
export class UiTicketDetailPanelComponent {
  private readonly translate = inject(TranslateService);
  private readonly ticketService = inject(TicketManagerService);
  private readonly sanitizer = inject(DomSanitizer);

  public ticket = input.required<Ticket>();
  public closed = output<void>();

  private _objectUrl: string | null = null;

  public photoBlobUrl = toSignal(
    toObservable(
      computed(() => ({ id: this.ticket().id, hasPhoto: !!this.photoUrl() }))
    ).pipe(
      switchMap(({ id, hasPhoto }) => {
        this._revokeObjectUrl();
        if (!id || !hasPhoto) return of(null);
        return this.ticketService.getPhoto(id).pipe(
          map((blob) => {
            this._objectUrl = URL.createObjectURL(blob);
            return this.sanitizer.bypassSecurityTrustUrl(this._objectUrl);
          }),
          catchError(() => of(null))
        );
      }),
      takeUntilDestroyed(),
      finalize(() => this._revokeObjectUrl())
    ),
    { initialValue: null as SafeUrl | null }
  );

  private _revokeObjectUrl(): void {
    if (this._objectUrl) {
      URL.revokeObjectURL(this._objectUrl);
      this._objectUrl = null;
    }
  }

  public operatorLabel = computed(() =>
    this.translate.instant(OPERATOR_LABELS[this.ticket().operator ?? ''] ?? '—')
  );

  public typeLabel = computed(() =>
    this.translate.instant(TYPE_LABELS[this.ticket().type ?? ''] ?? '—')
  );

  public statusLabel = computed(() =>
    this.translate.instant(STATUS_LABELS[this.ticket().status ?? ''] ?? '—')
  );

  public userId = computed(() => {
    const t = this.ticket() as any;
    return t['userId'] ?? t['user_id'] ?? '—';
  });

  public photoUrl = computed(() => {
    const t = this.ticket() as any;
    return t['photoUrl'] ?? t['photo_url'] ?? '';
  });

  public incidentDate = computed(() => {
    const t = this.ticket() as any;
    return t['incidentDate'] ?? t['incident_date'] ?? null;
  });

  public createdAt = computed(() => {
    const t = this.ticket() as any;
    return t['createdAt'] ?? t['created_at'] ?? null;
  });

  public formatDate(value: unknown): string {
    if (!value) return '—';
    // grpc-gateway may return timestamps as ISO strings or { seconds, nanos } objects
    if (typeof value === 'string') {
      return new Date(value).toLocaleDateString();
    }
    if (typeof value === 'object' && value !== null && 'seconds' in value) {
      return new Date(
        Number((value as { seconds: number }).seconds) * 1000
      ).toLocaleDateString();
    }
    return '—';
  }
}
