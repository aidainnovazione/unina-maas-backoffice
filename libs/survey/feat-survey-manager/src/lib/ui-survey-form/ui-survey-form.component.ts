import { Component, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { UiButtonComponent } from '@shared/ui';

@Component({
  selector: 'ui-survey-form',
  imports: [ReactiveFormsModule, TranslateModule, UiButtonComponent],
  templateUrl: './ui-survey-form.component.html',
  styleUrl: './ui-survey-form.component.scss',
})
export class UiSurveyFormComponent {
  public surveyForm = input<FormGroup>();
  public titleKey = input<string>();
  public editing = input<boolean>(false);
  public originalSurveyId = input<string | null>(null);

  public save = output<void>();
  public edit = output<void>();
  public cancel = output<void>();
}
