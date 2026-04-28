import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ITitle, UiTitleComponent } from '@shared/ui';

@Component({
  selector: 'feat-alerts-shell',
  standalone: true,
  imports: [RouterOutlet, UiTitleComponent],
  templateUrl: './feat-alerts-shell.component.html',
  styleUrl: './feat-alerts-shell.component.scss',
})
export class FeatAlertsShellComponent {
  public title: ITitle = {
    title: 'alert.alerts',
    subtitle: 'alert.subtitle',
    icon: 'notifications',
  };
}
