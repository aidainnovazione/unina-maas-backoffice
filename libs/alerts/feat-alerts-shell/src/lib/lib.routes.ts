import { Route } from '@angular/router';
import { FeatAlertsListComponent } from '@alerts/list';
import { FeatAlertsShellComponent } from './feat-alerts-shell/feat-alerts-shell.component';

export const featAlertsShellRoutes: Route[] = [
  {
    path: '',
    component: FeatAlertsShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'list',
      },
      {
        path: 'list',
        component: FeatAlertsListComponent,
        data: {
          breadcrumb: {
            skip: true,
          },
        },
      },
    ],
  },
];
