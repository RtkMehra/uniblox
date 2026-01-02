import { useState } from 'react';
import CartView from './components/CartView';
import AdminView from './components/AdminView';
import { CartItem } from './types';

function App() {
  const [userId, setUserId] = useState('user1');
  const [activeTab, setActiveTab] = useState<'cart' | 'admin'>('cart');


  // Luxury sample products with high-quality Unsplash images
  const sampleProducts: CartItem[] = [
    {
      productId: 'prod1',
      name: 'Premium Leather Satchel',
      price: 895.00,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80'
    },
    {
      productId: 'prod2',
      name: 'Minimalist Chronograph',
      price: 1250.00,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&q=80'
    },
    {
      productId: 'prod3',
      name: 'Noise-Cancelling Headphones',
      price: 349.00,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'
    },
    {
      productId: 'prod4',
      name: 'Designer Sunglasses',
      price: 450.00,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80'
    },
    {
      productId: 'prod5',
      name: 'Heritage Wool Scarf',
      price: 185.00,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=800&q=80'
    },
    {
      productId: 'prod6',
      name: 'Signature Scent',
      price: 295.00,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&q=80'
    },
  ];



  return (
    <div className="min-h-screen bg-luxury-white text-luxury-black font-sans selection:bg-luxury-gold selection:text-white">
      {/* Refined Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-6 flex justify-between items-center">
          <h1 className="text-2xl tracking-[0.2em] uppercase font-normal text-luxury-black cursor-pointer hover:text-luxury-gold transition-colors duration-500">
            UniBlox
          </h1>

          <nav className="flex space-x-12">
            <button
              onClick={() => setActiveTab('cart')}
              className={`text-xs uppercase tracking-[0.2em] transition-all duration-300 relative py-2 ${activeTab === 'cart'
                ? 'text-luxury-black after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1px] after:bg-luxury-gold'
                : 'text-gray-400 hover:text-luxury-black'
                }`}
            >
              Collection
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`text-xs uppercase tracking-[0.2em] transition-all duration-300 relative py-2 ${activeTab === 'admin'
                ? 'text-luxury-black after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1px] after:bg-luxury-gold'
                : 'text-gray-400 hover:text-luxury-black'
                }`}
            >
              Admin
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 sm:px-8 py-16">
        {activeTab === 'cart' && (
          <div className="animate-fade-in">
            <CartView
              userId={userId}
              setUserId={setUserId}
              sampleProducts={sampleProducts}
            />
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="animate-fade-in">
            <div className="mb-12 border-b border-gray-100 pb-8">
              <h2 className="text-3xl font-normal text-luxury-black tracking-wide mb-2">Backoffice</h2>
              <p className="text-gray-400 font-normal text-sm tracking-wide uppercase">Store Management Dashboard</p>
            </div>
            <AdminView />
          </div>
        )}
      </main>

      <footer className="border-t border-gray-100 mt-24 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <p className="text-xs text-luxury-text-gray tracking-[0.2em] uppercase">© {new Date().getFullYear()} UniBlox. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
