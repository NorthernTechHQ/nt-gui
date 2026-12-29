'use strict';
// Copyright 2015 Northern.tech AS
//
//    Licensed under the Apache License, Version 2.0 (the "License");
//    you may not use this file except in compliance with the License.
//    You may obtain a copy of the License at
//
//        http://www.apache.org/licenses/LICENSE-2.0
//
//    Unless required by applicable law or agreed to in writing, software
//    distributed under the License is distributed on an "AS IS" BASIS,
//    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
//    See the License for the specific language governing permissions and
//    limitations under the License.
import type { FilterPredicate, Scope } from '@northern.tech/types/MenderTypes';
import { Scope as AttributeScope } from '@northern.tech/types/MenderTypes';

export const DEVICE_STATES = {
  accepted: 'accepted',
  pending: 'pending',
  preauth: 'preauthorized',
  rejected: 'rejected'
} as const;
export const ALL_DEVICE_STATES = 'any';

type FilterOperator = FilterPredicate['type'] | '$nexists';

type FilterOption = {
  help?: string;
  key: FilterOperator;
  shortform: string;
  title: string;
  value?: boolean;
  valueError?: string;
  valuePlaceholder?: string;
};

const singleValueInput = { valuePlaceholder: 'e.g. "v2.3.1"', valueError: 'Enter a value to compare.' };
const listValueInput = { valuePlaceholder: 'e.g. dev, test', valueError: 'Enter at least one value.' };
const textComparisonHelp = (operator: string) => `"${operator}" Compares numbers and strings as text.`;

export const DEVICE_FILTERING_OPTIONS: Record<FilterOperator, FilterOption> = {
  $eq: { key: '$eq', title: 'equals', shortform: '=', ...singleValueInput },
  $ne: { key: '$ne', title: 'not equal', shortform: '!=', ...singleValueInput },
  $gt: { key: '$gt', title: 'greater than', shortform: '>', help: textComparisonHelp('>'), ...singleValueInput },
  $gte: { key: '$gte', title: 'greater than or equal', shortform: '>=', help: textComparisonHelp('>='), ...singleValueInput },
  $lt: { key: '$lt', title: 'lesser than', shortform: '<', help: textComparisonHelp('<'), ...singleValueInput },
  $lte: { key: '$lte', title: 'lesser than or equal', shortform: '<=', help: textComparisonHelp('<='), ...singleValueInput },
  $ltne: { key: '$ltne', title: 'lesser than or does not exist', shortform: 'ltne', help: textComparisonHelp('< or no value'), ...singleValueInput },
  $in: { key: '$in', title: 'in', shortform: 'in', help: 'Matches any value in a comma-separated list.', ...listValueInput },
  $nin: { key: '$nin', title: 'not in', shortform: 'not in', help: 'Excludes all values in a comma-separated list.', ...listValueInput },
  $exists: {
    key: '$exists',
    title: 'exists',
    shortform: 'exists',
    value: true,
    help: 'Matches if the field has a value (no input required).'
  },
  $nexists: {
    key: '$nexists',
    title: `doesn't exist`,
    shortform: `doesn't exist`,
    value: true,
    help: 'Matches if the field is missing a value (no input required).'
  },
  $regex: {
    key: '$regex',
    title: `matches regular expression`,
    shortform: `matches`,
    help: 'Matches PCRE regex (auto-anchored with ^). Supports /regex/flags.',
    valuePlaceholder: 'e.g. /rpi.*/i',
    valueError: 'Enter a regular expression.'
  }
} as const;

export const ATTRIBUTE_SCOPES = {
  inventory: AttributeScope.INVENTORY,
  identity: AttributeScope.IDENTITY,
  monitor: AttributeScope.MONITOR,
  system: AttributeScope.SYSTEM,
  tags: AttributeScope.TAGS
} as const;

export const ALL_DEVICES = 'All devices';

export type FilterRule = {
  key: string;
  operator: keyof typeof DEVICE_FILTERING_OPTIONS;
  scope: Scope;
  value: () => string | string | boolean | number;
};

export type DeviceIssueOption = {
  filterRule: FilterRule | object;
  isCategory?: boolean;
  issueCategory?: string;
  key: string;
  needsFullFiltering?: boolean;
  needsMonitor?: boolean;
  title: string;
};

export const DEVICE_ISSUE_OPTIONS: Record<string, DeviceIssueOption> = {
  issues: {
    isCategory: true,
    key: 'issues',
    title: 'Devices with issues',
    filterRule: {}
  },
  offline: {
    issueCategory: 'issues',
    key: 'offline',
    needsFullFiltering: true,
    needsMonitor: false,
    filterRule: {
      scope: 'system',
      key: 'check_in_time',
      operator: DEVICE_FILTERING_OPTIONS.$ltne.key,
      value: ({ offlineThreshold }) => offlineThreshold
    },
    title: 'Offline devices'
  },
  monitoring: {
    issueCategory: 'issues',
    key: 'monitoring',
    needsFullFiltering: false,
    needsMonitor: true,
    filterRule: { scope: 'monitor', key: 'alerts', operator: DEVICE_FILTERING_OPTIONS.$eq.key, value: true },
    title: 'Monitoring alert'
  }
};
export type DeviceIssueOptionKey = keyof typeof DEVICE_ISSUE_OPTIONS;
