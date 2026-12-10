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
import preview from '../../../../.storybook/preview';
import { Select } from './Select';

interface ExpirationOption {
  id: string;
  title: string;
  unavailable?: boolean;
}

const expirationOptions: ExpirationOption[] = [
  { id: '7d', title: '7 days' },
  { id: '30d', title: '30 days' },
  { id: '90d', title: '90 days' },
  { id: '1y', title: 'A year' },
  { id: 'never', title: 'Never', unavailable: true }
];

const meta = preview.meta({
  component: Select<ExpirationOption>,
  title: 'common-ui/forms/Select'
});

export const Primary = meta.story({
  name: 'Select',
  args: {
    label: 'Expiration',
    options: expirationOptions,
    value: '30d',
    width: 300
  }
});

export const WithPlaceholder = meta.story({
  name: 'With Placeholder',
  args: {
    ...Primary.input.args,
    label: undefined,
    placeholder: 'Select an expiration',
    value: ''
  }
});

export const Multiple = meta.story({
  name: 'Multiple',
  args: {
    ...Primary.input.args,
    multiple: true,
    value: ['7d', '30d']
  }
});

export const WithDisabledOptions = meta.story({
  name: 'With Disabled Options',
  args: {
    ...Primary.input.args,
    getOptionDisabled: (option: ExpirationOption) => !!option.unavailable
  }
});

export const WithHelperText = meta.story({
  name: 'With Helper Text',
  args: {
    ...Primary.input.args,
    error: true,
    helperText: 'Please pick a shorter expiration'
  }
});

export const WithCustomOptions = meta.story({
  name: 'With Custom Option Rendering',
  args: {
    ...Primary.input.args,
    renderOption: (option: ExpirationOption) => (
      <div className="flexbox space-between" style={{ width: '100%' }}>
        <span>{option.title}</span>
        <span className="muted">{option.id}</span>
      </div>
    )
  }
});
