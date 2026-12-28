// Copyright 2019 Northern.tech AS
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
import type {
  ArtifactLink,
  ArtifactUpdateV1,
  DeltaJobDetailsItem,
  DeltaJobsListItem,
  DeviceInventoryResponse,
  ManifestUpdate,
  ReleaseUpdate,
  ReleaseV1,
  ReleaseV2,
  Software,
  Tags,
  UpdateTypes
} from '@northern.tech/types/MenderTypes';
import { TIMEOUTS } from '@northern.tech/utils/constants';
import { customSort, deepCompare, duplicateFilter, extractErrorMessage, extractSoftwareItem } from '@northern.tech/utils/helpers';
import type { AxiosResponse } from 'axios';
import { isCancel } from 'axios';
import pluralize from 'pluralize';
import { v4 as uuid } from 'uuid';

import type { Artifact, Manifest, ManifestsList, Release, ReleaseSliceType, ReleasesList, SoftwareKind, SoftwareList } from '.';
import { actions, sliceName } from '.';
import storeActions from '../actions';
import GeneralApi from '../api/general-api';
import type { SnackbarLinkAction } from '../appSlice';
import {
  DEVICE_LIST_DEFAULTS,
  SORTING_OPTIONS,
  deploymentsApiUrl,
  deploymentsApiUrlV2,
  emptyFilter,
  headerNames,
  inventoryApiUrlV2,
  softwareIndicator
} from '../constants';
import type { SortOptions } from '../constants';
import { formatReleases, generateReleasesPath } from '../locationutils';
import type { AppDispatch } from '../store';
import { commonErrorFallback, commonErrorHandler, createAppAsyncThunk } from '../store';
import type { ErrorWithResponse } from '../utils';
import { convertDeviceListStateToFilters, dispatchDelayed, getIdFromLocation, progress } from '../utils';
import { ARTIFACT_GENERATION_TYPE } from './constants';
import { getManifestsById, getManifestsListState, getReleasesById, getSoftwareListState } from './selectors';

const { setSnackbar, initUpload, uploadProgress, cleanUpUpload } = storeActions;
const { page: defaultPage, perPage: defaultPerPage } = DEVICE_LIST_DEFAULTS;

const sortingDefaults = { direction: SORTING_OPTIONS.desc, key: 'modified' };

type ReceivedRelease = ReleaseV1 & ReleaseV2;
const flattenRelease = (release: ReceivedRelease, stateRelease: Release): Release => {
  const updatedArtifacts = release.artifacts?.sort(customSort(true, 'modified')) || [];
  const { artifacts, deviceTypes, modified } = updatedArtifacts.reduce<{ artifacts: Artifact[]; deviceTypes: string[]; modified: undefined | string }>(
    (accu, item) => {
      accu.deviceTypes.push(...item.device_types_compatible!);
      const stateArtifact = stateRelease.artifacts?.find(releaseArtifact => releaseArtifact.id === item.id) || {};
      accu.modified = accu.modified ? accu.modified : item.modified;
      accu.artifacts.push({
        ...stateArtifact,
        ...item
      });
      return accu;
    },
    { artifacts: [], deviceTypes: [], modified: undefined }
  );
  return { ...stateRelease, ...release, artifacts, device_types_compatible: deviceTypes.filter(duplicateFilter), modified };
};

const reduceReceivedReleases = (releases: ReceivedRelease[], stateReleasesById: Record<string, Release>) =>
  releases.reduce<Record<string, Release>>((accu, release) => {
    const name = (release.name ?? release.Name)!;
    const stateRelease = stateReleasesById[name] || {};
    accu[name] = flattenRelease(release, stateRelease);
    return accu;
  }, {});

const findArtifactIndexInRelease = (releases: Record<string, Release>, id: string) =>
  Object.values(releases).reduce<{ index: number; release: Release | null }>(
    (accu, item) => {
      const index = item.artifacts?.findIndex(releaseArtifact => releaseArtifact.id === id) ?? -1;
      if (index > -1) {
        accu = { release: item, index };
      }
      return accu;
    },
    { release: null, index: -1 }
  );

const findArtifactInManifest = (manifests: Record<string, Manifest>, id: string) => {
  const software = Object.values(manifests).find(item => item.artifact?.id === id);
  return { software, artifact: software?.artifact };
};

/* Artifacts */
export const getArtifactInstallCount = createAppAsyncThunk(`${sliceName}/getArtifactInstallCount`, (id: string, { dispatch, getState }) => {
  const { release, index } = findArtifactIndexInRelease(getReleasesById(getState()), id);
  if (!release || index === -1) {
    return;
  }
  const releaseArtifacts = [...release.artifacts];
  const artifact = releaseArtifacts[index];
  const { key, name, version } = extractSoftwareItem(artifact.artifact_provides) ?? {};
  const attribute = `${key}${name ? `.${name}` : ''}${softwareIndicator}`;
  const { filterTerms } = convertDeviceListStateToFilters({
    filters: [{ ...emptyFilter, key: attribute, value: version as string, scope: 'inventory' }]
  });
  return GeneralApi.post<DeviceInventoryResponse[]>(`${inventoryApiUrlV2}/filters/search`, {
    page: 1,
    per_page: 1,
    filters: filterTerms,
    attributes: [{ scope: 'identity', attribute: 'status' }]
  })
    .catch(err => commonErrorHandler(err, `Retrieving artifact installation count failed:`, dispatch, commonErrorFallback))
    .then(({ headers }) => {
      const foundRelease = findArtifactIndexInRelease(getReleasesById(getState()), id);
      const index = foundRelease.index;
      let release = foundRelease.release;
      if (!release || index === -1) {
        return;
      }
      const installCount = Number(headers[headerNames.total]);
      const releaseArtifacts = [...release.artifacts];
      releaseArtifacts[index] = { ...releaseArtifacts[index], installCount };
      release = {
        ...release,
        artifacts: releaseArtifacts
      };
      return dispatch(actions.receiveRelease(release));
    });
});

