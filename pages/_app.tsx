// pages/_app.tsx
import type { AppProps } from 'next/app';
import '../styles/globals.css';
import '../styles/index-page.css'

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}