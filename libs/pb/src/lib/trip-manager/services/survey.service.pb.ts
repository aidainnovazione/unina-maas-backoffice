/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as SurveySurvey from 'base/trip-manager/dtos/survey.pb';
import * as fm from '../../fetch.pb';
export class SurveyService {
  static CreateSurvey(
    req: SurveySurvey.CreateSurveyRequest,
    initReq?: fm.InitReq
  ): Promise<SurveySurvey.CreateSurveyResponse> {
    return fm.fetchReq<
      SurveySurvey.CreateSurveyRequest,
      SurveySurvey.CreateSurveyResponse
    >(`/api/v1/survey`, {
      ...initReq,
      method: 'POST',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static GetSurvey(
    req: SurveySurvey.GetSurveyRequest,
    initReq?: fm.InitReq
  ): Promise<SurveySurvey.GetSurveyResponse> {
    return fm.fetchReq<
      SurveySurvey.GetSurveyRequest,
      SurveySurvey.GetSurveyResponse
    >(`/api/v1/survey/${req['id']}?${fm.renderURLSearchParams(req, ['id'])}`, {
      ...initReq,
      method: 'GET',
    });
  }
  static ListSurveys(
    req: SurveySurvey.ListSurveysRequest,
    initReq?: fm.InitReq
  ): Promise<SurveySurvey.ListSurveysResponse> {
    return fm.fetchReq<
      SurveySurvey.ListSurveysRequest,
      SurveySurvey.ListSurveysResponse
    >(`/api/v1/surveys?${fm.renderURLSearchParams(req, [])}`, {
      ...initReq,
      method: 'GET',
    });
  }
  static UpdateSurvey(
    req: SurveySurvey.UpdateSurveyRequest,
    initReq?: fm.InitReq
  ): Promise<SurveySurvey.UpdateSurveyResponse> {
    return fm.fetchReq<
      SurveySurvey.UpdateSurveyRequest,
      SurveySurvey.UpdateSurveyResponse
    >(`/api/v1/survey/${req['id']}`, {
      ...initReq,
      method: 'PUT',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static DeleteSurvey(
    req: SurveySurvey.DeleteSurveyRequest,
    initReq?: fm.InitReq
  ): Promise<SurveySurvey.DeleteSurveyResponse> {
    return fm.fetchReq<
      SurveySurvey.DeleteSurveyRequest,
      SurveySurvey.DeleteSurveyResponse
    >(`/api/v1/survey/${req['id']}`, { ...initReq, method: 'DELETE' });
  }
  static GetActiveSurveys(
    req: SurveySurvey.GetActiveSurveysRequest,
    initReq?: fm.InitReq
  ): Promise<SurveySurvey.GetActiveSurveysResponse> {
    return fm.fetchReq<
      SurveySurvey.GetActiveSurveysRequest,
      SurveySurvey.GetActiveSurveysResponse
    >(`/api/v1/survey/active?${fm.renderURLSearchParams(req, [])}`, {
      ...initReq,
      method: 'GET',
    });
  }
}
