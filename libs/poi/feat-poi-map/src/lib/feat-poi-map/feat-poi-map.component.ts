import { Component, computed, inject, signal } from '@angular/core';
import { BoundingBox, PoiApiService } from '@poi/data-access-poi';
import { catchError, EMPTY, tap } from 'rxjs';
import {
  GeoJsonFeatureCollection,
  UiPoiMapComponent,
} from '../ui-poi-map/ui-poi-map.component';

@Component({
  selector: 'feat-poi-map',
  imports: [UiPoiMapComponent],
  templateUrl: './feat-poi-map.component.html',
  styleUrl: './feat-poi-map.component.scss',
})
export class FeatPoiMapComponent {
  private readonly poiApiService = inject(PoiApiService);

  // Signal per i dati GeoJSON che verranno passati al componente UI
  public poisGeoJsonData = signal<GeoJsonFeatureCollection | undefined>(
    undefined
  );

  // Signal per lo stato di caricamento
  public isLoading = signal<boolean>(false);

  // Signal per tracciare se è il primo caricamento (per auto-fit)
  public isInitialLoad = signal<boolean>(true);

  // Signal per il conteggio dei POI effettivamente visibili
  public visiblePoisCount = signal<number>(0);

  // Signal computato per il conteggio dei POI caricati (deprecato, manteniamo per compatibilità)
  public poisCount = computed(() => {
    const data = this.poisGeoJsonData();
    return data?.features?.length ?? 0;
  });

  private loadPoisGeoJson(): void {
    this.isLoading.set(true);

    // Carica i dati GeoJSON dal servizio
    this.poiApiService
      .geoJsonPois()
      .pipe(
        tap((geoJsonResponse) => {
          // Il servizio restituisce { type: 'geojson', data: {...} }
          // Passiamo solo la parte 'data' al componente UI
          this.poisGeoJsonData.set(geoJsonResponse.data);
          this.isLoading.set(false);
        }),
        catchError((error) => {
          console.error('Error loading POIs GeoJSON:', error);
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }
  // Metodo opzionale per ricaricare i dati
  public refreshPois(): void {
    this.loadPoisGeoJson();
  } // Metodo per caricamento dinamico (chiamato quando la mappa si muove)
  public loadPoisForBounds(bounds: BoundingBox): void {
    this.isLoading.set(true);
    this.isInitialLoad.set(false); // IMPORTANTE: Disabilita autoFitBounds per sempre dopo il primo movimento

    this.poiApiService
      .geoJsonPoisByBounds(bounds)
      .pipe(
        tap((geoJsonResponse) => {
          this.poisGeoJsonData.set(geoJsonResponse.data);
          this.isLoading.set(false);
        }),
        catchError((error) => {
          console.error('Error loading POIs for bounds:', error);
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }

  /**
   * Gestisce l'aggiornamento del conteggio dei POI effettivamente visibili
   */
  onVisiblePoisCountChanged(count: number): void {
    this.visiblePoisCount.set(count);
  }
}
