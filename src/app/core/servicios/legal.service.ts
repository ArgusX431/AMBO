import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
import { DocumentoLegal, PaqueteLegal } from '../modelos/legal.model';

/** Lee assets/legal/legal.json (una sola vez). */
@Injectable({ providedIn: 'root' })
export class LegalService {
  private readonly http = inject(HttpClient);
  private paquete$?: Observable<PaqueteLegal>;

  obtenerDocumentos(): Observable<DocumentoLegal[]> {
    if (!this.paquete$) {
      this.paquete$ = this.http.get<PaqueteLegal>('assets/legal/legal.json').pipe(
        catchError((error) => {
          this.paquete$ = undefined; // que se pueda reintentar
          return throwError(() => error);
        }),
        shareReplay(1),
      );
    }
    return this.paquete$.pipe(map((p) => p.documentos));
  }

  obtenerDocumento(id: string): Observable<DocumentoLegal | undefined> {
    return this.obtenerDocumentos().pipe(map((docs) => docs.find((d) => d.id === id)));
  }
}
