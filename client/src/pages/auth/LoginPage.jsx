import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { loginSchema } from '../../utils/validators';
import { useAuth } from '../../context/AuthContext';
import InputField from '../../components/forms/InputField';
import Logo from '../../components/common/Logo';
import toast from 'react-hot-toast';

export const LoginPage = () => {
  const [authError, setAuthError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (values) => {
    setAuthError('');
    const res = await login({ email: values.email, password: values.password });
    if (res.success && res.user) {
      toast.success(`Welcome back, ${res.user.name || 'User'}!`);
      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
        return;
      }
      if (res.user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (res.user.role === 'organizer') {
        navigate('/organizer/dashboard', { replace: true });
      } else if (res.user.role === 'exhibitor') {
        navigate('/exhibitor/dashboard', { replace: true });
      } else {
        navigate('/attendee/dashboard', { replace: true });
      }
    } else {
      setAuthError(res.message || 'Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col justify-center items-center py-12 px-4 sm:px-6 selection:bg-[#49f264] selection:text-black">
      <div className="mb-8">
        <Logo size="lg" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full bg-[#121212] border border-white/[0.08] rounded-2xl p-8 sm:p-10"
      >
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white tracking-tight">Sign In</h1>
          <p className="text-sm text-[#A0A0A0] mt-1">
            Enter your credentials to access your EventSphere account.
          </p>
        </div>

        {authError && (
          <div className="p-3.5 mb-6 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <InputField
            label="Email Address"
            type="email"
            placeholder="name@company.com"
            leftIcon={<Mail className="w-4 h-4" />}
            required
            {...register('email')}
            error={errors.email?.message}
          />

          <InputField
            label="Password"
            type="password"
            placeholder="••••••••"
            leftIcon={<Lock className="w-4 h-4" />}
            required
            {...register('password')}
            error={errors.password?.message}
          />

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#A0A0A0] cursor-pointer select-none">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="rounded bg-[#181818] border-white/20 text-[#49f264] focus:ring-[#49f264]"
              />
              <span>Remember me</span>
            </label>

            <Link
              to="/forgot-password"
              className="text-[#49f264] hover:underline font-medium"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/[0.08] text-center text-xs text-[#A0A0A0]">
          <span>Don&apos;t have an account? </span>
          <Link to="/register" className="text-[#49f264] hover:underline font-semibold">
            Create Account
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
