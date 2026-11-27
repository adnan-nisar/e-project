import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  MapPin,
  Layers,
  Bell,
  ClipboardCheck,
  Clock,
  BarChart3,
  MessageSquare,
  Compass,
  Building2,
  Users,
} from 'lucide-react';
import AnimatedCounter from '../../components/common/AnimatedCounter';
import { expoService } from '../../services/expoService';
import { formatDate } from '../../utils/formatters';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1920&auto=format&fit=crop&q=85';

const CATEGORIES = [
  'Technology',
  'Healthcare',
  'Automotive',
  'Education',
  'Fashion',
  'Food & Agriculture',
  'Construction',
  'Business & Finance',
  'Renewable Energy',
  'Gaming',
];

const HOW_IT_WORKS = [
  {
    role: 'Organizers',
    icon: Layers,
    steps: [
      'Create your exhibition profile, set event dates, and define hall capacity.',
      'Build an interactive booth floor plan and review incoming exhibitor applications.',
      'Publish the keynote schedule, monitor registrations, and broadcast live updates.',
    ],
  },
  {
    role: 'Exhibitors',
    icon: Building2,
    steps: [
      'Register your company profile and apply to upcoming exhibitions in your industry.',
      'Select an available booth directly from the hall floor plan once approved.',
      'Showcase your products, assign booth staff, and connect with attending buyers.',
    ],
  },
  {
    role: 'Attendees',
    icon: Users,
    steps: [
      'Discover global trade shows by category, city, or date and register in seconds.',
      'Explore the exhibitor directory and locate booths on the interactive floor map.',
      'Build your personal agenda by registering for and bookmarking keynote sessions.',
    ],
  },
];

const FEATURES = [
  {
    icon: Layers,
    title: 'Floor Plan Builder',
    description:
      'Generate structured exhibition hall grids with configurable booth sizes and dimensions. Prevent double-booking with atomic status updates across available, reserved, and occupied spaces.',
  },
  {
    icon: Bell,
    title: 'Real-Time Notifications',
    description:
      'Deliver instant schedule changes, application approvals, and booth assignments over WebSockets. Keep organizers, exhibitors, and attendees synchronized throughout the live event.',
  },
  {
    icon: ClipboardCheck,
    title: 'Exhibitor Applications',
    description:
      'Streamline exhibitor onboarding with structured company submissions and organizer review queues. Approved exhibitors can immediately proceed to booth selection.',
  },
  {
    icon: Clock,
    title: 'Session Management',
    description:
      'Publish multi-track keynote schedules with speaker details, room locations, and seat capacities. Attendees can register for sessions and bookmark talks to their personal agenda.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description:
      'Track 30-day registration trends, booth occupancy rates, and expo performance in one view. Make data-backed decisions before, during, and after your exhibition.',
  },
  {
    icon: MessageSquare,
    title: 'Messaging System',
    description:
      'Enable direct communication between organizers, exhibitors, and attendees without leaving the platform. Coordinate logistics, booth requests, and B2B meetings effortlessly.',
  },
];

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

