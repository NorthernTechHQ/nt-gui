// Copyright 2018 Northern.tech AS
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
import type { SyntheticEvent } from 'react';
import { memo, useState } from 'react';

import { Close as CloseIcon } from '@mui/icons-material';
import type { SnackbarCloseReason, SnackbarProps } from '@mui/material';
import { Button, IconButton, Snackbar } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

import copy from 'copy-to-clipboard';

const useStyles = makeStyles()(theme => ({
  copyButton: { color: theme.palette.info.light },
  copied: { color: theme.palette.success.light },
  snackbar: { maxWidth: 900, height: 'auto', lineHeight: '28px', padding: 24, whiteSpace: 'pre-line' }
}));

export interface SharedSnackbarContent extends Omit<SnackbarProps, 'message' | 'onClose'> {
  copyable?: boolean;
  message?: string;
  // this mirrors the app level snackbar state, where onClose only signals that clickaway dismissals should be ignored
  onClose?: boolean;
}

export interface SharedSnackbarProps {
  setSnackbar: (message: string) => void;
  snackbar: SharedSnackbarContent;
}

export const SharedSnackbar = ({ setSnackbar, snackbar }: SharedSnackbarProps) => {
  const [copiedMessage, setCopiedMessage] = useState<string | undefined>();
  const { classes } = useStyles();
  const { action, autoHideDuration, copyable = false, message = '', onClose = false, ...snackProps } = snackbar;

  const onCopyClick = () => {
    copy(message);
    setCopiedMessage(message);
  };

  const onDismiss = () => setSnackbar('');

  const onCloseSnackbar = (_: Event | SyntheticEvent<unknown>, reason: SnackbarCloseReason) => {
    if ((copyable || onClose) && reason === 'clickaway') {
      return;
    }
    onDismiss();
  };

  const isCopied = copiedMessage === message;
  const actions = copyable ? (
    <>
      {action}
      <Button className={isCopied ? classes.copied : classes.copyButton} color="inherit" size="small" onClick={onCopyClick}>
        {isCopied ? 'Copied!' : 'Copy'}
      </Button>
      <IconButton aria-label="close" color="inherit" size="small" onClick={onDismiss}>
        <CloseIcon fontSize="small" />
      </IconButton>
    </>
  ) : (
    action
  );

  return (
    <Snackbar
      {...snackProps}
      action={actions}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      className={classes.snackbar}
      autoHideDuration={copyable ? undefined : autoHideDuration}
      message={message}
      onClose={onCloseSnackbar}
    />
  );
};

const areEqual = (prevProps: SharedSnackbarProps, nextProps: SharedSnackbarProps) => {
  if (prevProps.snackbar.open != nextProps.snackbar.open || prevProps.snackbar.message != nextProps.snackbar.message) {
    return false;
  }
  return prevProps.snackbar.children != nextProps.snackbar.children;
};

export default memo(SharedSnackbar, areEqual);