export const getArtifactUrl = createAppAsyncThunk(`${sliceName}/getArtifactUrl`, async (id: string, { dispatch, getState }) => {
  const response = await GeneralApi.get<ArtifactLink>(`${deploymentsApiUrl}/artifacts/${id}/download`);
  const foundRelease = findArtifactIndexInRelease(getReleasesById(getState()), id);
  const foundManifest = findArtifactInManifest(getManifestsById(getState()), id);
  const hasFoundSoftware = foundRelease.release ? foundRelease.index > -1 : !!foundManifest.artifact;
  if (!hasFoundSoftware) {
    return response.data.uri;
  }
  if (foundManifest.artifact) {
    const manifest = foundManifest.software as Manifest;
    dispatch(actions.receiveManifest({ ...manifest, artifact: { ...foundManifest.artifact, url: response.data.uri } }));
  } else if (foundRelease.release?.artifacts) {
    let release = foundRelease.release;
    const releaseArtifacts = [...release.artifacts];
    releaseArtifacts[foundRelease.index] = {
      ...releaseArtifacts[foundRelease.index],
      url: response.data.uri
    };
    release = {
      ...release,
      artifacts: releaseArtifacts
    };
    dispatch(actions.receiveRelease(release));
  }
  return response.data.uri;
});

const linkActionBase: Pick<SnackbarLinkAction, 'state' | 'type'> = { state: { internal: true }, type: 'link' };
const getReleaseLink = (selectedRelease?: string): SnackbarLinkAction => ({
  ...linkActionBase,
  label: selectedRelease ? 'View release' : 'View releases',
  to: generateReleasesPath({ pageState: { selectedRelease } })
});

// the location refers to the manifest by name & the name in there is encoded already
const getManifestLink = (location: string): SnackbarLinkAction => ({
  ...linkActionBase,
  label: 'View manifest',
  to: `${generateReleasesPath({ pageState: {} })}?${formatReleases({ pageState: { tab: 'manifests', id: getIdFromLocation(location) } })}`
});

const pollLocation = async (location, attempt = 1, maxAttempts = 10, delay = TIMEOUTS.oneSecond) => {
  try {
    await GeneralApi.get(location);
    return Promise.resolve();
  } catch {
    if (attempt >= maxAttempts) {
      throw new Error(`Couldn't get ${location} after ${maxAttempts} attempts`);
    }
    await new Promise(resolve => setTimeout(resolve, delay * attempt));
    return pollLocation(location, attempt + 1, maxAttempts, delay);
  }
};

type ArtifactPayload = {
  file: File;
  meta: {
    args?: {
      dest_dir: string;
      filename: string;
      software_filesystem: string;
      software_name: string;
      software_version: string;
    };
    description: string;
    device_types_compatible?: string[];
    name?: string;
  };
};
export const createArtifact = createAppAsyncThunk(`${sliceName}/createArtifact`, ({ file, meta }: ArtifactPayload, { dispatch }) => {
  const formData = Object.entries(meta).reduce((accu, [key, value]) => {
    if (Array.isArray(value)) {
      accu.append(key, value.join(','));
    } else if (value instanceof Object) {
      accu.append(key, JSON.stringify(value));
    } else {
      accu.append(key, value);
    }
    return accu;
  }, new FormData());
  formData.append('type', ARTIFACT_GENERATION_TYPE.SINGLE_FILE);
  formData.append('file', file);
  const uploadId = uuid();
  const cancelSource = new AbortController();
  return Promise.all([
    dispatch(setSnackbar({ message: 'Generating artifact', autoHideDuration: null })),
    dispatch(initUpload({ id: uploadId, upload: { name: file.name, size: file.size, progress: 0, cancelSource } })),
    GeneralApi.upload(
      `${deploymentsApiUrl}/artifacts/generate`,
      formData,
      e => dispatch(uploadProgress({ id: uploadId, progress: progress(e) })),
      cancelSource.signal
    )
  ])
    .then(tasks => {
      const generateResponse = tasks[tasks.length - 1] as AxiosResponse;
      const generateLocation = generateResponse.headers[headerNames.location] as string;
      const location = generateLocation.replace('/generate', '');
      return pollLocation(location);
    })
    .then(() =>
      Promise.all([
        dispatch(getReleases()),
        dispatch(selectRelease(meta.name!)),
        dispatch(setSnackbar({ message: 'Upload successful', actions: [getReleaseLink(meta.name)] }))
      ])
    )
    .catch(err => {
      if (isCancel(err)) {
        return dispatch(setSnackbar('The artifact generation has been cancelled'));
      }
      return commonErrorHandler(err, `Artifact couldn't be generated.`, dispatch);
    })
    .finally(() => dispatch(cleanUpUpload(uploadId)));
});

