import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'ui-popup-loader',
  imports: [TranslatePipe],
  templateUrl: './ui-popup-loader.component.html',
  styleUrl: './ui-popup-loader.component.scss',
})
export class UiPopupLoaderComponent {
  public uploadProgress = input<number>(0);
}
