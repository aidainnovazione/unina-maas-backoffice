import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  GeoJSONSourceComponent,
  LayerComponent,
  MapComponent,
} from '@maplibre/ngx-maplibre-gl';
import { TranslatePipe } from '@ngx-translate/core';
import { Itinerary } from '@proto';
import { ReportService } from '@report/data-access';
import {
  decodeItineraryGeometry,
  OpenTripPlannerService,
  SearchTripRequestModel,
} from '@trip/data-access';
import { FeatureCollection } from 'geojson';
import { StyleSpecification } from 'maplibre-gl';
import { catchError, finalize, tap } from 'rxjs/operators';

// Importo solo il marker necessario dalla libreria POI esistente
import { DateTime } from 'luxon';
import { EMPTY, forkJoin, of } from 'rxjs';
import { UiDailyTripsChartComponent } from '../ui-daily-trips-chart/ui-daily-trips-chart.component';

// Stile mappa semplice per i POI
const openStreetMapStyle: StyleSpecification = {
  version: 8,
  sources: {
    'raster-tiles': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      maxzoom: 19,
      tileSize: 256,
      attribution: '&copy; OpenStreetMap Contributors',
    },
  },
  layers: [
    {
      id: 'simple-tiles',
      type: 'raster',
      source: 'raster-tiles',
    },
  ],
  glyphs: 'https://fonts.openmaptiles.org/{fontstack}/{range}.pbf',
};