export const uploadArtifact = createAppAsyncThunk(`${sliceName}/uploadArtifact`, ({ file, meta }: ArtifactPayload, { dispatch, getState }) => {
  const formData = new FormData();
  formData.append('size', file.size.toString());
  formData.append('description', meta.description);
  formData.append('artifact', file);
  const uploadId = uuid();
  const cancelSource = new AbortController();
  return Promise.all([
    dispatch(setSnackbar({ message: 'Uploading artifact', autoHideDuration: null })),
    dispatch(initUpload({ id: uploadId, upload: { name: file.name, size: file.size, progress: 0, cancelSource } })),
    GeneralApi.upload(`${deploymentsApiUrl}/artifacts`, formData, e => dispatch(uploadProgress({ id: uploadId, progress: progress(e) })), cancelSource.signal)
  ])
    .then(async tasks => {
      const { headers } = tasks[tasks.length - 1] as AxiosResponse;
      await dispatch(getReleases());
      const { release } = findArtifactIndexInRelease(getReleasesById(getState()), getIdFromLocation(headers[headerNames.location]));
      dispatch(setSnackbar({ message: 'Upload successful', actions: [getReleaseLink(meta.name ?? release?.name)] }));
      if (meta.name) {
        await dispatch(selectRelease(meta.name));
      }
    })
    .catch(err => {
      if (isCancel(err)) {
        return dispatch(setSnackbar('The upload has been cancelled'));
      }
      return commonErrorHandler(err, `Artifact couldn't be uploaded.`, dispatch);
    })
    .finally(() => dispatch(cleanUpUpload(uploadId)));
});

export const cancelFileUpload = createAppAsyncThunk(`${sliceName}/cancelFileUpload`, (id: string, { dispatch, getState }) => {
  const { [id]: current } = getState().app.uploadsById;
  current.cancelSource.abort();
  return Promise.resolve(dispatch(cleanUpUpload(id)));
});

export const editArtifact = createAppAsyncThunk(
  `${sliceName}/editArtifact`,
  async ({ id, body }: { body: ArtifactUpdateV1; id: string }, { dispatch, getState }) => {
    await GeneralApi.put(`${deploymentsApiUrl}/artifacts/${id}`, body).catch(err => commonErrorHandler(err, `Artifact details couldn't be updated.`, dispatch));
    const { release, index } = findArtifactIndexInRelease(getReleasesById(getState()), id);
    if (!release || index === -1) {
      await dispatch(getReleases());
      return;
    }
    const updatedRelease = {
      ...release,
      artifacts: release.artifacts.map((artifact, i) => (i === index ? { ...artifact, description: body.description || '' } : artifact))
    };
    await Promise.all([
      dispatch(actions.receiveRelease(updatedRelease)),
      dispatch(setSnackbar('Artifact details were updated successfully.')),
      dispatch(getRelease(release.name)),
      dispatch(selectRelease(release.name))
    ]);
  }
);

export const removeArtifact = createAppAsyncThunk(`${sliceName}/removeArtifact`, async (id: string, { dispatch, getState }) => {
  await GeneralApi.delete(`${deploymentsApiUrl}/artifacts/${id}`).catch(err => commonErrorHandler(err, `Error removing artifact:`, dispatch));
  const state = getState();
  const { release, index } = findArtifactIndexInRelease(getReleasesById(state), id);
  if (!release || index === -1) {
    await dispatch(getReleases());
    return;
  }
  const releaseArtifacts = [...release.artifacts];
  releaseArtifacts.splice(index, 1);
  if (!releaseArtifacts.length) {
    const { releasesList } = state.releases;
    const releaseIds = releasesList.releaseIds.filter(id => release.name !== id);
    await Promise.all([
      dispatch(actions.removeRelease(release.name)),
      dispatch(
        setReleasesListState({
          releaseIds,
          searchTotal: releasesList.searchTerm ? releasesList.searchTotal - 1 : releasesList.searchTotal,
          total: releasesList.total - 1
        })
      )
    ]);
    return;
  }
  await Promise.all([dispatch(setSnackbar('Artifact was removed')), dispatch(actions.receiveRelease(release))]);
});

export const removeRelease = createAppAsyncThunk(`${sliceName}/removeRelease`, (releaseId: string, { dispatch, getState }) =>
  Promise.all(getReleasesById(getState())[releaseId].artifacts.map(({ id }) => dispatch(removeArtifact(id)))).then(() => dispatch(selectRelease(null)))
);

export const removeReleases = createAppAsyncThunk(`${sliceName}/removeReleases`, (releaseIds: string[], { dispatch, getState }) => {
  const deleteRequests = releaseIds.reduce<Promise<unknown>[]>((accu, releaseId) => {
    const releaseArtifacts = getReleasesById(getState())[releaseId].artifacts;
    accu.push(...releaseArtifacts.map(({ id }) => dispatch(removeArtifact(id)).unwrap()));
    return accu;
  }, []);
  return Promise.all(deleteRequests);
});

