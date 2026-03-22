import React from 'react';
import { SignUp } from '@clerk/react';
import { Link } from 'react-router-dom';
import AuthLayout from './AuthLayout';

const SignUpPage: React.FC = () => {
  console.log("Rendering SignUpPage");
  return (
    <AuthLayout 
      title="Begin Your Eternal Story"
      subtitle="Join Legacy Path today and start preserving your life's most precious moments for generations to come."
    >
      <div className="text-white mb-4">Sign Up Form Below:</div>
      <SignUp 
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
      />
      <div className="mt-8 text-center">
        <p className="text-zinc-500 font-bold text-[12px] uppercase tracking-widest">
          Already have an account? 
          <Link to="/sign-in" className="text-white hover:text-zinc-300 transition-all ml-2">Sign In</Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default SignUpPage;
