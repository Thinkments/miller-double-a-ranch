import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://www.millerdoublearanch.com',
  output: 'static',
  adapter: netlify(),
  integrations: [tailwind(), sitemap(), mdx()],
});
