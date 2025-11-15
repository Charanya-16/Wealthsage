// Password Reset Service
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class PasswordResetService {
  // Send password reset email
  async sendPasswordResetEmail(email) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  // Reset password with token
  async resetPassword(token, newPassword) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          new_password: newPassword
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error resetting password:', error);
      throw new Error('Failed to reset password');
    }
  }

  // Change password (for authenticated users)
  async changePassword(currentPassword, newPassword) {
    try {
      const sessionToken = localStorage.getItem('session_token');
      
      if (!sessionToken) {
        throw new Error('User not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error changing password:', error);
      throw new Error('Failed to change password');
    }
  }

  // Validate password strength
  validatePasswordStrength(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const strength = {
      score: 0,
      feedback: []
    };

    if (password.length >= minLength) {
      strength.score += 1;
    } else {
      strength.feedback.push(`Password must be at least ${minLength} characters long`);
    }

    if (hasUpperCase) {
      strength.score += 1;
    } else {
      strength.feedback.push('Password must contain at least one uppercase letter');
    }

    if (hasLowerCase) {
      strength.score += 1;
    } else {
      strength.feedback.push('Password must contain at least one lowercase letter');
    }

    if (hasNumbers) {
      strength.score += 1;
    } else {
      strength.feedback.push('Password must contain at least one number');
    }

    if (hasSpecialChar) {
      strength.score += 1;
    } else {
      strength.feedback.push('Password must contain at least one special character');
    }

    return strength;
  }

  // Get password strength level
  getPasswordStrengthLevel(strength) {
    if (strength.score <= 2) return 'weak';
    if (strength.score <= 3) return 'medium';
    if (strength.score <= 4) return 'strong';
    return 'very-strong';
  }

  // Check if passwords match
  validatePasswordMatch(password, confirmPassword) {
    return password === confirmPassword;
  }
}

// Export singleton instance
const passwordResetService = new PasswordResetService();
export default passwordResetService;
