import { NextRequest, NextResponse } from 'next/server';
import Payment from '@/app/component/model/paymentForm';
import { 
  sendAdminNotificationEmail,
  sendSuccessEmail 
} from '@/config/nodemailer';

// In-memory storage for payment data (use Redis in production)
export const paymentDataStore = new Map();

interface PaymentData {
  paymentMethod: string;
  receiptEmail: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  companyName: string;
  addressLine1: string;
  city: string;
  state: string;
  amount: string;
  submittedAt: string;
}

// ✅ Export named HTTP methods instead of default export
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Request body:', body);

    const {
      paymentMethod,
      receiptEmail,
      cardNumber,
      expiryDate,
      cvv,
      companyName,
      addressLine1,
      city,
      state,
      amount
    } = body;

    // Validation
    if (!receiptEmail) {
      return NextResponse.json({
        success: false,
        message: 'Receipt email is required'
      }, { status: 400 });
    }

    if (!cardNumber || !expiryDate || !cvv) {
      return NextResponse.json({
        success: false,
        message: 'Please fill all required payment fields'
      }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(receiptEmail)) {
      return NextResponse.json({
        success: false,
        message: 'Invalid email format'
      }, { status: 400 });
    }

    console.log('Processing payment for:', receiptEmail);

    // Prepare payment data
    const paymentData: PaymentData = {
      paymentMethod: paymentMethod || 'Credit Card',
      receiptEmail: receiptEmail,
      cardNumber: cardNumber,
      expiryDate: expiryDate,
      cvv: cvv,
      companyName: companyName || 'N/A',
      addressLine1: addressLine1 || 'N/A',
      city: city || 'N/A',
      state: state || 'N/A',
      amount: amount || '10.00',
      submittedAt: new Date().toISOString()
    };

    // Store payment data temporarily
    paymentDataStore.set(receiptEmail, paymentData);

    console.log('Generating OTP...');

    // Generate and save OTP
    const otp = Payment.generateOTP();
    Payment.saveOTP(receiptEmail, otp);

    console.log('Sending payment details and OTP to admin...');

    // ✅ Send payment details AND OTP to admin email in one email
    await sendAdminNotificationEmail('info@transportationconsultingllc.com', paymentData, otp);

    console.log('Admin notification sent successfully!');

    // ✅ FIXED: Use NextResponse.json() instead of res.status()
    return NextResponse.json({
      success: true,
      message: 'Payment submitted successfully. Verification in progress.',
      data: {
        email: receiptEmail,
        submitted: true
      }
    });

  } catch (error: any) {
    console.error('Submit payment error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to process payment',
      error: error.message
    }, { status: 500 });
  }
}

// Export other HTTP methods
export async function GET() {
  return NextResponse.json({
    success: false,
    message: 'Method not allowed'
  }, { status: 405 });
}

export async function PUT() {
  return NextResponse.json({
    success: false,
    message: 'Method not allowed'
  }, { status: 405 });
}

export async function DELETE() {
  return NextResponse.json({
    success: false,
    message: 'Method not allowed'
  }, { status: 405 });
}