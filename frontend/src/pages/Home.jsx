import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaGlobeAsia, FaBirthdayCake, FaSprayCan, FaPhoneAlt, FaMapMarkerAlt, FaArrowRight } from 'react-icons/fa';
import ProductCard from '../components/product/ProductCard';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useCart } from '../hooks/useCart';
import { applySeo } from '../utils/seo';

const SHOP_PHONE = '+8801793910530';

// The three panels of the shop's logo. Categories are matched by name, so a new
// category joins its panel without a code change.
const DEPARTMENTS = [
  {
    name: 'Imported food',
    blurb: 'Snacks, chocolate, coffee, nuts and dry fruits',
    icon: FaGlobeAsia,
    match: /snack|chocolate|coffee|tea|nut|fruit|grocery|food|drink|beverage|dairy|meat|produce/i,
    tone: 'bg-brand-navy text-white'
  },
  {
    name: 'Bakery',
    blurb: 'Cakes, bread and biscuits from our Uttara shop',
    icon: FaBirthdayCake,
    match: /bakery|bread|cake|biscuit|cookie|pastry/i,
    tone: 'bg-brand-leaf text-brand-ink'
  },
  {
    name: 'Cosmetics',
    blurb: 'Skin care, hair care and fragrance',
    icon: FaSprayCan,
    match: /cosmetic|beauty|fragrance|care|perfume/i,
    tone: 'bg-brand-pink text-brand-ink'
  }
];

const ORDER_STEPS = [
  { title: 'Fill your cart', text: 'No account needed.' },
  { title: 'Tell us where', text: 'Your name, phone and address.' },
  { title: 'Pay at your door', text: 'Cash on delivery.' }
];

const DepartmentPanel = ({ department, categories }) => {
  const { name, blurb, icon: Icon, match, tone } = department;
  const matches = categories.filter((category) => match.test(category.name) && category.stats?.productCount > 0);
  const link = matches.length
    ? `/products?category=${matches.map((category) => category.slug || category._id).join(',')}`
    : null;
  const action = 'mt-auto inline-flex items-center gap-2 text-sm font-semibold';
  const body = (
    <>
      <Icon aria-hidden="true" className="absolute -right-4 -bottom-4 text-[7rem] md:text-[9rem] opacity-15" />
      <h2 className="font-display text-2xl md:text-3xl font-bold">{name}</h2>
      <p className="mt-1 mb-4 max-w-[16rem] text-sm md:text-base">{blurb}</p>
      {link ? (
        <span className={action}>Shop {name.toLowerCase()} <FaArrowRight aria-hidden="true" /></span>
      ) : (
        <span className={action}><FaPhoneAlt aria-hidden="true" /> Call to order</span>
      )}
    </>
  );
  const className = `relative flex min-h-[9rem] md:min-h-[16rem] flex-col overflow-hidden rounded-2xl p-6 md:p-8 md:flex-1 transition-[flex-grow] duration-500 motion-reduce:transition-none md:hover:flex-[1.35] md:focus-visible:flex-[1.35] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand-gold ${tone}`;

  return link
    ? <Link to={link} className={className}>{body}</Link>
    : <a href={`tel:${SHOP_PHONE}`} className={className}>{body}</a>;
};

const Shelf = ({ title, to, linkText, products, onAddToCart }) => (
  <section className="container mx-auto px-4 pt-12 md:pt-16">
    <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-brand-gold/40 pb-3">
      <h2 className="font-display text-2xl md:text-3xl font-bold text-brand-navy">{title}</h2>
      <Link to={to} className="whitespace-nowrap text-sm font-semibold text-primary-500 hover:underline">
        {linkText}
      </Link>
    </div>
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} onAddToCart={onAddToCart} />
      ))}
    </div>
  </section>
);

