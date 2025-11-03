// Import polyfills first, before any other imports
import './polyfills'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { TonConnectUIProvider } from '@tonconnect/ui-react'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TonConnectUIProvider manifestUrl="https://raw.githubusercontent.com/difhel-org/nfts-metadata/refs/heads/main/test-manifest.json">
      <App />
    </TonConnectUIProvider>
  </StrictMode>,
)
