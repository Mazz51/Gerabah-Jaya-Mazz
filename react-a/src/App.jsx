import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Main from './components/main'
import Register from './components/Register'
import Footer from './components/Footer'
import Home from './components/Home'
import AddProduct from './components/AddProduct'
import EditProduct from './components/EditProduct'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

function App() {
  return (
    <Routes>
      {/* Halaman Login */}
      <Route path="/" element={
        <>
          <Header />
          <Main />
          <Footer />
        </>
      } />

      <Route path="/register" element={<Register />} />
      
      {/* Halaman Home - Perlu login */}
      <Route 
        path="/home" 
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } 
      />
      
      {/* Halaman Tambah Produk - Hanya Admin */}
      <Route 
        path="/add-product" 
        element={
          <ProtectedRoute requiredRole="admin">
            <AddProduct />
          </ProtectedRoute>
        } 
      />

      {/* Halaman Edit Produk - Hanya Admin */}
      <Route 
        path="/edit-product/:id" 
        element={
          <ProtectedRoute requiredRole="admin">
            <EditProduct />
          </ProtectedRoute>
        } 
      />
    </Routes>
  )
}

export default App