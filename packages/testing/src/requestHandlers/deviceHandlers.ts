// Copyright 2020 Northern.tech AS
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
//@ts-nocheck
import {
  DEVICE_FILTERING_OPTIONS,
  DEVICE_STATES,
  deviceAuthV2,
  deviceConfig,
  deviceConnect,
  headerNames,
  inventoryApiUrl,
  inventoryApiUrlV2,
  inventoryApiUrlV2alpha1,
  iotManagerBaseURL
} from '@northern.tech/utils/constants';
import { HttpResponse, http } from 'msw/http';

import { defaultCreationDate, defaultDeviceId, defaultMacAddress, mockApiResponses, pendingDeviceId, secondDeviceId } from '../mockData';
import { validated } from './validation';

export { defaultDeviceId };

const deviceAuthDevice = {
  id: defaultDeviceId,
  identity_data: { mac: defaultMacAddress },
  status: 'accepted',
  decommissioning: false,
  created_ts: defaultCreationDate,
  updated_ts: '2019-01-01T09:25:00.000Z',
  auth_sets: [
    {
      id: 'auth1',
      identity_data: { mac: defaultMacAddress },
      pubkey: '-----BEGIN PUBLIC KEY-----\nMIIBojWELzgJ62hcXIhAfqfoNiaB1326XZByZwcnHr5BuSPAgMBAAE=\n-----END PUBLIC KEY-----\n',
      ts: defaultCreationDate,
      status: 'accepted'
    }
  ]
};

const checkInTimeExact = '2019-01-01T10:25:00.000Z';
const updatedTime = '2019-01-01T09:25:00.000Z';

export const inventoryDevice = {
  id: defaultDeviceId,
  attributes: [
    { name: 'network_interfaces', value: ['eth0', 'wlan0'], scope: 'inventory' },
    { name: 'kernel', value: 'Linux version 4.19.75-v7l+', scope: 'inventory' },
    { name: 'artifact_name', value: 'raspotifyInstaller', scope: 'inventory' },
    { name: 'ipv6_wlan0', value: 'fe80::68d9:8453:3e9c:7c80/64', scope: 'inventory' },
    { name: 'mac_eth0', value: defaultMacAddress, scope: 'inventory' },
    { name: 'rootfs_type', value: 'ext4', scope: 'inventory' },
    { name: 'mender_bootloader_integration', value: 'unknown', scope: 'inventory' },
    { name: 'cpu_model', value: 'ARMv7 Processor rev 3 (v7l)', scope: 'inventory' },
    { name: 'hostname', value: 'raspberrypi', scope: 'inventory' },
    { name: 'mender_client_version', value: '2.1.0', scope: 'inventory' },
    { name: 'ipv4_wlan0', value: '192.168.10.141/24', scope: 'inventory' },
    { name: 'device_type', value: 'raspberrypi4', scope: 'inventory' },
    { name: 'mem_total_kB', value: '1986024', scope: 'inventory' },
    { name: 'mac_wlan0', value: 'dc:a6:32:12:ad:c0', scope: 'inventory' },
    { name: 'os', value: 'Raspbian GNU/Linux 10 (buster)', scope: 'inventory' },
    { name: 'created_ts', value: defaultCreationDate, scope: 'system' },
    { name: 'updated_ts', value: updatedTime, scope: 'system' },
    { name: 'status', value: 'accepted', scope: 'identity' },
    { name: 'mac', value: defaultMacAddress, scope: 'identity' },
    { name: 'group', value: 'test', scope: 'system' }
  ],
  check_in_time: checkInTimeExact,
  updated_ts: updatedTime
};

export const deviceComponents = {
  R123: [
    { name: 'component_type', value: 'rtos', scope: 'inventory' },
    { name: 'version', value: 'v1', scope: 'inventory' }
  ],
  R456: [
    { name: 'component_type', value: 'rtos', scope: 'inventory' },
    { name: 'version', value: 'v2', scope: 'inventory' }
  ]
};

