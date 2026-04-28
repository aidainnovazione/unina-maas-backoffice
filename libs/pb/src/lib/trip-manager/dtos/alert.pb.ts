/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as GoogleProtobufTimestamp from '../../google/protobuf/timestamp.pb';
export type Alert = {
  id?: string;
  title?: string;
  question?: string;
  description?: string;
  start_date?: GoogleProtobufTimestamp.Timestamp;
  end_date?: GoogleProtobufTimestamp.Timestamp;
  name_link_button?: string;
  alert_links?: { [key: string]: string };
  active?: boolean;
  read_by?: string[];
  username?: string;
  tenant?: string;
  created_at?: GoogleProtobufTimestamp.Timestamp;
  updated_at?: GoogleProtobufTimestamp.Timestamp;
};

export type CreateAlertRequest = {
  title?: string;
  question?: string;
  description?: string;
  start_date?: GoogleProtobufTimestamp.Timestamp;
  end_date?: GoogleProtobufTimestamp.Timestamp;
  name_link_button?: string;
  alert_links?: { [key: string]: string };
  active?: boolean;
  username?: string;
  tenant?: string;
};

export type CreateAlertResponse = {
  alert?: Alert;
};

export type GetAlertRequest = {
  id?: string;
  username?: string;
  tenant?: string;
};

export type GetAlertResponse = {
  alert?: Alert;
};

export type ListAlertsRequest = {
  username?: string;
  tenant?: string;
};

export type ListAlertsResponse = {
  alerts?: Alert[];
};

export type UpdateAlertRequest = {
  id?: string;
  title?: string;
  question?: string;
  description?: string;
  start_date?: GoogleProtobufTimestamp.Timestamp;
  end_date?: GoogleProtobufTimestamp.Timestamp;
  name_link_button?: string;
  alert_links?: { [key: string]: string };
  active?: boolean;
  username?: string;
  tenant?: string;
};

export type UpdateAlertResponse = {
  alert?: Alert;
};

export type DeleteAlertRequest = {
  id?: string;
  username?: string;
  tenant?: string;
};

export type DeleteAlertResponse = {};

export type GetActiveAlertsRequest = {
  tenant?: string;
};

export type GetActiveAlertsResponse = {
  alerts?: Alert[];
};

export type MarkAlertAsReadRequest = {
  id?: string;
  username?: string;
  tenant?: string;
};

export type MarkAlertAsReadResponse = {
  alert?: Alert;
};
