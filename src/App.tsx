import { useEffect } from 'react'
import { BrowserRouter, HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider } from './lib/store'
import { CheckIn } from './screens/CheckIn'
import { Collection } from './screens/Collection'
import { Home } from './screens/Home'
import { Ride } from './screens/Ride'
import { Riding } from './screens/Riding'

// Hash routing for hosts that can't rewrite every path to index.html
// (e.g. a static preview). Build with VITE_ROUTER=hash to use it.
const Router = import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter

export default function App() {
  return (
    <AppProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ride" element={<Ride />} />
          <Route path="/riding" element={<Riding />} />
          <Route path="/check-in" element={<CheckIn />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Router>
    </AppProvider>
  )
}

/** Each screen opens at the top, like a new page. */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