const deviceAttributes = [
  { name: 'status', scope: 'identity', count: 5 },
  { name: 'created_ts', scope: 'system', count: 5 },
  { name: 'updated_ts', scope: 'system', count: 5 },
  { name: 'mac', scope: 'identity', count: 1 },
  { name: 'artifact_name', scope: 'inventory', count: 1 },
  { name: 'cpu_model', scope: 'inventory', count: 1 },
  { name: 'device_type', scope: 'inventory', count: 1 },
  { name: 'hostname', scope: 'inventory', count: 1 },
  { name: 'ipv4_wlan0', scope: 'inventory', count: 1 },
  { name: 'ipv6_wlan0', scope: 'inventory', count: 1 },
  { name: 'kernel', scope: 'inventory', count: 1 },
  { name: 'mac_eth0', scope: 'inventory', count: 1 },
  { name: 'mac_wlan0', scope: 'inventory', count: 1 },
  { name: 'mem_total_kB', scope: 'inventory', count: 1 },
  { name: 'mender_bootloader_integration', scope: 'inventory', count: 1 },
  { name: 'mender_client_version', scope: 'inventory', count: 1 },
  { name: 'network_interfaces', scope: 'inventory', count: 1 },
  { name: 'os', scope: 'inventory', count: 1 },
  { name: 'rootfs_type', scope: 'inventory', count: 1 },
  { name: 'group', scope: 'system', count: 1 }
];

const searchHandler = validated(async ({ request }) => {
  const { page, per_page, filters, text } = await request.json();
  if ([page, per_page, filters].some(item => !item)) {
    return new HttpResponse(null, { status: 509 });
  }
  if (text) {
    return new HttpResponse(JSON.stringify([inventoryDevice]), { headers: { [headerNames.total]: 1 } });
  }
  const filter = filters.find(filter => filter.scope === 'identity' && filter.attribute === 'status' && Object.values(DEVICE_STATES).includes(filter.value));
  const status = filter?.value || '';
  if (!status || filters.length > 1) {
    if (filters.find(filter => filter.attribute === 'group' && filter.value.includes(Object.keys(mockApiResponses.devices.groups.byId)[0]))) {
      return new HttpResponse(JSON.stringify([inventoryDevice, { ...inventoryDevice, id: secondDeviceId }]), {
        headers: { [headerNames.total]: 2 }
      });
    }
    if (filters.find(filter => filter.scope === 'monitor' && ['failed_last_update', 'alerts', 'auth_request'].includes(filter.attribute))) {
      return new HttpResponse(JSON.stringify([inventoryDevice]), { headers: { [headerNames.total]: 4 } });
    }
    if (filters.find(filter => filter.scope === 'system' && filter.attribute === 'test_device')) {
      return new HttpResponse(JSON.stringify([inventoryDevice]), { headers: { [headerNames.total]: 3 } });
    }
    return new HttpResponse(JSON.stringify([]), { headers: { [headerNames.total]: 0 } });
  }
  let deviceList = Array.from({ length: mockApiResponses.devices.byStatus[status].total }, (_, index) => ({
    ...inventoryDevice,
    attributes: [...inventoryDevice.attributes, { name: 'test-count', value: index, scope: 'system' }],
    id: [defaultDeviceId, secondDeviceId, pendingDeviceId][index] ?? index.toString(16).padStart(24, '0')
  }));
  deviceList = deviceList.slice((page - 1) * per_page, page * per_page);
  return new HttpResponse(JSON.stringify(deviceList), { headers: { [headerNames.total]: mockApiResponses.devices.byStatus[status].total } });
});

