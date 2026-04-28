/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as GoogleProtobufTimestamp from '../../google/protobuf/timestamp.pb';

export enum SurveyType {
  SURVEY_TYPE_UNSPECIFIED = 'SURVEY_TYPE_UNSPECIFIED',
  SURVEY_TYPE_POST_TRIP = 'SURVEY_TYPE_POST_TRIP',
  SURVEY_TYPE_GENERIC = 'SURVEY_TYPE_GENERIC',
}

export type Survey = {
  id?: string;
  name?: string;
  start_date?: GoogleProtobufTimestamp.Timestamp;
  end_date?: GoogleProtobufTimestamp.Timestamp;
  student_percentage?: number;
  survey_links?: { [key: string]: string };
  active?: boolean;
  username?: string;
  tenant?: string;
  type?: SurveyType;
  created_at?: GoogleProtobufTimestamp.Timestamp;
  updated_at?: GoogleProtobufTimestamp.Timestamp;
};

export type CreateSurveyRequest = {
  name?: string;
  start_date?: GoogleProtobufTimestamp.Timestamp;
  end_date?: GoogleProtobufTimestamp.Timestamp;
  student_percentage?: number;
  survey_links?: { [key: string]: string };
  active?: boolean;
  username?: string;
  tenant?: string;
  type?: SurveyType;
};

export type CreateSurveyResponse = {
  survey?: Survey;
};

export type GetSurveyRequest = {
  id?: string;
  username?: string;
  tenant?: string;
};

export type GetSurveyResponse = {
  survey?: Survey;
};

export type ListSurveysRequest = {
  username?: string;
  tenant?: string;
};

export type ListSurveysResponse = {
  surveys?: Survey[];
};

export type UpdateSurveyRequest = {
  id?: string;
  name?: string;
  start_date?: GoogleProtobufTimestamp.Timestamp;
  end_date?: GoogleProtobufTimestamp.Timestamp;
  student_percentage?: number;
  survey_links?: { [key: string]: string };
  active?: boolean;
  username?: string;
  tenant?: string;
  type?: SurveyType;
};

export type UpdateSurveyResponse = {
  survey?: Survey;
};

export type DeleteSurveyRequest = {
  id?: string;
  username?: string;
  tenant?: string;
};

export type DeleteSurveyResponse = {};

export type GetActiveSurveysRequest = {
  tenant?: string;
};

export type GetActiveSurveysResponse = {
  surveys?: Survey[];
};
