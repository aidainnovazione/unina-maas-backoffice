import { Component, inject, output, signal, viewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Alert, CreateAlertRequest, UpdateAlertRequest } from '@proto';
import { UiButtonComponent, UiModalComponent } from '@shared/ui';
import { DateTime } from 'luxon';

type Mode = 'create' | 'edit';

@Component({
  selector: 'ui-alert-form-modal',
  standalone: true,
  imports: [
    UiModalComponent,
    UiButtonComponent,
    TranslatePipe,
    ReactiveFormsModule,
  ],
  templateUrl: './ui-alert-form-modal.component.html',
  styleUrl: './ui-alert-form-modal.component.scss',
})
export class UiAlertFormModalComponent {
  private readonly fb = inject(FormBuilder);

  public modal = viewChild<UiModalComponent>('modal');

  public mode = signal<Mode>('create');
  private editingId: string | null = null;

  public alertForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    question: ['', Validators.required],
    description: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    nameLinkButton: ['', Validators.required],
    alertLinkIt: ['', Validators.required],
    alertLinkEn: ['', Validators.required],
    active: [true],
  });

  public createAlert = output<CreateAlertRequest>();
  public updateAlert = output<UpdateAlertRequest>();

  public openCreate(): void {
    this.mode.set('create');
    this.editingId = null;
    this.alertForm.reset({ active: true });
    this.modal()?.openModal();
  }

  public openEdit(alert: Alert): void {
    this.mode.set('edit');
    this.editingId = alert.id ?? null;
    const a = alert as any;
    const links = a.alert_links ?? a.alertLinks ?? {};
    this.alertForm.reset({
      title: a.title ?? '',
      question: a.question ?? '',
      description: a.description ?? '',
      startDate: this.toDateInput(a.start_date ?? a.startDate),
      endDate: this.toDateInput(a.end_date ?? a.endDate),
      nameLinkButton: a.name_link_button ?? a.nameLinkButton ?? '',
      alertLinkIt: links['it'] ?? '',
      alertLinkEn: links['en'] ?? '',
      active: a.active ?? false,
    });
    this.modal()?.openModal();
  }

  public closeModal(): void {
    this.modal()?.closeModal();
  }

  public submit(): void {
    if (this.alertForm.invalid) {
      this.alertForm.markAllAsTouched();
      return;
    }

    const v = this.alertForm.getRawValue();
    const base = {
      title: v.title,
      question: v.question,
      description: v.description,
      start_date: this.toProtoTimestamp(v.startDate),
      end_date: this.toProtoTimestamp(v.endDate),
      name_link_button: v.nameLinkButton,
      alert_links: { it: v.alertLinkIt ?? '', en: v.alertLinkEn ?? '' },
      active: !!v.active,
    };

    if (this.mode() === 'edit' && this.editingId) {
      this.updateAlert.emit({ id: this.editingId, ...base } as UpdateAlertRequest);
    } else {
      this.createAlert.emit(base as CreateAlertRequest);
    }

    this.closeModal();
  }

  private toDateInput(val: any): string | null {
    if (!val) return null;
    if (typeof val === 'string') return val.slice(0, 10);
    if (val?.seconds) {
      return new Date(Number(val.seconds) * 1000).toISOString().slice(0, 10);
    }
    return null;
  }

  private toProtoTimestamp(date?: string | null): string | null {
    if (!date) return null;
    return DateTime.fromISO(date, { zone: 'utc' }).startOf('day').toISO();
  }
}
