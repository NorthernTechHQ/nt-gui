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
import preview from '../../../../.storybook/preview';
import { Form } from './Form';
import { NumberInput } from './NumberInput';

const meta = preview.meta({
  component: NumberInput,
  title: 'common-ui/forms/NumberInput',
  argTypes: {
    size: {
      control: { type: 'radio' },
      options: ['small', 'medium']
    }
  },
  decorators: [
    Story => (
      <Form defaultValues={{ retries: 3 }} onSubmit={data => console.log('Submitted:', data)} showButtons submitLabel="Save">
        <Story />
      </Form>
    )
  ]
});

export const Primary = meta.story({
  name: 'NumberInput',
  args: {
    name: 'retries',
    label: 'Retries',
    defaultValue: 3,
    min: 0,
    max: 10,
    helperText: 'Number of times a failed deployment is retried'
  }
});

export const WithSteppers = meta.story({
  name: 'With Steppers',
  args: {
    ...Primary.input.args,
    showSteps: true,
    step: 1,
    width: 240
  }
});

export const Small = meta.story({
  name: 'Small',
  args: {
    ...WithSteppers.input.args,
    size: 'small'
  }
});

export const Required = meta.story({
  name: 'Required',
  args: {
    ...Primary.input.args,
    defaultValue: null,
    required: true,
    helperText: 'Clear the field to see the validation message'
  }
});

export const WithCustomRules = meta.story({
  name: 'With Custom Rules',
  args: {
    ...Primary.input.args,
    rules: {
      min: { value: 1, message: 'At least one retry is required' },
      max: { value: 5, message: 'No more than 5 retries are supported' }
    }
  }
});

export const Disabled = meta.story({
  name: 'Disabled',
  args: {
    ...WithSteppers.input.args,
    disabled: true
  }
});
