import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import { forgotPasswordSchema } from '../../utils/validators';
import { authService } from '../../services/authService';
import InputField from '../../components/forms/InputField';
import Logo from '../../components/common/Logo';

export const ForgotPasswordPage = () => {
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await authService.forgotPassword(values);
      setIsSuccess(true);
    } catch {
      // Avoid user enumeration by showing standard confirmation
      setIsSuccess(true);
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
        {isSuccess ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 rounded-full bg-[#181818] border border-[#49f264]/40 text-[#49f264] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Check Your Email</h1>
            <p className="text-sm text-[#A0A0A0] mb-6 leading-relaxed">
              If an account matches your email address, you will receive password reset instructions shortly.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center w-full py-3 px-6 rounded-full text-sm font-semibold text-white border border-white/[0.08] bg-[#181818] hover:border-white/25 transition-colors"
            >
              Back to Sign In
            </Link>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">Forgot Password?</h1>
            <p className="text-sm text-[#A0A0A0] mb-6">
              Enter your registered email address and we&apos;ll send a secure reset link.
            </p>

            {serverError && (
              <p className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
                {serverError}
              </p>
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

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Sending...' : 'Send Reset Link'}</span>
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#A0A0A0] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPasswordPage;