export const HomePage = () => {
  const [expos, setExpos] = useState([]);
  const [isLoadingExpos, setIsLoadingExpos] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchFeatured = async () => {
      setIsLoadingExpos(true);
      try {
        const res = await expoService.getFeaturedExpos(6);
        const list = res?.data?.expos || res?.data || [];
        if (Array.isArray(list) && list.length > 0) {
          if (isMounted) setExpos(list.slice(0, 6));
          return;
        }
        // Fallback to published newest expos
        const fallbackRes = await expoService.getAllExpos({
          status: 'published',
          sort: 'newest',
          limit: 6,
        });
        const fallbackList = fallbackRes?.data?.expos || fallbackRes?.data || [];
        if (isMounted) {
          setExpos(Array.isArray(fallbackList) ? fallbackList.slice(0, 6) : []);
        }
      } catch {
        try {
          const fallbackRes = await expoService.getAllExpos({
            status: 'published',
            sort: 'newest',
            limit: 6,
          });
          const fallbackList = fallbackRes?.data?.expos || fallbackRes?.data || [];
          if (isMounted) {
            setExpos(Array.isArray(fallbackList) ? fallbackList.slice(0, 6) : []);
          }
        } catch {
          if (isMounted) setExpos([]);
        }
      } finally {
        if (isMounted) setIsLoadingExpos(false);
      }
    };

    fetchFeatured();
    return () => {
      isMounted = false;
    };
  }, []);

  const getExpoCity = (expo) => {
    if (typeof expo.venue === 'string') return expo.venue;
    if (expo.venue?.city) {
      return expo.venue.country ? `${expo.venue.city}, ${expo.venue.country}` : expo.venue.city;
    }
    return expo.city || 'Global Venue';
  };

  return (
    <div className="bg-[#0A0A0A] text-white selection:bg-[#49f264] selection:text-black">
      {/* SECTION A — HERO */}
      <section className="relative min-h-screen w-full flex items-center bg-[#000000] overflow-hidden pt-20">
        <img
          src={HERO_IMAGE}
          alt="International trade show floor"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-black/55" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-6">
              EventSphere Platform
            </p>
            <h1 className="text-4xl sm:text-6xl lg:text-[4.25rem] font-bold text-white tracking-tight leading-[1.06]">
              The World&apos;s Premier Expo Management Platform
            </h1>
            <p className="mt-6 text-base sm:text-xl text-[#A0A0A0] font-normal max-w-2xl leading-relaxed">
              Connect exhibitors, engage attendees, and orchestrate world-class trade shows — all in one place.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity"
              >
                <span>Explore Expos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white border border-white/40 hover:border-white hover:bg-white/5 transition-colors"
              >
                <span>Host Your Expo</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION B — STATS BAR */}
      <section className="bg-[#0A0A0A] border-y border-white/[0.08] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12"
          >
            <motion.div variants={fadeInUp} className="space-y-1">
              <AnimatedCounter
                targetValue={250}
                suffix="+"
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight"
              />
              <p className="text-sm text-[#A0A0A0] font-normal">Expos Hosted</p>
            </motion.div>

            <motion.div variants={fadeInUp} className="space-y-1">
              <AnimatedCounter
                targetValue={12000}
                suffix="+"
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight"
              />
              <p className="text-sm text-[#A0A0A0] font-normal">Exhibitors</p>
            </motion.div>

            <motion.div variants={fadeInUp} className="space-y-1">
              <AnimatedCounter
                targetValue={500000}
                suffix="+"
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight"
              />
              <p className="text-sm text-[#A0A0A0] font-normal">Attendees</p>
            </motion.div>

            <motion.div variants={fadeInUp} className="space-y-1">
              <AnimatedCounter
                targetValue={48}
                suffix=""
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight"
              />
              <p className="text-sm text-[#A0A0A0] font-normal">Countries</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* SECTION C — FEATURED EXPOS */}
      <section className="bg-[#0A0A0A] py-24 sm:py-28 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={fadeInUp}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-3">
                Featured Directory
              </p>
              <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
                Upcoming Exhibitions
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#49f264] transition-colors"
            >
              <span>View all exhibitions</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          {isLoadingExpos ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(3)].map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#121212] border border-white/[0.08] overflow-hidden animate-pulse"
                >
                  <div className="h-52 bg-[#181818]" />
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-[#181818] rounded w-1/3" />
                    <div className="h-6 bg-[#181818] rounded w-3/4" />
                    <div className="h-4 bg-[#181818] rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : expos.length === 0 ? (
            <div className="rounded-2xl bg-[#121212] border border-white/[0.08] p-12 text-center">
              <Compass className="w-10 h-10 text-[#666666] mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                No Upcoming Exhibitions Yet
              </h3>
              <p className="text-sm text-[#A0A0A0] max-w-md mx-auto mb-6">
                New trade shows and industry conventions are published regularly. Explore the full directory or launch your own event.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/explore"
                  className="px-6 py-2.5 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e]"
                >
                  Browse Directory
                </Link>
                <Link
                  to="/register"
                  className="px-6 py-2.5 rounded-full text-sm font-medium text-white border border-white/[0.08] bg-[#181818] hover:border-white/30"
                >
                  Host an Expo
                </Link>
              </div>
            </div>
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {expos.map((expo) => {
                const detailPath = `/explore/${expo.slug || expo._id}`;
                const coverImg =
                  expo.coverImage ||
                  'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900&auto=format&fit=crop&q=80';

                return (
                  <motion.article
                    key={expo._id}
                    variants={fadeInUp}
                    className="group rounded-2xl bg-[#121212] border border-white/[0.08] hover:border-white/20 overflow-hidden flex flex-col justify-between transition-colors"
                  >
                    <div>
                      <div className="relative h-52 w-full overflow-hidden bg-[#181818]">
                        <img
                          src={coverImg}
                          alt={expo.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold bg-[#000000] text-[#49f264] border border-white/[0.08]">
                          {expo.category || 'Exhibition'}
                        </span>
                      </div>

                      <div className="p-6">
                        <h3 className="text-xl font-semibold text-white tracking-tight mb-3 line-clamp-1 group-hover:text-[#49f264] transition-colors">
                          {expo.title}
                        </h3>
                        <div className="space-y-2 text-sm text-[#A0A0A0]">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-[#666666] flex-shrink-0" />
                            <span>
                              {formatDate(expo.startDate)}
                              {expo.endDate ? ` – ${formatDate(expo.endDate)}` : ''}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-[#666666] flex-shrink-0" />
                            <span className="truncate">{getExpoCity(expo)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-4 border-t border-white/[0.08]">
                      <Link
                        to={detailPath}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#49f264] hover:underline"
                      >
                        <span>View Details</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* SECTION D — CATEGORIES */}
      <section className="bg-[#000000] py-20 sm:py-24 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeInUp}
            className="mb-10"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-3">
              Browse by Industry
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Explore Sectors
            </h2>
          </motion.div>

          <div className="flex flex-wrap gap-3">
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                to={`/explore?category=${encodeURIComponent(category)}`}
                className="px-5 py-2.5 rounded-full text-sm font-medium text-[#A0A0A0] bg-[#121212] border border-white/[0.08] hover:border-[#49f264] hover:text-[#49f264] transition-colors"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION E — HOW IT WORKS */}
      <section className="bg-[#0A0A0A] py-24 sm:py-28 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeInUp}
            className="max-w-2xl mb-16"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-3">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Built for Every Role on the Floor
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16"
          >
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.role}
                  variants={fadeInUp}
                  className="pt-8 border-t border-white/[0.08]"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <Icon className="w-5 h-5 text-[#49f264]" />
                    <h3 className="text-2xl font-bold text-white tracking-tight">
                      {item.role}
                    </h3>
                  </div>

                  <ol className="space-y-5">
                    {item.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-4">
                        <span className="text-xs font-semibold text-[#49f264] pt-1 font-mono">
                          0{idx + 1}
                        </span>
                        <p className="text-sm text-[#A0A0A0] leading-relaxed">{step}</p>
                      </li>
                    ))}
                  </ol>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* SECTION F — FEATURES */}
      <section className="bg-[#000000] py-24 sm:py-28 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeInUp}
            className="max-w-2xl mb-16"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-3">
              Platform Capabilities
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Everything Required to Run Modern Trade Shows
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  variants={fadeInUp}
                  className="p-8 rounded-2xl bg-[#121212] border border-white/[0.08]"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#181818] border border-white/[0.08] flex items-center justify-center text-[#49f264] mb-6">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-3 tracking-tight">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-[#A0A0A0] leading-relaxed">
                    {feat.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* SECTION G — CTA BANNER */}
      <section className="bg-[#0A0A0A] py-24 sm:py-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
              Ready to Host Your Next Expo?
            </h2>
            <p className="mt-5 text-base sm:text-lg text-[#A0A0A0] max-w-xl mx-auto">
              Launch your exhibition space, invite exhibitors, and welcome attendees with EventSphere.
            </p>
            <div className="mt-10">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-9 py-4 rounded-full text-sm sm:text-base font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