export const selectRelease = createAppAsyncThunk(`${sliceName}/selectRelease`, (release: Release | string | null, { dispatch }) => {
  const name = (release && typeof release === 'object' ? release.name : release) || null;
  const tasks: Promise<ReturnType<AppDispatch> | unknown>[] = [Promise.resolve(dispatch(actions.selectedRelease(name)))];
  if (name) {
    tasks.push(dispatch(getRelease(name)));
  }
  return Promise.all(tasks);
});

export const setReleasesListState = createAppAsyncThunk(
  `${sliceName}/setReleasesListState`,
  (selectionState: Partial<ReleasesList>, { dispatch, getState }) => {
    const currentState = getState().releases.releasesList;
    const nextState = {
      ...currentState,
      ...selectionState,
      sort: { ...currentState.sort, ...selectionState.sort } as SortOptions
    };
    const tasks: Promise<ReturnType<AppDispatch> | unknown>[] = [];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isLoading: currentLoading, ...currentRequestState } = currentState;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isLoading: selectionLoading, ...selectionRequestState } = nextState;
    if (!deepCompare(currentRequestState, selectionRequestState)) {
      nextState.isLoading = true;
      tasks.push(dispatch(getReleases(nextState)).finally(() => dispatch(setReleasesListState({ isLoading: false }))));
    }
    if (
      !nextState.searchOnly &&
      (currentState.page !== nextState.page || currentState.perPage > nextState.perPage || !deepCompare(currentState.sort, nextState.sort))
    ) {
      nextState.selection = [];
    }
    tasks.push(Promise.resolve(dispatch(actions.setReleaseListState(nextState))));
    return Promise.all(tasks);
  }
);

/* Releases */

const releaseListRetrieval = (config: Partial<ReleasesList>) => {
  const { searchTerm = '', page = defaultPage, perPage = defaultPerPage, sort = sortingDefaults, selectedTags = [], type = '' } = config;
  const { key: attribute, direction } = sort;
  const filterQuery = formatReleases({ pageState: { searchTerm, selectedTags } });
  const updateType = type ? `update_type=${type}` : '';
  const sorting = attribute ? `sort=${attribute}:${direction}`.toLowerCase() : '';
  return GeneralApi.get<Array<Release>>(
    `${deploymentsApiUrlV2}/deployments/releases?${[`page=${page}`, `per_page=${perPage}`, filterQuery, updateType, sorting].filter(i => i).join('&')}`
  );
};

const deductSearchState = (receivedReleases: Release[], config, total: number, state: ReleaseSliceType) => {
  let releaseListState = { ...state.releasesList };
  const { searchTerm, searchOnly, sort = {}, selectedTags = [], type } = config;
  const flattenedReleases = Object.values(receivedReleases).sort(customSort(sort.direction === SORTING_OPTIONS.desc, sort.key));
  const releaseIds = flattenedReleases.map(item => item.name);
  const isFiltering = !!(selectedTags.length || type || searchTerm);
  if (searchOnly) {
    releaseListState = { ...releaseListState, searchedIds: releaseIds };
  } else {
    releaseListState = {
      ...releaseListState,
      releaseIds,
      searchTotal: isFiltering ? total : state.releasesList.searchTotal,
      total: !isFiltering ? total : state.releasesList.total
    };
  }
  return releaseListState;
};

export const getReleases = createAppAsyncThunk(`${sliceName}/getReleases`, (passedConfig: Partial<ReleasesList> | undefined = {}, { dispatch, getState }) => {
  const config = { ...getState().releases.releasesList, ...passedConfig };
  return releaseListRetrieval(config)
    .then(({ data: receivedReleases = [], headers = {} }) => {
      const total = headers[headerNames.total] ? Number(headers[headerNames.total]) : 0;
      const state = getState().releases;
      const flatReleases = reduceReceivedReleases(receivedReleases, state.byId);
      const combinedReleases = { ...state.byId, ...flatReleases };
      const tasks: Promise<ReturnType<AppDispatch>>[] = [Promise.resolve(dispatch(actions.receiveReleases(combinedReleases)))];
      const releaseListState = deductSearchState(receivedReleases, config, total, state);
      tasks.push(Promise.resolve(dispatch(actions.setReleaseListState(releaseListState))));
      return Promise.all(tasks);
    })
    .catch(err => commonErrorHandler(err, `Please check your connection`, dispatch));
});

export const getRelease = createAppAsyncThunk(`${sliceName}/getReleases`, async (name: string, { dispatch, getState }) => {
  const releaseResponse = await GeneralApi.get<ReceivedRelease>(`${deploymentsApiUrlV2}/deployments/releases/${name}`);
  const { data: release } = releaseResponse;
  if (release) {
    const stateRelease = getReleasesById(getState())[release.name!] || {};
    await dispatch(actions.receiveRelease(flattenRelease(release, stateRelease)));
  }
  return Promise.resolve(null);
});

