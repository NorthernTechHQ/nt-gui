// Copyright 2025 Northern.tech AS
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
import preview from '../../../.storybook/preview';
import { SharedSnackbar } from './SharedSnackbar';

const meta = preview.meta({
  component: SharedSnackbar,
  title: 'common-ui/SharedSnackbar'
});

export const Primary = meta.story({
  name: 'SharedSnackbar',
  args: {
    snackbar: {
      open: true,
      message: 'This is a snackbar message.',
      autoHideDuration: 5000
    },
    setSnackbar: (message: string) => alert(`Snackbar closed/updated: ${message}`)
  }
});

export const ErrorMessage = meta.story({
  name: 'Error',
  args: {
    snackbar: {
      open: true,
      message: 'There was an error retrieving the device list. Request failed with status code 400 [Request ID: 1a2b3c4d]',
      severity: 'error',
      actions: [{ type: 'copy' }]
    },
    setSnackbar: (message: string) => alert(`Snackbar closed/updated: ${message}`)
  }
});

export const Copyable = meta.story({
  name: 'Copyable',
  args: {
    snackbar: {
      open: true,
      message: 'This snackbar offers a copy button and stays until it is dismissed.',
      actions: [{ type: 'copy' }]
    },
    setSnackbar: (message: string) => alert(`Snackbar closed/updated: ${message}`)
  }
});

export const WithLinkAction = meta.story({
  name: 'With a link action',
  args: {
    snackbar: {
      open: true,
      message: 'Deployment created successfully',
      actions: [{ type: 'link', label: 'View deployment', to: '/deployments/active' }]
    },
    setSnackbar: (message: string) => alert(`Snackbar closed/updated: ${message}`)
  }
});

export const IgnoringClickaway = meta.story({
  name: 'Ignoring clickaway dismissals',
  args: {
    snackbar: {
      open: true,
      message: 'This snackbar stays open until it times out - clicking elsewhere will not dismiss it.',
      autoHideDuration: 10000,
      onClose: true
    },
    setSnackbar: (message: string) => alert(`Snackbar closed/updated: ${message}`)
  }
});

export const WithCustomContent = meta.story({
  name: 'With custom content',
  args: {
    snackbar: {
      open: true,
      children: <div className="flexbox center-aligned padding-small">Deployment created - the devices will start updating shortly.</div>
    },
    setSnackbar: (message: string) => alert(`Snackbar closed/updated: ${message}`)
  }
});
