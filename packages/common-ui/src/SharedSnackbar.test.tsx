// Copyright 2019 Northern.tech AS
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
import { render } from '@/testUtils';
import { undefineds } from '@northern.tech/testing/mockData';
import { yes } from '@northern.tech/utils/helpers';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import SharedSnackbar from './SharedSnackbar';

describe('SharedSnackbar Component', () => {
  it('renders correctly', async () => {
    const { baseElement } = render(<SharedSnackbar snackbar={{ open: true, message: 'test' }} setSnackbar={vi.fn()} />);
    const view = baseElement.firstChild!.firstChild;
    expect(view).toMatchSnapshot();
    expect(view).toEqual(expect.not.stringMatching(undefineds));
  });

  it('does not copy the message on click', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const actionCheck = vi.fn();
    const copyCheck = vi.fn(yes);
    document.execCommand = copyCheck;

    render(<SharedSnackbar snackbar={{ open: true, message: 'test' }} setSnackbar={actionCheck} />);
    expect(screen.queryByText(/test/i)).toBeInTheDocument();
    await user.click(screen.getByText(/test/i));
    expect(actionCheck).not.toHaveBeenCalled();
    expect(copyCheck).not.toHaveBeenCalled();
  });

  it('keeps snackbars with actions open until they are closed explicitly', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const actionCheck = vi.fn();
    const copyCheck = vi.fn(yes);
    document.execCommand = copyCheck;

    const { baseElement } = render(
      <>
        <button>outside</button>
        <SharedSnackbar snackbar={{ open: true, message: 'test', actions: [{ type: 'copy' }], autoHideDuration: 1000 }} setSnackbar={actionCheck} />
      </>
    );
    expect(baseElement.firstChild!.lastChild).toMatchSnapshot();
    await act(async () => vi.advanceTimersByTime(5000));
    await user.click(screen.getByRole('button', { name: 'outside' }));
    // clicking the message itself does not copy or replace the snackbar
    await user.click(screen.getByText('test'));
    expect(actionCheck).not.toHaveBeenCalled();
    expect(copyCheck).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(copyCheck).toHaveBeenCalled();
    expect(actionCheck).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Copied!' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close/i }));
    expect(actionCheck).toHaveBeenCalledWith('');
  });

  it('supports combining actions', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const actionCheck = vi.fn();
    const copyCheck = vi.fn(yes);
    document.execCommand = copyCheck;
    render(
      <SharedSnackbar
        snackbar={{
          open: true,
          message: 'test',
          actions: [{ type: 'link', label: 'View', to: '/' }, { type: 'copy', label: 'Copy ID', text: 'some-id' }, { type: 'copy' }]
        }}
        setSnackbar={actionCheck}
      />
    );
    await user.click(screen.getByRole('button', { name: 'Copy ID' }));
    expect(copyCheck).toHaveBeenCalledTimes(1);
    expect(actionCheck).not.toHaveBeenCalled();
    // only the used action confirms the copying
    expect(screen.getByRole('button', { name: 'Copied!' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'View' }));
    expect(actionCheck).toHaveBeenCalledWith('');
  });

  it('renders errors as alerts with a copy button and a close button', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const actionCheck = vi.fn();
    const copyCheck = vi.fn(yes);
    document.execCommand = copyCheck;

    const { baseElement } = render(
      <SharedSnackbar snackbar={{ open: true, message: 'Error code 400', severity: 'error', actions: [{ type: 'copy' }] }} setSnackbar={actionCheck} />
    );
    expect(baseElement.firstChild!.firstChild).toMatchSnapshot();
    expect(screen.getByRole('alert')).toHaveTextContent('Error code 400');
    await user.click(screen.getByText('Error code 400'));
    expect(copyCheck).not.toHaveBeenCalled();
    expect(actionCheck).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(copyCheck).toHaveBeenCalled();
    expect(actionCheck).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Copied!' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close/i }));
    expect(actionCheck).toHaveBeenCalledWith('');
  });

  it('offers links & stays open until they are used', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const actionCheck = vi.fn();
    render(
      <>
        <button>outside</button>
        <SharedSnackbar
          snackbar={{ open: true, message: 'test', autoHideDuration: 1000, actions: [{ type: 'link', label: 'View', to: '/deployments/active?id=1' }] }}
          setSnackbar={actionCheck}
        />
      </>
    );
    await act(async () => vi.advanceTimersByTime(5000));
    await user.click(screen.getByRole('button', { name: 'outside' }));
    expect(actionCheck).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Copy' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'View' });
    expect(link).toHaveAttribute('href', '/deployments/active?id=1');
    await user.click(link);
    expect(actionCheck).toHaveBeenCalledWith('');
  });

  it('keeps its look while closing', async () => {
    const { rerender } = render(
      <SharedSnackbar snackbar={{ open: true, message: 'Error code 400', severity: 'error', actions: [{ type: 'copy' }] }} setSnackbar={vi.fn()} />
    );
    // closing resets the app level snackbar state to its defaults
    rerender(<SharedSnackbar snackbar={{ open: false, message: '' }} setSnackbar={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Error code 400');
  });
});
