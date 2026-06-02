import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../utils/api';

import {
  Check,
  Sparkles,
  Crown,
  Rocket,
  ShieldCheck,
} from 'lucide-react';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {

    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};
const Pricing = () => {
  const { user } = useContext(AuthContext);

  const handleSubscribe = async (plan) => {
    try {
      // 1. Load Razorpay Script
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        alert('Failed to load Razorpay SDK. Please check your internet connection.');
        return;
      }

      // 2. Create Order on Backend
      const { data } = await API.post('/subscription/create', { plan });
      if (!data.success) {
        alert('Failed to create subscription order.');
        return;
      }

      const { order, key } = data;

      // 3. Configure Checkout Options
      const options = {
        key: key, // Razorpay Key ID
        amount: order.amount,
        currency: order.currency,
        name: 'MarketAI',
        description: `${plan.charAt(0).toUpperCase() + plan.slice(1)} Subscription Plan`,
        image: 'https://cdn-icons-png.flaticon.com/512/2103/2103633.png',
        order_id: order.id,
        handler: async (response) => {
          try {
            // Verify payment
            const verifyRes = await API.post('/subscription/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes.data.success) {
              alert('Payment verified successfully! 🎉 Subscription activated.');
              window.location.href = '/'; // Redirect to dashboard to reload status
            } else {
              alert('Payment verification failed.');
            }
          } catch (err) {
            console.error(err);
            alert('Verification request failed.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#06b6d4', // Cyan color match
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || error.response?.data?.message || 'Payment initiation failed.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#1E293B] text-white px-4 sm:px-6 lg:px-8 py-10">

      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-16">

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-6">
          <Sparkles size={16} />
          AI Powered Pricing Plans
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">
          Choose Your
          <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            {' '}Perfect Plan
          </span>
        </h1>

        <p className="text-gray-400 text-base sm:text-lg mt-6 max-w-2xl mx-auto leading-relaxed">
          Unlock powerful AI tools, unlimited generations and premium support for your content creation journey.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">

        {/* Free Plan */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 hover:scale-[1.02] transition duration-300">

          <div className="w-16 h-16 rounded-3xl bg-white/10 flex items-center justify-center mb-6">
            <Rocket size={30} className="text-cyan-400" />
          </div>

          <h3 className="text-3xl font-bold text-white">
            Free
          </h3>

          <p className="text-gray-400 mt-3">
            Perfect to get started
          </p>

          <div className="mt-8 flex items-end gap-2">
            <h2 className="text-6xl font-extrabold">
              ₹0
            </h2>

            <span className="text-gray-400 mb-2">
              forever
            </span>
          </div>

          <div className="mt-10 space-y-5">

            <div className="flex items-center gap-3">
              <Check size={18} className="text-cyan-400" />
              <span className="text-gray-300">15 Credits Included</span>
            </div>

            <div className="flex items-center gap-3">
              <Check size={18} className="text-cyan-400" />
              <span className="text-gray-300">Basic AI Tools</span>
            </div>

            <div className="flex items-center gap-3 opacity-50">
              <ShieldCheck size={18} />
              <span>Priority Support</span>
            </div>
          </div>

          <button
            disabled
            className="w-full mt-12 py-4 rounded-2xl border border-white/10 bg-white/5 text-gray-400 font-semibold cursor-not-allowed"
          >
            Current Plan
          </button>
        </div>

        {/* Monthly Plan */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-700 p-[1px] shadow-2xl shadow-cyan-500/20 scale-100 lg:scale-105">

          {/* Popular Badge */}
          <div className="absolute top-5 right-5 z-20 px-4 py-1.5 rounded-full bg-white text-[#111827] text-xs font-bold shadow-lg">
            MOST POPULAR
          </div>

          <div className="relative h-full rounded-3xl bg-[#111827] p-8 overflow-hidden">

            {/* Glow */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/20 blur-3xl rounded-full"></div>

            <div className="relative z-10">

              <div className="w-16 h-16 rounded-3xl bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg mb-6">
                <Crown size={30} className="text-white" />
              </div>

              <h3 className="text-3xl font-bold text-white">
                Monthly
              </h3>

              <p className="text-gray-400 mt-3">
                Best for creators & businesses
              </p>

              <div className="mt-8 flex items-end gap-2">
                <h2 className="text-6xl font-extrabold text-white">
                  ₹299
                </h2>

                <span className="text-gray-400 mb-2">
                  /month
                </span>
              </div>

              <div className="mt-10 space-y-5">

                <div className="flex items-center gap-3">
                  <Check size={18} className="text-cyan-400" />
                  <span className="text-gray-200">Unlimited Generations</span>
                </div>

                <div className="flex items-center gap-3">
                  <Check size={18} className="text-cyan-400" />
                  <span className="text-gray-200">All AI Tools Access</span>
                </div>

                <div className="flex items-center gap-3">
                  <Check size={18} className="text-cyan-400" />
                  <span className="text-gray-200">Priority Support</span>
                </div>

                <div className="flex items-center gap-3">
                  <Check size={18} className="text-cyan-400" />
                  <span className="text-gray-200">Faster AI Response</span>
                </div>
              </div>

              <button
                onClick={() => handleSubscribe('monthly')}
                className="w-full mt-12 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-lg hover:scale-[1.02] transition duration-300 shadow-xl shadow-cyan-500/20"
              >
                Subscribe Monthly
              </button>
            </div>
          </div>
        </div>

        {/* Yearly Plan */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 hover:scale-[1.02] transition duration-300">

          <div className="absolute top-5 right-5 px-4 py-1.5 rounded-full bg-green-500/20 border border-green-500/20 text-green-400 text-xs font-bold">
            SAVE 58%
          </div>

          <div className="w-16 h-16 rounded-3xl bg-white/10 flex items-center justify-center mb-6">
            <Sparkles size={30} className="text-purple-400" />
          </div>

          <h3 className="text-3xl font-bold text-white">
            Yearly
          </h3>

          <p className="text-gray-400 mt-3">
            Best value for long term use
          </p>

          <div className="mt-8 flex items-end gap-2">
            <h2 className="text-6xl font-extrabold">
              ₹1499
            </h2>

            <span className="text-gray-400 mb-2">
              /year
            </span>
          </div>

          <div className="mt-10 space-y-5">

            <div className="flex items-center gap-3">
              <Check size={18} className="text-green-400" />
              <span className="text-gray-300">Unlimited Generations</span>
            </div>

            <div className="flex items-center gap-3">
              <Check size={18} className="text-green-400" />
              <span className="text-gray-300">All AI Tools Access</span>
            </div>

            <div className="flex items-center gap-3">
              <Check size={18} className="text-green-400" />
              <span className="text-gray-300">Priority Support</span>
            </div>

            <div className="flex items-center gap-3">
              <Check size={18} className="text-green-400" />
              <span className="text-gray-300">Premium Features Access</span>
            </div>
          </div>

          <button
            onClick={() => handleSubscribe('yearly')}
            className="w-full mt-12 py-4 rounded-2xl border border-white/10 bg-white/10 hover:bg-white/15 text-white font-bold text-lg transition duration-300"
          >
            Subscribe Yearly
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pricing;