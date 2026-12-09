// Copyright 2026 Northern.tech AS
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
import { defaultState } from '@/testUtils';
import { describe, expect, it } from 'vitest';

import { getDeviceFilterChanges } from './selectors';

const groupFilter = { scope: 'system', key: 'group', operator: '$eq', value: 'things' };
const otherFilter = { scope: 'inventory', key: 'device_type', operator: '$eq', value: 'raspberrypi4' };

const getState = ({ filters, selectedGroup }) => ({
  ...defaultState,
  devices: { ...defaultState.devices, filters, groups: { ...defaultState.devices.groups, selectedGroup } }
});

describe('getDeviceFilterChanges selector', () => {
  it('considers unchanged group filters as saved', () => {
    const result = getDeviceFilterChanges(getState({ filters: [{ ...groupFilter }], selectedGroup: 'testGroupDynamic' }));
    expect(result).toEqual({ hasPendingChanges: false, pendingFilters: [], removedFilters: [] });
  });
  it('marks added filters as pending', () => {
    const result = getDeviceFilterChanges(getState({ filters: [groupFilter, otherFilter], selectedGroup: 'testGroupDynamic' }));
    expect(result).toEqual({ hasPendingChanges: true, pendingFilters: [otherFilter], removedFilters: [] });
  });
  it('marks removed group filters as pending changes', () => {
    const result = getDeviceFilterChanges(getState({ filters: [], selectedGroup: 'testGroupDynamic' }));
    expect(result).toEqual({ hasPendingChanges: true, pendingFilters: [], removedFilters: [groupFilter] });
  });
  it('treats all filters as pending outside of dynamic groups', () => {
    expect(getDeviceFilterChanges(getState({ filters: [otherFilter], selectedGroup: undefined })).pendingFilters).toEqual([otherFilter]);
    expect(getDeviceFilterChanges(getState({ filters: [], selectedGroup: 'testGroup' })).hasPendingChanges).toBe(false);
  });
});
