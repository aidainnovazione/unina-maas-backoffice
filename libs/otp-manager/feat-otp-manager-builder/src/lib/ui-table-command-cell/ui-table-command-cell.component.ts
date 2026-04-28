import { Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Status } from '@proto';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'ui-table-command-cell',
  imports: [MatIconModule],
  templateUrl: './ui-table-command-cell.component.html',
  styleUrl: './ui-table-command-cell.component.css',
})
export class UiTableCommandCellComponent {
  params = signal<ICellRendererParams>({} as ICellRendererParams);

  agInit(params: ICellRendererParams): void {
    this.params.set(params);
  }

  isRunning = computed<boolean>(() => {
    const status = this.params().value as Status;
    return status === Status.RUNNING || status === Status.PENDING;
  });

  handleAction(action: 'start' | 'stop'): void {
    const actionFn = this.params()?.colDef?.cellRendererParams?.[action];
    if (typeof actionFn === 'function') {
      actionFn(this.params().data);
    }
  }

  refresh(params: ICellRendererParams): boolean {
    this.params.set(params);
    return true;
  }
}
