import { Component, inject, signal, viewChild } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { PoiApiService } from '@poi/data-access-poi';
import { Poi } from '@proto';
import {
  UiModalComponent,
  UiPopupLoaderComponent,
  UiUploadFormComponent,
} from '@shared/ui';
import { catchError, EMPTY, tap } from 'rxjs';
import { UiPoiTableComponent } from '../ui-poi-table/ui-poi-table.component';

@Component({
  selector: 'feat-poi-list',
  imports: [
    UiPoiTableComponent,
    TranslatePipe,
    UiModalComponent,
    UiUploadFormComponent,
    UiPopupLoaderComponent,
  ],
  templateUrl: './feat-poi-list.component.html',
  styleUrl: './feat-poi-list.component.scss',
})
export class FeatPoiListComponent {
  private readonly poiService = inject(PoiApiService);
  private readonly translate = inject(TranslateService);

  public isLoading = signal(false);
  public poiList = signal<Poi[]>([]);

  public isUploading = signal(false);
  public uploadProgress = signal(0);

  // Reference to the modal component
  public uploadModal = viewChild.required<UiModalComponent>('uploadModal');

  constructor() {
    this.loadListPois();
  }

  /**
   * Apre il modal per l'upload del file
   */
  public onUploadFile(): void {
    this.uploadModal().openModal();
  }

  /**
   * Gestisce l'upload del file
   */
  public onFileUploaded(file: File): void {
    if (!file) {
      return;
    }

    this.isUploading.set(true);
    this.uploadProgress.set(0);

    this.poiService.uploadFile(file).subscribe({
      next: (progress: number) => {
        this.uploadProgress.set(progress);
      },
      error: (error) => {
        console.error('Errore nel caricamento del file', error);
        this.isUploading.set(false);
      },
      complete: () => {
        this.uploadModal().closeModal();
        this.isUploading.set(false);
        this.loadListPois();
      },
    });
  }

  /**
   * Gestisce la cancellazione dell'upload
   */
  public onUploadCancel(): void {
    this.uploadModal().closeModal();
  }

  /**
   * Gestisce l'aggiornamento di un POI dalla tabella (inline editing)
   */
  public onUpdatePoi(poi: Poi): void {
    if (!poi.id) {
      console.error('Impossibile aggiornare POI senza ID');
      return;
    }

    this.isLoading.set(true);

    this.poiService
      .updatePoi(poi)
      .pipe(
        tap(() => {
          this.loadListPois();
          this.isLoading.set(false);
        }),
        catchError((error) => {
          console.error("Errore nell'aggiornamento del POI:", error);
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }

  /**
   * Gestisce la cancellazione di un POI
   */
  public onDeletePoi(poi: Poi): void {
    if (!poi.id) {
      console.error('Impossibile cancellare POI senza ID');
      return;
    }

    // Elimina direttamente il POI senza popup di Chrome
    this.isLoading.set(true);

    this.poiService
      .deletePoi(poi.id)
      .pipe(
        tap(() => {
          this.loadListPois();
          this.isLoading.set(false);
        }),
        catchError((error) => {
          console.error('Errore nella cancellazione del POI:', error);
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public loadListPois(): void {
    // Imposta isLoading a true prima di iniziare la chiamata
    this.isLoading.set(true);

    this.poiService
      .listPois()
      .pipe(
        //delay(1000),
        tap((pois) => {
          // Aggiorna i dati e imposta isLoading a false quando i dati sono disponibili
          this.poiList.set(pois);
          this.isLoading.set(false);
        }),
        catchError((error) => {
          console.error('Errore nel caricamento dei POI:', error);
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }

  public createPoi(poi: Poi): void {
    this.isLoading.set(true);

    this.poiService
      .createPoi(poi)
      .pipe(
        tap(() => {
          this.loadListPois();
          this.isLoading.set(false);
        }),
        catchError((error) => {
          console.error('Errore nella creazione del POI:', error);
          this.isLoading.set(false);
          return EMPTY;
        })
      )
      .subscribe();
  }
}
