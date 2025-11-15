// OTP Service for phone number verification
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class OTPService {
  constructor() {
    this.otpTimer = null;
    this.otpExpiry = null;
    this.maxAttempts = 3;
    this.attempts = 0;
  }

  // Get auth headers
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
    };
  }

  // Send OTP to phone number
  async sendOTP(phoneNumber) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          phone_number: phoneNumber
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Set OTP expiry (typically 5 minutes)
      this.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
      
      // Start resend timer
      this.startResendTimer();
      
      return data;
    } catch (error) {
      console.error('Error sending OTP:', error);
      throw new Error('Failed to send OTP. Please try again.');
    }
  }

  // Verify OTP
  async verifyOTP(phoneNumber, otp, userData = {}) {
    try {
      if (this.attempts >= this.maxAttempts) {
        throw new Error('Maximum verification attempts exceeded. Please request a new OTP.');
      }

      if (this.isOTPExpired()) {
        throw new Error('OTP has expired. Please request a new one.');
      }

      const response = await fetch(`${API_BASE_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          phone_number: phoneNumber,
          otp: otp,
          first_name: userData.firstName || '',
          last_name: userData.lastName || '',
          role: userData.role || 'Student'
        }),
      });

      if (!response.ok) {
        this.attempts++;
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Reset attempts on successful verification
      this.attempts = 0;
      this.clearTimer();
      
      // Store session data
      if (data.user && data.session_token) {
        localStorage.setItem('session_token', data.session_token);
        localStorage.setItem('user_data', JSON.stringify(data.user));
      }

      return data;
    } catch (error) {
      console.error('Error verifying OTP:', error);
      throw error;
    }
  }

  // Check if OTP is expired
  isOTPExpired() {
    if (!this.otpExpiry) return true;
    return new Date() > this.otpExpiry;
  }

  // Get remaining time for OTP
  getRemainingTime() {
    if (!this.otpExpiry) return 0;
    const remaining = this.otpExpiry.getTime() - Date.now();
    return Math.max(0, Math.floor(remaining / 1000));
  }

  // Start resend timer
  startResendTimer() {
    this.clearTimer();
    this.otpTimer = setInterval(() => {
      if (this.isOTPExpired()) {
        this.clearTimer();
      }
    }, 1000);
  }

  // Clear timer
  clearTimer() {
    if (this.otpTimer) {
      clearInterval(this.otpTimer);
      this.otpTimer = null;
    }
  }

  // Format phone number
  formatPhoneNumber(phoneNumber) {
    // Remove all non-digit characters
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    // Add country code if not present
    if (cleaned.length === 10) {
      return `+1${cleaned}`;
    } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
      return `+${cleaned}`;
    } else if (cleaned.startsWith('+')) {
      return cleaned;
    }
    
    return `+${cleaned}`;
  }

  // Validate phone number format
  validatePhoneNumber(phoneNumber) {
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    // US phone number validation
    if (cleaned.length === 10) return true;
    if (cleaned.length === 11 && cleaned.startsWith('1')) return true;
    
    // International format
    if (phoneNumber.startsWith('+') && cleaned.length >= 10) return true;
    
    return false;
  }

  // Get formatted time string
  getFormattedTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  // Resend OTP
  async resendOTP(phoneNumber) {
    if (!this.isOTPExpired()) {
      throw new Error('Please wait before requesting a new OTP.');
    }
    
    this.attempts = 0;
    return await this.sendOTP(phoneNumber);
  }

  // Get remaining attempts
  getRemainingAttempts() {
    return Math.max(0, this.maxAttempts - this.attempts);
  }

  // Reset attempts
  resetAttempts() {
    this.attempts = 0;
  }

  // Check if can resend
  canResend() {
    return this.isOTPExpired() && this.attempts < this.maxAttempts;
  }

  // Get OTP status
  getOTPStatus() {
    return {
      isExpired: this.isOTPExpired(),
      remainingTime: this.getRemainingTime(),
      remainingAttempts: this.getRemainingAttempts(),
      canResend: this.canResend(),
      attempts: this.attempts,
      maxAttempts: this.maxAttempts
    };
  }

  // Generate mock OTP for development
  generateMockOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Simulate OTP sending (for development)
  async simulateSendOTP(phoneNumber) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockOTP = this.generateMockOTP();
    console.log(`Mock OTP for ${phoneNumber}: ${mockOTP}`);
    
    this.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    this.startResendTimer();
    
    return {
      success: true,
      message: 'OTP sent successfully',
      mock_otp: mockOTP // Only for development
    };
  }

  // Simulate OTP verification (for development)
  async simulateVerifyOTP(phoneNumber, otp, userData = {}) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (this.isOTPExpired()) {
      throw new Error('OTP has expired. Please request a new one.');
    }
    
    if (this.attempts >= this.maxAttempts) {
      throw new Error('Maximum verification attempts exceeded. Please request a new OTP.');
    }
    
    // For development, accept any 6-digit OTP
    if (!/^\d{6}$/.test(otp)) {
      this.attempts++;
      throw new Error('Invalid OTP format. Please enter a 6-digit code.');
    }
    
    // Simulate successful verification
    this.attempts = 0;
    this.clearTimer();
    
    const mockUser = {
      id: Date.now().toString(),
      email: `${phoneNumber}@example.com`,
      first_name: userData.firstName || 'User',
      last_name: userData.lastName || '',
      display_name: `${userData.firstName || 'User'} ${userData.lastName || ''}`.trim(),
      role: userData.role || 'Student',
      phone: phoneNumber,
      provider: 'phone',
      is_verified: true
    };
    
    const mockToken = `mock_token_${Date.now()}`;
    
    // Store session data
    localStorage.setItem('session_token', mockToken);
    localStorage.setItem('user_data', JSON.stringify(mockUser));
    
    return {
      success: true,
      user: mockUser,
      session_token: mockToken
    };
  }

  // Cleanup on component unmount
  cleanup() {
    this.clearTimer();
    this.otpExpiry = null;
    this.attempts = 0;
  }
}

// Export singleton instance
const otpService = new OTPService();
export default otpService;
