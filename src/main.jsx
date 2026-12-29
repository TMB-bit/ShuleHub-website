import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { LanguageProvider } from './i18n/LanguageContext.jsx'
import { SchoolSiteProvider } from './context/SchoolSiteContext.jsx'

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('Website startup/render error:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px', background: '#f4f4f4', color: '#222', textAlign: 'center' }}>
          <section>
            <h1>Samahani, mfumo haujafunguka.</h1>
            <p>Jaribu ku-refresh ukurasa. Tatizo limerekodiwa kwenye browser console.</p>
            <button onClick={() => window.location.reload()} style={{ marginTop: '16px', padding: '12px 20px' }}>Refresh</button>
          </section>
        </main>
      )
    }
    return this.props.children
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <SchoolSiteProvider>
        <AppErrorBoundary>
          <App />
        </AppErrorBoundary>
      </SchoolSiteProvider>
    </LanguageProvider>
  </React.StrictMode>,
)
