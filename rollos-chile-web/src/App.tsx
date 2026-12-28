import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MOCK_PRODUCTS, type Product } from './data/mockData';
import { fetchProductsWithLiveStock } from './lib/supabase';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';
import { TrackingPage } from './pages/TrackingPage';
import { ContactPage } from './pages/ContactPage';

export function App() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);

  useEffect(() => {
    fetchProductsWithLiveStock().then(setProducts);
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage products={products} />} />
            <Route path="/catalogo" element={<CatalogPage products={products} />} />
            <Route path="/catalogo/:categoria" element={<CatalogPage products={products} />} />
            <Route path="/producto/:sku" element={<ProductPage products={products} />} />
            <Route path="/seguimiento" element={<TrackingPage />} />
            <Route path="/contacto" element={<ContactPage />} />
            <Route path="*" element={<HomePage products={products} />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
