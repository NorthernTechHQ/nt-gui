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
import { ControlledSelect } from './ControlledSelect';
import { Form } from './Form';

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
  component: ControlledSelect<ExpirationOption>,
  title: 'common-ui/forms/ControlledSelect'
});

export const Primary = meta.story({
  name: 'ControlledSelect',
  render: args => (
    <Form defaultValues={{ expiresIn: '' }} onSubmit={() => {}}>
      <ControlledSelect {...args} />
    </Form>
  ),
  args: {
    labelAttribute: 'title',
    name: 'expiresIn',
    options: expirationOptions,
    placeholder: 'Select an expiration',
    selectionAttribute: 'id',
    width: 300
  }
});

export const WithSelection = meta.story({
  name: 'With Preselected Value',
  render: args => (
    <Form defaultValues={{ expiresIn: '30d' }} onSubmit={() => {}}>
      <ControlledSelect {...args} />
    </Form>
  ),
  args: { ...Primary.input.args }
});

export const WithDisabledOptions = meta.story({
  name: 'With Disabled Options',
  render: Primary.input.render,
  args: {
    ...Primary.input.args,
    getOptionDisabled: (option: ExpirationOption) => !!option.unavailable
  }
});

export const WithCustomOptions = meta.story({
  name: 'With Custom Option Rendering',
  render: Primary.input.render,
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