@Component({
  selector: 'feat-report-detail',
  standalone: true,
  imports: [
    MapComponent,
    GeoJSONSourceComponent,
    LayerComponent,
    TranslatePipe,
    UiDailyTripsChartComponent,
  ],
  templateUrl: './feat-report-detail.component.html',
  styleUrl: './feat-report-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatReportDetailComponent {
  // Feature component showing detailed report information
  // - Loads a sample trip from OTP and displays the first itinerary on the map
  // - Loads aggregate trip totals (public transport and car pooling)
  // - Exposes reactive signals used by the template for loading, errors and geometry
  private readonly reportService = inject(ReportService);
  private destroyRef = inject(DestroyRef);
  private otpService = inject(OpenTripPlannerService);

  // Signals for managing component state and trip data
  // Loading flag for OTP itinerary request
  public loading = signal(false);
  public error = signal<string | null>(null);
  public itineraries = signal<Itinerary[]>([]);
  public tripGeometry = signal<FeatureCollection | null>(null);

  // Dati mock per le statistiche
  readonly reportStats: any = {
    co2: '365,50 Kg',
    co2Label: 'report.co2Label',
    km: '180 Km',
    kmLabel: 'report.kmLabel',
    viaggi: '32',
    viaggiLabel: 'report.viaggiLabel',
    mediaViaggi: '5',
    mediaViaggiLabel: 'report.mediaViaggiLabel',
    tempoMedio: '15 min',
    tempoMedioLabel: 'report.tempoMedioLabel',
  };

  // Total trips variables
  public isLoading = signal(false);
  public publicTransportTripTotal = signal<number | null>(null);
  public carPoolingTripTotal = signal<number | null>(null);
  public totalTrips = computed(() => {
    const ptTotal = this.publicTransportTripTotal();
    const carTotal = this.carPoolingTripTotal();
    return (ptTotal ?? 0) + (carTotal ?? 0);
  });

  // Configurazione mappa
  public mapStyle = signal(openStreetMapStyle);
  public mapCenter = signal<[number, number]>([14.2336, 40.8273]);
  public mapZoom = signal<number>(11);

  public markerImageLoaded = signal(false);

  // Chart controls and data
  // Initialize to the first day of the current month so month picker shows current month
  public selectedMonth = signal<string>(
    DateTime.now().startOf('month').toFormat('yyyy-MM-dd')
  );
  public chartMode = signal<'daily' | 'weekly'>('daily');
  public publicChartData = signal<any[]>([]);
  public carChartData = signal<any[]>([]);
  public isChartLoading = signal(false);
  public chartError = signal<string | null>(null);

  // POI statici per la demo (start e end point)
  readonly startPoint = {
    lat: 40.847,
    lon: 14.258,
    name: 'Università degli Studi di Napoli Federico II',
  };
  readonly endPoint = {
    lat: 40.8367,
    lon: 14.247,
    name: 'Biblioteca Nazionale di Napoli',
  };

  async onMapLoad(map: any) {
    // Preload the map marker image if available and add a fallback
    try {
      const image = await map.loadImage('/markers/marker_school.png');
      if (!map.hasImage('generic_marker')) {
        map.addImage('generic_marker', image.data);
      }
    } catch (error) {
      console.error('Errore caricamento immagine iniziale', error);
    }

    // Fallback: se manca il marker al momento della richiesta di disegno
    map.on('styleimagemissing', (e: any) => {
      if (e.id === 'generic_marker') {
        map.loadImage(
          '/markers/marker_school.png',
          (error: any, image: any) => {
            if (error) {
              console.error(
                'Errore caricamento immagine marker di fallback',
                error
              );
              return;
            }
            if (!map.hasImage('generic_marker')) {
              map.addImage('generic_marker', image);
            }
          }
        );
      }
    });
  }

  constructor() {
    // Calculate initial map bounds based on demo start/end points
    this.calculateMapBounds();

    // Load example trip itineraries from OTP and show the first on the map
    this.loadTripData();

    // Load aggregated trip totals used in the report summary
    this.totalTripsLoaded();

    // Load chart data for the initial month/mode
    this.loadChartDataForChart();
  }

  private loadTripData() {
    // Request sample trip itineraries from the OTP service
    this.loading.set(true);
    this.error.set(null);

    const request: SearchTripRequestModel = {
      start: {
        lat: this.startPoint.lat,
        lon: this.startPoint.lon,
        place_id: '',
        displayName: this.startPoint.name,
      },
      destination: {
        lat: this.endPoint.lat,
        lon: this.endPoint.lon,
        place_id: '',
        displayName: this.endPoint.name,
      },
      date: DateTime.fromISO('2025-04-18'),
      time: DateTime.fromISO('2025-04-18T08:00:00'),
      transportModes: [],
    };

    this.otpService
      .fetchPlanItineraries(request, '')
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap((itineraries) => {
          // Store results and set the first itinerary geometry for the map
          this.itineraries.set(itineraries);
          this.loading.set(false);
          if (itineraries.length) {
            this.tripGeometry.set(decodeItineraryGeometry(itineraries[0]));
          }
        }),
        catchError((error) => {
          console.error('Error loading trip data:', error);
          this.error.set('Failed to fetch trip itineraries.');
          this.loading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }

  private calculateMapBounds() {
    // Compute map center and an initial zoom level based on demo points
    const centerLat = (this.startPoint.lat + this.endPoint.lat) / 2;
    const centerLon = (this.startPoint.lon + this.endPoint.lon) / 2;

    // Calcola la distanza tra i punti per determinare il livello di zoom appropriato
    const latDiff = Math.abs(this.startPoint.lat - this.endPoint.lat);
    const lonDiff = Math.abs(this.startPoint.lon - this.endPoint.lon);
    const maxDiff = Math.max(latDiff, lonDiff);

    // Determina il livello di zoom basandosi sulla distanza
    let zoom = 12; // zoom di default
    if (maxDiff > 0.1) zoom = 10;
    else if (maxDiff > 0.05) zoom = 11;
    else if (maxDiff > 0.02) zoom = 12;
    else zoom = 13;

    // Apply computed center and zoom to the map signals
    this.mapCenter.set([centerLon, centerLat]);
    this.mapZoom.set(zoom);
  }

  public totalTripsLoaded(): void {
    // Load aggregated totals for public transport and car pooling in parallel
    this.isLoading.set(true);

    forkJoin({
      publicTransport: this.reportService.getPublicTransportTripTotal().pipe(
        catchError((err) => {
          console.error('Error loading public transport totals:', err);
          return of(null);
        })
      ),
      carPooling: this.reportService.getCarPoolingTripTotal().pipe(
        catchError((err) => {
          console.error('Error loading car pooling totals:', err);
          return of(null);
        })
      ),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap(({ publicTransport, carPooling }) => {
          if (publicTransport != null) {
            this.publicTransportTripTotal.set(publicTransport as number);
          }
          if (carPooling != null) {
            this.carPoolingTripTotal.set(carPooling as number);
          }
        }),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe();
  }

  public onChartModeChange(mode: 'daily' | 'weekly') {
    this.chartMode.set(mode);
    this.loadChartDataForChart();
  }

  public onChartMonthChange(month: string) {
    // Normalize month input to yyyy-MM-dd. If the input is a month (yyyy-MM)
    // append -01 to represent the first day of the month.
    let normalized = month;
    if (/^\d{4}-\d{2}$/.test(month)) {
      normalized = `${month}-01`;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(month)) {
      normalized = month;
    } else {
      // try parsing and formatting as ISO, fallback to the raw value
      const parsed = DateTime.fromISO(month);
      if (parsed.isValid) normalized = parsed.toFormat('yyyy-MM-dd');
    }

    this.selectedMonth.set(normalized);
    this.loadChartDataForChart();
  }

  private loadChartDataForChart() {
    this.isChartLoading.set(true);
    this.chartError.set(null);

    const month = this.selectedMonth();

    forkJoin({
      publicTransport: this.loadPublicTransportChartData(month),
      carPooling: this.loadCarPoolingChartData(month),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap(({ publicTransport, carPooling }) => {
          this.publicChartData.set(publicTransport);
          this.carChartData.set(carPooling);
        }),
        finalize(() => this.isChartLoading.set(false))
      )
      .subscribe();
  }

  private loadPublicTransportChartData(month: string) {
    return this.chartMode() === 'daily'
      ? this.loadPublicTransportDailyTripsByMonth(month)
      : this.loadPublicTransportWeeklyTripsByMonth(month);
  }

  private loadCarPoolingChartData(month: string) {
    return this.chartMode() === 'daily'
      ? this.loadCarPoolingDailyTripsByMonth(month)
      : this.loadCarPoolingWeeklyTripsByMonth(month);
  }

  private loadPublicTransportWeeklyTripsByMonth(month: string) {
    return this.reportService.getPublicTransportWeeklyTripsByMonth(month).pipe(
      catchError((err) => {
        console.error('Error loading public transport weekly trips:', err);
        return of([]);
      })
    );
  }

  private loadCarPoolingWeeklyTripsByMonth(month: string) {
    return this.reportService.getCarPoolingWeeklyTripsByMonth(month).pipe(
      catchError((err) => {
        console.error('Error loading car pooling weekly trips:', err);
        return of([]);
      })
    );
  }

  private loadPublicTransportDailyTripsByMonth(month: string) {
    return this.reportService.getPublicTransportDailyTripsByMonth(month).pipe(
      catchError((err) => {
        console.error('Error loading public transport daily trips:', err);
        return of([]);
      })
    );
  }

  private loadCarPoolingDailyTripsByMonth(month: string) {
    return this.reportService.getCarPoolingDailyTripsByMonth(month).pipe(
      catchError((err) => {
        console.error('Error loading car pooling daily trips:', err);
        return of([]);
      })
    );
  }
}
