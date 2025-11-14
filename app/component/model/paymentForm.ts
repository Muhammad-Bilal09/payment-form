const otpStorage = new Map<string, { otp: string; createdAt: Date }>();

export class Payment {
  // Generate 6-digit OTP
  static generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Save OTP without expiration
  static saveOTP(email: string, otp: string): void {
    otpStorage.set(email, {
      otp: otp,
      createdAt: new Date()
    });
    console.log(`OTP saved for ${email}: ${otp}`);
  }

  // Verify OTP (no expiration check)
  static verifyOTP(email: string, otp: string): { success: boolean; message: string } {
    const stored = otpStorage.get(email);

    if (!stored) {
      return {
        success: false,
        message: 'OTP not found. Please request a new one.'
      };
    }

    if (stored.otp !== otp) {
      return {
        success: false,
        message: 'Invalid OTP. Please try again.'
      };
    }

    // Delete OTP after successful verification
    otpStorage.delete(email);

    return {
      success: true,
      message: 'OTP verified successfully'
    };
  }

  // Clean up OTP for a specific email
  static clearOTP(email: string): void {
    otpStorage.delete(email);
  }
}

export default Payment;