/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as AlertAlert from 'base/trip-manager/dtos/alert.pb';
import * as fm from '../../fetch.pb';
export class AlertService {
  static CreateAlert(
    req: AlertAlert.CreateAlertRequest,
    initReq?: fm.InitReq
  ): Promise<AlertAlert.CreateAlertResponse> {
    return fm.fetchReq<
      AlertAlert.CreateAlertRequest,
      AlertAlert.CreateAlertResponse
    >(`/api/v1/alert`, {
      ...initReq,
      method: 'POST',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static GetAlert(
    req: AlertAlert.GetAlertRequest,
    initReq?: fm.InitReq
  ): Promise<AlertAlert.GetAlertResponse> {
    return fm.fetchReq<AlertAlert.GetAlertRequest, AlertAlert.GetAlertResponse>(
      `/api/v1/alert/${req['id']}?${fm.renderURLSearchParams(req, ['id'])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static ListAlerts(
    req: AlertAlert.ListAlertsRequest,
    initReq?: fm.InitReq
  ): Promise<AlertAlert.ListAlertsResponse> {
    return fm.fetchReq<
      AlertAlert.ListAlertsRequest,
      AlertAlert.ListAlertsResponse
    >(`/api/v1/alerts?${fm.renderURLSearchParams(req, [])}`, {
      ...initReq,
      method: 'GET',
    });
  }
  static UpdateAlert(
    req: AlertAlert.UpdateAlertRequest,
    initReq?: fm.InitReq
  ): Promise<AlertAlert.UpdateAlertResponse> {
    return fm.fetchReq<
      AlertAlert.UpdateAlertRequest,
      AlertAlert.UpdateAlertResponse
    >(`/api/v1/alert/${req['id']}`, {
      ...initReq,
      method: 'PUT',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static MarkAlertAsRead(
    req: AlertAlert.MarkAlertAsReadRequest,
    initReq?: fm.InitReq
  ): Promise<AlertAlert.MarkAlertAsReadResponse> {
    return fm.fetchReq<
      AlertAlert.MarkAlertAsReadRequest,
      AlertAlert.MarkAlertAsReadResponse
    >(`/api/v1/alert/${req['id']}/read`, { ...initReq, method: 'POST' });
  }
  static DeleteAlert(
    req: AlertAlert.DeleteAlertRequest,
    initReq?: fm.InitReq
  ): Promise<AlertAlert.DeleteAlertResponse> {
    return fm.fetchReq<
      AlertAlert.DeleteAlertRequest,
      AlertAlert.DeleteAlertResponse
    >(`/api/v1/alert/${req['id']}`, { ...initReq, method: 'DELETE' });
  }
  static GetActiveAlerts(
    req: AlertAlert.GetActiveAlertsRequest,
    initReq?: fm.InitReq
  ): Promise<AlertAlert.GetActiveAlertsResponse> {
    return fm.fetchReq<
      AlertAlert.GetActiveAlertsRequest,
      AlertAlert.GetActiveAlertsResponse
    >(`/api/v1/alert/active?${fm.renderURLSearchParams(req, [])}`, {
      ...initReq,
      method: 'GET',
    });
  }
}
