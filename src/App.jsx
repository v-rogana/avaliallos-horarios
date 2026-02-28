import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Avaliador from './pages/Avaliador'
import Agendar from './pages/Agendar'
import Admin from './pages/Admin'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/avaliador" element={<Avaliador />} />
        <Route path="/agendar" element={<Agendar />} />
        <Route path="/admin" element={<Admin />} />
      </Route>
    </Routes>
  )
}
