import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Target, Zap, Globe2, ShieldCheck, ArrowRight } from 'lucide-react';
import AnimatedCounter from '../../components/common/AnimatedCounter';
import { expoService } from '../../services/expoService';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const TEAM_VALUES = [
  {
    icon: Target,
    title: 'Precision Orchestration',
    description:
      'Every floor plan, booth assignment, and speaker schedule is structured to eliminate operational friction for organizers.',
  },
  {
    icon: Zap,
    title: 'Real-Time Synchronization',
    description:
      'Live WebSocket updates ensure exhibitors and attendees never miss a schedule change, booth confirmation, or announcement.',
  },
  {
    icon: Globe2,
    title: 'Global Accessibility',
    description:
      'Built to support international conventions across time zones, venues, and industries with unified digital access.',
  },
  {
    icon: ShieldCheck,
    title: 'Trusted Integrity',
    description:
      'Atomic booth reservation locks and role-based access controls protect organizers, exhibitors, and delegates.',
  },
];

export const AboutPage = () => {
  const [liveExpoCount, setLiveExpoCount] = useState(250);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await expoService.getAllExpos({ limit: 1 });
        const total = res?.pagination?.totalRecords;
        if (typeof total === 'number' && total > 0) {
          setLiveExpoCount(Math.max(total, 250));
        }
      } catch {
        // Keep editorial baseline
      }
    };
    fetchCount();
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white pt-20 selection:bg-[#49f264] selection:text-black">
      {/* Story & Mission Hero */}
      <section className="bg-[#000000] py-20 sm:py-28 border-b border-white/[0.08]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-4">
              About EventSphere
            </p>
            <h1 className="text-4xl sm:text-6xl font-bold text-white tracking-tight leading-[1.08] mb-6">
              The Infrastructure Behind Modern Trade Shows.
            </h1>
            <p className="text-base sm:text-xl text-[#A0A0A0] leading-relaxed max-w-3xl">
              EventSphere was founded to replace fragmented spreadsheets, manual floor maps, and disconnected attendee portals with a single high-performance platform for international exhibitions.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Company Story & Mission Statement */}
      <section className="bg-[#0A0A0A] py-20 sm:py-24 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeInUp}
              className="lg:col-span-6 space-y-6"
            >
              <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                Our Story
              </h2>
              <p className="text-sm sm:text-base text-[#A0A0A0] leading-relaxed">
                Running an international expo requires coordinating hundreds of exhibitors, thousands of delegates, complex hall layouts, and multi-track speaker schedules simultaneously. Too often, organizers are forced to stitch together legacy tools that fail under live event pressure.
              </p>
              <p className="text-sm sm:text-base text-[#A0A0A0] leading-relaxed">
                We built EventSphere from the ground up to unify every stakeholder—giving organizers complete command over their venues, exhibitors a clear path from application to booth selection, and attendees a seamless digital experience.
              </p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeInUp}
              className="lg:col-span-6 p-8 sm:p-10 rounded-2xl bg-[#121212] border border-white/[0.08]"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-4">
                Our Mission
              </p>
              <blockquote className="text-xl sm:text-2xl font-semibold text-white leading-snug">
                &ldquo;To empower event organizers, exhibitors, and attendees worldwide with real-time digital infrastructure that turns every trade show into measurable opportunity.&rdquo;
              </blockquote>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Platform Statistics */}
      <section className="bg-[#000000] py-20 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12">
            <div>
              <AnimatedCounter
                targetValue={liveExpoCount}
                suffix="+"
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white"
              />
              <p className="text-sm text-[#A0A0A0] mt-1">Expos Hosted</p>
            </div>
            <div>
              <AnimatedCounter
                targetValue={12000}
                suffix="+"
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white"
              />
              <p className="text-sm text-[#A0A0A0] mt-1">Exhibitors</p>
            </div>
            <div>
              <AnimatedCounter
                targetValue={500000}
                suffix="+"
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white"
              />
              <p className="text-sm text-[#A0A0A0] mt-1">Attendees</p>
            </div>
            <div>
              <AnimatedCounter
                targetValue={48}
                suffix=""
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white"
              />
              <p className="text-sm text-[#A0A0A0] mt-1">Countries</p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Values (4 Pillars) */}
      <section className="bg-[#0A0A0A] py-24 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeInUp}
            className="max-w-2xl mb-14"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-3">
              Core Principles
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              What Guides Our Platform
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEAM_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <motion.div
                  key={val.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={fadeInUp}
                  className="p-7 rounded-2xl bg-[#121212] border border-white/[0.08]"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#181818] border border-white/[0.08] flex items-center justify-center text-[#49f264] mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{val.title}</h3>
                  <p className="text-sm text-[#A0A0A0] leading-relaxed">{val.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-[#000000] py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight mb-4">
            Ready to Orchestrate Your Next Expo?
          </h2>
          <p className="text-sm sm:text-base text-[#A0A0A0] max-w-xl mx-auto mb-8">
            Explore upcoming exhibitions or create an organizer account to launch your event today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-semibold text-white border border-white/30 hover:border-white hover:bg-white/5 transition-colors"
            >
              <span>Contact Our Team</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
