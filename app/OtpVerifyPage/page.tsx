"use client"
import { useState, useRef, type KeyboardEvent, type ClipboardEvent } from 'react';
import { Loader2 } from 'lucide-react';

interface OTPVerifyPageProps {
  userEmail: string;
  onSuccess: () => void;
}

const OTPVerifyPage = ({ userEmail, onSuccess }: OTPVerifyPageProps) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits are filled
    if (value && index === 5) {
      const fullOtp = [...newOtp].join('');
      if (fullOtp.length === 6) {
        handleVerifyOTP();
      }
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        // Move to previous input and clear it
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      } else if (otp[index]) {
        // Clear current input
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
      }
    }
    // Handle arrow keys
    else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    // Handle Enter key
    else if (e.key === 'Enter') {
      if (otp.join('').length === 6) {
        handleVerifyOTP();
      }
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    
    if (!/^\d+$/.test(pastedData)) {
      setError('Please paste only numbers');
      return;
    }

    const newOtp = [...otp];
    pastedData.split('').forEach((char, index) => {
      if (index < 6) {
        newOtp[index] = char;
      }
    });
    setOtp(newOtp);

    // Focus last filled input
    const lastIndex = Math.min(pastedData.length - 1, 5);
    inputRefs.current[lastIndex]?.focus();

    // Auto-submit if all digits are filled
    if (pastedData.length === 6) {
      setTimeout(() => handleVerifyOTP(), 100);
    }
  };

  const handleVerifyOTP = async () => {
    setError('');
    setMessage('');

    const otpValue = otp.join('');
    if (otpValue.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setLoading(true);

    try {
      // ✅ CORRECT: Using relative path for App Router
      const response = await fetch('/api/payment/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          otp: otpValue
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessage('OTP verified successfully!');
        // Small delay to show success message
        setTimeout(() => {
          onSuccess();
        }, 1000);
      } else {
        setError(data.message || 'Invalid OTP. Please try again.');
        // Clear OTP on error for better UX
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setError('');
    setMessage('Sending new OTP...');
    setOtp(['', '', '', '', '', '']);
    inputRefs.current[0]?.focus();

    try {
      // ✅ CORRECT: Using relative path for App Router
      const response = await fetch('/api/payment/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessage('New OTP sent to your email! Check your inbox.');
      } else {
        setError(data.message || 'Failed to resend OTP. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
      console.error('Error:', err);
    }
  };

  const clearOTP = () => {
    setOtp(['', '', '', '', '', '']);
    setError('');
    setMessage('');
    inputRefs.current[0]?.focus();
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-8 px-4 bg-gradient-to-br from-teal-50 to-blue-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 mx-4 border border-gray-100">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">✓</span>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Verify OTP</h2>
          <p className="text-gray-600">
            Enter the 6-digit code sent to
          </p>
          <p className="text-teal-600 font-semibold break-all">{userEmail}</p>
        </div>

        {/* Messages */}
        {message && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              {message}
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              {error}
            </div>
          </div>
        )}

        {/* OTP Inputs */}
        <div className="space-y-8">
          <div className="flex gap-3 justify-center">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className={`
                  w-14 h-14 text-center text-2xl font-bold border-2 rounded-xl
                  focus:outline-none focus:ring-4 transition-all duration-200
                  ${digit 
                    ? 'border-teal-500 bg-teal-50 text-teal-700 ring-teal-200' 
                    : 'border-gray-300 bg-white text-gray-700 focus:border-teal-500 focus:ring-teal-200'
                  }
                  disabled:bg-gray-100 disabled:border-gray-200 disabled:text-gray-400
                `}
                autoFocus={index === 0}
                disabled={loading}
              />
            ))}
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <button
              onClick={handleVerifyOTP}
              disabled={loading || otp.join('').length !== 6}
              className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-gray-300 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl disabled:shadow-none disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Verify OTP</span>
              )}
            </button>

            <div className="flex gap-4">
              <button
                onClick={clearOTP}
                disabled={loading}
                className="flex-1 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-100 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors duration-200 disabled:cursor-not-allowed disabled:text-gray-400"
              >
                Clear
              </button>
              
              <button
                onClick={handleResendOTP}
                disabled={loading}
                className="flex-1 bg-blue-50 hover:bg-blue-100 disabled:bg-gray-100 text-blue-600 font-medium py-3 px-4 rounded-lg transition-colors duration-200 disabled:cursor-not-allowed disabled:text-gray-400 border border-blue-200"
              >
                Resend OTP
              </button>
            </div>
          </div>

          {/* Help Text */}
          <div className="text-center space-y-2">
            <p className="text-sm text-gray-500">
              Didn't receive the code? Check your spam folder or resend.
            </p>
            <p className="text-xs text-gray-400">
              The OTP will expire in 10 minutes
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-500">
            Having trouble?{' '}
            <button 
              onClick={handleResendOTP}
              className="text-teal-500 hover:text-teal-600 font-medium underline"
            >
              Contact support
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OTPVerifyPage;