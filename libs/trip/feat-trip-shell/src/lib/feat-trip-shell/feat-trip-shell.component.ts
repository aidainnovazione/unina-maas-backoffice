import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { ITitle, UiTitleComponent } from '@shared/ui';

@Component({
  selector: 'feat-trip-shell',
  imports: [RouterOutlet, UiTitleComponent],
  templateUrl: './feat-trip-shell.component.html',
  styleUrl: './feat-trip-shell.component.scss',
})
export class FeatTripShellComponent {
  public title: ITitle = {
    title: 'Trip',
    subtitle: 'Trip',
    icon: 'map',
  };
}
