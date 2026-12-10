import { definePreview } from '@storybook/react-vite';
import addonMsw from 'msw-storybook-addon';

import { defaultProduct, defaultTheme, globalProductType, globalThemeType, withMuiTheme } from './utils/themeUtils';

export default definePreview({
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/
      }
    },
    backgrounds: {
      options: {
        light: { name: 'light', value: '#fff' },
        dark: { name: 'dark', value: '#000' }
      }
    }
  },
  decorators: [withMuiTheme],
  globalTypes: {
    product: globalProductType,
    theme: globalThemeType
  },
  initialGlobals: { backgrounds: { value: 'light' }, theme: defaultTheme, product: defaultProduct },
  tags: ['autodocs'],
  addons: [addonMsw()]
});
