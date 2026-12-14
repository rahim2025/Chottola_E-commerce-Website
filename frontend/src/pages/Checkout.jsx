import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCreditCard, FaMoneyBillWave, FaLock, FaCheck } from 'react-icons/fa';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { orderService } from '../services/orderService';
import { userService } from '../services/userService';
import Loader from '../components/common/Loader';

const Checkout = () => {
  const { cartItems, cartTotal, cartCount, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const orderPlaced = useRef(false);
  
  const [loading, setLoading] = useState(false);
  const [profilePhone, setProfilePhone] = useState((user?.phone || '').trim());
  const [formData, setFormData] = useState({
    shippingAddress: {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: '',
      city: '',
      postalCode: '',
      division: 'Dhaka'
    },
    paymentMethod: 'cash_on_delivery',
    notes: ''
  });

  const [orderSummary, setOrderSummary] = useState({
    subtotal: 0,
    deliveryFee: 0,
    total: 0
  });

  // Divisions in Bangladesh
  const divisions = [
    'Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Barishal', 
    'Sylhet', 'Rangpur', 'Mymensingh'
  ];

  // Calculate order summary
  useEffect(() => {
    const subtotal = cartTotal;
    const city = formData.shippingAddress.city.toLowerCase();
    const division = formData.shippingAddress.division;
    
    // Calculate delivery fee based on location
    let deliveryFee;
    if (city === 'uttara' || city.includes('uttara')) {
      deliveryFee = 0; // Free delivery for Uttara
    } else if (division === 'Dhaka') {
      deliveryFee = 60; // Inside Dhaka
    } else {
      deliveryFee = 120; // Outside Dhaka
    }
    
    const total = subtotal + deliveryFee;

    setOrderSummary({
      subtotal,
      deliveryFee,
      total
    });
  }, [cartTotal, formData.shippingAddress.city, formData.shippingAddress.division]);

  // Redirect if cart is empty (but not when we emptied it by placing the order)
  useEffect(() => {
    if (cartItems.length === 0 && !orderPlaced.current) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  // Auto-fill from profile default address (user can still edit manually)
  useEffect(() => {
    if (!isAuthenticated) return;

    const loadProfileAddress = async () => {
      try {
        const response = await userService.getProfile();
        const profile = response?.data;
        const defaultAddress = profile?.addresses?.find((addr) => addr.isDefault) || profile?.addresses?.[0];
        const savedPhone = (defaultAddress?.phone || profile?.phone || '').trim();
        setProfilePhone(savedPhone);

        if (!profile || !defaultAddress) return;

        const fullName =
          profile.name ||
          [defaultAddress.firstName, defaultAddress.lastName].filter(Boolean).join(' ').trim();

        setFormData((prev) => ({
          ...prev,
          shippingAddress: {
            ...prev.shippingAddress,
            fullName: fullName || prev.shippingAddress.fullName,
            email: profile.email || prev.shippingAddress.email,
            phone: defaultAddress.phone || profile.phone || prev.shippingAddress.phone,
            address: defaultAddress.street || prev.shippingAddress.address,
            city: defaultAddress.city || prev.shippingAddress.city,
            division: defaultAddress.state || prev.shippingAddress.division,
            postalCode: defaultAddress.zipCode || prev.shippingAddress.postalCode
          }
        }));
      } catch (error) {
        console.error('Failed to auto-fill address from profile:', error);
      }
    };

    loadProfileAddress();
  }, [isAuthenticated]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const normalizedPhone =
        formData.shippingAddress.phone.trim() || profilePhone;

      if (!normalizedPhone) {
        toast.error('Phone number is required to place an order');
        return;
      }

      const orderData = {
        shippingAddress: {
          ...formData.shippingAddress,
          phone: normalizedPhone
        },
        paymentMethod: formData.paymentMethod,
        notes: formData.notes
      };

      // Guests have no saved cart on the server, so send it with the order
      if (!isAuthenticated) {
        orderData.items = cartItems.map((item) => ({
          productId: item._id,
          quantity: item.quantity
        }));
      }

      const orderResponse = await orderService.createOrder(orderData);

      if (!orderResponse?.success) {
        throw new Error(orderResponse?.message || 'Failed to create order');
      }
      
      toast.success('Order placed successfully!');
      
      orderPlaced.current = true;
      clearCart();

      // Navigate to order success page
      navigate('/order-success', { 
        state: { 
          orderDetails: orderResponse.data 
        }
      });

    } catch (error) {
      console.error('Checkout error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to place order';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  if (cartItems.length === 0) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {!isAuthenticated && (
          <p className="mb-6 text-sm text-gray-600">
            No account needed. Fill in your details to place the order, or{' '}
            <Link to="/login" className="text-indigo-600 hover:underline font-medium">log in</Link>
            {' '}to track it later.
          </p>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Shipping Information */}
          <div className="lg:col-span-2 space-y-8">
            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Contact Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="shippingAddress.fullName"
                    value={formData.shippingAddress.fullName}
                    onChange={handleInputChange}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    name="shippingAddress.email"
                    value={formData.shippingAddress.email}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="For your order confirmation"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number {profilePhone ? '' : '*'}
                  </label>
                  <input
                    type="tel"
                    name="shippingAddress.phone"
                    value={formData.shippingAddress.phone}
                    onChange={handleInputChange}
                    required={!profilePhone}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter your phone number"
                  />
                  {!profilePhone && (
                    <p className="text-xs text-red-600 mt-1">
                      Add your phone number to place this order.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Shipping Address</h2>
              {isAuthenticated && (
                <p className="text-sm text-gray-600 mb-4">
                  We auto-filled your saved address from profile. You can edit it manually before placing the order.
                </p>
              )}
               
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Street Address *
                  </label>
                  <textarea
                    name="shippingAddress.address"
                    value={formData.shippingAddress.address}
                    onChange={handleInputChange}
                    required
                    rows="3"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter your complete address"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      name="shippingAddress.city"
                      value={formData.shippingAddress.city}
                      onChange={handleInputChange}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter your city"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Division *
                    </label>
                    <select
                      name="shippingAddress.division"
                      value={formData.shippingAddress.division}
                      onChange={handleInputChange}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      {divisions.map(division => (
                        <option key={division} value={division}>
                          {division}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      name="shippingAddress.postalCode"
                      value={formData.shippingAddress.postalCode}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter postal code"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Payment Method</h2>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="cash_on_delivery"
                    name="paymentMethod"
                    value="cash_on_delivery"
                    checked={formData.paymentMethod === 'cash_on_delivery'}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                  />
                  <label htmlFor="cash_on_delivery" className="ml-3 flex items-center">
                    <FaMoneyBillWave className="text-green-600 mr-2" />
                    <span className="text-sm font-medium text-gray-900">
                      Cash on Delivery
                    </span>
                  </label>
                </div>

                <div className="flex items-center opacity-50">
                  <input
                    type="radio"
                    id="online_payment"
                    name="paymentMethod"
                    value="online_payment"
                    disabled
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                  />
                  <label htmlFor="online_payment" className="ml-3 flex items-center">
                    <FaCreditCard className="text-blue-600 mr-2" />
                    <span className="text-sm font-medium text-gray-500">
                      Online Payment (Coming Soon)
                    </span>
                  </label>
                </div>
              </div>

              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start">
                  <FaLock className="text-blue-600 mt-1 mr-2" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium">Secure Payment</p>
                    <p>Your payment information is secure and encrypted.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Notes */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Notes (Optional)</h2>
              
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows="3"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Any special instructions for your order?"
              />
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-8">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
                
                {/* Items */}
                <div className="space-y-3 mb-6">
                  {cartItems.map(item => {
                    const price = item.discountPrice > 0 ? item.discountPrice : item.price || 0;
                    return (
                      <div key={item._id} className="flex items-center space-x-3">
                        <img
                          src={item.images?.[0]?.url || '/placeholder-product.jpg'}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover border"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            Qty: {item.quantity} × ৳{price.toFixed(2)}
                          </p>
                        </div>
                        <p className="text-sm font-medium text-gray-900">
                          ৳{(price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    );
                  })}
                </div>
                
                {/* Totals */}
                <div className="space-y-3 border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cartCount} items)</span>
                    <span>৳{orderSummary.subtotal.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Fee</span>
                    <span>
                      {orderSummary.deliveryFee === 0 ? (
                        <span className="text-green-600 font-medium">Free</span>
                      ) : (
                        `৳${orderSummary.deliveryFee.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  
                  {/* Delivery Info */}
                  <div className="text-xs text-gray-500 bg-blue-50 p-3 rounded-lg">
                    <div className="font-medium text-blue-900 mb-1">📦 Delivery Charges:</div>
                    <ul className="space-y-1 ml-4">
                      <li>• Inside Dhaka: ৳60</li>
                      <li className="text-green-600 font-medium">• Uttara: Free Delivery!</li>
                      <li>• Outside Dhaka: ৳120</li>
                    </ul>
                  </div>
                  
                  <div className="border-t pt-3">
                    <div className="flex justify-between text-lg font-semibold text-gray-900">
                      <span>Total</span>
                      <span>৳{orderSummary.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Place Order Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-6 bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <FaCheck className="mr-2" />
                      Place Order
                    </>
                  )}
                </button>

                <p className="text-xs text-gray-500 text-center mt-3">
                  By placing this order, you agree to our Terms of Service and Privacy Policy.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