export const deviceHandlers = [
  http.delete(`${deviceAuthV2}/devices/:deviceId/auth/:authId`, ({ params: { authId, deviceId } }) => {
    if (mockApiResponses.devices.byId[deviceId].auth_sets.find(authSet => authSet.id === authId)) {
      return new HttpResponse(null, { status: 200 });
    }
    return new HttpResponse(null, { status: 501 });
  }),
  http.delete(`${deviceAuthV2}/devices/:deviceId`, ({ params: { deviceId } }) => {
    if (mockApiResponses.devices.byId[deviceId]) {
      return new HttpResponse(null, { status: 200 });
    }
    return new HttpResponse(null, { status: 502 });
  }),
  http.delete(`${inventoryApiUrl}/groups/:group`, ({ params: { group } }) => {
    if (mockApiResponses.devices.groups.byId[group]) {
      return new HttpResponse(null, { status: 200 });
    }
    return new HttpResponse(null, { status: 515 });
  }),
  http.delete(
    `${inventoryApiUrl}/groups/:group/devices`,
    validated(async ({ params: { group }, request }) => {
      const deviceIds = await request.json();
      if (mockApiResponses.devices.groups.byId[group] && deviceIds.every(id => !!mockApiResponses.devices.byId[id])) {
        return new HttpResponse(null, { status: 200 });
      }
      return new HttpResponse(null, { status: 503 });
    })
  ),
  http.delete(`${inventoryApiUrlV2}/filters/:filterId`, ({ params: { filterId } }) => {
    if (Object.values(mockApiResponses.devices.groups.byId).find(group => group.id === filterId)) {
      return new HttpResponse(null, { status: 200 });
    }
    return new HttpResponse(null, { status: 504 });
  }),
  http.get(`${deviceAuthV2}/devices`, ({ request }) => {
    const { searchParams } = new URL(request.url);
    const deviceIds = searchParams.getAll('id');
    if (deviceIds.every(id => !!mockApiResponses.devices.byId[id])) {
      return HttpResponse.json(deviceIds.map(id => ({ ...deviceAuthDevice, id })));
    }
    return new HttpResponse(null, { status: 505 });
  }),
  http.get(`${deviceAuthV2}/limits/devices`, () => HttpResponse.json(mockApiResponses.devices.limits)),
  http.get(`${inventoryApiUrl}/devices/:deviceId`, ({ params: { deviceId } }) => {
    if (mockApiResponses.devices.byId[deviceId]) {
      return HttpResponse.json(inventoryDevice);
    }
    return new HttpResponse(null, { status: 506 });
  }),
  http.get(
    `${inventoryApiUrlV2}/devices/:deviceId/components`,
    validated(({ params: { deviceId } }) => {
      if (mockApiResponses.devices.byId[deviceId]) {
        return HttpResponse.json(deviceComponents);
      }
      return new HttpResponse(null, { status: 507 });
    })
  ),
  http.put(
    `${inventoryApiUrl}/devices/:deviceId/tags`,
    validated(async ({ params: { deviceId }, request }) => {
      const tags = await request.json();
      if (!mockApiResponses.devices.byId[deviceId] && !Array.isArray(tags) && !tags.every(item => item.name && item.value)) {
        return new HttpResponse(null, { status: 506 });
      }
      return HttpResponse.json(tags);
    })
  ),
  http.put(`${deviceAuthV2}/devices/:deviceId/flags`, ({ params: { deviceId } }) => {
    if (!mockApiResponses.devices.byId[deviceId]) {
      return new HttpResponse(null, { status: 506 });
    }
    return new HttpResponse(null, { status: 204 });
  }),
  http.get(`${inventoryApiUrl}/groups`, () => {
    const groups = Object.entries(mockApiResponses.devices.groups.byId).reduce((accu, [groupName, group]) => {
      if (!group.id) {
        accu.push(groupName);
      }
      return accu;
    }, []);
    return HttpResponse.json(groups);
  }),
  http.get(`${inventoryApiUrlV2}/filters/attributes`, () => HttpResponse.json(deviceAttributes)),
  http.get(`${inventoryApiUrlV2}/filters`, () =>
    HttpResponse.json([
      {
        id: 'filter1',
        name: 'testGroupDynamic',
        terms: [
          { scope: 'identity', attribute: 'id', type: '$in', value: [defaultDeviceId] },
          { scope: 'identity', attribute: 'mac', type: '$exists', value: false },
          { scope: 'identity', attribute: 'kernel', type: '$exists', value: true }
        ]
      }
    ])
  ),
  http.patch(
    `${inventoryApiUrl}/groups/:group/devices`,
    validated(async ({ params: { group }, request }) => {
      const deviceIds = await request.json();
      if (!!group && deviceIds.every(id => !!mockApiResponses.devices.byId[id])) {
        return new HttpResponse(null, { status: 200 });
      }
      return new HttpResponse(null, { status: 508 });
    })
  ),
  http.post(
    `${deviceAuthV2}/devices`,
    validated(async ({ request }) => {
      const authset = await request.json();
      if (
        Object.values(mockApiResponses.devices.byId).some(device =>
          device.auth_sets.some(deviceAuthSet => deviceAuthSet.pubkey == authset.pubkey || deviceAuthSet.identity_data == authset.identity_data)
        )
      ) {
        return new HttpResponse(null, { status: 409 });
      }
      return new HttpResponse(null, { status: 200 });
    })
  ),
  http.post(`${inventoryApiUrlV2}/filters/search`, searchHandler),
  http.post(
    `${inventoryApiUrlV2alpha1}/identities/search`,
    validated(async ({ request }) => {
      const { attribute, value_prefix } = await request.json();
      if (!value_prefix || (attribute && [attribute.name, attribute.scope].some(item => !item))) {
        return new HttpResponse(null, { status: 519 });
      }
      return new HttpResponse(JSON.stringify([inventoryDevice]), { headers: { [headerNames.total]: 1 } });
    })
  ),
  http.post(
    `${inventoryApiUrlV2}/filters`,
    validated(async ({ request }) => {
      const { name, terms } = await request.json();
      if (
        [name, terms].some(item => !item) ||
        mockApiResponses.devices.groups[name] ||
        !terms.every(
          term => DEVICE_FILTERING_OPTIONS[term.type] && ['identity', 'inventory', 'system'].includes(term.scope) && !!term.value && !!term.attribute
        )
      ) {
        return new HttpResponse(null, { status: 510 });
      }
      return new HttpResponse(JSON.stringify({}), { headers: { location: 'find/me/here/createdFilterId' } });
    })
  ),
  http.get(`${inventoryApiUrlV2}/statistics`, async () =>
    HttpResponse.json({
      devices_by_status: {
        accepted: { standard: mockApiResponses.devices.byStatus.accepted.total, micro: 0, system: 0 },
        pending: { standard: mockApiResponses.devices.byStatus.pending.total, micro: 0, system: 0 }
      }
    })
  ),
  http.put(
    `${deviceAuthV2}/devices/:deviceId/auth/:authId/status`,
    validated(async ({ params: { authId, deviceId }, request }) => {
      const { status } = await request.json();
      if (mockApiResponses.devices.byId[deviceId].auth_sets.find(authSet => authSet.id === authId) && DEVICE_STATES[status]) {
        return new HttpResponse(null, { status: 200 });
      }
      return new HttpResponse(null, { status: 511 });
    })
  ),
  http.get(`${deviceConfig}/:deviceId`, ({ params: { deviceId } }) => {
    if (deviceId === 'testId') {
      return new HttpResponse(JSON.stringify({ error: { status_code: 404 } }), { status: 404 });
    }
    if (mockApiResponses.devices.byId[deviceId]) {
      return HttpResponse.json({
        configured: { test: true, something: 'else', aNumber: 42 },
        deployment_id: 'config1',
        reported: { test: true, something: 'else', aNumber: 42 },
        updated_ts: updatedTime,
        reported_ts: '2019-01-01T09:25:01.000Z'
      });
    }
    return new HttpResponse(null, { status: 512 });
  }),
  http.put(
    `${deviceConfig}/:deviceId`,
    validated(async ({ params: { deviceId }, request }) => {
      const body = await request.text();
      if (body.includes('evilValue')) {
        return new HttpResponse(null, { status: 418 });
      }
      return new HttpResponse(null, { status: mockApiResponses.devices.byId[deviceId] ? 201 : 513 });
    })
  ),
  http.post(
    `${deviceConfig}/:deviceId/deploy`,
    validated(({ params: { deviceId } }) => {
      if (mockApiResponses.devices.byId[deviceId]) {
        return HttpResponse.json({ deployment_id: 'config1' });
      }
      return new HttpResponse(null, { status: 514 });
    })
  ),
  http.get(`${deviceConnect}/devices/:deviceId`, ({ params: { deviceId } }) => {
    if (deviceId === 'testId') {
      return new HttpResponse(JSON.stringify({ error: { status_code: 404 } }), { status: 404 });
    }
    if (mockApiResponses.devices.byId[deviceId]) {
      return HttpResponse.json({ status: 'connected', updated_ts: mockApiResponses.devices.byId[deviceId].updated_ts });
    }
    return new HttpResponse(null, { status: 512 });
  }),
  http.post(
    `${deviceConnect}/devices/:deviceId/:action`,
    validated(({ params: { deviceId, action } }) => {
      if (['check-update', 'send-inventory'].includes(action) && mockApiResponses.devices.byId[deviceId]) {
        return new HttpResponse(null, { status: 202 });
      }
      return new HttpResponse(null, { status: 518 });
    })
  ),
  http.get(`${iotManagerBaseURL}/devices/:deviceId/state`, ({ params: { deviceId } }) => {
    if (mockApiResponses.devices.byId[deviceId]) {
      return HttpResponse.json({ deployment_id: mockApiResponses.deployments.byId.d1.id });
    }
    return new HttpResponse(null, { status: 515 });
  }),
  http.put(
    `${iotManagerBaseURL}/devices/:deviceId/state/:integrationId`,
    validated(async ({ params: { deviceId }, request }) => {
      const body = await request.json();
      if (mockApiResponses.devices.byId[deviceId] && body) {
        return HttpResponse.json({ deployment_id: mockApiResponses.deployments.byId.d1.id });
      }
      return new HttpResponse(null, { status: 516 });
    })
  ),
  http.put(
    `${deviceConnect}/devices/:deviceId/upload`,
    validated(({ params: { deviceId } }) => new HttpResponse(null, { status: mockApiResponses.devices.byId[deviceId] ? 200 : 517 }))
  ),
  http.get(`${deviceAuthV2}/license`, () => HttpResponse.text('test,report'))
];
