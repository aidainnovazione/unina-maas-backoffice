import { Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslatePipe } from '@ngx-translate/core';
import { Status } from '@proto';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'ui-table-action-cell',
  imports: [MatIconModule, MatTooltipModule, TranslatePipe],
  templateUrl: './ui-table-action-cell.component.html',
  styleUrl: './ui-table-action-cell.component.css',
})
export class UiTableActionCellComponent {
  params = signal<ICellRendererParams>({} as ICellRendererParams);

  agInit(params: ICellRendererParams): void {
    this.params.set(params);
  }

  isCompleted = computed<boolean>(() => {
    const status = this.params().value as Status;
    return status === Status.COMPLETED;
  });

  handleAction(
    action: 'edit' | 'delete' | 'save' | 'cancel' | 'download'
  ): void {
    const actionFn = this.params()?.colDef?.cellRendererParams?.[action];
    if (typeof actionFn === 'function') {
      // `cancel` handler expects no args; other actions receive the row data
      action === 'cancel' ? actionFn() : actionFn(this.params().data);
    }
  }

  refresh(params: ICellRendererParams): boolean {
    this.params.set(params);
    return true;
  }
}
