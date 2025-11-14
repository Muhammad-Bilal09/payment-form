"use client"
import { useState, useEffect } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import OTPVerifyPage from '@/app/OtpVerifyPage/page';
import SuccessPage from '@/app/SuccessPage/page';

interface FormData {
  paymentMethod: string;
  receiptEmail: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  companyName: string;
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  amount?: string;
}

const PaymentForm = () => {
  const [formData, setFormData] = useState<FormData>({
    paymentMethod: 'Credit Card',
    receiptEmail: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    companyName: '',
    addressLine1: '',
    city: '',
    state: '',
    zipCode: '',
  });

  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(59);
  const [step, setStep] = useState<'form' | 'otp' | 'success'>('form');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (loading && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [loading, countdown]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Format card number with spaces
    if (name === 'cardNumber') {
      const formattedValue = value
        .replace(/\s/g, '')
        .replace(/(\d{4})/g, '$1 ')
        .trim()
        .slice(0, 19);
      setFormData(prev => ({
        ...prev,
        [name]: formattedValue
      }));
      return;
    }

    // Format expiry date
    if (name === 'expiryDate') {
      const formattedValue = value
        .replace(/\D/g, '')
        .replace(/(\d{2})(\d)/, '$1/$2')
        .slice(0, 5);
      setFormData(prev => ({
        ...prev,
        [name]: formattedValue
      }));
      return;
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  setMessage('');

  if (!formData.receiptEmail || !formData.cardNumber || !formData.expiryDate || !formData.cvv) {
    setError('Please fill all required fields');
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(formData.receiptEmail)) {
    setError('Please enter a valid email address');
    return;
  }

  setLoading(true);
  setCountdown(59);
  setMessage('Processing payment... Please wait...');

  try {
    // Remove spaces from card number for API
    const cleanCardNumber = formData.cardNumber.replace(/\s/g, '');
    
    const payload = {
      ...formData,
      cardNumber: cleanCardNumber,
      amount: '10.00' // Fixed processing fee as mentioned in your form
    };

    // ✅ CORRECT: Call /api/payment (App Router)
    const response = await fetch('/api/payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.success) {
      setUserEmail(formData.receiptEmail);
      setMessage('Payment submitted successfully! OTP sent to your email.');
      
      // Wait for countdown to finish before moving to OTP page
      setTimeout(() => {
        setStep('otp');
        setLoading(false);
      }, countdown * 1000);
    } else {
      setError(data.message || 'Failed to submit payment');
      setLoading(false);
    }
  } catch (err) {
    setError('Network error. Please try again.');
    console.error('Error:', err);
    setLoading(false);
  }
};

  const handleOTPSuccess = () => {
    setStep('success');
  };

  const handleReset = () => {
    setStep('form');
    setFormData({
      paymentMethod: 'Credit Card',
      receiptEmail: '',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      companyName: '',
      addressLine1: '',
      city: '',
      state: '',
      zipCode: '',
    });
    setUserEmail('');
    setCountdown(59);
    setError('');
    setMessage('');
  };

  if (step === 'success') {
    return <SuccessPage userEmail={userEmail} onReset={handleReset} />;
  }

  if (step === 'otp') {
    return <OTPVerifyPage userEmail={userEmail} onSuccess={handleOTPSuccess} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white rounded-lg shadow-2xl p-12 max-w-md w-full mx-4">
          <div className="text-center">
            <Loader2 className="w-16 h-16 animate-spin text-teal-600 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-800 mb-3">Processing Payment</h2>
            <p className="text-5xl font-bold text-teal-600 mb-4">{countdown}s</p>
            <p className="text-gray-600">Please wait while we process your request...</p>
            <div className="mt-6 bg-teal-50 rounded-lg p-4">
              <p className="text-sm text-teal-700">Do not close or refresh this page</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-semibold text-gray-800 mb-8">Submit Payment</h1>
        
        {message && (
          <div className="mb-6 p-4 bg-blue-100 border border-blue-400 text-blue-700 rounded-lg">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-xl p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  PAY WITH
                </label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChange}
                  disabled={loading}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option>Credit Card</option>
                  <option>Debit Card</option>
                  <option>Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  RECEIPT EMAIL *
                </label>
                <input
                  type="email"
                  name="receiptEmail"
                  placeholder="Enter your email address"
                  value={formData.receiptEmail}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Payment information</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      Please enter a credit or debit card *
                    </label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        name="cardNumber"
                        placeholder="1234 5678 9012 3456"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        disabled={loading}
                        required
                        pattern="[0-9\s]{13,19}"
                        className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <input
                        type="text"
                        name="expiryDate"
                        placeholder="MM/YY"
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                        disabled={loading}
                        required
                        pattern="(0[1-9]|1[0-2])\/([0-9]{2})"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        name="cvv"
                        placeholder="123"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        disabled={loading}
                        required
                        pattern="[0-9]{3,4}"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 mt-2">
                    <div className="w-10 h-7 bg-blue-600 rounded flex items-center justify-center text-white text-xs font-bold">AMEX</div>
                    <div className="w-10 h-7 bg-red-600 rounded flex items-center justify-center">
                      <div className="flex">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-orange-500 rounded-full -ml-1"></div>
                      </div>
                    </div>
                    <div className="w-10 h-7 bg-blue-700 rounded flex items-center justify-center text-white text-xs font-bold">VISA</div>
                    <div className="w-10 h-7 bg-orange-500 rounded flex items-center justify-center">
                      <div className="flex">
                        <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-orange-400 rounded-full -ml-1"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Billing Address
                </label>
                
                <input
                  type="text"
                  name="companyName"
                  placeholder="Company Name (Optional)"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  disabled={loading}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                />
                
                <input
                  type="text"
                  name="addressLine1"
                  placeholder="Street Address"
                  value={formData.addressLine1}
                  onChange={handleInputChange}
                  disabled={loading}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={handleInputChange}
                    disabled={loading}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                  />
                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={formData.state}
                    onChange={handleInputChange}
                    disabled={loading}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="zipCode"
                    placeholder="Zip Code"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    disabled={loading}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-block text-3xl">•</span>
                <label className="text-sm text-gray-600">
                  Processing Fee to Attach your bank account with FMCSA is $10.
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-teal-500 hover:bg-teal-600 disabled:bg-gray-400 text-white font-medium px-8 py-2.5 rounded transition-colors duration-200 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing... ({countdown}s)
                  </>
                ) : (
                  'Pay $10.00'
                )}
              </button>
            </div>
          </div>
        </form>

        <div className="text-center mt-8">
          <p className="text-sm text-gray-600">
            <span className="text-teal-500 hover:text-teal-600 cursor-pointer">FAQ</span>
            <span className="text-teal-500 hover:text-teal-600 cursor-pointer">Need help? Contact us.</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentForm;