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
import type { FieldValues } from 'react-hook-form';

import preview from '../../../../.storybook/preview';
import type { FormProps } from './Form';
import { Form } from './Form';
import { TextInput } from './TextInput';

const SampleFormContent = () => (
  <div className="flexbox column" style={{ gap: 20 }}>
    <TextInput name="name" label="Name" required validations="isLength:3" />
    <TextInput hint="user@example.com" name="email" label="Email" required type="email" validations="isEmail" />
  </div>
);

const renderForm = (args: FormProps) => (
  <Form {...args}>
    <SampleFormContent />
  </Form>
);

const meta = preview.meta({
  component: Form,
  title: 'common-ui/forms/Form'
});

export const Primary = meta.story({
  name: 'Form',
  render: renderForm,
  args: {
    defaultValues: { email: '', name: '' },
    onSubmit: (data: FieldValues) => console.log('form submitted:', data),
    showButtons: true,
    submitLabel: 'Save'
  }
});

export const WithCancel = meta.story({
  name: 'With Cancel Button',
  render: renderForm,
  args: {
    ...Primary.input.args,
    handleCancel: () => console.log('form cancelled')
  }
});

export const WithInitialValues = meta.story({
  name: 'With Initial Values',
  render: renderForm,
  args: {
    ...Primary.input.args,
    initialValues: { email: 'ada@example.com', name: 'Ada Lovelace' }
  }
});

export const ResetOnSubmit = meta.story({
  name: 'Reset On Submit',
  render: renderForm,
  args: {
    ...Primary.input.args,
    resetOnSubmit: true,
    submitLabel: 'Add another'
  }
});

export const SubmitTimeValidation = meta.story({
  name: 'Submit Time Validation',
  render: renderForm,
  args: {
    ...Primary.input.args,
    buttonColor: 'secondary',
    validationMode: 'onSubmit'
  }
});

export const WithoutButtons = meta.story({
  name: 'Without Buttons',
  render: renderForm,
  args: {
    ...Primary.input.args,
    showButtons: false
  }
});