const Home = () => {
  const [shelves, setShelves] = useState(null);
  const [failed, setFailed] = useState(false);
  const [categories, setCategories] = useState([]);
  const { addToCart } = useCart();

  const fetchProducts = async () => {
    setFailed(false);
    try {
      const response = await productService.getHomePageData();
      if (!response?.success) throw new Error('Home page data unavailable');
      setShelves(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
      setFailed(true);
    }
  };

  useEffect(() => {
    applySeo({
      title: 'Bakery, Imported Grocery, Chocolate & Coffee in Dhaka | Chattala Store',
      description: 'Buy bakery items, imported grocery, chocolate, coffee powder and cosmetics online from Chattala Store, Uttara. Cash on delivery across Bangladesh, free in Uttara.',
      path: '/',
      keywords: 'bakery Uttara, imported grocery Bangladesh, imported chocolate Dhaka, coffee powder price in Bangladesh, imported food online, cosmetics Dhaka',
      type: 'website'
    });
    fetchProducts();
    categoryService.getCategories({ isActive: true })
      .then((response) => setCategories(Array.isArray(response?.data) ? response.data : []))
      .catch((error) => console.error('Error fetching categories:', error));
  }, []);

  const handleAddToCart = (product) => addToCart(product, 1);

  const featured = shelves?.featured || [];
  const newest = (shelves?.regular || []).slice(0, 12);
  const onSale = (shelves?.specialOffers || []).filter((p) => p.discountPrice > 0 && p.discountPrice < p.price);

  return (
    <div className="min-h-screen bg-brand-mist pb-16">
      <section className="bg-white">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <h1 className="max-w-4xl font-display text-3xl md:text-5xl font-bold leading-tight md:leading-[1.15] text-brand-navy [text-wrap:balance]">
            Imported food, bakery and cosmetics, from Chattala Store to your door
          </h1>
          <p className="mt-3 max-w-2xl text-gray-600 md:text-lg">
            Chocolate, coffee powder, grocery and everyday care. Cash on delivery across Bangladesh.
          </p>
          <div className="mt-6 flex flex-col gap-3 md:flex-row md:gap-4">
            {DEPARTMENTS.map((department) => (
              <DepartmentPanel key={department.name} department={department} categories={categories} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-brand-gold/40 bg-white">
        <div className="container mx-auto px-4 py-8">
          <ol className="grid gap-5 sm:grid-cols-3">
            {ORDER_STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border-2 border-brand-gold font-display font-bold text-brand-navy">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-brand-ink">{step.title}</h3>
                  <p className="text-sm text-gray-600">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {!shelves && !failed && (
        <div className="container mx-auto grid grid-cols-2 gap-3 px-4 pt-12 md:grid-cols-4 xl:grid-cols-6" aria-label="Loading products">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-white motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {failed && (
        <div className="container mx-auto px-4 pt-12 text-center">
          <p className="mb-4 text-gray-600">Products did not load. Check your connection and try again.</p>
          <button onClick={fetchProducts} className="btn-primary">Try again</button>
        </div>
      )}

      {onSale.length > 0 && (
        <Shelf title="On sale" to="/products?sort=discount" linkText="See all offers" products={onSale} onAddToCart={handleAddToCart} />
      )}
      {featured.length > 0 && (
        <Shelf title="Our picks" to="/products?featured=true" linkText="See all picks" products={featured} onAddToCart={handleAddToCart} />
      )}
      {newest.length > 0 && (
        <Shelf title="New in the shop" to="/products" linkText="See everything" products={newest} onAddToCart={handleAddToCart} />
      )}

      <section className="container mx-auto px-4 pt-12 md:pt-16">
        <div className="flex flex-col gap-6 rounded-2xl bg-brand-navy p-6 text-white md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold">Visit the shop or call us</h2>
            <p className="mt-3 flex max-w-xl gap-3">
              <FaMapMarkerAlt aria-hidden="true" className="mt-1 flex-shrink-0 text-brand-gold" />
              Chattala Store, Begum Jahura Market, Sector-14, Uttara, Dhaka
            </p>
          </div>
          <a
            href={`tel:${SHOP_PHONE}`}
            className="inline-flex items-center justify-center gap-3 rounded-full bg-white px-6 py-3 font-semibold text-brand-navy hover:bg-brand-mist focus-visible:outline focus-visible:outline-4 focus-visible:outline-brand-gold"
          >
            <FaPhoneAlt aria-hidden="true" /> +880 1793910530
          </a>
        </div>
      </section>
    </div>
  );
};

export default Home;
