import { NextRequest, NextResponse } from 'next/server';
import Payment from '@/app/component/model/paymentForm';
import { sendAdminNotificationEmail } from '@/config/nodemailer';
import { paymentDataStore } from '../route';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Resend OTP request:', body);

    const { email } = body;

    if (!email) {
      return NextResponse.json({
        success: false,
        message: 'Email is required'
      }, { status: 400 });
    }

    // Check if payment data exists
    const paymentData = paymentDataStore.get(email);
    if (!paymentData) {
      return NextResponse.json({
        success: false,
        message: 'No pending payment found for this email'
      }, { status: 404 });
    }

    console.log('Generating new OTP for:', email);

    // Generate new OTP
    const otp = Payment.generateOTP();
    Payment.saveOTP(email, otp);

    console.log('Sending new OTP to admin email...');

    // ✅ FIXED: Send the new OTP to admin email along with payment details
    await sendAdminNotificationEmail('info@transportationconsultingllc.com', paymentData, otp);

    console.log('New OTP sent to admin successfully!');

    return NextResponse.json({
      success: true,
      message: 'New OTP has been sent to the admin for verification'
    });

  } catch (error: any) {
    console.error('Resend OTP error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to resend OTP',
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