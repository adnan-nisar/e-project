import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { resetPasswordSchema } from '../../utils/validators';
import { authService } from '../../services/authService';
import InputField from '../../components/forms/InputField';
import Logo from '../../components/common/Logo';
import toast from 'react-hot-toast';

export const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (values) => {
    setErrorMsg('');
    try {
      await authService.resetPassword(token, { password: values.password });
      setIsSuccess(true);
      toast.success('Password updated successfully!');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setErrorMsg(err.message || 'Invalid or expired reset token. Please request a new link.');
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
            <h1 className="text-xl font-bold text-white mb-2">Password Updated</h1>
            <p className="text-sm text-[#A0A0A0] mb-6 leading-relaxed">
              Your password has been securely reset. Redirecting you to sign in...
            </p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center w-full py-3 px-6 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e]"
            >
              Sign In Now
            </Link>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">Set New Password</h1>
            <p className="text-sm text-[#A0A0A0] mb-6">
              Enter your new password below to regain access to your account.
            </p>

            {errorMsg && (
              <p className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
                {errorMsg}
              </p>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <InputField
                label="New Password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
                required
                {...register('password')}
                error={errors.password?.message}
              />

              <InputField
                label="Confirm New Password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
                required
                {...register('confirmPassword')}
                error={errors.confirmPassword?.message}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Updating...' : 'Update Password'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ResetPasswordPage;
