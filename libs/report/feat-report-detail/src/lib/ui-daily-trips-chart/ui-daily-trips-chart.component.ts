import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnChanges,
  output,
  SimpleChanges,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import * as echarts from 'echarts';
import { DateTime } from 'luxon';
import { NGX_ECHARTS_CONFIG, NgxEchartsModule } from 'ngx-echarts';

@Component({
  selector: 'ui-daily-trips-chart',
  standalone: true,
  imports: [NgxEchartsModule, TranslatePipe],
  providers: [
    {
      provide: NGX_ECHARTS_CONFIG,
      useValue: { echarts },
    },
  ],
  templateUrl: './ui-daily-trips-chart.component.html',
  styleUrl: './ui-daily-trips-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiDailyTripsChartComponent implements OnChanges {
  private readonly translate = inject(TranslateService);

  mode = input<'daily' | 'weekly'>();
  month = input<string>();
  publicData = input<Array<any>>();
  carData = input<Array<any>>();
  isLoading = input<boolean>();

  monthChange = output<string>();
  modeChange = output<'daily' | 'weekly'>();

  public options: echarts.EChartsOption = {};

  ngOnChanges(changes: SimpleChanges): void {
    this.updateOptions();
  }

  onMonthInputChange(ev: Event) {
    const input = ev.target as HTMLInputElement;
    if (input && input.value) {
      this.monthChange.emit(input.value);
    }
  }

  onModeToggle(mode: 'daily' | 'weekly') {
    this.modeChange.emit(mode);
  }

  private updateOptions() {
    // Build ordered keys (original date strings or weekStart strings) then map to display labels
    let keys: string[] = [];
    if (this.mode() === 'daily') {
      keys = Array.from(
        new Set([
          ...this.publicData()!.map((d) => d.day),
          ...this.carData()!.map((d) => d.day),
        ])
      )
        .filter(Boolean)
        .sort();
    } else {
      keys = Array.from(
        new Set([
          ...this.publicData()!.map((d) => String(d.week_number)),
          ...this.carData()!.map((d) => String(d.week_number)),
        ])
      )
        .filter(Boolean)
        .sort((a, b) => Number(a) - Number(b));
    }

    const displayLabels = keys.map((k) => {
      if (this.mode() === 'daily') {
        const dt = DateTime.fromISO(k);
        return dt.isValid ? String(dt.day) : k;
      }
      return `${this.translate.instant('report.week')} ${k}`;
    });

    const getValue = (arr: any[], key: string) => {
      if (this.mode() === 'daily') {
        const item = arr.find((x) => x.day === key);
        return item ? Number(item.total_trips ?? 0) : 0;
      }
      const item = arr.find((x) => String(x.week_number) === key);
      return item ? Number(item.total_trips ?? 0) : 0;
    };

    const publicSeries = keys.map((k) => getValue(this.publicData() || [], k));
    const carSeries = keys.map((k) => getValue(this.carData() || [], k));
    const publicLabel = this.translate.instant('report.publicTransport');
    const carLabel = this.translate.instant('report.carPooling');

    this.options = {
      tooltip: {},
      legend: { data: [publicLabel, carLabel] },
      xAxis: {
        type: 'category',
        data: displayLabels,
        // axisLabel: {
        //   interval: 0,
        // },
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          name: publicLabel,
          type: 'bar',
          data: publicSeries,
          itemStyle: { color: '#3981f6' },
        },
        {
          name: carLabel,
          type: 'bar',
          data: carSeries,
          itemStyle: { color: '#FC784E' },
        },
      ],
      animation: false,
    };
  }
}
