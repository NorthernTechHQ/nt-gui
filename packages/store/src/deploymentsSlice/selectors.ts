// Copyright 2023 Northern.tech AS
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
import { shallowEqual } from 'react-redux';

import { createSelector } from '@reduxjs/toolkit';

import type { Deployment, DeploymentByStatusKey, DeploymentsSliceType } from '.';
import { DEPLOYMENT_STATES } from './constants';

export type DeploymentsState = { deployments: DeploymentsSliceType };

export const getDeploymentsById = (state: DeploymentsState) => state.deployments.byId;
export const getDeploymentsByStatus = (state: DeploymentsState) => state.deployments.byStatus;
export const getSelectedDeploymentDeviceIds = (state: DeploymentsState) => state.deployments.selectedDeviceIds;
export const getDeploymentsSelectionState = (state: DeploymentsState) => state.deployments.selectionState;

export const getDeploymentById = createSelector(
  [getDeploymentsById, (_: DeploymentsState, deploymentId?: string) => deploymentId],
  (deploymentsById, deploymentId): Deployment | undefined => (deploymentId ? deploymentsById[deploymentId] : undefined)
);

// stable fallback so the input selector doesn't return a new array on every call and break memoization
const EMPTY_SELECTION: string[] = [];

const getDeploymentSelectionIds = (state: DeploymentsState, deploymentsState: DeploymentByStatusKey) =>
  getDeploymentsSelectionState(state)[deploymentsState]?.selection ?? EMPTY_SELECTION;

export const getMappedDeploymentSelection = createSelector(
  [getDeploymentSelectionIds, getDeploymentsById],
  (selection, deploymentsById): Deployment[] => selection.flatMap(id => deploymentsById[id] ?? []),
  // byId changes on any deployment update - keep the previous array if the selected deployments are unchanged
  { memoizeOptions: { resultEqualityCheck: shallowEqual } }
);

const relevantDeploymentStates = [DEPLOYMENT_STATES.pending, DEPLOYMENT_STATES.inprogress, DEPLOYMENT_STATES.finished] as const;
export const DEPLOYMENT_CUTOFF = 3;

export type RecentDeployments = Partial<Record<(typeof relevantDeploymentStates)[number], Deployment[]>> & { total: number };

export const getRecentDeployments = createSelector([getDeploymentsById, getDeploymentsByStatus], (deploymentsById, deploymentsByStatus) =>
  relevantDeploymentStates.reduce<RecentDeployments>(
    (accu, state) => {
      const { deploymentIds, total } = deploymentsByStatus[state];
      if (!deploymentIds.length) {
        return accu;
      }
      accu[state] = deploymentIds.flatMap(id => deploymentsById[id] ?? []).slice(0, DEPLOYMENT_CUTOFF);
      accu.total += total;
      return accu;
    },
    { total: 0 }
  )
);
