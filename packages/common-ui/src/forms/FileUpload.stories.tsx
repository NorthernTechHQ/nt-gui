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
import { Provider } from 'react-redux';

import { defaultState as preloadedState } from '@northern.tech/store/mockState';
import { getConfiguredStore } from '@northern.tech/store/store';

import preview from '../../../../.storybook/preview';
import { FileUpload } from './FileUpload';

const meta = preview.meta({
  component: FileUpload,
  title: 'common-ui/forms/FileUpload',
  decorators: [
    Story => {
      const store = getConfiguredStore({ preloadedState });
      return (
        <Provider store={store}>
          <Story />
        </Provider>
      );
    }
  ]
});

export const Primary = meta.story({
  name: 'FileUpload',
  args: {
    enableContentReading: true,
    onFileChange: (content?: string) => alert(`file content: ${content}`),
    onFileSelect: (file?: File) => alert(`file selected: ${file?.name}`),
    placeholder: 'Drag here or click to browse for a file to upload',
    style: { maxWidth: 500 }
  }
});

export const WithRichPlaceholder = meta.story({
  name: 'With Rich Placeholder',
  args: {
    ...Primary.input.args,
    placeholder: (
      <>
        Drag here or <b>click to browse</b> for your <code>id_rsa.pub</code>
      </>
    )
  }
});

export const WithSelectedFile = meta.story({
  name: 'With Selected File',
  args: {
    ...Primary.input.args,
    fileNameSelection: 'id_rsa.pub'
  }
});

export const WithValidatedFile = meta.story({
  name: 'With Validated File',
  args: {
    ...Primary.input.args,
    fileNameSelection: 'release-v2.1.0.mender',
    isValid: true
  }
});

export const WithoutContentReading = meta.story({
  name: 'Without Content Reading',
  args: {
    ...Primary.input.args,
    enableContentReading: false,
    placeholder: 'Only the file reference is passed on - the content is not read'
  }
});