export const updateReleaseInfo = createAppAsyncThunk(
  `${sliceName}/updateReleaseInfo`,
  ({ name, info }: { info: ReleaseUpdate; name: string }, { dispatch, getState }) =>
    GeneralApi.patch(`${deploymentsApiUrlV2}/deployments/releases/${name}`, info)
      .catch(err => commonErrorHandler(err, `Release details couldn't be updated.`, dispatch))
      .then(() =>
        Promise.all([
          dispatch(actions.receiveRelease({ ...getReleasesById(getState())[name], ...info, name })),
          dispatch(setSnackbar('Release details were updated successfully.'))
        ])
      )
);

export const setSingleReleaseTags = createAppAsyncThunk(
  `${sliceName}/setSingleReleaseTags`,
  ({ name, tags }: { name: string; tags: Tags }, { dispatch, getState }) =>
    GeneralApi.put(`${deploymentsApiUrlV2}/deployments/releases/${name}/tags`, tags).then(() =>
      Promise.resolve(dispatch(actions.receiveRelease({ ...getReleasesById(getState())[name], name, tags })))
    )
);

export const setReleaseTags = createAppAsyncThunk(`${sliceName}/setReleaseTags`, ({ name, tags = [] }: { name: string; tags: Tags }, { dispatch }) =>
  dispatch(setSingleReleaseTags({ name, tags }))
    .unwrap()
    .catch(err => commonErrorHandler(err, `Release tags couldn't be set.`, dispatch))
    .then(() => {
      dispatch(setSnackbar('Release tags were set successfully.'));
      dispatchDelayed({ action: getExistingReleaseTags(), dispatch });
    })
);

export const setReleasesTags = createAppAsyncThunk(
  `${sliceName}/setReleasesTags`,
  ({ releases, tags = [] }: { releases: Release[]; tags: Tags }, { dispatch }) => {
    const addRequests = releases.map(release =>
      dispatch(setSingleReleaseTags({ name: release.name, tags: [...new Set([...(release.tags ?? []), ...tags])] })).unwrap()
    );
    return Promise.all(addRequests)
      .catch(err => commonErrorHandler(err, `Releases couldn't be tagged.`, dispatch))
      .then(() => {
        dispatch(setSnackbar('Releases were tagged successfully.'));
        dispatchDelayed({ action: getExistingReleaseTags(), dispatch });
      });
  }
);

export const getExistingSoftwareTags = createAppAsyncThunk(`${sliceName}/getSoftwareTags`, async (kind: SoftwareKind | undefined, { dispatch }) => {
  const { data: tags } = await GeneralApi.get<Tags>(`${deploymentsApiUrl}/software/tags`, { params: { kind } }).catch(err =>
    commonErrorHandler(err, `Existing ${kind ?? 'software'} tags couldn't be retrieved.`, dispatch)
  );
  if (kind) {
    return tags;
  }
  dispatch(actions.receiveSoftwareTags(tags));
});

export const getExistingReleaseTags = createAppAsyncThunk(`${sliceName}/getReleaseTags`, async (_, { dispatch }) => {
  const tags = (await dispatch(getExistingSoftwareTags('release')).unwrap()) ?? [];
  dispatch(actions.receiveReleaseTags(tags));
});

export const getUpdateTypes = createAppAsyncThunk(`${sliceName}/getReleaseTypes`, (_, { dispatch }) =>
  GeneralApi.get<UpdateTypes>(`${deploymentsApiUrlV2}/releases/all/types`)
    .catch(err => commonErrorHandler(err, `Existing update types couldn't be retrieved.`, dispatch))
    .then(({ data: types }) => Promise.resolve(dispatch(actions.receiveReleaseTypes(types))))
);

interface DeltaListingProps {
  page?: number;
  perPage?: number;
  sort?: SortOptions;
}
export const getDeltaGenerationJobs = createAppAsyncThunk(`${sliceName}/getDeltaGenerationJobs`, (options: DeltaListingProps = {}, { dispatch }) => {
  const { page = defaultPage, perPage = defaultPerPage, sort = {} } = options;
  const { key: sortKey, direction: sortDirection } = sort as SortOptions;
  const sortParam = sortKey && sortDirection ? `${sortKey}:${sortDirection}` : undefined;
  return GeneralApi.get<DeltaJobsListItem[]>(`${deploymentsApiUrlV2}/deployments/releases/delta/jobs`, { params: { page, per_page: perPage, sort: sortParam } })
    .then(({ data, headers }) => {
      const total = Number(headers[headerNames.total]) || data.length;
      const result = { jobs: data, total };
      return Promise.all([dispatch(actions.receivedDeltaJobs(result)), result]);
    })
    .catch(err => commonErrorHandler(err, 'There was an error retrieving delta generation jobs:', dispatch));
});

export const getDeltaGenerationJobDetails = createAppAsyncThunk(`${sliceName}/getDeltaGenerationJobDetails`, (jobId, { dispatch }) =>
  GeneralApi.get<DeltaJobDetailsItem>(`${deploymentsApiUrlV2}/deployments/releases/delta/jobs/${jobId}`)
    .then(({ data }) => dispatch(actions.receivedDeltaJobDetails({ ...data, id: jobId })))
    .catch(err => commonErrorHandler(err, 'There was an error retrieving delta generation job details:', dispatch))
);

