import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, CheckCircle2, Clock } from 'lucide-react';
import { contactSchema } from '../../utils/validators';
import { feedbackService } from '../../services/feedbackService';
import InputField from '../../components/forms/InputField';
import TextareaField from '../../components/forms/TextareaField';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';

export const ContactPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await feedbackService.submitContact({
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
      });
      setIsSubmitted(true);
      toast.success('Your message has been sent. Our team will respond shortly.');
      reset();
    } catch (err) {
      toast.error(err?.message || 'Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white pt-28 pb-24 selection:bg-[#49f264] selection:text-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl mb-14"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-3">
            Contact Us
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-4">
            Get in Touch
          </h1>
          <p className="text-sm sm:text-base text-[#A0A0A0] leading-relaxed">
            Questions about hosting an exhibition, reserving exhibitor booths, or platform support? Send us a message and our team will follow up.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Info Block */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-8 rounded-2xl bg-[#121212] border border-white/[0.08]">
              <h2 className="text-lg font-bold text-white mb-6">Contact Information</h2>
              <div className="space-y-6 text-sm">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#181818] border border-white/[0.08] flex items-center justify-center text-[#49f264] flex-shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white mb-1">Headquarters</p>
                    <p className="text-[#A0A0A0] text-xs leading-relaxed">
                      One Innovation Tower, Suite 400<br />
                      New York, NY 10005, United States
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#181818] border border-white/[0.08] flex items-center justify-center text-[#49f264] flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white mb-1">Email</p>
                    <p className="text-[#A0A0A0] text-xs">concierge@eventsphere.io</p>
                    <p className="text-[#A0A0A0] text-xs mt-0.5">support@eventsphere.io</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#181818] border border-white/[0.08] flex items-center justify-center text-[#49f264] flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white mb-1">Phone</p>
                    <p className="text-[#A0A0A0] text-xs">+1 (800) 555-3976</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#181818] border border-white/[0.08] flex items-center justify-center text-[#49f264] flex-shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white mb-1">Support Hours</p>
                    <p className="text-[#A0A0A0] text-xs">Monday – Friday, 9:00 AM – 6:00 PM EST</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-[#121212] border border-white/[0.08] rounded-2xl p-8 sm:p-10">
            {isSubmitted ? (
              <div className="py-12 text-center">
                <div className="w-14 h-14 rounded-full bg-[#181818] border border-[#49f264]/40 text-[#49f264] flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Message Sent</h2>
                <p className="text-[#A0A0A0] text-sm max-w-sm mx-auto mb-6">
                  Thank you for reaching out. An EventSphere coordinator will review your message and get back to you.
                </p>
                <Button variant="secondary" size="sm" onClick={() => setIsSubmitted(false)}>
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <InputField
                    label="Full Name"
                    placeholder="Jane Doe"
                    required
                    {...register('name')}
                    error={errors.name?.message}
                  />
                  <InputField
                    label="Email Address"
                    type="email"
                    placeholder="jane@company.com"
                    required
                    {...register('email')}
                    error={errors.email?.message}
                  />
                </div>

                <InputField
                  label="Subject"
                  placeholder="e.g. Hosting an Industry Exhibition"
                  required
                  {...register('subject')}
                  error={errors.subject?.message}
                />

                <TextareaField
                  label="Message"
                  rows={5}
                  placeholder="Tell us about your event, timeline, or question..."
                  required
                  {...register('message')}
                  error={errors.message?.message}
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity disabled:opacity-50"
                >
                  <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
