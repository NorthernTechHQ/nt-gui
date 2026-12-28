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
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { defaultState } from '@/testUtils';
import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import GeneralApi from './api/general-api';
import { getConfiguredStore } from './store';
import { useDeploymentDevice } from './useDeploymentDevice';

const deviceIds = ['0d8f8a2e-6c0b-4a43-9f0e-0b8f6d1c2a11', '7b1f5c1e-52a4-4a0e-8f2b-3c9d7e6f5a22'];

const renderWithName = (deploymentName: string) => {
  const store = getConfiguredStore({ preloadedState: { ...defaultState } });
  const wrapper = ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>;
  return renderHook(({ name }) => useDeploymentDevice(name), { initialProps: { name: deploymentName }, wrapper });
};

describe('useDeploymentDevice', () => {
  it('should retrieve the device once the deployment refers to one', async () => {
    const request = vi.spyOn(GeneralApi, 'get');
    const { rerender } = renderWithName('some deployment');
    expect(request).not.toHaveBeenCalled();
    rerender({ name: deviceIds[0] });
    await waitFor(() => expect(request).toHaveBeenCalledWith(expect.stringContaining(deviceIds[0])));
  });

  it('should retrieve further devices after a failed request', async () => {
    const request = vi.spyOn(GeneralApi, 'get').mockRejectedValue(new Error('some backend issue'));
    const { rerender } = renderWithName(deviceIds[0]);
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    await vi.advanceTimersByTimeAsync(100);
    rerender({ name: deviceIds[1] });
    await waitFor(() => expect(request).toHaveBeenCalledWith(expect.stringContaining(deviceIds[1])));
  });
});
