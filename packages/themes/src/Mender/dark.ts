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
import { PaletteOptions, ThemeOptions, alertClasses, getOverlayAlpha, lighten, outlinedInputClasses } from '@mui/material';
import { common, red } from '@mui/material/colors';

import { components as baseComponents, colors, typography } from './common';

const info = {
  main: colors.grey[700],
  dark: colors.grey[800],
  light: colors.grey[300],
  contrastText: common.white
};

const palette: PaletteOptions = {
  ...colors,
  mode: 'dark',
  primary: {
    main: colors.cyan[200],
    dark: colors.cyan[400],
    light: colors.cyan[50]
  },
  secondary: {
    main: colors.purple[200],
    dark: colors.purple[400],
    light: colors.purple[50]
  },
  error: {
    main: red[400],
    dark: red[700],
    light: red[300],
    contrastText: common.white
  },
  info,
  neutral: info
};

export const dark: ThemeOptions = {
  palette,
  typography,
  components: {
    ...baseComponents,
    MuiOutlinedInput: {
      ...baseComponents.MuiOutlinedInput,
      styleOverrides: {
        ...baseComponents.MuiOutlinedInput?.styleOverrides,
        root: {
          [`& .${outlinedInputClasses.notchedOutline}`]: {
            borderColor: 'rgba(255, 255, 255, 0.42)'
          },
          [`&:hover:not(.${outlinedInputClasses.focused}, .${outlinedInputClasses.disabled}, .${outlinedInputClasses.error}) .${outlinedInputClasses.notchedOutline}`]:
            {
              borderColor: 'rgba(255, 255, 255, 0.65)'
            },
          [`&.${outlinedInputClasses.disabled} .${outlinedInputClasses.notchedOutline}`]: {
            borderColor: 'rgba(255, 255, 255, 0.42)'
          }
        }
      }
    },
    MuiAlert: {
      ...baseComponents.MuiAlert,
      variants: [
        { props: { severity: 'error' }, style: { backgroundColor: 'rgba(244, 67, 54, 0.2)' } },
        { props: { severity: 'warning' }, style: { backgroundColor: 'rgba(255, 152, 0, 0.2)' } },
        {
          props: { severity: 'info' },
          style: {
            backgroundColor: 'rgba(33, 150, 243, 0.2)',
            color: 'rgb(184, 231, 251)',
            [`& .${alertClasses.icon}`]: {
              color: 'rgb(184, 231, 251)'
            }
          }
        },
        { props: { severity: 'success' }, style: { backgroundColor: 'rgba(76, 175, 80, 0.2)' } }
      ]
    },
    MuiSpeedDialAction: {
      styleOverrides: {
        fab: ({ theme }) => ({
          color: palette.action?.active,
          background: lighten(theme.palette.background.paper, getOverlayAlpha(6))
        }),
        staticTooltipLabel: ({ theme }) => ({
          boxShadow: 'none',
          background: lighten(theme.palette.background.paper, getOverlayAlpha(6)),
          color: palette.action?.active
        })
      }
    }
  }
};
