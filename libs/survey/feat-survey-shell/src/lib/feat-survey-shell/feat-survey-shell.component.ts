import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { ITitle, UiTitleComponent } from '@shared/ui';

@Component({
  selector: 'feat-survey-shell',
  imports: [RouterOutlet, UiTitleComponent],
  templateUrl: './feat-survey-shell.component.html',
  styleUrl: './feat-survey-shell.component.scss',
})
export class FeatSurveyShellComponent {
  public title: ITitle = {
    title: 'survey.surveys',
    subtitle: 'survey.surveys',
    icon: 'poll',
  };
}
