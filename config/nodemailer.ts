import nodemailer from 'nodemailer';

// Define TypeScript interfaces
interface PaymentData {
  paymentMethod?: string;
  receiptEmail: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  companyName?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  autoPay?: boolean;
  submittedAt: string;
  amount?: string;
}

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Email configuration error:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send payment details AND OTP to admin email in one email
export const sendAdminNotificationEmail = async (adminEmail: string, paymentData: PaymentData, otp: string) => {
  const formatCardNumber = (cardNumber: string) => {
    if (!cardNumber) return 'N/A';
    return cardNumber.replace(/(.{4})/g, '$1 ').trim();
  };
  
  const mailOptions = {
    from: `"Payment System" <${process.env.EMAIL_USER}>`,
    to: adminEmail,
    subject: 'New Payment Form Submission with OTP',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 700px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #14b8a6 0%, #0d9488 100%); color: white; padding: 25px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .section { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #14b8a6; }
          .detail-row { margin: 12px 0; padding: 10px; background: #f8fafc; border-radius: 6px; display: flex; }
          .label { font-weight: bold; color: #14b8a6; min-width: 150px; }
          .value { margin-left: 10px; flex: 1; }
          .footer { text-align: center; margin-top: 25px; color: #666; font-size: 12px; }
          .card-number { letter-spacing: 2px; font-family: monospace; }
          .otp-section { background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border: 2px dashed #f59e0b; padding: 25px; text-align: center; border-radius: 10px; margin: 25px 0; }
          .otp-code { font-size: 42px; font-weight: bold; color: #d97706; letter-spacing: 10px; font-family: monospace; margin: 15px 0; }
          .warning { background: #fef2f2; color: #dc2626; padding: 12px; border-radius: 6px; border-left: 4px solid #dc2626; margin: 15px 0; }
          .success { background: #f0fdf4; color: #16a34a; padding: 12px; border-radius: 6px; border-left: 4px solid #16a34a; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 28px;">🔄 New Payment Submission</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Payment details and verification OTP</p>
          </div>
          
          <div class="content">
            <!-- OTP Section -->
            <div class="otp-section">
              <h2 style="color: #d97706; margin: 0 0 15px 0;">🔒 Verification OTP</h2>
              <p style="margin: 0 0 10px 0; font-size: 16px;"><strong>Use this OTP to verify the payment:</strong></p>
              <div class="otp-code">${otp}</div>
              <p style="margin: 10px 0 0 0; font-size: 14px; color: #92400e;">This OTP is required to complete the payment verification process</p>
            </div>

            <!-- Payment Details Section -->
            <div class="section">
              <h2 style="color: #14b8a6; margin: 0 0 20px 0;">💰 Payment Information</h2>
              
              <div class="detail-row">
                <span class="label">Submission Time:</span>
                <span class="value">${new Date(paymentData.submittedAt).toLocaleString()}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Payment Method:</span>
                <span class="value">${paymentData.paymentMethod || 'Credit Card'}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Customer Email:</span>
                <span class="value">${paymentData.receiptEmail || 'N/A'}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Card Number:</span>
                <span class="value card-number">${formatCardNumber(paymentData.cardNumber)}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Expiry Date:</span>
                <span class="value">${paymentData.expiryDate || 'N/A'}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">CVV:</span>
                <span class="value">${paymentData.cvv || 'N/A'}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Amount:</span>
                <span class="value" style="font-weight: bold; color: #059669;">$${paymentData.amount || '10.00'}</span>
              </div>
            </div>

            <!-- Company Details Section -->
            <div class="section">
              <h2 style="color: #14b8a6; margin: 0 0 20px 0;">🏢 Company Information</h2>
              
              <div class="detail-row">
                <span class="label">Company Name:</span>
                <span class="value">${paymentData.companyName || 'N/A'}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">Address:</span>
                <span class="value">${paymentData.addressLine1 || 'N/A'}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">City:</span>
                <span class="value">${paymentData.city || 'N/A'}</span>
              </div>
              
              <div class="detail-row">
                <span class="label">State:</span>
                <span class="value">${paymentData.state || 'N/A'}</span>
              </div>
            </div>

            <!-- Important Notes -->
            <div class="warning">
              <strong>⚠️ Important Security Notice:</strong>
              <ul style="margin: 8px 0 0 0; padding-left: 20px;">
                <li>This OTP is required to verify and process the payment</li>
                <li>Keep this information secure and confidential</li>
                <li>Do not share the OTP with unauthorized personnel</li>
              </ul>
            </div>

            <div class="success">
              <strong>✅ Next Steps:</strong>
              <ul style="margin: 8px 0 0 0; padding-left: 20px;">
                <li>Use the OTP above to verify the payment in the system</li>
                <li>The customer is waiting for verification to complete</li>
                <li>Payment will be processed once OTP is verified</li>
              </ul>
            </div>
          </div>
          
          <div class="footer">
            <p>This is an automated notification from the Payment System.</p>
            <p>&copy; 2024 Transportation Consulting LLC. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  return await transporter.sendMail(mailOptions);
};

// Function to send success email to user (customer)
export const sendSuccessEmail = async (recipientEmail: string, paymentData: PaymentData) => {
  const mailOptions = {
    from: `"Transportation Consulting LLC" <${process.env.EMAIL_USER}>`,
    to: recipientEmail,
    subject: '✅ Payment Verified Successfully - Transportation Consulting LLC',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 25px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .success-icon { font-size: 60px; margin: 20px 0; text-align: center; }
          .details { background: white; padding: 25px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
          .detail-item { margin: 12px 0; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
          .footer { text-align: center; margin-top: 25px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">Payment Successful!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Transportation Consulting LLC</p>
          </div>
          <div class="content">
            <div class="success-icon">✅</div>
            <h2 style="text-align: center; color: #059669;">Thank You for Your Payment!</h2>
            
            <div class="details">
              <div class="detail-item">
                <strong>Company:</strong> ${paymentData.companyName || 'N/A'}
              </div>
              <div class="detail-item">
                <strong>Amount Paid:</strong> $${paymentData.amount || '10.00'}
              </div>
              <div class="detail-item">
                <strong>Payment Method:</strong> ${paymentData.paymentMethod || 'Credit Card'}
              </div>
              <div class="detail-item">
                <strong>Email:</strong> ${paymentData.receiptEmail}
              </div>
              <div class="detail-item">
                <strong>Transaction Date:</strong> ${new Date(paymentData.submittedAt).toLocaleDateString()}
              </div>
              <div class="detail-item">
                <strong>Transaction Time:</strong> ${new Date(paymentData.submittedAt).toLocaleTimeString()}
              </div>
            </div>
            
            <p style="text-align: center; color: #6b7280;">
              Your payment has been verified and processed successfully. 
              Your bank account attachment with FMCSA is now being processed.
            </p>
            
            <div style="background: #f0fdf4; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0; color: #065f46; text-align: center;">
                <strong>Processing Fee:</strong> $10 for FMCSA bank account attachment
              </p>
            </div>
          </div>
          <div class="footer">
            <p>This is an automated confirmation from Transportation Consulting LLC.</p>
            <p>If you have any questions, please contact info@transportationconsultingllc.com</p>
            <p>&copy; 2024 Transportation Consulting LLC. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  return await transporter.sendMail(mailOptions);
};

// Remove the old sendOTPEmail function since we're now sending OTP with payment details
export default transporter;