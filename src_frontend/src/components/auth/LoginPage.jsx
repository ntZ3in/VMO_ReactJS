import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import "../../styles/auth/login.css";

// Define validation schema with Zod
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required")
});

function LoginPage({ onLogin, onGoToRegister }) {
  const { control, handleSubmit, formState: { errors }, setError } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: ''
    }
  });

  const onLoginSubmit = async (data) => {
    try {
      console.log('Login attempt with data:', data.username, data.password); // Don't log entire object
      const success = await onLogin(data);
      
      if (!success) {
        setError('root', {
          type: 'manual',
          message: 'Invalid username or password'
        });
      }
      // If success, App.jsx will handle navigation
    } catch (error) {
      console.error("Login error:", error);
      setError('root', {
        type: 'manual',
        message: 'Login failed. Please try again.'
      });
    }
  };

  const goToRegisterPage = () => {
    if (onGoToRegister) {
      onGoToRegister();
    }
  };

  return (
    <div className="login-container">
      {/* Left side - Illustration */}
      <div className="login-left">
        <div className="brand-header">
          <div className="logo">
            <span className="logo-text">sIW</span>
          </div>
          <span className="brand-name">Parking</span>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="login-right">
        <div className="login-form-container">
          <div className="login-header">
            <h2>Login to our app</h2>
            <p>Enter username and password</p>
          </div>
          
          <form className="login-form" onSubmit={handleSubmit(onLoginSubmit)} noValidate>
            {errors.root && (
              <div className="error-message" style={{ marginBottom: '20px', textAlign: 'center' }}>
                {errors.root.message}
              </div>
            )}
            
            <div className="input-group">
              <Controller
                name="username"
                control={control}
                render={({ field: { onChange, onBlur, value } }) => (
                  <input
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    type="text"
                    placeholder="Username"
                    className={errors.username ? 'input-field error' : 'input-field'}
                  />
                )}
              />
              {errors.username && <span className="error-message">{errors.username.message}</span>}
            </div>
            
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
            
            <button type="submit" className="login-button">Log in</button>
            
            <div className="extra-links">
              <span>Don't have an account? <a href="#" onClick={goToRegisterPage} className="signup-link">Sign up here</a></span>
            </div>
          </form>

          {/* Debug info - remove in production */}
          <div style={{ 
            marginTop: '20px', 
            padding: '10px', 
            background: '#f8f9fa', 
            borderRadius: '8px',
            fontSize: '12px',
            color: '#666'
          }}>
            <strong>Test Accounts:</strong><br/>
            User: user1 / password1<br/>
            Admin: admin / admin
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;