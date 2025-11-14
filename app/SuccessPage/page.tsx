"use client"
import { CheckCircle } from 'lucide-react';

interface SuccessPageProps {
  userEmail: string;
  onReset: () => void;
}

const SuccessPage = ({ userEmail, onReset }: SuccessPageProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center py-8 px-4 bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8 text-center">
        <div className="mb-6">
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Payment Successful!</h2>
        <p className="text-gray-600 mb-6">
          Your payment has been verified and processed successfully.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          A confirmation email has been sent to <strong>{userEmail}</strong>
        </p>
        <button
          onClick={onReset}
          className="bg-teal-500 hover:bg-teal-600 text-white font-medium px-8 py-3 rounded transition-colors duration-200"
        >
          Make Another Payment
        </button>
      </div>
    </div>
  );
};

export default SuccessPage;