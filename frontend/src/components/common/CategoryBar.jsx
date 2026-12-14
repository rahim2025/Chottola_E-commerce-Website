import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { categoryService } from '../../services/categoryService';

const CategoryBar = () => {
  const [categories, setCategories] = useState([]);
  const { pathname, search } = useLocation();

  useEffect(() => {
    categoryService.getMainCategories()
      .then((response) => setCategories(Array.isArray(response?.data) ? response.data : []))
      .catch((error) => console.error('Error fetching categories:', error));
  }, []);

  if (pathname.startsWith('/admin') || categories.length === 0) return null;

  const selected = pathname === '/products'
    ? new URLSearchParams(search).get('category')
    : null;

  const chipClass = (active) =>
    `flex flex-shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? 'border-primary-500 bg-primary-500 text-white'
        : 'border-gray-200 bg-white text-gray-700 hover:border-primary-300 hover:text-primary-600'
    }`;

  // A new "categoryNav" value tells the Products page to start over with this category
  const navState = () => ({ categoryNav: Date.now() });

  return (
    <div className="border-t border-gray-100">
      <div className="container mx-auto px-4">
        {/* Swipeable row on phones, wrapped and centred on larger screens */}
        <div className="flex gap-2 overflow-x-auto whitespace-nowrap py-2 md:flex-wrap md:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link
            to="/products"
            state={navState()}
            className={chipClass(pathname === '/products' && !selected)}
          >
            All Products
          </Link>
          {categories.map((category) => {
            const value = category.slug || category._id;
            return (
              <Link
                key={category._id}
                to={`/products?category=${value}`}
                state={navState()}
                className={chipClass(selected === value)}
              >
                {category.image?.url ? (
                  <img src={category.image.url} alt="" className="h-5 w-5 rounded-full object-cover" />
                ) : (
                  category.icon && <span aria-hidden="true">{category.icon}</span>
                )}
                {category.name}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryBar;
