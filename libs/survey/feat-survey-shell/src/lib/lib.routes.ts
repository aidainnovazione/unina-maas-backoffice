import { Route } from '@angular/router';
import { FeatSurveyManagerComponent } from '@survey/manager';
import { FeatSurveyShellComponent } from './feat-survey-shell/feat-survey-shell.component';

export const featSurveyShellRoutes: Route[] = [
  {
    path: '',
    component: FeatSurveyShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'add',
      },
      {
        path: 'add',
        component: FeatSurveyManagerComponent,
        data: {
          breadcrumb: {
            skip: true,
          },
        },
      },
    ],
  },
];
