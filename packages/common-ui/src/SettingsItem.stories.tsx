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
import { Alert, Button } from '@mui/material';

import preview from '../../../.storybook/preview';
import { SettingsItem, ToggleSettingsItem } from './SettingsItem';

const meta = preview.meta({
  component: SettingsItem,
  title: 'common-ui/SettingsItem'
});

export const Primary = meta.story({
  name: 'SettingsItem',
  args: {
    title: 'Current plan',
    description: 'The plan your organization is currently subscribed to.',
    secondary: 'Mender Professional - billed yearly'
  }
});

export const WithSideBarContent = meta.story({
  name: 'With Sidebar Content',
  args: {
    ...Primary.input.args,
    sideBarContent: (
      <Button variant="text" onClick={() => console.log('upgrading')}>
        Upgrade
      </Button>
    )
  }
});

export const WithNotification = meta.story({
  name: 'With Notification',
  args: {
    ...Primary.input.args,
    notification: <Alert severity="warning">Your trial expires in 3 days.</Alert>
  }
});

export const Toggleable = meta.story({
  name: 'ToggleSettingsItem',
  render: args => <ToggleSettingsItem {...args} checked onClick={() => console.log('toggling the setting')} />,
  args: {
    title: 'Two Factor Authentication',
    description: 'Require a second authentication factor for all users of this organization.',
    secondary: 'Enabled for 4 of 12 users'
  }
});
