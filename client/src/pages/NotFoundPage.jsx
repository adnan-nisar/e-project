import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import Button from '../components/common/Button';
import Logo from '../components/common/Logo';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-center items-center px-4 sm:px-6 text-center">
      <Logo size="lg" className="mb-8" />
      <div className="relative mb-6">
        <span className="text-8xl sm:text-9xl font-black text-[#49f264] tracking-tight">404</span>
      </div>
      <h1 className="text-2xl sm:text-3xl font-black text-white mb-2">Exhibition Node Not Found</h1>
      <p className="text-sm text-gray-400 max-w-md mb-8">
        The route or summit you requested does not exist or has been relocated to another exhibition pavilion.
      </p>
      <div className="flex items-center gap-4">
        <Link to="/">
          <Button variant="primary" size="md" leftIcon={<Home className="w-4 h-4" />}>
            Back to Homepage
          </Button>
        </Link>
        <Link to="/explore">
          <Button variant="secondary" size="md">
            Explore Expos
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
