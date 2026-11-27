const mongoose = require('mongoose');
const Expo = require('../models/Expo');
const User = require('../models/User');
const { EXPO_STATUS } = require('../config/constants');

const seedExploreExpos = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventsphere';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoURI);
    }

    const organizer = await User.findOne({ role: 'organizer' });
    if (!organizer) {
      console.error('No organizer found in DB to attach expos to.');
      process.exit(1);
    }

    const organizerId = organizer._id;

    const exposToSeed = [
      {
        title: 'Karachi IT & Digital Pakistan Innovation Expo',
        slug: 'karachi-it-digital-pakistan-expo-2027',
        description: 'The benchmark technology symposium in South Asia convening 12,000+ tech founders, artificial intelligence developers, software engineers, and venture capital investors.',
        shortDescription: 'South Asia’s premier software, cloud computing & AI innovation showcase.',
        category: 'Technology',
        coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2027-02-10T09:00:00Z'),
        endDate: new Date('2027-02-13T18:00:00Z'),
        registrationDeadline: new Date('2027-02-05T23:59:59Z'),
        venue: {
          name: 'Karachi Expo Centre, Main Hall 1-3',
          address: 'Main University Road, Gulshan-e-Iqbal',
          city: 'Karachi',
          country: 'Pakistan',
          coordinates: { lat: 24.8934, lng: 67.0877 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 80,
        maxAttendees: 15000,
        tags: ['Technology', 'Software', 'AI', 'Cloud', 'Karachi', 'Pakistan'],
        isFeatured: true,
        registrationFee: 0,
        stats: { exhibitorCount: 42, attendeeCount: 6200, boothCount: 80, occupiedBooths: 42 }
      },
      {
        title: 'Global Tech Nexus 2027',
        slug: 'global-tech-nexus-2027',
        description: 'The premier international assembly showcasing transformative artificial intelligence, humanoid robotics, quantum breakthroughs, and cloud infrastructure revolutionizing global enterprise operations.',
        shortDescription: 'World’s flagship enterprise tech & artificial intelligence summit.',
        category: 'Technology',
        coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2026-11-29T09:00:00Z'),
        endDate: new Date('2026-12-02T18:00:00Z'),
        registrationDeadline: new Date('2026-11-25T23:59:59Z'),
        venue: {
          name: 'Moscone Center, South Hall',
          address: '747 Howard St',
          city: 'San Francisco',
          country: 'United States',
          coordinates: { lat: 37.7841, lng: -122.4014 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 60,
        maxAttendees: 18000,
        tags: ['Technology', 'AI', 'Silicon Valley', 'Quantum'],
        isFeatured: true,
        registrationFee: 0,
        stats: { exhibitorCount: 35, attendeeCount: 9400, boothCount: 60, occupiedBooths: 35 }
      },
      {
        title: 'BioMed & Healthcare Horizons 2027',
        slug: 'biomed-healthcare-horizons-2027',
        description: 'Showcasing the vanguard of digital therapeutics, clinical AI diagnostics, surgical robotics, and next-generation gene therapies reshaping modern medicine.',
        shortDescription: 'Global stage for biomedical innovators and life sciences pioneers.',
        category: 'Healthcare',
        coverImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2026-12-30T09:00:00Z'),
        endDate: new Date('2027-01-02T18:00:00Z'),
        registrationDeadline: new Date('2026-12-25T23:59:59Z'),
        venue: {
          name: 'ExCeL London Convention Centre',
          address: 'Royal Victoria Dock, 1 Western Gateway',
          city: 'London',
          country: 'United Kingdom',
          coordinates: { lat: 51.5074, lng: 0.0298 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 50,
        maxAttendees: 8000,
        tags: ['Healthcare', 'MedTech', 'Genomics', 'Robotics'],
        isFeatured: true,
        registrationFee: 0,
        stats: { exhibitorCount: 28, attendeeCount: 4100, boothCount: 50, occupiedBooths: 28 }
      },
      {
        title: 'World Clean Energy & EcoGrid Summit',
        slug: 'world-clean-energy-ecogrid-summit',
        description: 'Connecting over 4,000 renewable energy executives, solar grid engineers, battery innovators, and global environmental policymakers paving the highway toward carbon neutrality.',
        shortDescription: 'The defining renewable energy, hydrogen and solar infrastructure expo.',
        category: 'Renewable Energy',
        coverImage: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2026-12-15T09:00:00Z'),
        endDate: new Date('2026-12-18T18:00:00Z'),
        registrationDeadline: new Date('2026-12-10T23:59:59Z'),
        venue: {
          name: 'Bella Center Copenhagen',
          address: 'Center Boulevard 5',
          city: 'Copenhagen',
          country: 'Denmark',
          coordinates: { lat: 55.6385, lng: 12.5786 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 50,
        maxAttendees: 5000,
        tags: ['Renewable Energy', 'CleanTech', 'Solar', 'Wind'],
        isFeatured: true,
        registrationFee: 150,
        stats: { exhibitorCount: 30, attendeeCount: 3400, boothCount: 50, occupiedBooths: 30 }
      },
      {
        title: 'NextGen EV & Autonomous Mobility Showcase',
        slug: 'nextgen-ev-autonomous-mobility-showcase',
        description: 'The international summit for electric vehicles, solid-state battery architecture, autonomous driving compute platforms, and hyper-urban air transit systems.',
        shortDescription: 'World congress for electrified transport, eVTOL flight, and autonomous robotics.',
        category: 'Automotive',
        coverImage: 'https://images.unsplash.com/photo-1558441719-8b489c63f7d1?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2027-01-20T09:00:00Z'),
        endDate: new Date('2027-01-23T18:00:00Z'),
        registrationDeadline: new Date('2027-01-15T23:59:59Z'),
        venue: {
          name: 'Messe Berlin Convention Hub',
          address: 'Messedamm 22',
          city: 'Berlin',
          country: 'Germany',
          coordinates: { lat: 52.5028, lng: 13.2778 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 70,
        maxAttendees: 22000,
        tags: ['Automotive', 'EV', 'Mobility', 'Autonomous'],
        isFeatured: true,
        registrationFee: 75,
        stats: { exhibitorCount: 45, attendeeCount: 11000, boothCount: 70, occupiedBooths: 45 }
      },
      {
        title: 'Global FinTech Horizons & Banking Summit',
        slug: 'global-fintech-horizons-banking-summit',
        description: 'Exploring sovereign digital assets, decentralized capital markets, AI algorithmic trading, and cross-border settlement rails with 500+ commercial banks and regulatory leaders.',
        shortDescription: 'The meeting ground for global financial institutions, fintech unicorns, and regulators.',
        category: 'Business & Finance',
        coverImage: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2027-03-05T09:00:00Z'),
        endDate: new Date('2027-03-08T18:00:00Z'),
        registrationDeadline: new Date('2027-02-28T23:59:59Z'),
        venue: {
          name: 'Marina Bay Sands Expo & Convention Centre',
          address: '10 Bayfront Ave',
          city: 'Singapore',
          country: 'Singapore',
          coordinates: { lat: 1.2838, lng: 103.8591 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 55,
        maxAttendees: 14000,
        tags: ['Finance', 'FinTech', 'Banking', 'Crypto'],
        isFeatured: true,
        registrationFee: 199,
        stats: { exhibitorCount: 38, attendeeCount: 7500, boothCount: 55, occupiedBooths: 38 }
      },
      {
        title: 'Paris Sustainable Fashion & Haute Couture Fair',
        slug: 'paris-sustainable-fashion-haute-couture-fair',
        description: 'Where circular bio-fabrics meet haute runway couture. Connecting 300+ fashion houses, textile innovators, and international retail buyer delegations.',
        shortDescription: 'Luxury fashion and sustainable textile exhibition in the heart of Paris.',
        category: 'Fashion',
        coverImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2027-03-18T10:00:00Z'),
        endDate: new Date('2027-03-21T19:00:00Z'),
        registrationDeadline: new Date('2027-03-10T23:59:59Z'),
        venue: {
          name: 'Grand Palais Éphémère',
          address: '2 Place Joffre',
          city: 'Paris',
          country: 'France',
          coordinates: { lat: 48.8532, lng: 2.3023 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 60,
        maxAttendees: 9500,
        tags: ['Fashion', 'Textiles', 'Luxury', 'Paris'],
        isFeatured: false,
        registrationFee: 50,
        stats: { exhibitorCount: 32, attendeeCount: 4200, boothCount: 60, occupiedBooths: 32 }
      },
      {
        title: 'AgriTech Innovation & Global Food Summit',
        slug: 'agritech-innovation-global-food-summit',
        description: 'Advancing precision agriculture, vertical farming, crop genomics, and resilient food supply logistics to nourish a growing global populace sustainably.',
        shortDescription: 'Leading international forum for modern agriculture, hydroponics, and food science.',
        category: 'Food & Agriculture',
        coverImage: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2027-04-12T09:00:00Z'),
        endDate: new Date('2027-04-15T18:00:00Z'),
        registrationDeadline: new Date('2027-04-05T23:59:59Z'),
        venue: {
          name: 'Fiera Milano Exhibition Centre',
          address: 'Strada Statale Sempione 28',
          city: 'Milan',
          country: 'Italy',
          coordinates: { lat: 45.5204, lng: 9.0766 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 45,
        maxAttendees: 7000,
        tags: ['Agriculture', 'Food', 'AgriTech', 'Sustainability'],
        isFeatured: false,
        registrationFee: 0,
        stats: { exhibitorCount: 22, attendeeCount: 2800, boothCount: 45, occupiedBooths: 22 }
      },
      {
        title: 'BuildExpo International Infra & Smart City Summit',
        slug: 'buildexpo-infra-smart-city-summit',
        description: 'Showcasing modular construction robotics, green concrete formulations, BIM technologies, and megacity urban infrastructure across 600+ exhibiting contractors.',
        shortDescription: 'Middle East’s largest infrastructure, smart architecture, and construction show.',
        category: 'Construction',
        coverImage: 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2027-04-25T09:00:00Z'),
        endDate: new Date('2027-04-28T18:00:00Z'),
        registrationDeadline: new Date('2027-04-18T23:59:59Z'),
        venue: {
          name: 'Dubai World Trade Centre',
          address: 'Sheikh Zayed Rd',
          city: 'Dubai',
          country: 'United Arab Emirates',
          coordinates: { lat: 25.2285, lng: 55.2873 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 90,
        maxAttendees: 26000,
        tags: ['Construction', 'SmartCity', 'Architecture', 'Dubai'],
        isFeatured: true,
        registrationFee: 0,
        stats: { exhibitorCount: 65, attendeeCount: 14000, boothCount: 90, occupiedBooths: 65 }
      },
      {
        title: 'World EduTech & Higher Education Forum',
        slug: 'world-edutech-higher-education-forum',
        description: 'Gathering university chancellors, learning science researchers, EdTech innovators, and policy leaders revolutionizing lifelong digital learning.',
        shortDescription: 'Global convention exploring AI in pedagogy, campus digitalization, and STEM skills.',
        category: 'Education',
        coverImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2027-05-08T09:00:00Z'),
        endDate: new Date('2027-05-10T17:00:00Z'),
        registrationDeadline: new Date('2027-05-01T23:59:59Z'),
        venue: {
          name: 'Boston Convention and Exhibition Center',
          address: '415 Summer St',
          city: 'Boston',
          country: 'United States',
          coordinates: { lat: 42.3468, lng: -71.0438 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 40,
        maxAttendees: 6500,
        tags: ['Education', 'EdTech', 'HigherEd', 'Pedagogy'],
        isFeatured: false,
        registrationFee: 0,
        stats: { exhibitorCount: 20, attendeeCount: 3100, boothCount: 40, occupiedBooths: 20 }
      },
      {
        title: 'NextGen Interactive Gaming & XR Expo',
        slug: 'nextgen-interactive-gaming-xr-expo',
        description: 'Immersive entertainment summit featuring unreal-engine breakthroughs, haptic spatial computing, cloud gaming infrastructure, and international esports invitationals.',
        shortDescription: 'Asia’s premier interactive gaming, spatial compute, and metaverse convention.',
        category: 'Gaming & Entertainment',
        coverImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
        images: ['https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80'],
        startDate: new Date('2027-05-20T10:00:00Z'),
        endDate: new Date('2027-05-24T20:00:00Z'),
        registrationDeadline: new Date('2027-05-15T23:59:59Z'),
        venue: {
          name: 'Makuhari Messe International Exhibition Hall',
          address: '2 Chome-1 Nakase, Mihama Ward',
          city: 'Tokyo',
          country: 'Japan',
          coordinates: { lat: 35.6481, lng: 140.0345 }
        },
        organizer: organizerId,
        status: EXPO_STATUS.PUBLISHED,
        maxExhibitors: 65,
        maxAttendees: 30000,
        tags: ['Gaming', 'VR', 'AR', 'Esports', 'Tokyo'],
        isFeatured: true,
        registrationFee: 35,
        stats: { exhibitorCount: 50, attendeeCount: 18000, boothCount: 65, occupiedBooths: 50 }
      }
    ];

    for (const item of exposToSeed) {
      await Expo.findOneAndUpdate(
        { slug: item.slug },
        { $set: item },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const count = await Expo.countDocuments();
    console.log(`[Seed] Successfully seeded/updated expos. Total in database: ${count}`);
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Error seeding expos:', err);
    process.exit(1);
  }
};

seedExploreExpos();
