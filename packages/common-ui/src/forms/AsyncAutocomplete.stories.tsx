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
import { AsyncAutocomplete, ControlledAsyncAutocomplete } from './AsyncAutocomplete';
import { Form } from './Form';

interface ReleaseOption {
  id: string;
  title: string;
}

const options: ReleaseOption[] = [
  { id: 'release-a', title: 'Application 1.0.0' },
  { id: 'release-b', title: 'Application 1.1.0' },
  { id: 'release-c', title: 'System update 2023-04' },
  { id: 'release-d', title: 'System update 2023-05' }
];

const sharedProps = {
  label: 'Select a release',
  onSearch: (searchTerm: string) => console.log('onSearch:', searchTerm),
  options,
  placeholder: 'Start typing to search...',
  style: { width: 400 }
};

const meta = preview.meta({
  component: AsyncAutocomplete<ReleaseOption>,
  title: 'common-ui/forms/AsyncAutocomplete'
});

export const Primary = meta.story({
  name: 'AsyncAutocomplete',
  args: {
    ...sharedProps,
    labelAttribute: 'title',
    selectionAttribute: 'id',
    onChange: (value: ReleaseOption | string | null) => console.log('onChange:', value)
  }
});

export const Loading = meta.story({
  name: 'Loading Results',
  args: {
    ...Primary.input.args,
    isLoading: true,
    options: []
  }
});

export const WithSelection = meta.story({
  name: 'With Preselected Value',
  args: {
    ...Primary.input.args,
    value: options[1]
  }
});

export const Controlled = meta.story({
  name: 'ControlledAsyncAutocomplete',
  args: {
    ...Primary.input.args
  },
  render: () => (
    <Form defaultValues={{ release: null }} onSubmit={() => {}}>
      <ControlledAsyncAutocomplete {...sharedProps} name="release" />
    </Form>
  )
});
