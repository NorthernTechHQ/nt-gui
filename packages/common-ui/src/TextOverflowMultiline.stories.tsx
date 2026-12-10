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
import { TextOverflowMultiline } from './TextOverflowMultiline';

const longText =
  'This release contains the delta update payload for the gateway fleet, together with the accompanying provisioning scripts, the updated device configuration defaults and a set of release notes that are deliberately long enough to be clamped by the component.';

const meta = preview.meta({
  component: TextOverflowMultiline,
  title: 'common-ui/TextOverflowMultiline',
  decorators: [
    Story => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    )
  ]
});

export const Primary = meta.story({
  name: 'TextOverflowMultiline',
  args: {
    children: longText,
    variant: 'body1'
  }
});

export const SingleLine = meta.story({
  name: 'Single Line',
  args: {
    ...Primary.input.args,
    lines: 1
  }
});

export const ManyLines = meta.story({
  name: 'Many Lines',
  args: {
    ...Primary.input.args,
    lines: 5
  }
});

export const WithOverflowCallback = meta.story({
  name: 'With Overflow Callback',
  args: {
    ...Primary.input.args,
    onOverflowChange: (isOverflowing: boolean) => console.log('overflowing:', isOverflowing)
  }
});
