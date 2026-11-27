import React, { useState, useEffect } from 'react';
import { Search, Building2, Filter, ExternalLink, ArrowRight } from 'lucide-react';
import { exhibitorService } from '../../services/exhibitorService';
import { ExhibitorCard } from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';
import useDebounce from '../../hooks/useDebounce';

const SAMPLE_EXHIBITORS = [
  {
    _id: 'ex-1',
    companyName: 'Aether Robotics & Automation',
    industry: 'Robotics & Hardware',
    boothNumber: 'Hall 3 — Booth A12',
    description: 'Developing high-payload autonomous mobile rovers and modular warehouse fulfillment systems for next-gen logistics.',
    logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
  },
  {
    _id: 'ex-2',
    companyName: 'Quantum BioLabs Technologies',
    industry: 'Healthcare & Precision Medicine',
    boothNumber: 'Hall 1 — Booth C04',
    description: 'Pioneering ultra-rapid genomic sequencing diagnostic arrays and automated clinical bio-banking equipment.',
    logo: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=200&auto=format&fit=crop&q=80',
  },
  {
    _id: 'ex-3',
    companyName: 'HyperDrive Dynamics',
    industry: 'Automotive & EV Energy',
    boothNumber: 'Hall 5 — Pavilion 2',
    description: 'Next-generation solid-state battery manufacturing providing extreme energy density, thermal safety, and fast charging.',
    logo: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=200&auto=format&fit=crop&q=80',
  },
  {
    _id: 'ex-4',
    companyName: 'CyberSentinels Infrastructure',
    industry: 'Cybersecurity & Cloud',
    boothNumber: 'Hall 2 — Booth B18',
    description: 'Architecting zero-trust perimeter defenses and quantum-resistant secure channels for global banking networks.',
    logo: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=200&auto=format&fit=crop&q=80',
  },
  {
    _id: 'ex-5',
    companyName: 'TerraGreen Modular Systems',
    industry: 'Sustainable Construction',
    boothNumber: 'Hall 4 — Booth D08',
    description: 'Carbon-negative engineered timber building kits and modular architectural shells built for rapid green urbanization.',
    logo: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=200&auto=format&fit=crop&q=80',
  },
  {
    _id: 'ex-6',
    companyName: 'Vortex Quantum Compute',
    industry: 'Supercomputing',
    boothNumber: 'Hall 3 — Booth E22',
    description: 'Room-temperature optical quantum processors optimized for algorithmic molecular modeling and chemical synthesis.',
    logo: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=200&auto=format&fit=crop&q=80',
  },
];

export const ExhibitorsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [exhibitors, setExhibitors] = useState(SAMPLE_EXHIBITORS);
  const [isLoading, setIsLoading] = useState(false);
  const debouncedSearch = useDebounce(searchTerm, 350);

  useEffect(() => {
    const fetchExhibitors = async () => {
      setIsLoading(true);
      try {
        const res = await exhibitorService.getAllExhibitors({
          search: debouncedSearch,
          industry: selectedIndustry,
        });
        const list = res?.data?.exhibitors || res?.data || res || [];
        if (Array.isArray(list) && list.length > 0) {
          setExhibitors(list);
        } else {
          // fallback filter
          let filtered = SAMPLE_EXHIBITORS;
          if (debouncedSearch) {
            filtered = filtered.filter((ex) =>
              ex.companyName.toLowerCase().includes(debouncedSearch.toLowerCase())
            );
          }
          if (selectedIndustry) {
            filtered = filtered.filter((ex) => ex.industry.includes(selectedIndustry));
          }
          setExhibitors(filtered);
        }
      } catch {
        setExhibitors(SAMPLE_EXHIBITORS);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExhibitors();
  }, [debouncedSearch, selectedIndustry]);

  return (
    <div className="min-h-screen bg-black text-white pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto mb-12">
        <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-2 block">
          Enterprise Directory
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
          Featured Exhibitors & Innovators
        </h1>
        <p className="text-gray-400 mt-2 text-base max-w-2xl">
          Browse verified exhibitors, discover groundbreaking enterprise products, and connect with
          decision-makers on the exhibition floor.
        </p>
      </div>

      {/* Search & Filter Header */}
      <div className="max-w-7xl mx-auto mb-10 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#121212] border border-white/10 rounded-3xl p-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search company or technology..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#181818] text-white text-xs pl-11 pr-4 py-3 rounded-2xl border border-white/10 outline-none focus:border-[#49f264]"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="w-full sm:w-60 bg-[#181818] text-white text-xs px-4 py-3 rounded-2xl border border-white/10 outline-none focus:border-[#49f264]"
          >
            <option value="">All Industries</option>
            <option value="Robotics">Robotics & Automation</option>
            <option value="Healthcare">Healthcare & Bio</option>
            <option value="Automotive">Automotive & EV</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Construction">Construction</option>
            <option value="Quantum">Quantum</option>
          </select>
        </div>
      </div>

      {/* Exhibitor Cards Grid */}
      <div className="max-w-7xl mx-auto">
        {isLoading ? (
          <div className="py-24 flex justify-center">
            <LoadingSpinner size="lg" text="Searching exhibitors..." />
          </div>
        ) : exhibitors.length === 0 ? (
          <div className="py-24 text-center rounded-3xl bg-[#121212] border border-white/10 p-8">
            <p className="text-xl font-bold text-white mb-2">No exhibitors found</p>
            <p className="text-gray-400 text-sm max-w-sm mx-auto mb-6">
              Try modifying your search criteria or resetting filters.
            </p>
            <Button variant="secondary" size="sm" onClick={() => { setSearchTerm(''); setSelectedIndustry(''); }}>
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exhibitors.map((ex) => (
              <ExhibitorCard key={ex._id} exhibitor={ex} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExhibitorsPage;
