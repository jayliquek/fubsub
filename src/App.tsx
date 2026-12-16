import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppProvider } from './lib/store'
import { CheckIn } from './screens/CheckIn'
import { Collection } from './screens/Collection'
import { Home } from './screens/Home'
import { Ride } from './screens/Ride'
import { Riding } from './screens/Riding'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ride" element={<Ride />} />
          <Route path="/riding" element={<Riding />} />
          <Route path="/check-in" element={<CheckIn />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
