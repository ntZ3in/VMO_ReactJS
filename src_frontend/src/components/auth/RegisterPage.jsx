import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import '../../styles/auth/register.css';

// Sửa validation schema - bỏ surname
const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(30, "Username must be less than 30 characters"),
  fullName: z.string().min(1, "Full name is required").max(100, "Full name is too long"),
  email: z.string().email("Invalid email address").min(1, "Email is required"),
  password: z.string().min(6, "Password must be at least 6 characters long").max(20, "Password must be less than 20 characters"),
  confirmPassword: z.string().min(6, "Confirm password is required").max(20, "Password must be less than 20 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits long").max(15, "Phone number is too long"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

function RegisterPage({ onRegister, onBackToLogin }) {
  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: ''
    }
  });

  const handleRegisterSubmit = async (data) => {
    try {
      // Remove confirmPassword before sending to backend
      const { confirmPassword, ...registerData } = data;
      await onRegister(registerData);
    } catch (error) {
      console.error("Register error:", error);
    }
  };

  const goToLoginPage = () => {
    onBackToLogin();
  };

  return (
    <div className="register-container">
      {/* Left side - Illustration */}
      <div className="register-left">
        <div className="brand-header">
          <div className="logo">
            <span className="logo-text">sIW</span>
          </div>
          <span className="brand-name">Parking</span>
        </div>
        
        <div className="illustration-section">
          {/* Registration illustration - giữ nguyên */}
          <div className="register-illustration">
            <svg width="300" height="250" viewBox="0 0 300 250" fill="none">
              {/* ATM/Kiosk */}
              <rect x="80" y="50" width="80" height="120" rx="8" fill="#E8E8E8" stroke="#C0C0C0" strokeWidth="2"/>
              <rect x="85" y="60" width="70" height="50" rx="4" fill="#1E40AF"/>
              <rect x="90" y="65" width="60" height="20" rx="2" fill="#60A5FA"/>
              <rect x="90" y="90" width="20" height="15" rx="2" fill="#EF4444"/>
              <rect x="115" y="90" width="35" height="8" rx="1" fill="#D1D5DB"/>
              <rect x="115" y="100" width="25" height="5" rx="1" fill="#D1D5DB"/>
              
              {/* Card slot */}
              <rect x="85" y="115" width="70" height="8" rx="2" fill="#374151"/>
              
              {/* Keypad */}
              <circle cx="95" cy="135" r="6" fill="#F3F4F6"/>
              <circle cx="110" cy="135" r="6" fill="#F3F4F6"/>
              <circle cx="125" cy="135" r="6" fill="#F3F4F6"/>
              <circle cx="140" cy="135" r="6" fill="#F3F4F6"/>
              <circle cx="95" cy="150" r="6" fill="#F3F4F6"/>
              <circle cx="110" cy="150" r="6" fill="#F3F4F6"/>
              <circle cx="125" cy="150" r="6" fill="#F3F4F6"/>
              <circle cx="140" cy="150" r="6" fill="#F3F4F6"/>
              
              {/* Person 1 - User */}
              <circle cx="50" cy="120" r="12" fill="#FBBF24"/>
              <rect x="42" y="132" width="16" height="25" rx="8" fill="#EF4444"/>
              <rect x="38" y="140" width="8" height="20" rx="4" fill="#FBBF24"/>
              <rect x="54" y="140" width="8" height="20" rx="4" fill="#FBBF24"/>
              <rect x="45" y="157" width="5" height="25" rx="2" fill="#3B82F6"/>
              <rect x="52" y="157" width="5" height="25" rx="2" fill="#3B82F6"/>
              <circle cx="46" cy="187" r="5" fill="#1F2937"/>
              <circle cx="56" cy="187" r="5" fill="#1F2937"/>
              
              {/* Person 2 - Owner */}
              <circle cx="200" cy="120" r="12" fill="#F97316"/>
              <rect x="192" y="132" width="16" height="25" rx="8" fill="#DC2626"/>
              <rect x="188" y="140" width="8" height="20" rx="4" fill="#F97316"/>
              <rect x="204" y="140" width="8" height="20" rx="4" fill="#F97316"/>
              <rect x="195" y="157" width="5" height="25" rx="2" fill="#059669"/>
              <rect x="202" y="157" width="5" height="25" rx="2" fill="#059669"/>
              <circle cx="196" cy="187" r="5" fill="#1F2937"/>
              <circle cx="206" cy="187" r="5" fill="#1F2937"/>
              
              {/* Connection lines */}
              <path d="M62 140 Q80 130 80 140" stroke="#6B7280" strokeWidth="2" fill="none" strokeDasharray="5,5"/>
              <path d="M160 140 Q180 130 180 140" stroke="#6B7280" strokeWidth="2" fill="none" strokeDasharray="5,5"/>
              
              {/* User and Owner labels */}
              <text x="50" y="205" textAnchor="middle" fontSize="12" fill="#4B5563" fontFamily="Arial">User</text>
              <text x="200" y="205" textAnchor="middle" fontSize="12" fill="#4B5563" fontFamily="Arial">Owner</text>
            </svg>
          </div>
        </div>
      </div>

      {/* Right side - Register Form */}
      <div className="register-right">
        <div className="register-form-container">
          <div className="register-header">
            <h2>Sign up now</h2>
            <p>Fill in the form below to get instant access</p>
          </div>
          
          <form className="register-form" onSubmit={handleSubmit(handleRegisterSubmit)}>
            {/* Username */}
            <div className="input-group">
              <Controller
                name="username"
                control={control}
                render={({ field: { onChange, onBlur, value } }) => (
                  <input
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    placeholder="Username"
                    className={errors.username ? 'input-field error' : 'input-field'}
                  />
                )}
              />
              {errors.username && <span className="error-message">{errors.username.message}</span>}
            </div>
            
            {/* Full Name */}
            <div className="input-group">
              <Controller
                name="fullName"
                control={control}
                render={({ field: { onChange, onBlur, value } }) => (
                  <input
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    placeholder="Full Name"
                    className={errors.fullName ? 'input-field error' : 'input-field'}
                  />
                )}
              />
              {errors.fullName && <span className="error-message">{errors.fullName.message}</span>}
            </div>
            
            {/* Email */}
            <div className="input-group">
              <Controller
                name="email"
                control={control}
                render={({ field: { onChange, onBlur, value } }) => (
                  <input
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    type="email"
                    placeholder="Email"
                    className={errors.email ? 'input-field error' : 'input-field'}
                  />
                )}
              />
              {errors.email && <span className="error-message">{errors.email.message}</span>}
            </div>
            
            {/* Password */}
            <div className="input-group">
              <Controller
                name="password"
                control={control}
                render={({ field: { onChange, onBlur, value } }) => (
                  <input
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    type="password"
                    placeholder="Password"
                    className={errors.password ? 'input-field error' : 'input-field'}
                  />
                )}
              />
              {errors.password && <span className="error-message">{errors.password.message}</span>}
            </div>
            
            {/* Confirm Password */}
            <div className="input-group">
              <Controller
                name="confirmPassword"
                control={control}
                render={({ field: { onChange, onBlur, value } }) => (
                  <input
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    type="password"
                    placeholder="Confirm password"
                    className={errors.confirmPassword ? 'input-field error' : 'input-field'}
                  />
                )}
              />
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword.message}</span>}
            </div>
            
            {/* Phone */}
            <div className="input-group">
              <Controller
                name="phone"
                control={control}
                render={({ field: { onChange, onBlur, value } }) => (
                  <input
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    type="tel"
                    placeholder="Phone number"
                    className={errors.phone ? 'input-field error' : 'input-field'}
                  />
                )}
              />
              {errors.phone && <span className="error-message">{errors.phone.message}</span>}
            </div>
            
            <button type="submit" className="register-button">Sign up</button>
            
            <div className="extra-links">
              <span>Already have an account? <a href="#" onClick={goToLoginPage} className="login-link">Log in here</a></span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;