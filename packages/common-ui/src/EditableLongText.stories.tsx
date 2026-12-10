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
import { EditableLongText } from './EditableLongText';

const meta = preview.meta({
  title: 'common-ui/EditableLongText',
  component: EditableLongText
});

export const Primary = meta.story({
  render: props => <EditableLongText {...props} />,
  name: 'EditableLongText',
  args: {
    fullWidth: false,
    original: 'the original intention',
    onChange: async changed => alert(`changed to ${changed}`),
    placeholder: 'some placeholder'
  }
});

export const FullWidth = meta.story({
  name: 'Full Width',
  args: {
    ...Primary.input.args,
    fullWidth: true,
    original:
      'a much longer note that spans across multiple lines to demonstrate how the component grows to the full width of its container while staying limited to a maximum number of rows'
  }
});

export const ControlledEditing = meta.story({
  name: 'Controlled Editing',
  args: {
    ...Primary.input.args,
    isEditing: true,
    onEditToggle: (editing: boolean) => console.log(`editing ${editing ? 'started' : 'stopped'}`)
  }
});

export const ControlledDisplay = meta.story({
  name: 'Controlled Display',
  args: {
    ...Primary.input.args,
    isEditing: false,
    onEditToggle: (editing: boolean) => console.log(`editing ${editing ? 'started' : 'stopped'}`)
  }
});
