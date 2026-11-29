import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // 兼容微信内置浏览器里较老的安卓内核
    target: ['es2019', 'chrome80', 'safari13'],
  },
});
