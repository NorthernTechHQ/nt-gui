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
import { Button } from '@mui/material';

import preview from '../../../../.storybook/preview';
import type { MenderTooltipClickableProps } from './MenderTooltip';
import { MenderTooltip, MenderTooltipClickable } from './MenderTooltip';

const meta = preview.meta({
  component: MenderTooltip,
  args: { children: <Button variant="contained">Hover over me</Button> },
  title: 'common-ui/helptips/MenderTooltip'
});

export const Primary = meta.story({
  name: 'MenderTooltip',
  render: args => (
    <div style={{ padding: 50 }}>
      <MenderTooltip {...args} />
    </div>
  ),
  args: {
    title: 'This is a helpful tooltip with useful information',
    placement: 'top',
    arrow: true
  }
});

export const AlwaysVisible = meta.story({
  name: 'Always Visible',
  render: args => (
    <div style={{ padding: 50 }}>
      <MenderTooltip {...args}>
        <Button variant="contained">Anchor</Button>
      </MenderTooltip>
    </div>
  ),
  args: {
    ...Primary.input.args,
    open: true,
    placement: 'right',
    title: 'A tooltip that is forced open to inspect its styling'
  }
});

const clickableMeta = meta.type<{ args: MenderTooltipClickableProps }>();

export const Clickable = clickableMeta.story({
  name: 'MenderTooltipClickable',
  render: args => (
    <div style={{ padding: 50 }}>
      <MenderTooltipClickable {...args} />
    </div>
  ),
  args: {
    children: <Button variant="contained">Click to toggle tooltip</Button>,
    title: 'This tooltip can be toggled by clicking. Click away to dismiss.',
    placement: 'top',
    arrow: true,
    startOpen: false,
    onOpenChange: (open: boolean) => console.log('Tooltip open:', open)
  }
});

export const ClickableStartOpen = clickableMeta.story({
  name: 'MenderTooltipClickable - initially open',
  render: Clickable.input.render,
  args: {
    ...Clickable.input.args,
    startOpen: true,
    visibility: true,
    title: 'This tooltip starts out visible and can be dismissed by clicking away'
  }
});

export const ClickableOnboarding = clickableMeta.story({
  name: 'MenderTooltipClickable - onboarding',
  render: Clickable.input.render,
  args: {
    ...Clickable.input.args,
    arrow: false,
    onboarding: true,
    startOpen: true,
    title: 'Onboarding tooltips are rendered without an arrow'
  }
});
