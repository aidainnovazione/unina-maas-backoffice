import {
  Component,
  DestroyRef,
  inject,
  input,
  OnDestroy,
  output,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Alert, CreateAlertRequest, UpdateAlertRequest } from '@proto';
import { agGridTheme, ThemeService } from '@shared/config';
import {
  UiButtonComponent,
  UiModalComponent,
  UiSearchbarComponent,
  UiTableLoadingComponent,
  UiTableNoRowsComponent,
} from '@shared/ui';
import { AgGridAngular } from 'ag-grid-angular';
import {
  ClientSideRowModelModule,
  ColDef,
  ColumnAutoSizeModule,
  GridApi,
  GridOptions,
  GridReadyEvent,
  HeaderValueGetterParams,
  ModuleRegistry,
  PaginationModule,
  QuickFilterModule,
  RenderApiModule,
  RowApiModule,
  TextFilterModule,
  TooltipModule,
  ValidationModule,
  ValueFormatterParams,
} from 'ag-grid-community';
import { DateTime } from 'luxon';
import { tap } from 'rxjs';
import { UiAlertActionCellComponent } from '../ui-alert-action-cell/ui-alert-action-cell.component';
import { UiAlertFormModalComponent } from '../ui-alert-form-modal/ui-alert-form-modal.component';
import { UiAlertToggleCellComponent } from '../ui-alert-toggle-cell/ui-alert-toggle-cell.component';

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  PaginationModule,
  ColumnAutoSizeModule,
  RenderApiModule,
  RowApiModule,
  TextFilterModule,
  TooltipModule,
  ValidationModule,
  QuickFilterModule,
]);

@Component({
  selector: 'ui-alerts-table',
  standalone: true,
  imports: [
    TranslatePipe,
    AgGridAngular,
    UiSearchbarComponent,
    UiButtonComponent,
    UiModalComponent,
    UiAlertFormModalComponent,
  ],
  templateUrl: './ui-alerts-table.component.html',
  styleUrl: './ui-alerts-table.component.scss',
})
export class UiAlertsTableComponent implements OnDestroy {
  readonly translate = inject(TranslateService);
  readonly themeService = inject(ThemeService);
  private destroyRef = inject(DestroyRef);

  public alerts = input<Alert[]>([]);
  public isLoading = input<boolean>(false);

  public newAlert = output<CreateAlertRequest>();
  public editAlert = output<UpdateAlertRequest>();
  public deleteAlert = output<Alert>();
  public refreshClick = output<void>();
  public toggleActive = output<UpdateAlertRequest>();

  public deleteModal = viewChild<UiModalComponent>('deleteModal');
  public formModal = viewChild<UiAlertFormModalComponent>('formModal');

  public gridApi: GridApi | null = null;
  public theme = agGridTheme;

  cols: ColDef<Alert>[] = [
    {
      headerName: 'alert.title',
      field: 'title',
    },
    {
      headerName: 'alert.question',
      field: 'question',
    },
    {
      headerName: 'alert.startDate',
      field: 'startDate' as any,
      valueFormatter: (p: ValueFormatterParams) => this.formatDate(p.value),
    },
    {
      headerName: 'alert.endDate',
      field: 'endDate' as any,
      valueFormatter: (p: ValueFormatterParams) => this.formatDate(p.value),
    },
    {
      headerName: 'alert.active',
      field: 'active',
      cellRenderer: UiAlertToggleCellComponent,
      cellRendererParams: {
        onToggle: (row: Alert, checked: boolean) =>
          this.onToggleActive(row, checked),
      },
      sortable: false,
      filter: false,
      editable: false,
      width: 110,
      maxWidth: 110,
    },
    {
      headerName: 'common.actions',
      field: 'id' as any,
      cellRenderer: UiAlertActionCellComponent,
      cellRendererParams: {
        edit: (row: Alert) => this.onEdit(row),
        delete: (row: Alert) => this.onDelete(row),
      },
      sortable: false,
      filter: false,
      editable: false,
      suppressHeaderMenuButton: true,
      suppressHeaderFilterButton: true,
      headerClass: 'actions-header-hidden',
      width: 100,
      minWidth: 100,
      maxWidth: 100,
      resizable: false,
      flex: 0,
    },
  ];

  defaultColDef: ColDef = {
    filter: true,
    filterParams: { maxNumConditions: 1 },
    resizable: false,
    flex: 1,
    sortable: false,
    editable: false,
    tooltipValueGetter: (params) => params.value,
    headerValueGetter: (params: HeaderValueGetterParams) =>
      this.translate.instant(params.colDef.headerName || '-'),
  };

  gridOptions: GridOptions = {
    defaultColDef: this.defaultColDef,
    noRowsOverlayComponent: UiTableNoRowsComponent,
    loadingOverlayComponent: UiTableLoadingComponent,
    enableCellTextSelection: true,
    suppressHorizontalScroll: true,
    suppressDragLeaveHidesColumns: true,
    theme: this.theme,
    pagination: true,
    paginationAutoPageSize: false,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100],
    domLayout: 'normal',
    columnDefs: this.cols,
    getRowId: (params) => (params.data as any).id?.toString(),
  };

  onGridReady(params: GridReadyEvent<Alert>) {
    this.gridApi = params.api;

    if (this.gridApi) {
      this.gridApi.sizeColumnsToFit();
      this.gridApi.refreshCells({ force: true });
    }

    this.translate.onLangChange
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap(() => {
          if (this.gridApi && !this.gridApi.isDestroyed()) {
            this.gridApi.refreshHeader();
            this.gridApi.refreshCells({ force: true });
          }
        })
      )
      .subscribe();
  }

  public openAddModal() {
    this.formModal()?.openCreate();
  }

  public onEdit(alert: Alert) {
    this.formModal()?.openEdit(alert);
  }

  public onDelete(alert: Alert) {
    this.deleteModal()?.openModal(alert);
  }

  public confirmDelete(alert: Alert | null) {
    if (alert) {
      this.deleteAlert.emit(alert);
      this.deleteModal()?.closeModal();
    }
  }

  public cancelDelete() {
    this.deleteModal()?.closeModal();
  }

  public onCreate(req: CreateAlertRequest) {
    this.newAlert.emit(req);
  }

  public onUpdate(req: UpdateAlertRequest) {
    this.editAlert.emit(req);
  }

  public onToggleActive(alert: Alert, checked: boolean): void {
    const a = alert as any;
    this.toggleActive.emit({
      id: a.id,
      title: a.title,
      question: a.question,
      description: a.description,
      start_date: a.start_date ?? a.startDate,
      end_date: a.end_date ?? a.endDate,
      name_link_button: a.name_link_button ?? a.nameLinkButton,
      alert_links: a.alert_links ?? a.alertLinks,
      active: checked,
      username: a.username,
      tenant: a.tenant,
    } as UpdateAlertRequest);
  }

  ngOnDestroy() {
    this.gridApi = null;
  }

  private formatDate(val: any): string {
    if (!val) return '';
    if (typeof val === 'string') {
      return DateTime.fromISO(val).toFormat('yyyy-LL-dd');
    }
    if (val?.seconds) {
      return DateTime.fromSeconds(Number(val.seconds)).toFormat('yyyy-LL-dd');
    }
    return '';
  }
}
