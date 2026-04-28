import { Component } from '@angular/core';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Alert } from '@proto';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'ui-alert-toggle-cell',
  standalone: true,
  imports: [MatSlideToggleModule],
  template: `
    <div class="flex items-center justify-center h-full">
      <mat-slide-toggle [checked]="active" (change)="onChange($event.checked)" />
    </div>
  `,
})
export class UiAlertToggleCellComponent {
  active = false;
  private params!: ICellRendererParams<Alert>;

  agInit(params: ICellRendererParams<Alert>): void {
    this.params = params;
    this.active = !!params.value;
  }

  refresh(params: ICellRendererParams<Alert>): boolean {
    this.params = params;
    this.active = !!params.value;
    return true;
  }

  onChange(checked: boolean): void {
    this.params.colDef?.cellRendererParams?.onToggle?.(this.params.node.data, checked);
  }
}
