import type { StorybookConfig } from '@storybook/react-vite';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const getAbsolutePath = (value: string) => dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));

const config: StorybookConfig = {
  stories: ['../packages/**/*.stories.tsx'],
  framework: {
    name: getAbsolutePath('@storybook/react-vite'),
    options: {}
  },
  staticDirs: ['./public'],

  async viteFinal(config) {
    // customize the Vite config here
    return {
      ...config,
      define: { 'process.env': {} },
      resolve: { ...config.resolve, tsconfigPaths: true }
    };
  },
  addons: ['msw-storybook-addon']
};

export default config;
