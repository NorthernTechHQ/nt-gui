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
import { describe, expect, it } from 'vitest';

import reducer, { actions, initialState } from '.';

const snackbarMessage = 'Run the tests';
describe('app reducer', () => {
  it('should handle SET_SNACKBAR', async () => {
    expect(reducer(initialState, { type: actions.setSnackbar.type, payload: { open: true, message: snackbarMessage } }).snackbar).toEqual({
      actions: [],
      autoHideDuration: 6000,
      message: snackbarMessage,
      open: true,
      severity: undefined
    });
  });
  it('should allow copying error snackbars unless specified otherwise', async () => {
    const setSnackbar = payload => reducer(initialState, { type: actions.setSnackbar.type, payload }).snackbar;
    expect(setSnackbar({ message: snackbarMessage, severity: 'error' })).toMatchObject({ actions: [{ type: 'copy' }], open: true, severity: 'error' });
    expect(setSnackbar({ message: snackbarMessage, severity: 'error', actions: [] })).toMatchObject({ actions: [], severity: 'error' });
    expect(setSnackbar({ message: snackbarMessage, actions: [{ type: 'copy' }] })).toMatchObject({ actions: [{ type: 'copy' }], severity: undefined });
    expect(setSnackbar(snackbarMessage)).toMatchObject({ actions: [], message: snackbarMessage, open: true });
  });
  it('should hide snackbars automatically unless specified otherwise', async () => {
    const setSnackbar = payload => reducer(initialState, { type: actions.setSnackbar.type, payload }).snackbar;
    expect(setSnackbar(snackbarMessage).autoHideDuration).toBe(6000);
    expect(setSnackbar({ message: snackbarMessage }).autoHideDuration).toBe(6000);
    expect(setSnackbar({ message: snackbarMessage, autoHideDuration: 1000 }).autoHideDuration).toBe(1000);
    expect(setSnackbar({ message: snackbarMessage, autoHideDuration: null }).autoHideDuration).toBeNull();
  });
  it('should keep snackbars with actions until dismissed', async () => {
    const setSnackbar = payload => reducer(initialState, actions.setSnackbar(payload)).snackbar;
    expect(setSnackbar({ message: snackbarMessage, actions: [{ type: 'link', label: 'View', to: '/' }] })).toMatchObject({ autoHideDuration: null });
    expect(setSnackbar({ message: snackbarMessage, severity: 'error' })).toMatchObject({ autoHideDuration: null });
  });
});
