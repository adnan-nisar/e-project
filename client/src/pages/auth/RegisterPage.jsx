import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Building2, Ticket, Layers, ArrowRight } from 'lucide-react';
import { registerSchema } from '../../utils/validators';
import { useAuth } from '../../context/AuthContext';
import InputField from '../../components/forms/InputField';
import Logo from '../../components/common/Logo';
import toast from 'react-hot-toast';

const ROLE_OPTIONS = [
  { id: 'attendee', label: 'Attendee', icon: Ticket },
  { id: 'exhibitor', label: 'Exhibitor', icon: Building2 },
  { id: 'organizer', label: 'Organizer', icon: Layers },
];

export const RegisterPage = () => {
  const [authError, setAuthError] = useState('');
  const { register: registerAuth } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      role: 'attendee',
      password: '',
      confirmPassword: '',
      agreeTerms: false,
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values) => {
    setAuthError('');
    const res = await registerAuth({
      name: values.name,
      email: values.email,
      role: values.role,
      password: values.password,
    });

    if (res.success && res.user) {
      toast.success('Account created! Welcome to EventSphere.');
      if (res.user.role === 'organizer') {
        navigate('/organizer/dashboard', { replace: true });
      } else if (res.user.role === 'exhibitor') {
        navigate('/exhibitor/dashboard', { replace: true });
      } else {
        navigate('/attendee/dashboard', { replace: true });
      }
    } else {
      setAuthError(res.message || 'Registration failed. Email may already be in use.');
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
        className="max-w-lg w-full bg-[#121212] border border-white/[0.08] rounded-2xl p-8 sm:p-10"
      >
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white tracking-tight">Create Account</h1>
          <p className="text-sm text-[#A0A0A0] mt-1">
            Select your role and enter your details to get started.
          </p>
        </div>

        {authError && (
          <div className="p-3.5 mb-6 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {/* Role Selector Pills (Organizer, Exhibitor, Attendee — NOT Admin) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
              I am joining as
            </label>
            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Account role">
              {ROLE_OPTIONS.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setValue('role', role.id, { shouldValidate: true })}
                    className={`py-3 px-3 rounded-xl border text-center transition-colors flex flex-col items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#181818] border-[#49f264] text-[#49f264]'
                        : 'bg-[#181818] border-white/[0.08] text-[#A0A0A0] hover:text-white hover:border-white/25'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs font-semibold">{role.label}</span>
                  </button>
                );
              })}
            </div>
            {errors.role && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.role.message}</p>
            )}
          </div>

          <InputField
            label="Full Name"
            placeholder="Jane Doe"
            leftIcon={<User className="w-4 h-4" />}
            required
            {...register('name')}
            error={errors.name?.message}
          />

          <InputField
            label="Email Address"
            type="email"
            placeholder="jane@company.com"
            leftIcon={<Mail className="w-4 h-4" />}
            required
            {...register('email')}
            error={errors.email?.message}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              required
              {...register('password')}
              error={errors.password?.message}
            />

            <InputField
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              required
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />
          </div>

          <div>
            <label className="flex items-start gap-2.5 text-xs text-[#A0A0A0] cursor-pointer">
              <input
                type="checkbox"
                {...register('agreeTerms')}
                className="mt-0.5 rounded bg-[#181818] border-white/20 text-[#49f264] focus:ring-[#49f264]"
              />
              <span>
                I agree to the{' '}
                <Link to="/terms" className="text-[#49f264] hover:underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-[#49f264] hover:underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.agreeTerms && (
              <p className="text-xs text-rose-400 mt-1">{errors.agreeTerms.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/[0.08] text-center text-xs text-[#A0A0A0]">
          <span>Already have an account? </span>
          <Link to="/login" className="text-[#49f264] hover:underline font-semibold">
            Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