/* Manifests */

const manifestSortingDefaults = { direction: SORTING_OPTIONS.desc, key: 'modified' };

const transformReceivedSoftware = (items: Software[] | Manifest[]) => Object.fromEntries(items.map(item => [item.name, item]));

const manifestListRetrieval = (config: Partial<ManifestsList>) => {
  const { searchTerm = '', page = defaultPage, perPage = defaultPerPage, sort = manifestSortingDefaults, selectedTags = [] } = config;
  const { key: attribute, direction } = sort;
  const filterQuery = formatReleases({ pageState: { searchTerm, selectedTags } });
  const sorting = attribute ? `sort=${attribute}:${direction}`.toLowerCase() : '';
  return GeneralApi.get<Array<Manifest>>(
    `${deploymentsApiUrl}/manifests?${[`page=${page}`, `per_page=${perPage}`, filterQuery, sorting].filter(i => i).join('&')}`
  );
};

const deductManifestSearchState = (receivedManifests: Manifest[], config, total: number, state: ReleaseSliceType) => {
  let manifestsListState = { ...state.manifestsList };
  const { searchTerm, selectedTags = [], sort = {} } = config;
  const sortedManifests = Object.values(receivedManifests).sort(customSort(sort.direction === SORTING_OPTIONS.desc, sort.key));
  const manifestIds = sortedManifests.map(item => item.name);
  const isFiltering = !!(searchTerm || selectedTags.length);
  manifestsListState = {
    ...manifestsListState,
    manifestIds,
    searchTotal: isFiltering ? total : state.manifestsList.searchTotal,
    total: !isFiltering ? total : state.manifestsList.total
  };
  return manifestsListState;
};

type ManifestCreationPayload = {
  file: File;
  meta: {
    description?: string;
    tags?: string[];
  };
};

const toManifestCreationData = ({ description, tags }: ManifestCreationPayload['meta']) => {
  const formData = new FormData();
  if (description) {
    formData.append('description', description);
  }
  if (tags?.length) {
    formData.append('tags', tags.join(','));
  }
  return formData;
};

const maybeUpdateManifestTags = (maybeTags, dispatch) => {
  if (!maybeTags?.length) {
    return;
  }
  dispatchDelayed({ action: getExistingManifestTags(), dispatch });
};

export const uploadManifest = createAppAsyncThunk(
  `${sliceName}/uploadManifest`,
  async ({ file, meta }: ManifestCreationPayload, { dispatch, rejectWithValue }) => {
    const formData = toManifestCreationData(meta);
    formData.append('size', file.size.toString());
    formData.append('artifact', file);
    const uploadId = uuid();
    const cancelSource = new AbortController();
    dispatch(initUpload({ id: uploadId, upload: { name: file.name, size: file.size, progress: 0, cancelSource } }));
    try {
      const { headers } = await GeneralApi.upload(
        `${deploymentsApiUrl}/manifests`,
        formData,
        e => dispatch(uploadProgress({ id: uploadId, progress: progress(e) })),
        cancelSource.signal
      );
      const location = headers[headerNames.location] as string;
      await pollLocation(location);
      await dispatch(getManifests()).unwrap();
      dispatch(setSnackbar({ message: 'Upload successful', actions: [getManifestLink(location)] }));
    } catch (err) {
      if (isCancel(err)) {
        return dispatch(setSnackbar('The upload has been cancelled'));
      }
      return commonErrorHandler(err as ErrorWithResponse, `Manifest couldn't be uploaded.`, dispatch).catch(e => rejectWithValue(extractErrorMessage(e)));
    } finally {
      dispatch(cleanUpUpload(uploadId));
    }
    maybeUpdateManifestTags(meta.tags, dispatch);
  }
);

export const generateManifest = createAppAsyncThunk(`${sliceName}/generateManifest`, async ({ file, meta }: ManifestCreationPayload, { dispatch }) => {
  const formData = toManifestCreationData(meta);
  formData.append('file', file);
  const uploadId = uuid();
  const cancelSource = new AbortController();
  dispatch(initUpload({ id: uploadId, upload: { name: file.name, size: file.size, progress: 0, cancelSource } }));
  try {
    const { headers } = await GeneralApi.upload(
      `${deploymentsApiUrl}/manifests/generate`,
      formData,
      e => dispatch(uploadProgress({ id: uploadId, progress: progress(e) })),
      cancelSource.signal
    );
    const location = headers[headerNames.location] as string;
    await pollLocation(location);
    await dispatch(getManifests()).unwrap();
    dispatch(setSnackbar({ message: 'Upload successful', actions: [getManifestLink(location)] }));
  } catch (err) {
    if (isCancel(err)) {
      return dispatch(setSnackbar('The manifest generation has been cancelled'));
    }
    return commonErrorHandler(err as ErrorWithResponse, `Manifest couldn't be generated.`, dispatch);
  } finally {
    dispatch(cleanUpUpload(uploadId));
  }
  await maybeUpdateManifestTags(meta.tags, dispatch);
});

