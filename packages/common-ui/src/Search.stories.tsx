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
import Search, { ControlledSearch } from './Search';
import { Form } from './forms/Form';

const meta = preview.meta({
  component: Search,
  title: 'common-ui/Search'
});

export const Primary = meta.story({
  name: 'Search',
  args: {
    className: '',
    searchTerm: '',
    placeholder: 'Search devices',
    showSearchIcon: true,
    onSearch: async (term: string, shouldTrigger: boolean) => {
      console.log('Search triggered:', { term, shouldTrigger });
      return Promise.resolve();
    }
  }
});

export const WithSearchTerm = meta.story({
  name: 'With initial search term',
  args: {
    ...Primary.input.args,
    searchTerm: 'qemux86-64'
  }
});

export const ClearButtonOnHover = meta.story({
  name: 'Clear button on hover',
  args: {
    ...Primary.input.args,
    clearButtonOnHover: true,
    searchTerm: 'raspberrypi'
  }
});

export const WithoutSearchIcon = meta.story({
  name: 'Without search icon',
  args: {
    ...Primary.input.args,
    showSearchIcon: false
  }
});

export const TriggeredOnly = meta.story({
  name: 'Only searching on submit',
  args: {
    ...Primary.input.args,
    trigger: true
  }
});

export const Secondary = meta.story({
  name: 'ControlledSearch',
  render: props => (
    <Form defaultValues={{ search: '' }} onSubmit={data => console.log('Form submitted:', data)}>
      <ControlledSearch {...props} />
    </Form>
  ),
  args: {
    asFormField: true,
    className: '',
    name: 'search',
    placeholder: 'Filter devices'
  }
});
