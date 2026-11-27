import React from 'react';
import { FileCheck, ShieldAlert, Award, AlertCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

export const TermsConditionsPage = () => {
  return (
    <div className="min-h-screen bg-black text-white pt-28 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-3 block">
            Legal Agreement
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight uppercase mb-4">
            Terms & <span className="text-[#49f264]">Conditions</span>
          </h1>
          <p className="text-gray-400 text-sm max-w-xl mx-auto">
            Last Updated: November 16, 2026 · EventSphere Global Exhibition Platform
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-[#121212] border border-white/10 rounded-3xl p-8 sm:p-12 space-y-10 text-gray-300 text-sm leading-relaxed">
          {/* Section 1 */}
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-[#49f264]" /> 1. Acceptance of Terms
            </h2>
            <p>
              By accessing, browsing, registering for, or using the EventSphere platform, services, and associated mobile or web applications, you agree to be bound by these commercial Terms and Conditions. If you do not agree to these terms, you may not access or use our services.
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#49f264]" /> 2. Exhibitor Booth Applications & Reservations
            </h2>
            <p className="mb-3">
              Exhibitors submitting applications for exhibition booths agree to the following provisions:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-gray-400 text-xs sm:text-sm">
              <li><strong>Approval Process:</strong> Booth applications are reviewed and approved solely at the discretion of the designated event organizer.</li>
              <li><strong>Atomic Reservation:</strong> Booth coordinates are confirmed upon payment or official allocation. The platform guarantees zero double-booking through atomic constraints.</li>
              <li><strong>Cancellation Policy:</strong> Cancellations made more than 45 days prior to an exhibition start date are subject to a 20% administrative handling fee. Cancellations made within 30 days are non-refundable unless agreed in writing by the event organizer.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#49f264]" /> 3. Attendee Conduct & Gate Security
            </h2>
            <p>
              Trade attendees and visitors are granted a non-transferable digital delegate pass. All visitors agree to comply with venue safety regulations, intellectual property protection rules (prohibiting unauthorized commercial recording of proprietary prototypes), and professional code of conduct. Organizers reserve the right to revoke passes for unruly behavior.
            </p>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-[#49f264]" /> 4. Platform Availability & Intellectual Property
            </h2>
            <p>
              EventSphere strives for 99.9% platform availability. All logos, design elements, animations, and proprietary booking engines are the intellectual property of EventSphere Global Inc. Users retain complete ownership of company logos, brochures, and uploaded trade products.
            </p>
          </section>

          {/* Section 5 */}
          <section className="pt-6 border-t border-white/10">
            <h2 className="text-xl font-bold text-white mb-2">5. Governing Law & Dispute Resolution</h2>
            <p className="text-xs text-gray-400">
              These terms shall be governed by and construed in accordance with the laws of the State of New York, without regard to its conflict of law provisions. Any legal disputes arising from exhibition participation shall be handled through binding commercial arbitration in New York, NY.
            </p>
          </section>
        </div>

        <div className="mt-12 text-center">
          <Link to="/">
            <Button variant="outline" size="sm">
              Return to Homepage
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TermsConditionsPage;
