/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as TripReport from 'base/trip-manager/dtos/report.pb';
import * as fm from '../../fetch.pb';
import * as GoogleProtobufEmpty from '../../google/protobuf/empty.pb';
export type TotalTripsResponse = {
  totalTrips?: string;
};

export type DailyTripsByMonthRequest = {
  month?: string;
};

export type DailyTripsByMonthResponse = {
  trips?: TripReport.DailyTrip[];
};

export type WeeklyTripsByMonthRequest = {
  month?: string;
};

export type WeeklyTripsByMonthResponse = {
  weeks?: TripReport.WeeklyTrip[];
};

export class ReportService {
  static GetTotalTrips(
    req: GoogleProtobufEmpty.Empty,
    initReq?: fm.InitReq
  ): Promise<TotalTripsResponse> {
    return fm.fetchReq<GoogleProtobufEmpty.Empty, TotalTripsResponse>(
      `/api/v1/report/trips?${fm.renderURLSearchParams(req, [])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static DailyTripsByMonth(
    req: DailyTripsByMonthRequest,
    initReq?: fm.InitReq
  ): Promise<DailyTripsByMonthResponse> {
    return fm.fetchReq<DailyTripsByMonthRequest, DailyTripsByMonthResponse>(
      `/api/v1/report/trips/daily?${fm.renderURLSearchParams(req, [])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static WeeklyTripsByMonth(
    req: WeeklyTripsByMonthRequest,
    initReq?: fm.InitReq
  ): Promise<WeeklyTripsByMonthResponse> {
    return fm.fetchReq<WeeklyTripsByMonthRequest, WeeklyTripsByMonthResponse>(
      `/api/v1/report/trips/weekly?${fm.renderURLSearchParams(req, [])}`,
      { ...initReq, method: 'GET' }
    );
  }
}
