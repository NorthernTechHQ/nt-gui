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
import { auditLogsApiUrl, headerNames, iotManagerBaseURL, ssoEndpointsApiUrlv1, ssoIdpApiUrlv1, tenantadmApiUrlv2 } from '@northern.tech/utils/constants';
import { HttpResponse, http } from 'msw/http';

import { mockApiResponses, ssoEndpoint, tenants, webhookEvents } from '../mockData';
import { validated } from './validation';

const PLANS = {
  os: { id: 'os', name: 'Basic' },
  professional: { id: 'professional', name: 'Professional' },
  enterprise: { id: 'enterprise', name: 'Enterprise' }
};

const releasesSample = {
  lts: ['3.3'],
  releases: {
    '3.2': {
      '3.2.1': {
        release_date: '2022-02-02',
        release: '3.2.1',
        repos: [
          { name: 'integration', version: '1.2.3' },
          { name: 'mender', version: '3.2.1' },
          { name: 'mender-artifact', version: '1.3.7' },
          { name: 'service', version: '3.0.0' },
          { name: 'other-service', version: '1.1.0' }
        ]
      },
      '3.2.0': {
        release_date: '2022-01-24',
        release: '3.2.0',
        repos: [
          { name: 'service', version: '3.0.0' },
          { name: 'another-service', version: '4.1.0' }
        ]
      }
    },
    '2.7': {
      '2.7.2': {
        release_date: '2021-11-04',
        release: '2.7.2',
        repos: [
          { name: 'service', version: '1.1.0' },
          { name: 'more-service', version: '1.0.2' }
        ]
      }
    },
    '1.0': {
      supported_until: '2018-02',
      '1.0.1': {
        release_date: '2017-04-03',
        release: '1.0.1',
        repos: [{ name: 'service', version: '1.0.1' }]
      },
      '1.0.0': {
        release_date: '2017-02-16',
        release: '1.0.0',
        repos: [{ name: 'mono-service', version: '1.0.0' }]
      }
    }
  },
  saas: [
    { tag: 'saas-v2022.03.10', date: '2022-03-09' },
    { tag: 'saas-v2020.09.25', date: '2020-09-24' },
    { tag: 'saas-v2020.07.09', date: '2020-07-09' }
  ]
};

const tagsSample = [{ name: 'saas-v2023.05.02', more: 'here' }];

const signupHandler = validated(async ({ request }) => {
  const signup = await request.json();
  if (['email', 'organization', 'plan'].every(item => !!signup[item])) {
    return HttpResponse.text('test');
  }
  return new HttpResponse(null, { status: 400 });
});

const invoicePreviewBasic = {
  id: 'upcoming_in_1RlAkbFlFfXikjZVOHK5VQx0',
  period_start: '2025-07-15T15:25:22Z',
  period_end: '2025-08-15T15:25:22Z',
  total: 3200,
  currency: 'usd',
  lines: [
    {
      description: '50 device × Mender Basic (Tier 1 at $0.00 / month)',
      amount: 0,
      currency: 'usd',
      product: 'mender_standard',
      quantity: 50,
      price_id: 'price_1PYktlFlFfXikjZVh2aNHp7i'
    },
    {
      description: 'Mender Basic (Tier 1 at $32.00 / month)',
      amount: 3200,
      currency: 'usd',
      product: 'mender_standard',
      quantity: 0,
      price_id: 'price_1PYktlFlFfXikjZVh2aNHp7i'
    }
  ]
};
const subscriptionBasic = {
  id: 'sub_1RlAjOFlFfXikjZVj5BvpJE4',
  status: 'active',
  plan: 'os',
  products: [
    {
      name: 'mender_standard',
      quantity: 50
    }
  ]
};

