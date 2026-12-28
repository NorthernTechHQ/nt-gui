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
import type { ComponentType, SyntheticEvent } from 'react';
import { memo, useState } from 'react';
import { Link as RouterLink } from 'react-router';

import { Close as CloseIcon } from '@mui/icons-material';
import type { AlertColor, SnackbarCloseReason, SnackbarProps } from '@mui/material';
import { Alert, Button, IconButton, Snackbar } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

import type { SnackbarAction, SnackbarCopyAction, SnackbarLinkAction } from '@northern.tech/store/appSlice';
import copy from 'copy-to-clipboard';

const useStyles = makeStyles()(theme => ({
  alert: { alignItems: 'center', boxShadow: theme.shadows[6], width: '100%' },
  actionButton: { color: theme.palette.info.light },
  copied: { color: theme.palette.success.light },
  snackbar: { maxWidth: 900, height: 'auto', lineHeight: '28px', padding: 24, whiteSpace: 'pre-line' }
}));

export interface SharedSnackbarContent extends Omit<SnackbarProps, 'action' | 'message' | 'onClose'> {
  actions?: SnackbarAction[];
  message?: string;
  // this mirrors the app level snackbar state, where onClose only signals that clickaway dismissals should be ignored
  onClose?: boolean;
  severity?: AlertColor;
}

export interface SharedSnackbarProps {
  setSnackbar: (message: string) => void;
  snackbar: SharedSnackbarContent;
}

interface SnackbarActionProps<T extends SnackbarAction = SnackbarAction> {
  action: T;
  hasSeverity: boolean;
  message: string;
  onDismiss: () => void;
}

const CopyAction = ({ action, hasSeverity, message }: Omit<SnackbarActionProps<SnackbarCopyAction>, 'onDismiss'>) => {
  const { label = 'Copy', text = message } = action;
  const [copiedText, setCopiedText] = useState<string | undefined>();
  const { classes } = useStyles();
  const isCopied = copiedText === text;

  const onClick = () => {
    copy(text);
    setCopiedText(text);
  };

  return (
    <Button className={hasSeverity ? undefined : isCopied ? classes.copied : classes.actionButton} color="inherit" onClick={onClick} size="small">
      {isCopied ? 'Copied!' : label}
    </Button>
  );
};

const LinkAction = ({ action, hasSeverity, onDismiss }: Omit<SnackbarActionProps<SnackbarLinkAction>, 'message'>) => {
  const { label, state, to } = action;
  const { classes } = useStyles();
  return (
    <Button
      className={hasSeverity ? undefined : classes.actionButton}
      color="inherit"
      component={RouterLink}
      onClick={onDismiss}
      size="small"
      state={state}
      to={to}
    >
      {label}
    </Button>
  );
};

const actionComponents: Record<SnackbarAction['type'], ComponentType<any>> = {
  copy: CopyAction,
  link: LinkAction
};

type SnackbarActionsProps = Omit<SnackbarActionProps, 'action'> & { actions: SnackbarAction[] };

const SnackbarActions = ({ actions, onDismiss, ...remainder }: SnackbarActionsProps) => (
  <>
    {actions.map((action, index) => {
      const Action = actionComponents[action.type];
      return <Action key={`${action.type}-${index}`} action={action} onDismiss={onDismiss} {...remainder} />;
    })}
    <IconButton aria-label="close" color="inherit" size="small" onClick={onDismiss}>
      <CloseIcon fontSize="small" />
    </IconButton>
  </>
);

const anchorOrigin = { vertical: 'bottom', horizontal: 'center' } as const;

export const SharedSnackbar = ({ setSnackbar, snackbar }: SharedSnackbarProps) => {
  const [shownSnackbar, setShownSnackbar] = useState(snackbar);
  if (snackbar.open && snackbar !== shownSnackbar) {
    setShownSnackbar(snackbar);
  }
  const content = snackbar.open ? snackbar : { ...shownSnackbar, open: false };
  const { actions = [], autoHideDuration, message = '', onClose = false, severity, ...snackProps } = content;
  const { classes } = useStyles();
  const isPersistent = !!actions.length;

  const onDismiss = () => setSnackbar('');

  const onCloseSnackbar = (_: Event | SyntheticEvent<unknown>, reason: SnackbarCloseReason) => {
    if ((isPersistent || onClose) && reason === 'clickaway') {
      return;
    }
    onDismiss();
  };

  const action = isPersistent ? <SnackbarActions actions={actions} hasSeverity={!!severity} message={message} onDismiss={onDismiss} /> : undefined;

  const commonProps = {
    ...snackProps,
    anchorOrigin,
    className: classes.snackbar,
    autoHideDuration: isPersistent ? undefined : autoHideDuration,
    onClose: onCloseSnackbar
  };

  if (severity && !snackProps.children) {
    return (
      <Snackbar {...commonProps}>
        <Alert className={classes.alert} severity={severity} action={action}>
          {message}
        </Alert>
      </Snackbar>
    );
  }

  return <Snackbar {...commonProps} action={action} message={message} />;
};

const areEqual = (prevProps: SharedSnackbarProps, nextProps: SharedSnackbarProps) => {
  if (prevProps.snackbar.open != nextProps.snackbar.open || prevProps.snackbar.message != nextProps.snackbar.message) {
    return false;
  }
  return prevProps.snackbar.children != nextProps.snackbar.children;
};

export default memo(SharedSnackbar, areEqual);