export const getExistingManifestTags = createAppAsyncThunk(`${sliceName}/getManifestTags`, async (_, { dispatch }) => {
  const tags = (await dispatch(getExistingSoftwareTags('manifest')).unwrap()) ?? [];
  dispatch(actions.receiveManifestTags(tags));
});

export const getManifests = createAppAsyncThunk(
  `${sliceName}/getManifests`,
  async (passedConfig: Partial<ManifestsList> | undefined = {}, { dispatch, getState }) => {
    const config = { ...getState().releases.manifestsList, ...passedConfig };
    const { data: receivedManifests = [], headers = {} } = await manifestListRetrieval(config).catch(err =>
      commonErrorHandler(err, 'There was an error while retrieving manifests', dispatch)
    );
    const total = headers[headerNames.total] ? Number(headers[headerNames.total]) : 0;
    const state = getState().releases;
    const flatManifests: Record<string, Manifest> = transformReceivedSoftware(receivedManifests);
    const combinedManifests = { ...state.manifestsById, ...flatManifests };
    dispatch(actions.receiveManifests(combinedManifests));
    const manifestsListState = deductManifestSearchState(receivedManifests, config, total, state);
    dispatch(actions.setManifestsListState(manifestsListState));
    return combinedManifests;
  }
);

export const getManifest = createAppAsyncThunk(`${sliceName}/getManifest`, async (name: string, { dispatch, getState }) => {
  const { data } = await GeneralApi.get<Manifest>(`${deploymentsApiUrl}/manifests/${name}`);
  if (!data) {
    return null;
  }
  const stateManifest = getManifestsById(getState())[data.name] || {};
  const manifest = { ...stateManifest, ...data };
  dispatch(actions.receiveManifest(manifest));
  return manifest;
});

export const updateManifestInfo = createAppAsyncThunk(
  `${sliceName}/updateManifestInfo`,
  async ({ name, info }: { info: ManifestUpdate; name: string }, { dispatch, getState }) => {
    await GeneralApi.patch(`${deploymentsApiUrl}/manifests/${name}`, info).catch(err =>
      commonErrorHandler(err, `Manifest details couldn't be updated.`, dispatch)
    );
    dispatch(actions.receiveManifest({ ...getManifestsById(getState())[name], ...info, name }));
    dispatch(setSnackbar('Manifest details were updated successfully.'));
    maybeUpdateManifestTags(info.tags, dispatch);
  }
);

export const removeManifests = createAppAsyncThunk(`${sliceName}/removeManifests`, async (names: string[], { dispatch, getState }) => {
  const nameParams = names.map(name => `name=${encodeURIComponent(name)}`).join('&');
  await GeneralApi.delete(`${deploymentsApiUrl}/manifests?${nameParams}`).catch(err =>
    commonErrorHandler(err, `Manifest${names.length > 1 ? 's' : ''} couldn't be deleted.`, dispatch)
  );
  const manifestsList = getManifestsListState(getState());
  const manifestIds = manifestsList.manifestIds.filter(id => !names.includes(id));
  dispatch(actions.removeManifests(names));
  dispatch(
    setManifestsListState({
      manifestIds,
      searchTotal: manifestsList.searchTerm ? manifestsList.searchTotal - names.length : manifestsList.searchTotal,
      total: manifestsList.total - names.length
    })
  );
  dispatch(setSnackbar(`${pluralize('Manifest', names.length)} deleted successfully.`));
  dispatch(selectManifest(null));
  await dispatch(getManifests()).unwrap();
});

export const removeManifest = createAppAsyncThunk(`${sliceName}/removeManifest`, (name: string, { dispatch }) => dispatch(removeManifests([name])));

export const selectManifest = createAppAsyncThunk(`${sliceName}/selectManifest`, async (manifest: Manifest | string | null, { dispatch }) => {
  const name = (manifest && typeof manifest === 'object' ? manifest.name : manifest) || null;
  dispatch(actions.selectedManifest(name));
  if (name) {
    await dispatch(getManifest(name)).unwrap();
  }
});

export const setManifestsListState = createAppAsyncThunk(
  `${sliceName}/setManifestsListState`,
  async (selectionState: Partial<ManifestsList>, { dispatch, getState }) => {
    const currentState = getState().releases.manifestsList;
    const nextState = {
      ...currentState,
      ...selectionState,
      sort: { ...currentState.sort, ...selectionState.sort } as SortOptions
    };
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isLoading: currentLoading, ...currentRequestState } = currentState;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isLoading: selectionLoading, ...selectionRequestState } = nextState;
    if (!deepCompare(currentRequestState, selectionRequestState)) {
      nextState.isLoading = true;
      dispatch(getManifests(nextState)) // don't await here as this would otherwise overwrite setting the `nextState` below
        .unwrap()
        .finally(() => dispatch(setManifestsListState({ isLoading: false })).unwrap());
    }
    if (currentState.page !== nextState.page || currentState.perPage > nextState.perPage || !deepCompare(currentState.sort, nextState.sort)) {
      nextState.selection = [];
    }
    dispatch(actions.setManifestsListState(nextState));
  }
);

/* Software */