export const organizationHandlers = [
  http.get('/tags.json', () => HttpResponse.json(tagsSample)),
  http.get('/versions.json', () => HttpResponse.json(releasesSample)),
  http.get(`${tenantadmApiUrlv2}/tenants/me`, () => HttpResponse.json(mockApiResponses.organization.organization)),
  http.get(`${tenantadmApiUrlv2}/tenants/me/token`, () => HttpResponse.json({ tenant_token: mockApiResponses.organization.tenantToken })),
  http.put(
    `${tenantadmApiUrlv2}/tenants/:tenantId/child`,
    validated(() => new HttpResponse(null, { status: 200 }))
  ),
  http.post(
    `${tenantadmApiUrlv2}/tenants/:tenantId/cancel`,
    validated(() => new HttpResponse(null, { status: 200 }))
  ),
  http.post(`${tenantadmApiUrlv2}/tenants/trial`, signupHandler),
  // TODO: add validation once spec is fixed (accepts `device_limits`)
  http.post(`${tenantadmApiUrlv2}/tenants`, async ({ request }) => {
    const { users } = await request.json();
    const { email } = users[0];
    if (email.includes('bad')) {
      return new HttpResponse(null, { status: 553 });
    }
    return new HttpResponse(null, { status: 200 });
  }),
  http.post(`https://hosted.mender.io${tenantadmApiUrlv2}/tenants/trial`, signupHandler),
  http.get(`${tenantadmApiUrlv2}/tenants`, () => HttpResponse.json(tenants)),
  http.get(`${tenantadmApiUrlv2}/billing`, () => HttpResponse.json({ card: { last4: '7890', exp_month: 1, exp_year: 2024, brand: 'testCorp' } })),
  http.get(`${tenantadmApiUrlv2}/billing/profile`, () =>
    HttpResponse.json({
      name: 'company',
      email: 'test@test.com',
      address: { state: 'OSLO', line1: 'Blindern', country: 'NO', city: 'OSLO', postal_code: '0123' },
      shipping: { address: { state: 'OSLO', line1: 'Blindern', country: 'NO', city: 'OSLO', postal_code: '0123' } }
    })
  ),
  http.post(
    `${tenantadmApiUrlv2}/billing/card`,
    validated(() => HttpResponse.json({ intent_id: mockApiResponses.organization.intentId, secret: 'testSecret' }))
  ),
  http.post(
    `${tenantadmApiUrlv2}/billing/card/:intentId/confirm`,
    validated(({ params: { intentId } }) => new HttpResponse(null, { status: intentId == mockApiResponses.organization.intentId ? 200 : 540 }))
  ),
  http.post(`${tenantadmApiUrlv2}/tenants/:tenantId/upgrade/:status`, async ({ params: { status, tenantId }, request }) => {
    if (tenantId != mockApiResponses.organization.organization.id || !['cancel', 'complete', 'start'].includes(status)) {
      return new HttpResponse(null, { status: 541 });
    }
    if (status === 'start') {
      return HttpResponse.json({ secret: 'testSecret' });
    }
    let plan;
    try {
      const body = await request.json();
      plan = body.plan;
    } catch {
      // no completion;
    }
    if (plan && !Object.keys(PLANS).includes(plan)) {
      return new HttpResponse(null, { status: 542 });
    }
    return new HttpResponse(null, { status: 200 });
  }),
  http.post(
    `${tenantadmApiUrlv2}/tenants/:tenantId/plan`,
    validated(async ({ params: { tenantId }, request }) => {
      const body = await request.json();
      const expectedKeys = ['current_plan', 'requested_plan', 'current_addons', 'requested_addons', 'user_message'];
      if (tenantId != mockApiResponses.organization.organization.id || !Object.keys(body).every(key => expectedKeys.includes(key))) {
        return new HttpResponse(null, { status: 544 });
      }
      if (body.requested_plan && !Object.values(PLANS).some(item => item.name === body.requested_plan)) {
        return new HttpResponse(null, { status: 545 });
      }
      return new HttpResponse(null, { status: 200 });
    })
  ),
  http.post(
    `${tenantadmApiUrlv2}/contact/support`,
    validated(async ({ request }) => {
      const { subject, body } = await request.json();
      if (!(subject && body)) {
        return new HttpResponse(null, { status: 543 });
      }
      return new HttpResponse(null, { status: 200 });
    })
  ),
  http.patch(
    `${tenantadmApiUrlv2}/billing/profile`,
    validated(() => new HttpResponse(null, { status: 200 }))
  ),
  http.post(
    `${tenantadmApiUrlv2}/billing/profile`,
    validated(() => new HttpResponse(null, { status: 200 }))
  ),
  http.post(
    `${tenantadmApiUrlv2}/billing/portal-session`,
    validated(() => HttpResponse.json({ url: 'https://billing.stripe.com/p/session/test_1234' }))
  ),
  http.post(
    `${tenantadmApiUrlv2}/billing/subscription`,
    validated(() => new HttpResponse(null, { status: 202 }))
  ),
  http.post(`${tenantadmApiUrlv2}/billing/subscription/invoices/preview`, () => HttpResponse.json(invoicePreviewBasic)),
  http.get(`${tenantadmApiUrlv2}/billing/subscription`, () => HttpResponse.json(subscriptionBasic)),
  http.get(`${tenantadmApiUrlv2}/billing/products`, () => HttpResponse.json(mockApiResponses.organization.products)),
  http.get(`${auditLogsApiUrl}/logs`, ({ request }) => {
    const { searchParams } = new URL(request.url);
    const perPage = Number(searchParams.get('per_page'));
    if (perPage === 500) {
      return HttpResponse.json([
        { meta: mockApiResponses.organization.auditlog.events[2].meta, time: mockApiResponses.organization.auditlog.events[1].time, action: 'close_terminal' }
      ]);
    }
    return new HttpResponse(JSON.stringify(mockApiResponses.organization.auditlog.events), {
      headers: { [headerNames.total]: mockApiResponses.organization.auditlog.events.length }
    });
  }),
  http.get(`${auditLogsApiUrl}/logs/export`, () =>
    HttpResponse.text(`action,actor.id,actor.type,actor.email,actor.identity_data,object.id,object.type,object.user.email,object.deployment.name,object.deployment.artifact_name,change
    update,5c56c2ed-2a9a-5de9-bb86-cf38b3d4a5e1,user,test@example.coim,,067f23a9-76a5-5585-b119-32402a120978,user,test@example.com,,,"Update user 067f23a9-76a5-5585-b119-32402a120978 (test@example.com).
    Diff:
    --- Original
    +++ Current
    @@ -9 +9,2 @@
    -    ""RBAC_ROLE_OBSERVER""
    +    ""RBAC_ROLE_OBSERVER"",
    +    ""RBAC_ROLE_PERMIT_ALL""
    "
    `)
  ),
  http.get(`${iotManagerBaseURL}/integrations`, () =>
    HttpResponse.json([
      { connection_string: 'something_else', id: 1, provider: 'iot-hub' },
      { id: 2, provider: 'iot-core', something: 'new' }
    ])
  ),
  http.post(
    `${iotManagerBaseURL}/integrations`,
    validated(() => HttpResponse.json([{ connection_string: 'something_else', provider: 'iot-hub' }]))
  ),
  http.put(
    `${iotManagerBaseURL}/integrations/:integrationId`,
    validated(({ params: { integrationId } }) => {
      if (!integrationId) {
        return new HttpResponse(null, { status: 547 });
      }
      return new HttpResponse(null, { status: 200 });
    })
  ),
  http.put(
    `${iotManagerBaseURL}/integrations/:integrationId/credentials`,
    validated(({ params: { integrationId } }) => {
      if (!integrationId) {
        return new HttpResponse(null, { status: 548 });
      }
      return new HttpResponse(null, { status: 200 });
    })
  ),
  http.delete(`${iotManagerBaseURL}/integrations/:integrationId`, ({ params: { integrationId } }) => {
    if (!integrationId) {
      return new HttpResponse(null, { status: 549 });
    }
    return new HttpResponse(null, { status: 200 });
  }),
  http.get(`${iotManagerBaseURL}/events`, ({ request }) => {
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page'));
    const perPage = Number(searchParams.get('per_page'));
    return HttpResponse.json(webhookEvents.slice((page - 1) * perPage, page * perPage), { headers: { [headerNames.total]: `${webhookEvents.length}` } });
  }),
  http.get(ssoIdpApiUrlv1, () =>
    HttpResponse.json([
      { id: '1', issuer: 'https://samltest.id/saml/idp', valid_until: '2038-08-24T21:14:09Z' },
      { id: '2', issuer: 'https://samltest2.id/saml/idp', valid_until: '2030-10-24T21:14:09Z' }
    ])
  ),
  http.post(
    ssoIdpApiUrlv1,
    validated(() => new HttpResponse(null, { status: 200 }))
  ),
  http.get(`${ssoIdpApiUrlv1}/:configId`, ({ params: { configId } }) => {
    if (!configId) {
      return new HttpResponse(null, { status: 550 });
    }
    return HttpResponse.json({ email: 'user@acme.com', password: 'mypass1234', login: { google: 'bob@gmail.com' }, config: '<div>not quite right</div>' });
  }),
  http.put(
    `${ssoIdpApiUrlv1}/:configId`,
    validated(({ params: { configId } }) => new HttpResponse(null, { status: configId ? 200 : 551 }))
  ),
  http.delete(`${ssoIdpApiUrlv1}/:configId`, ({ params: { configId } }) => new HttpResponse(null, { status: configId ? 200 : 552 })),
  http.get(ssoEndpointsApiUrlv1, () => HttpResponse.json(ssoEndpoint))
];
