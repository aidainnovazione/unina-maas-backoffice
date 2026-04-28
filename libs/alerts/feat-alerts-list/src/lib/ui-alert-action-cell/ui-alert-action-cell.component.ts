import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'ui-alert-action-cell',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './ui-alert-action-cell.component.html',
})
export class UiAlertActionCellComponent {
  params!: ICellRendererParams;

  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  onEdit() {
    this.params.colDef?.cellRendererParams?.edit?.(this.params.node.data);
  }

  onDelete() {
    this.params.colDef?.cellRendererParams?.delete?.(this.params.node.data);
  }

  refresh(params: ICellRendererParams): boolean {
    this.params = params;
    return true;
  }
}
