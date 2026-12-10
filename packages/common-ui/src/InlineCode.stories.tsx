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
import preview from '../../../.storybook/preview';
import { InlineCode } from './CopyCode';

// shares the CopyCode title so the story keeps its place (and id) next to the CopyCode stories
const meta = preview.meta({
  title: 'common-ui/CopyCode',
  component: InlineCode,
  tags: ['!autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['code1', 'code2'] }
  }
});

export const Tertiary = meta.story({
  render: props => (
    <div>
      run <InlineCode {...props} /> to get started
    </div>
  ),
  name: 'InlineCode',
  args: {
    children: 'mender-cli login',
    variant: 'code1'
  }
});
