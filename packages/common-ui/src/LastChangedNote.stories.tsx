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
import { LastChangedNote } from './LastChangedNote';

const meta = preview.meta({
  component: LastChangedNote,
  title: 'common-ui/LastChangedNote'
});

const updateTime = '2025-06-02 12:34:56';

export const Primary = meta.story({
  name: 'LastChangedNote',
  args: {
    isOffline: false,
    updateTime
  }
});

export const Offline = meta.story({
  name: 'Offline',
  args: {
    isOffline: true,
    updateTime
  }
});

export const Unknown = meta.story({
  name: 'Without update time',
  args: {
    isOffline: false,
    updateTime: undefined
  }
});
