import '../styles/globals.css'
import Router from 'next/router'

// This forces Next.js to keep the page visible while loading new pages
Router.events.on('routeChangeStart', () => {
  document.body.style.cursor = 'wait';
});
Router.events.on('routeChangeComplete', () => {
  document.body.style.cursor = 'default';
});
Router.events.on('routeChangeError', () => {
  document.body.style.cursor = 'default';
});

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />
}