import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { startWith } from 'rxjs';
import { NgSelectModule } from '@ng-select/ng-select';
import { TicketManagerService } from '@ticket-manager/data-access';
import {
  ListAllTicketsRequest,
  Ticket,
  TicketOperator,
  TicketStatus,
  TicketType,
} from '@proto';
import { agGridTheme } from '@shared/config';
import {
  ITitle,
  UiButtonComponent,
  UiDateRangeInputComponent,
  UiTableLoadingComponent,
  UiTableNoRowsComponent,
  UiTitleComponent,
} from '@shared/ui';
import { AgGridAngular } from 'ag-grid-angular';
import {
  ClientSideRowModelApiModule,
  ClientSideRowModelModule,
  ColDef,
  ColumnAutoSizeModule,
  GridApi,
  GridOptions,
  GridReadyEvent,
  HeaderValueGetterParams,
  ModuleRegistry,
  NumberFilterModule,
  PaginationModule,
  RenderApiModule,
  RowApiModule,
  TextFilterModule,
  TooltipModule,
  ValidationModule,
} from 'ag-grid-community';
import { finalize, tap } from 'rxjs';
import { UiTicketDetailPanelComponent } from '../ui-ticket-detail-panel/ui-ticket-detail-panel.component';
import { UiTicketStatusCellComponent } from '../ui-ticket-status-cell/ui-ticket-status-cell.component';

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ClientSideRowModelApiModule,
  PaginationModule,
  ColumnAutoSizeModule,
  RenderApiModule,
  RowApiModule,
  TextFilterModule,
  NumberFilterModule,
  TooltipModule,
  ValidationModule,
]);

const OPERATOR_LABELS: Record<string, string> = {
  [TicketOperator.TICKET_OPERATOR_EAV]: 'ticket-manager.operator_eav',
  [TicketOperator.TICKET_OPERATOR_ANM]: 'ticket-manager.operator_anm',
  [TicketOperator.TICKET_OPERATOR_TRENITALIA]:
    'ticket-manager.operator_trenitalia',
  [TicketOperator.TICKET_OPERATOR_CTP]: 'ticket-manager.operator_ctp',
  [TicketOperator.TICKET_OPERATOR_CARPOOLING]: 'ticket-manager.operator_carpooling',
};

const TYPE_LABELS: Record<string, string> = {
  [TicketType.TICKET_TYPE_COMPLAINT]: 'ticket-manager.type_complaint',
  [TicketType.TICKET_TYPE_SUGGESTION]: 'ticket-manager.type_suggestion',
  [TicketType.TICKET_TYPE_OTHER]: 'ticket-manager.type_issue',
};

@Component({
  selector: 'feat-ticket-manager-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslatePipe,
    AgGridAngular,
    FormsModule,
    NgSelectModule,
    UiButtonComponent,
    UiDateRangeInputComponent,
    UiTitleComponent,
    UiTicketDetailPanelComponent,
  ],
  templateUrl: './feat-ticket-manager-list.component.html',
  styleUrl: './feat-ticket-manager-list.component.css',
})
export class FeatTicketManagerListComponent implements OnInit {
  private readonly ticketService = inject(TicketManagerService);
  private readonly translate = inject(TranslateService);
  private readonly langSignal = toSignal(
    this.translate.onLangChange.pipe(startWith(null))
  );

  public title: ITitle = {
    title: 'ticket-manager.segnalazioni',
    subtitle: 'ticket-manager.subtitle',
    icon: 'report',
  };

  // Filter signals
  public operatorFilter = signal<TicketOperator | undefined>(undefined);
  public statusFilter = signal<TicketStatus | undefined>(undefined);
  public typeFilter = signal<TicketType | undefined>(undefined);
  public dateFrom = signal<Date | undefined>(undefined);
  public dateTo = signal<Date | undefined>(undefined);

  // Data signals
  public tickets = signal<Ticket[]>([]);
  public total = signal(0);
  public isLoading = signal(false);
  public selectedTicket = signal<Ticket | null>(null);

  // Date range computed for ngModel binding
  public dateRange = computed(() => ({
    start: this.dateFrom() ?? null,
    end: this.dateTo() ?? null,
  }));

  // Filter options for ng-select dropdowns (re-evaluated when translations load/change)
  public operatorOptionsTranslated = computed(() => {
    this.langSignal();
    return [
      { value: TicketOperator.TICKET_OPERATOR_EAV, label: this.translate.instant('ticket-manager.operator_eav') },
      { value: TicketOperator.TICKET_OPERATOR_ANM, label: this.translate.instant('ticket-manager.operator_anm') },
      { value: TicketOperator.TICKET_OPERATOR_TRENITALIA, label: this.translate.instant('ticket-manager.operator_trenitalia') },
      { value: TicketOperator.TICKET_OPERATOR_CTP, label: this.translate.instant('ticket-manager.operator_ctp') },
      { value: TicketOperator.TICKET_OPERATOR_CARPOOLING, label: this.translate.instant('ticket-manager.operator_carpooling') },
    ];
  });

  public statusOptionsTranslated = computed(() => {
    this.langSignal();
    return [
      { value: TicketStatus.TICKET_STATUS_OPEN, label: this.translate.instant('ticket-manager.status_open') },
      { value: TicketStatus.TICKET_STATUS_IN_PROGRESS, label: this.translate.instant('ticket-manager.status_in_progress') },
      { value: TicketStatus.TICKET_STATUS_RESOLVED, label: this.translate.instant('ticket-manager.status_resolved') },
    ];
  });

