/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as Ticket_managerTicket from 'base/ticket-manager/dtos/ticket.pb';
import * as fm from '../../fetch.pb';
export class TicketService {
  static CreateTicket(
    req: Ticket_managerTicket.CreateTicketRequest,
    initReq?: fm.InitReq
  ): Promise<Ticket_managerTicket.TicketResponse> {
    return fm.fetchReq<
      Ticket_managerTicket.CreateTicketRequest,
      Ticket_managerTicket.TicketResponse
    >(`/api/v1/tickets`, {
      ...initReq,
      method: 'POST',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static GetTicket(
    req: Ticket_managerTicket.GetTicketRequest,
    initReq?: fm.InitReq
  ): Promise<Ticket_managerTicket.TicketResponse> {
    return fm.fetchReq<
      Ticket_managerTicket.GetTicketRequest,
      Ticket_managerTicket.TicketResponse
    >(`/api/v1/tickets/${req['id']}?${fm.renderURLSearchParams(req, ['id'])}`, {
      ...initReq,
      method: 'GET',
    });
  }
  static ListUserTickets(
    req: Ticket_managerTicket.ListUserTicketsRequest,
    initReq?: fm.InitReq
  ): Promise<Ticket_managerTicket.TicketListResponse> {
    return fm.fetchReq<
      Ticket_managerTicket.ListUserTicketsRequest,
      Ticket_managerTicket.TicketListResponse
    >(`/api/v1/tickets/mine?${fm.renderURLSearchParams(req, [])}`, {
      ...initReq,
      method: 'GET',
    });
  }
  static ListAllTickets(
    req: Ticket_managerTicket.ListAllTicketsRequest,
    initReq?: fm.InitReq
  ): Promise<Ticket_managerTicket.TicketListResponse> {
    return fm.fetchReq<
      Ticket_managerTicket.ListAllTicketsRequest,
      Ticket_managerTicket.TicketListResponse
    >(`/api/v1/tickets?${fm.renderURLSearchParams(req, [])}`, {
      ...initReq,
      method: 'GET',
    });
  }
  static UpdateTicketStatus(
    req: Ticket_managerTicket.UpdateTicketStatusRequest,
    initReq?: fm.InitReq
  ): Promise<Ticket_managerTicket.TicketResponse> {
    return fm.fetchReq<
      Ticket_managerTicket.UpdateTicketStatusRequest,
      Ticket_managerTicket.TicketResponse
    >(`/api/v1/tickets/${req['id']}/status`, {
      ...initReq,
      method: 'PUT',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static ExportTicketsCSV(
    req: Ticket_managerTicket.ExportTicketsCSVRequest,
    initReq?: fm.InitReq
  ): Promise<Ticket_managerTicket.ExportTicketsCSVResponse> {
    return fm.fetchReq<
      Ticket_managerTicket.ExportTicketsCSVRequest,
      Ticket_managerTicket.ExportTicketsCSVResponse
    >(`/api/v1/tickets/export?${fm.renderURLSearchParams(req, [])}`, {
      ...initReq,
      method: 'GET',
    });
  }
}
