import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  CreateSurveyRequest,
  Survey,
  SurveyType,
  UpdateSurveyRequest,
} from '@proto';
import { SurveyManagerService } from '@survey/data-access';
import { DateTime } from 'luxon';
import { tap } from 'rxjs';
import { UiSurveyFormComponent } from '../ui-survey-form/ui-survey-form.component';

@Component({
  selector: 'feat-survey-manager',
  imports: [ReactiveFormsModule, UiSurveyFormComponent],
  templateUrl: './feat-survey-manager.component.html',
  styleUrl: './feat-survey-manager.component.scss',
})
export class FeatSurveyManagerComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly surveyManager = inject(SurveyManagerService);

  public surveyTypes = Object.values(SurveyType)
    .filter((type) => type !== SurveyType.SURVEY_TYPE_UNSPECIFIED)
    .map((type) => ({
      type,
      titleKey: `survey.${type
        .replace('SURVEY_TYPE_', '')
        .toLowerCase()
        .replace(/_/g, '-')}`,
      form: this.createForm(),
      editing: signal(false),
      originalSurveyId: signal<string | null>(null),
      originalFormValues: null as any,
    }));

  ngOnInit(): void {
    this.surveyManager
      .listSurveys()
      .pipe(
        tap((resp) => {
          this.surveyTypes.forEach((survey) => {
            const match =
              resp.surveys?.find(
                (s) => this.normalizeType(s.type) === survey.type
              ) ?? null;
            this.patchSurvey(survey, match);
          });
        })
      )
      .subscribe();
  }

  private normalizeType(
    type: SurveyType | number | string | undefined
  ): SurveyType | undefined {
    if (type === undefined || type === null) return undefined;
    if (typeof type === 'number') {
      return Object.values(SurveyType)[type] as SurveyType;
    }
    return type as SurveyType;
  }

  private patchSurvey(
    survey: (typeof this.surveyTypes)[0],
    data: Survey | null
  ): void {
    if (!data) {
      survey.originalFormValues = null;
      survey.originalSurveyId.set(null);
      survey.form.reset();
      survey.form.enable();
      survey.editing.set(true);
      return;
    }

    // Handle both camelCase (gRPC-gateway default) and snake_case field names
    const d = data as any;
    const patched = {
      name: d.name,
      startDate: this.toDateInput(d.start_date ?? d.startDate),
      endDate: this.toDateInput(d.end_date ?? d.endDate),
      studentPercentage: d.student_percentage ?? d.studentPercentage,
      surveyLinkIt: (d.survey_links ?? d.surveyLinks)?.['it'] ?? '',
      surveyLinkEn: (d.survey_links ?? d.surveyLinks)?.['en'] ?? '',
      active: d.active ?? false,
    };

    survey.originalFormValues = patched;
    survey.originalSurveyId.set(data.id ?? null);
    survey.form.patchValue(patched);
    survey.form.disable();
    survey.editing.set(false);
  }

  public onEdit(survey: (typeof this.surveyTypes)[0]): void {
    survey.editing.set(true);
    survey.form.enable();
  }

  public onCancel(survey: (typeof this.surveyTypes)[0]): void {
    survey.editing.set(false);
    if (survey.originalFormValues) {
      survey.form.patchValue(survey.originalFormValues);
    }
    survey.form.disable();
  }

  public onSave(survey: (typeof this.surveyTypes)[0]): void {
    if (!survey.editing()) return;
    const val = survey.form.getRawValue();
    const id = survey.originalSurveyId();
    if (id) {
      this.updateSurvey(survey, id, val);
    } else {
      this.createSurvey(survey, val);
    }
  }

  private createSurvey(
    survey: (typeof this.surveyTypes)[0],
    formValue: any
  ): void {
    const req: CreateSurveyRequest = {
      name: formValue.name,
      start_date: this.toProtoTimestamp(formValue.startDate),
      end_date: this.toProtoTimestamp(formValue.endDate),
      student_percentage: Number(formValue.studentPercentage),
      survey_links: { it: formValue.surveyLinkIt, en: formValue.surveyLinkEn },
      active: !!formValue.active,
      type: survey.type,
    };

    this.surveyManager.createSurvey(req).subscribe((resp) => {
      survey.originalSurveyId.set(resp.survey?.id ?? null);
      survey.originalFormValues = survey.form.getRawValue();
      survey.form.disable();
      survey.editing.set(false);
    });
  }

  private updateSurvey(
    survey: (typeof this.surveyTypes)[0],
    id: string,
    formValue: any
  ): void {
    const req: UpdateSurveyRequest = {
      id,
      name: formValue.name,
      start_date: this.toProtoTimestamp(formValue.startDate),
      end_date: this.toProtoTimestamp(formValue.endDate),
      student_percentage: Number(formValue.studentPercentage),
      survey_links: { it: formValue.surveyLinkIt, en: formValue.surveyLinkEn },
      active: !!formValue.active,
      type: survey.type,
    };

    this.surveyManager
      .updateSurvey(req)
      .pipe(
        tap((resp) => {
          survey.originalSurveyId.set(resp.survey?.id ?? id);
          survey.originalFormValues = survey.form.getRawValue();
          survey.form.disable();
          survey.editing.set(false);
        })
      )
      .subscribe();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      studentPercentage: ['', Validators.required],
      surveyLinkIt: ['', Validators.required],
      surveyLinkEn: ['', Validators.required],
      active: [true],
    });
  }

  private toDateInput(val: any): string | null {
    if (!val) return null;
    if (typeof val === 'string') return val.slice(0, 10);
    if (val?.seconds)
      return new Date(val.seconds * 1000).toISOString().slice(0, 10);
    return null;
  }

  private toProtoTimestamp(date?: string | null): string | null {
    if (!date) return null;
    return DateTime.fromISO(date, { zone: 'utc' }).startOf('day').toISO();
  }
}
