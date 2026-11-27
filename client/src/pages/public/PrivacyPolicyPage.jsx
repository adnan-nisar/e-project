import React from 'react';
import { Shield, Lock, Eye, FileText, CheckCircle, Database } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

export const PrivacyPolicyPage = () => {
  return (
    <div className="min-h-screen bg-black text-white pt-28 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-3 block">
            Compliance & Data Protection
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight uppercase mb-4">
            Privacy <span className="text-[#49f264]">Policy</span>
          </h1>
          <p className="text-gray-400 text-sm max-w-xl mx-auto">
            Effective Date: November 16, 2026 · EventSphere Global Inc.
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-[#121212] border border-white/10 rounded-3xl p-8 sm:p-12 space-y-10 text-gray-300 text-sm leading-relaxed">
          {/* Section 1 */}
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#49f264]" /> 1. Commitment to Privacy & GDPR Compliance
            </h2>
            <p>
              At EventSphere ("we", "our", or "us"), we are committed to safeguarding the personal and corporate data of all expo organizers, exhibitors, and attending trade delegates. This Privacy Policy outlines our transparent data handling practices under the European Union General Data Protection Regulation (GDPR), California Consumer Privacy Act (CCPA), and international privacy standards.
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <Database className="w-5 h-5 text-[#49f264]" /> 2. Information We Collect
            </h2>
            <p className="mb-3">
              We collect information that you explicitly provide to deliver seamless exhibition management and digital pass issuance:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-gray-400 text-xs sm:text-sm">
              <li><strong>Account Credentials:</strong> Name, business email, hashed password, role (Organizer, Exhibitor, Attendee).</li>
              <li><strong>Exhibitor & Enterprise Data:</strong> Company name, registration numbers, industry, products, staff delegates, and booth coordinates.</li>
              <li><strong>Digital Badges & Check-Ins:</strong> Encrypted QR delegate pass tokens, physical entrance timestamps, and verified booth interaction scans.</li>
              <li><strong>Technical Metadata:</strong> IP address, device telemetry, browser type, and secure session cookie identifiers.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#49f264]" /> 3. How We Protect Your Data
            </h2>
            <p>
              All data transmitted to and from the EventSphere network is encrypted using TLS 1.3 encryption. Passwords are cryptographically hashed using salt-hashed bcrypt (work factor 10+). Session tokens are stored strictly in HTTP-only, secure, SameSite cookies to mitigate cross-site scripting (XSS) and CSRF attacks.
            </p>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#49f264]" /> 4. Your Rights Under GDPR & CCPA
            </h2>
            <p className="mb-3">
              EventSphere provides built-in self-service controls located in your Account Settings:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
              <div className="p-4 rounded-2xl bg-[#181818] border border-white/10">
                <strong className="text-white block text-sm mb-1">Right to Data Portability</strong>
                <p className="text-xs text-gray-400">
                  Export all your account profile records, registrations, applications, and bookmarks in a standard machine-readable JSON format at any time.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#181818] border border-white/10">
                <strong className="text-white block text-sm mb-1">Right to Erasure ("Be Forgotten")</strong>
                <p className="text-xs text-gray-400">
                  Submit an instant data erasure request that permanently anonymizes all your identifiable records, passes, and submitted details.
                </p>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#49f264]" /> 5. Data Retention & Third Parties
            </h2>
            <p>
              We do not sell, rent, or monetize your personal information to third-party data brokers. Contact information is only shared between delegates and exhibiting brands with explicit permission (such as mutual appointment confirmations or voluntary digital badge scans on the expo floor).
            </p>
          </section>

          {/* Section 6 */}
          <section className="pt-6 border-t border-white/10">
            <h2 className="text-xl font-bold text-white mb-2">6. Privacy Inquiries & Data Officer</h2>
            <p className="text-xs text-gray-400">
              For legal inquiries or direct requests regarding personal data processing, please contact our Data Protection Officer at: <span className="text-[#49f264]">privacy@eventsphere.io</span> or via our <Link to="/contact" className="underline hover:text-white">Contact Support Desk</Link>.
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

export default PrivacyPolicyPage;