const softwareSortingDefaults = { direction: SORTING_OPTIONS.desc, key: 'modified' };

const softwareListRetrieval = (config: Partial<SoftwareList>) => {
  const {
    name = '',
    searchTerm = '',
    kind,
    page = defaultPage,
    perPage = defaultPerPage,
    sort = softwareSortingDefaults,
    selectedTags = [],
    type = ''
  } = config;
  const { key: attribute, direction } = sort;
  const filterQuery = formatReleases({ pageState: { selectedTags } });
  const sorting = attribute ? `sort=${attribute}:${direction}`.toLowerCase() : '';
  const kindQuery = kind ? `kind=${encodeURIComponent(kind)}` : '';
  const updateTypeQuery = type ? `update_type=${encodeURIComponent(type)}` : '';
  const nameQuery = name && !searchTerm ? `name=${encodeURIComponent(name)}` : '';
  const namePrefixQuery = searchTerm ? `name_prefix=${encodeURIComponent(searchTerm)}` : '';
  return GeneralApi.get<Array<Software>>(
    `${deploymentsApiUrl}/software?${[`page=${page}`, `per_page=${perPage}`, nameQuery, namePrefixQuery, kindQuery, filterQuery, updateTypeQuery, sorting].filter(i => i).join('&')}`
  );
};

const deductSoftwareSearchState = (receivedSoftware: Software[], config, total: number, state: ReleaseSliceType) => {
  let softwareListState = { ...state.softwareList };
  const { searchTerm, kind, selectedTags = [], sort = {}, type } = config;
  const sortedSoftware = Object.values(receivedSoftware).sort(customSort(sort.direction === SORTING_OPTIONS.desc, sort.key));
  const softwareIds = sortedSoftware.map(item => item.name);
  const isFiltering = !!(searchTerm || kind || selectedTags.length || type);
  softwareListState = {
    ...softwareListState,
    softwareIds,
    searchTotal: isFiltering ? total : state.softwareList.searchTotal,
    total: !isFiltering ? total : state.softwareList.total
  };
  return softwareListState;
};

export const getSoftware = createAppAsyncThunk(
  `${sliceName}/getSoftware`,
  async (passedConfig: Partial<SoftwareList> | undefined = {}, { dispatch, getState }) => {
    const config = { ...getSoftwareListState(getState()), ...passedConfig };
    const { data: receivedSoftware = [], headers = {} } = await softwareListRetrieval(config).catch(err =>
      commonErrorHandler(err, 'There was an error while listing software', dispatch)
    );
    const total = headers[headerNames.total] ? Number(headers[headerNames.total]) : 0;
    const state = getState().releases;
    const flatSoftware: Record<string, Software> = transformReceivedSoftware(receivedSoftware);
    const combinedSoftware = { ...state.softwareById, ...flatSoftware };
    dispatch(actions.receiveSoftwareItems(combinedSoftware));
    const softwareListState = deductSoftwareSearchState(receivedSoftware, config, total, state);
    dispatch(actions.setSoftwareListState(softwareListState));
    return combinedSoftware;
  }
);

export const getSoftwareList = createAppAsyncThunk(
  `${sliceName}/getSoftwareList`,
  async (passedConfig: Partial<SoftwareList> | undefined = {}, { dispatch }) => {
    const { data: receivedSoftware = [], headers = {} } = await softwareListRetrieval(passedConfig).catch(err =>
      commonErrorHandler(err, 'There was an error while listing software', dispatch)
    );
    const total = headers[headerNames.total] ? Number(headers[headerNames.total]) : 0;
    return { software: receivedSoftware, total };
  }
);

export const setSoftwareListState = createAppAsyncThunk(
  `${sliceName}/setSoftwareListState`,
  async (selectionState: Partial<SoftwareList>, { dispatch, getState }) => {
    const currentState = getSoftwareListState(getState());
    const nextState = {
      ...currentState,
      ...selectionState,
      sort: { ...currentState.sort, ...selectionState.sort } as SortOptions
    };
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isLoading: currentLoading, ...currentRequestState } = currentState;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isLoading: selectionLoading, ...selectionRequestState } = nextState;
    if (!deepCompare(currentRequestState, selectionRequestState)) {
      nextState.isLoading = true;
      dispatch(getSoftware(nextState))
        .unwrap()
        .finally(() => dispatch(setSoftwareListState({ isLoading: false })).unwrap());
    }
    dispatch(actions.setSoftwareListState(nextState));
  }
);

export const checkReleasesExistence = createAppAsyncThunk(`${sliceName}/checkReleasesExistence`, async (names: string[], { dispatch }) => {
  if (!names.length) {
    return {};
  }
  const nameFilter = names.map(name => `name=${encodeURIComponent(name)}`).join('&');
  const { data = [] } = await GeneralApi.get<Array<Software>>(`${deploymentsApiUrl}/software?${nameFilter}&kind=release&page=1&per_page=100`).catch(err =>
    commonErrorHandler(err, 'Checking release existence failed:', dispatch)
  );
  const existingNames = new Set(data.map(item => item.name));
  return names.reduce<Record<string, boolean>>((accu, name) => {
    accu[name] = existingNames.has(name);
    return accu;
  }, {});
});