  public typeOptionsTranslated = computed(() => {
    this.langSignal();
    return [
      { value: TicketType.TICKET_TYPE_COMPLAINT, label: this.translate.instant('ticket-manager.type_complaint') },
      { value: TicketType.TICKET_TYPE_SUGGESTION, label: this.translate.instant('ticket-manager.type_suggestion') },
      { value: TicketType.TICKET_TYPE_OTHER, label: this.translate.instant('ticket-manager.type_issue') },
    ];
  });

  // ag-grid
  public gridApi: GridApi | null = null;
  public theme = agGridTheme;

  private formatDateValue(value: unknown): string {
    if (!value) return '—';
    if (typeof value === 'string') return new Date(value).toLocaleDateString();
    if (typeof value === 'object' && value !== null && 'seconds' in value) {
      return new Date(
        Number((value as { seconds: number }).seconds) * 1000,
      ).toLocaleDateString();
    }
    return '—';
  }

  public defaultColDef: ColDef = {
    filter: true,
    filterParams: { maxNumConditions: 1 },
    resizable: false,
    flex: 1,
    sortable: false,
    tooltipValueGetter: (params) => params.value,
    headerValueGetter: (params: HeaderValueGetterParams) =>
      this.translate.instant(params.colDef.headerName ?? '-'),
  };

  public cols: ColDef<Ticket>[] = [
    {
      headerName: 'ticket-manager.user',
      field: 'userId',
    },
    {
      headerName: 'ticket-manager.operator',
      field: 'operator',
      valueFormatter: (params) =>
        this.translate.instant(OPERATOR_LABELS[params.value] ?? '—'),
    },
    {
      headerName: 'ticket-manager.type',
      field: 'type',
      valueFormatter: (params) =>
        this.translate.instant(TYPE_LABELS[params.value] ?? '—'),
    },
    {
      headerName: 'ticket-manager.incident_date',
      field: 'incidentDate',
      valueFormatter: (params) => this.formatDateValue(params.value),
    },
    {
      headerName: 'ticket-manager.created_at',
      field: 'createdAt',
      valueFormatter: (params) => this.formatDateValue(params.value),
    },
    {
      headerName: 'ticket-manager.status',
      field: 'status',
      cellRenderer: UiTicketStatusCellComponent,
      cellRendererParams: {
        onStatusChange: (id: string, status: TicketStatus) =>
          this.onStatusChange(id, status),
      },
    },
  ];

  public gridOptions: GridOptions<Ticket> = {
    defaultColDef: this.defaultColDef,
    noRowsOverlayComponent: UiTableNoRowsComponent,
    loadingOverlayComponent: UiTableLoadingComponent,
    theme: this.theme,
    pagination: true,
    paginationAutoPageSize: true,
    columnDefs: this.cols,
    getRowId: (p) => p.data.id ?? '',
    onRowClicked: (e) => this.selectedTicket.set(e.data ?? null),
  };

  ngOnInit(): void {
    this.loadTickets();
  }

  public loadTickets(): void {
    this.isLoading.set(true);
    const req: ListAllTicketsRequest = {};
    if (this.operatorFilter()) req.operator_filter = this.operatorFilter();
    if (this.statusFilter()) req.status_filter = this.statusFilter();
    if (this.typeFilter()) req.type_filter = this.typeFilter();
    // Pass dates as ISO strings — grpc-gateway-ts JSON mapping handles them
    if (this.dateFrom()) req.date_from = this.dateFrom()?.toISOString() as any;
    if (this.dateTo()) req.date_to = this.dateTo()?.toISOString() as any;

    this.ticketService
      .listAllTickets(req)
      .pipe(
        tap((res) => {
          this.tickets.set(res.tickets ?? []);
          this.total.set(res.total ?? 0);
        }),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe();
  }

  public onOperatorFilterChange(item: { value: TicketOperator; label: string } | null): void {
    this.operatorFilter.set(item?.value ?? undefined);
    this.loadTickets();
  }

  public onStatusFilterChange(item: { value: TicketStatus; label: string } | null): void {
    this.statusFilter.set(item?.value ?? undefined);
    this.loadTickets();
  }

  public onTypeFilterChange(item: { value: TicketType; label: string } | null): void {
    this.typeFilter.set(item?.value ?? undefined);
    this.loadTickets();
  }

  public onDateRangeChange(value: { start: Date | null; end: Date | null }): void {
    this.dateFrom.set(value.start ?? undefined);
    this.dateTo.set(value.end ?? undefined);
    this.loadTickets();
  }

  public onStatusChange(id: string, status: TicketStatus): void {
    this.ticketService
      .updateTicketStatus(id, status)
      .pipe(
        tap((res) => {
          if (res.ticket) {
            this.gridApi?.applyTransaction({ update: [res.ticket] });
          }
        }),
      )
      .subscribe();
  }

  public downloadCSV(): void {
    this.ticketService
      .exportCSV({
        operatorFilter: this.operatorFilter(),
        statusFilter: this.statusFilter(),
        typeFilter: this.typeFilter(),
      })
      .pipe(
        tap((blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'segnalazioni.csv';
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.URL.revokeObjectURL(url);
        }),
      )
      .subscribe();
  }

  public onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
    this.gridApi.refreshHeader();
  }
}
