import React from 'react';
import LoginScreen from '../src/components/LoginScreen';

// LoginScreen reads language/user state from AppContext and navigates itself.
export default function Login() {
  return <LoginScreen />;
}
