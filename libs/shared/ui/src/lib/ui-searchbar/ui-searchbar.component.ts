import { Component, effect, input, OnDestroy, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged, Subscription, tap } from 'rxjs';

@Component({
  selector: 'ui-searchbar',
  imports: [MatIconModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './ui-searchbar.component.html',
  styleUrl: './ui-searchbar.component.scss',
})
export class UiSearchbarComponent implements OnDestroy {
  // inputs
  searchControl = input<FormControl<string>>(
    new FormControl<string>('', { nonNullable: true })
  );
  // outputs
  searchChange = output<string>();

  private subscription: Subscription | null = null;

  constructor() {
    effect(() => {
      this.subscription?.unsubscribe();
      this.subscription = this.searchControl()
        .valueChanges.pipe(
          debounceTime(500),
          distinctUntilChanged(),
          tap((value) => {
            this.searchChange.emit(value || '');
          })
        )
        .subscribe();
    });
  }

  public onClearSearch() {
    this.searchControl().setValue('');
    this.searchChange.emit('');
  }

  public ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
