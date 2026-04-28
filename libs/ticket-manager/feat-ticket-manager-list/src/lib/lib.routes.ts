import { Route } from '@angular/router';
import { FeatTicketManagerListComponent } from './feat-ticket-manager-list/feat-ticket-manager-list.component';

export const featTicketManagerShellRoutes: Route[] = [
  {
    path: '',
    component: FeatTicketManagerListComponent,
  },
];
