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
import { SupportLink } from './SupportLink';

const meta = preview.meta({
  component: SupportLink,
  title: 'common-ui/SupportLink',
  argTypes: {
    variant: {
      options: ['email', 'ourTeam', 'support', 'salesTeam', 'us', 'custom'],
      mapping: {
        email: 'email',
        ourTeam: 'ourTeam',
        support: 'support',
        salesTeam: 'salesTeam',
        us: 'us',
        custom: 'get help'
      }
    }
  }
});

export const Primary = meta.story({
  name: 'SupportLink',
  args: {
    variant: 'support',
    className: ''
  }
});

export const Email = meta.story({
  name: 'Email address',
  args: {
    variant: 'email',
    className: ''
  }
});

export const Custom = meta.story({
  name: 'Custom text',
  args: {
    variant: 'reach out to us for help',
    className: ''
  }
});
