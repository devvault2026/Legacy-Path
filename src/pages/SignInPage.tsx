import React from 'react';
import { SignIn } from '@clerk/react';
import { Link } from 'react-router-dom';
import AuthLayout from './AuthLayout';

const SignInPage: React.FC = () => {
  console.log("Rendering SignInPage");
  return (
    <AuthLayout 
      title="Welcome Back to Your Legacy"
      subtitle="Continue your journey where you left off. Every memory shared is a bridge to the future."
    >
      <div className="text-white mb-4">Sign In Form Below:</div>
      <SignIn 
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
      />
      <div className="mt-8 text-center">
        <p className="text-zinc-500 font-bold text-[12px] uppercase tracking-widest">
          Don't have an account? 
          <Link to="/sign-up" className="text-white hover:text-zinc-300 transition-all ml-2">Sign Up</Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default SignInPage;
