import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import ProductCard from '../components/product/ProductCard';
import { productService } from '../services/productService';
import { useCart } from '../hooks/useCart';
import { applySeo } from '../utils/seo';
import Loader from '../components/common/Loader';
import { FaTruck, FaPercent, FaShieldAlt, FaClock } from 'react-icons/fa';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [regularProducts, setRegularProducts] = useState([]);
  const [specialOffers, setSpecialOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();


  useEffect(() => {
    applySeo({
      title: 'Bakery, Imported Grocery, Chocolate & Coffee in Dhaka | The Chattala',
      description: 'Buy bakery items, imported grocery, chocolate, coffee powder and cosmetics online from The Chattala, Uttara. Cash on delivery across Bangladesh, free in Uttara.',
      path: '/',
      keywords: 'bakery Uttara, imported grocery Bangladesh, imported chocolate Dhaka, coffee powder price in Bangladesh, imported food online, cosmetics Dhaka',
      type: 'website'
    });
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      // Single API call to get all home page data
      const response = await productService.getHomePageData();

      if (response?.success && response?.data) {
        setFeaturedProducts(Array.isArray(response.data.featured) ? response.data.featured : []);
        setRegularProducts(Array.isArray(response.data.regular) ? response.data.regular : []);
        setSpecialOffers(Array.isArray(response.data.specialOffers) ? response.data.specialOffers : []);
      } else {
        setFeaturedProducts([]);
        setRegularProducts([]);
        setSpecialOffers([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-background-primary">

      {/* Main heading: says what the shop sells */}
      <header className="container mx-auto px-4 pt-6 text-center">
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-text-primary">
          Bakery, Imported Grocery, Chocolate &amp; Coffee in Dhaka
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Order online from Uttara. Cash on delivery across Bangladesh, free delivery in Uttara.
        </p>
      </header>

      {/* Featured Products */}
      <section className="py-12 bg-background-primary">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold font-heading text-text-primary mb-2">
                🌟 Featured Products
              </h2>
              <p className="text-text-muted">Handpicked favorites from our fresh selection</p>
            </div>
            <Link to="/products?featured=true" className="ml-3 whitespace-nowrap text-primary-600 font-semibold hover:text-primary-700 transition-colors">
              View All →
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
            {Array.isArray(featuredProducts) ? featuredProducts.map(product => (
              <div key={product._id} className="relative group">
                <ProductCard 
                  product={product} 
                  onAddToCart={handleAddToCart}
                />
              </div>
            )) : null}
          </div>
        </div>
      </section>

      {/* Popular Products */}
      <section className="py-12 bg-background-secondary">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold font-heading text-text-primary mb-2">
                🔥 Popular This Week
              </h2>
              <p className="text-text-muted">Customer favorites and best sellers</p>
            </div>
            <Link to="/products" className="ml-3 whitespace-nowrap text-primary-600 font-semibold hover:text-primary-700 transition-colors">
              View All →
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
            {(Array.isArray(regularProducts) ? regularProducts : []).slice(0, 6).map(product => (
              <ProductCard 
                key={product._id}
                product={product} 
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="py-12 bg-gradient-to-r from-accent-500 to-accent-600 text-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold font-heading mb-4">
              💰 Weekly Special Offers
            </h2>
            <p className="text-xl text-accent-100">
              Save big on your grocery shopping - Limited time deals!
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {((Array.isArray(specialOffers) && specialOffers.length > 0)
              ? specialOffers
              : (Array.isArray(regularProducts) ? regularProducts : []).slice(2, 8)
            ).map((product) => (
              <div key={product._id} className="bg-background-secondary rounded-xl p-4 text-center relative shadow-lg">
                <div className="absolute -top-3 -right-3 bg-danger-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                  DEAL
                </div>
                <img 
                  src={product.images?.[0]?.url} 
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-20 object-cover rounded-lg mb-3"
                />
                <h3 className="text-sm font-semibold text-text-primary mb-2 line-clamp-2">
                  {product.name}
                </h3>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-bold text-primary-600">
                      ৳{product.discountPrice || product.price}
                    </div>
                    {product.discountPrice > 0 && (
                      <div className="text-xs text-text-muted line-through">
                        ৳{product.price}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="bg-primary-500 hover:bg-primary-600 text-white px-3 py-1 rounded-lg text-xs font-bold transition-colors"
                  >
                    ADD
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      
    </div>
  );
};

export default Home;
