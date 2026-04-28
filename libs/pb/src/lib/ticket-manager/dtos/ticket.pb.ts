/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as GoogleProtobufTimestamp from '../../google/protobuf/timestamp.pb';

export enum TicketStatus {
  TICKET_STATUS_UNSPECIFIED = 'TICKET_STATUS_UNSPECIFIED',
  TICKET_STATUS_OPEN = 'TICKET_STATUS_OPEN',
  TICKET_STATUS_IN_PROGRESS = 'TICKET_STATUS_IN_PROGRESS',
  TICKET_STATUS_RESOLVED = 'TICKET_STATUS_RESOLVED',
}

export enum TicketOperator {
  TICKET_OPERATOR_UNSPECIFIED = 'TICKET_OPERATOR_UNSPECIFIED',
  TICKET_OPERATOR_EAV = 'TICKET_OPERATOR_EAV',
  TICKET_OPERATOR_ANM = 'TICKET_OPERATOR_ANM',
  TICKET_OPERATOR_TRENITALIA = 'TICKET_OPERATOR_TRENITALIA',
  TICKET_OPERATOR_CTP = 'TICKET_OPERATOR_CTP',
  TICKET_OPERATOR_CARPOOLING = 'TICKET_OPERATOR_CARPOOLING',
}

export enum TicketType {
  TICKET_TYPE_UNSPECIFIED = 'TICKET_TYPE_UNSPECIFIED',
  TICKET_TYPE_COMPLAINT = 'TICKET_TYPE_COMPLAINT',
  TICKET_TYPE_SUGGESTION = 'TICKET_TYPE_SUGGESTION',
  TICKET_TYPE_OTHER = 'TICKET_TYPE_OTHER',
}

export type Ticket = {
  id?: string;
  user_id?: string;
  operator?: TicketOperator;
  type?: TicketType;
  incident_date?: GoogleProtobufTimestamp.Timestamp;
  location?: string;
  description?: string;
  photo_url?: string;
  status?: TicketStatus;
  created_at?: GoogleProtobufTimestamp.Timestamp;
  updated_at?: GoogleProtobufTimestamp.Timestamp;
};

export type TicketListResponse = {
  tickets?: Ticket[];
  total?: number;
};

export type TicketResponse = {
  ticket?: Ticket;
};

export type CreateTicketRequest = {
  operator?: TicketOperator;
  type?: TicketType;
  incident_date?: GoogleProtobufTimestamp.Timestamp;
  location?: string;
  description?: string;
  photo_data?: Uint8Array;
  photo_content_type?: string;
};

export type GetTicketRequest = {
  id?: string;
};

export type ListUserTicketsRequest = {
  limit?: number;
  offset?: number;
};

export type ListAllTicketsRequest = {
  limit?: number;
  offset?: number;
  operator_filter?: TicketOperator;
  status_filter?: TicketStatus;
  type_filter?: TicketType;
  date_from?: GoogleProtobufTimestamp.Timestamp;
  date_to?: GoogleProtobufTimestamp.Timestamp;
};

export type UpdateTicketStatusRequest = {
  id?: string;
  status?: TicketStatus;
};

export type ExportTicketsCSVRequest = {
  operator_filter?: TicketOperator;
  status_filter?: TicketStatus;
  type_filter?: TicketType;
  date_from?: GoogleProtobufTimestamp.Timestamp;
  date_to?: GoogleProtobufTimestamp.Timestamp;
};

export type ExportTicketsCSVResponse = {
  csv_data?: Uint8Array;
};
