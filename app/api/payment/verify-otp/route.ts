import { NextRequest, NextResponse } from 'next/server';
import Payment from '@/app/component/model/paymentForm';
import { sendSuccessEmail } from '@/config/nodemailer';
import { paymentDataStore } from '../route';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Verify OTP request:', body);

    const { email, otp } = body;

    // Validate input
    if (!email || !otp) {
      return NextResponse.json({
        success: false,
        message: 'Email and OTP are required'
      }, { status: 400 });
    }

    console.log('Verifying OTP for:', email);

    // Verify OTP
    const verificationResult = Payment.verifyOTP(email, otp);

    if (!verificationResult.success) {
      return NextResponse.json({
        success: false,
        message: verificationResult.message
      }, { status: 400 });
    }

    // Get payment data
    const paymentData = paymentDataStore.get(email);

    if (!paymentData) {
      return NextResponse.json({
        success: false,
        message: 'Payment data not found'
      }, { status: 404 });
    }

    console.log('Sending success email to customer:', email);

    // Send success email to customer
    await sendSuccessEmail(email, paymentData);

    // Clean up stored data
    paymentDataStore.delete(email);

    console.log('Payment verified successfully!');

    return NextResponse.json({
      success: true,
      message: 'Payment verified and completed successfully!',
      data: {
        email: email,
        companyName: paymentData.companyName
      }
    });

  } catch (error: any) {
    console.error('Verify OTP error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to verify OTP',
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