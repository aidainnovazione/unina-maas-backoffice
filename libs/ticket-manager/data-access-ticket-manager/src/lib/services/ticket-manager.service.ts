import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthInterceptorService,
  ListAllTicketsRequest,
  TICKET_MANAGER_PATH_PREFIX,
  TicketListResponse,
  TicketOperator,
  TicketResponse,
  TicketService,
  TicketStatus,
  TicketType,
  UpdateTicketStatusRequest,
} from '@proto';
import { OAuthService } from 'angular-oauth2-oidc';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TicketManagerService {
  private readonly authInterceptor = inject(AuthInterceptorService);
  private readonly http = inject(HttpClient);
  private readonly oauthService = inject(OAuthService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  public listAllTickets(
    req: ListAllTicketsRequest
  ): Observable<TicketListResponse> {
    const initReq = this.authInterceptor.interceptor(
      TICKET_MANAGER_PATH_PREFIX
    );
    return from(TicketService.ListAllTickets(req, initReq)).pipe(
      catchError((error) => {
        this.toastr.error(this.translate.instant('ticket-manager.list_failed'));
        throw error;
      })
    );
  }

  public updateTicketStatus(
    id: string,
    status: TicketStatus
  ): Observable<TicketResponse> {
    const req: UpdateTicketStatusRequest = { id, status };
    const initReq = this.authInterceptor.interceptor(
      TICKET_MANAGER_PATH_PREFIX
    );
    return from(TicketService.UpdateTicketStatus(req, initReq)).pipe(
      tap(() =>
        this.toastr.success(
          this.translate.instant('ticket-manager.update_success')
        )
      ),
      catchError((error) => {
        this.toastr.error(
          this.translate.instant('ticket-manager.update_failed')
        );
        throw error;
      })
    );
  }

  /**
   * ExportCSV is an Echo HTTP handler — NOT a gRPC endpoint.
   * Must use HttpClient.get() with responseType: 'blob'.
   * Do NOT use TicketService.ExportTicketsCSV() — it returns Unimplemented.
   * Query params use snake_case (Echo's QueryParam convention).
   * Enum values are strings (e.g. 'TICKET_OPERATOR_EAV') per generated TS types.
   */
  public getPhoto(ticketId: string): Observable<Blob> {
    const authHeader = `Bearer ${this.oauthService.getAccessToken()}`;
    const photoUrl = `${TICKET_MANAGER_PATH_PREFIX}/api/v1/tickets/${ticketId}/photo`;
    return this.http.get(photoUrl, {
      responseType: 'blob',
      headers: { Authorization: authHeader },
    });
  }

  public exportCSV(filters: {
    operatorFilter?: TicketOperator;
    statusFilter?: TicketStatus;
    typeFilter?: TicketType;
  }): Observable<Blob> {
    const params: Record<string, string> = {};
    if (filters.operatorFilter)
      params['operator_filter'] = filters.operatorFilter;
    if (filters.statusFilter) params['status_filter'] = filters.statusFilter;
    if (filters.typeFilter) params['type_filter'] = filters.typeFilter;

    const queryString = new URLSearchParams(params).toString();
    const url = `${TICKET_MANAGER_PATH_PREFIX}/api/v1/tickets/export${
      queryString ? '?' + queryString : ''
    }`;

    const authHeader = `Bearer ${this.oauthService.getAccessToken()}`;

    return this.http
      .get(url, {
        responseType: 'blob',
        headers: { Authorization: authHeader },
      })
      .pipe(
        catchError((error) => {
          this.toastr.error(
            this.translate.instant('ticket-manager.export_failed')
          );
          throw error;
        })
      );
  }
}
