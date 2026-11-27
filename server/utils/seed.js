const dotenv = require('dotenv');
const path = require('path');
const mongoose = require('mongoose');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Exhibitor = require('../models/Exhibitor');
const Application = require('../models/Application');
const Registration = require('../models/Registration');
const Session = require('../models/Session');
const Bookmark = require('../models/Bookmark');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Feedback = require('../models/Feedback');
const Appointment = require('../models/Appointment');
const { bulkCreateBooths } = require('../controllers/boothController');
const { USER_ROLES, EXPO_STATUS, BOOTH_STATUS, APPLICATION_STATUS, REGISTRATION_STATUS } = require('../config/constants');

const seedData = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere';
    console.log(`[Seed] Connecting to MongoDB: ${mongoURI}`);
    await mongoose.connect(mongoURI);

    console.log('[Seed] Clearing existing database collections...');
    await Promise.all([
      User.deleteMany({}),
      Expo.deleteMany({}),
      Booth.deleteMany({}),
      Exhibitor.deleteMany({}),
      Application.deleteMany({}),
      Registration.deleteMany({}),
      Session.deleteMany({}),
      Bookmark.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
      Feedback.deleteMany({}),
      Appointment.deleteMany({})
    ]);

    console.log('[Seed] 1. Creating Admin User...');
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@eventsphere.com',
      password: 'Admin@123456',
      role: USER_ROLES.ADMIN,
      phone: '+1 (555) 019-2831',
      company: 'EventSphere Global HQ',
      title: 'Chief Operations Officer',
      isEmailVerified: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    });

    console.log('[Seed] 2. Creating Organizer Users...');
    const organizers = await User.create([
      {
        name: 'Elena Rostova',
        email: 'organizer.elena@eventsphere.com',
        password: 'Admin@123456',
        role: USER_ROLES.ORGANIZER,
        phone: '+1 (555) 234-5678',
        company: 'Vanguard Global Conferences',
        title: 'VP of Global Events',
        isEmailVerified: true,
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80'
      },
      {
        name: 'Marcus Sterling',
        email: 'organizer.marcus@eventsphere.com',
        password: 'Admin@123456',
        role: USER_ROLES.ORGANIZER,
        phone: '+1 (555) 345-6789',
        company: 'NextGen Expo Productions',
        title: 'Lead Exhibition Director',
        isEmailVerified: true,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'
      }
    ]);

    console.log('[Seed] 3. Creating Exhibitor Users & Full Company Profiles...');
    const exhibitorUsers = await User.create([
      {
        name: 'Sarah Chen',
        email: 'sarah.chen@novatech.io',
        password: 'Admin@123456',
        role: USER_ROLES.EXHIBITOR,
        phone: '+1 (415) 890-1234',
        company: 'NovaTech Robotics & AI',
        title: 'Founder & CTO',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
      },
      {
        name: 'Julian Vance',
        email: 'julian@solargrid.com',
        password: 'Admin@123456',
        role: USER_ROLES.EXHIBITOR,
        phone: '+1 (415) 901-2345',
        company: 'SolarGrid Clean Energy',
        title: 'Head of Commercial Partnerships',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80'
      },
      {
        name: 'Dr. Aris Thorne',
        email: 'aris@biocurehealth.org',
        password: 'Admin@123456',
        role: USER_ROLES.EXHIBITOR,
        phone: '+1 (617) 555-8912',
        company: 'BioCure Therapeutics',
        title: 'Chief Scientific Officer',
        avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80'
      },
      {
        name: 'Aria Takahashi',
        email: 'aria@quantumfin.co',
        password: 'Admin@123456',
        role: USER_ROLES.EXHIBITOR,
        phone: '+1 (212) 555-4321',
        company: 'QuantumFin Ledger',
        title: 'VP Business Development',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
      },
      {
        name: 'Mateo Rossi',
        email: 'mateo@automotivedyn.it',
        password: 'Admin@123456',
        role: USER_ROLES.EXHIBITOR,
        phone: '+39 02 555 7890',
        company: 'Hyperion Autonomous Mobility',
        title: 'Global Sales Director',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80'
      }
    ]);

    const exhibitors = await Exhibitor.create([
      {
        user: exhibitorUsers[0]._id,
        companyName: 'NovaTech Robotics & AI',
        companyLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80',
        bannerImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
        description: 'Pioneering humanoid robotics and ambient warehouse intelligence powered by edge generative models.',
        industry: 'Technology',
        website: 'https://novatech.io',
        phone: '+1 (415) 890-1234',
        rating: 4.9,
        reviewCount: 38,
        isVerified: true,
        address: { street: '500 Howard St', city: 'San Francisco', state: 'CA', country: 'United States', postalCode: '94105' },
        products: [
          { name: 'NovaBot X1 Prime', description: 'Autonomous agile biped robot with 25kg payload capacity.', price: 45000, category: 'Hardware' },
          { name: 'OmniSense AI SDK', description: 'Real-time spatial perception and trajectory prediction framework.', price: 12000, category: 'Software' }
        ],
        socialLinks: { linkedin: 'https://linkedin.com/company/novatech', twitter: 'https://twitter.com/novatech_ai' }
      },
      {
        user: exhibitorUsers[1]._id,
        companyName: 'SolarGrid Clean Energy',
        companyLogo: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=300&q=80',
        bannerImage: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80',
        description: 'Next-generation solid-state battery arrays and bifacial solar microgrids for smart eco-districts.',
        industry: 'Renewable Energy',
        website: 'https://solargrid.com',
        phone: '+1 (415) 901-2345',
        rating: 4.8,
        reviewCount: 24,
        isVerified: true,
        address: { street: '1200 Green Way', city: 'Denver', state: 'CO', country: 'United States', postalCode: '80202' },
        products: [
          { name: 'Helios Industrial Storage Unit', description: '2.5 MWh modular containerized lithium-iron storage.', price: 180000, category: 'Energy Storage' }
        ],
        socialLinks: { linkedin: 'https://linkedin.com/company/solargrid', twitter: 'https://twitter.com/solargrid_tech' }
      },
      {
        user: exhibitorUsers[2]._id,
        companyName: 'BioCure Therapeutics',
        companyLogo: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=300&q=80',
        bannerImage: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=1200&q=80',
        description: 'CRISPR-accelerated immunotherapy platforms accelerating clinical trial validation cycles.',
        industry: 'Healthcare',
        website: 'https://biocurehealth.org',
        phone: '+1 (617) 555-8912',
        rating: 5.0,
        reviewCount: 19,
        isVerified: true,
        address: { street: '75 Binney St', city: 'Cambridge', state: 'MA', country: 'United States', postalCode: '02142' },
        products: [
          { name: 'CureSeq Lab Analyzer', description: 'High-throughput automated multi-omic gene sequencing system.', price: 65000, category: 'Medical Device' }
        ],
        socialLinks: { linkedin: 'https://linkedin.com/company/biocure' }
      },
      {
        user: exhibitorUsers[3]._id,
        companyName: 'QuantumFin Ledger',
        companyLogo: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=300&q=80',
        bannerImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
        description: 'Post-quantum encrypted cross-border settlement rail engineered for Tier-1 investment banks.',
        industry: 'Finance & FinTech',
        website: 'https://quantumfin.co',
        phone: '+1 (212) 555-4321',
        rating: 4.7,
        reviewCount: 15,
        isVerified: true,
        address: { street: '1 Wall St', city: 'New York', state: 'NY', country: 'United States', postalCode: '10005' },
        products: [
          { name: 'Q-Shield Banking Node', description: 'Hardware security module delivering 10,000 quantum-safe TPS.', price: 32000, category: 'FinTech Infrastructure' }
        ],
        socialLinks: { linkedin: 'https://linkedin.com/company/quantumfin' }
      },
      {
        user: exhibitorUsers[4]._id,
        companyName: 'Hyperion Autonomous Mobility',
        companyLogo: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=300&q=80',
        bannerImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        description: 'Level 4 autonomous shuttle fleets engineered for smart airport terminals and corporate campuses.',
        industry: 'Automotive',
        website: 'https://hyperionmobility.com',
        phone: '+39 02 555 7890',
        rating: 4.9,
        reviewCount: 29,
        isVerified: true,
        address: { street: 'Via Montenapoleone 18', city: 'Milan', state: 'MI', country: 'Italy', postalCode: '20121' },
        products: [
          { name: 'Hyperion Transit Pod 8', description: '8-passenger fully electric autonomous pod with 360-degree LiDAR.', price: 95000, category: 'Autonomous Vehicles' }
        ],
        socialLinks: { linkedin: 'https://linkedin.com/company/hyperion-mobility' }
      }
    ]);

    console.log('[Seed] 4. Creating 10 Attendee Users...');
    const attendeeUsers = await User.create([
      { name: 'David Miller', email: 'david.miller@gmail.com', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'Apex Venture Capital', title: 'Managing Director' },
      { name: 'Amara Okafor', email: 'amara.okafor@techreview.org', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'Global Tech Insights', title: 'Senior Tech Editor' },
      { name: 'Liam O’Connor', email: 'liam.oconnor@greenfund.eu', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'Nordic Clean Capital', title: 'Investment Analyst' },
      { name: 'Chloe Dubois', email: 'chloe.dubois@parisinnov.fr', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'Paris Innovation Hub', title: 'Program Manager' },
      { name: 'Kenji Sato', email: 'kenji.sato@tokyobotics.jp', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'Nippon Systems Corp', title: 'Procurement Specialist' },
      { name: 'Sofia Alvarez', email: 'sofia.alvarez@latamventures.com', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'LatAm Growth Partners', title: 'Associate' },
      { name: 'Tariq Al-Mansoor', email: 'tariq.mansoor@gulftech.ae', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'Emirates Smart Initiatives', title: 'Strategy Director' },
      { name: 'Emma Watson-Reid', email: 'emma.reid@oxfordbiotech.ac.uk', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'Oxford Bioscience Lab', title: 'Postdoc Researcher' },
      { name: 'Noah Zimmerman', email: 'noah.zimmerman@berlincode.de', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'Kreditech AI', title: 'Principal Engineer' },
      { name: 'Olivia Martins', email: 'olivia.martins@saopauloinnov.br', password: 'Admin@123456', role: USER_ROLES.ATTENDEE, company: 'Embraer Ecosystems', title: 'Business Partner' }
    ]);

    console.log('[Seed] 5. Creating 3 Realistic Published Expos with Booth Grids...');
    const now = new Date();
    const expos = await Expo.create([
      {
        title: 'Global Tech Nexus 2027',
        description: 'The premier international assembly showcasing transformative artificial intelligence, humanoid robotics, quantum breakthroughs, and cloud infrastructure revolutionizing global enterprise operations.',
        shortDescription: 'World’s flagship enterprise tech & artificial intelligence summit.',
        category: 'Technology',
        coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
        images: [
          'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80'
        ],
        startDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
        endDate: new Date(now.getTime() + 17 * 24 * 60 * 60 * 1000),
        registrationDeadline: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
        venue: {
          name: 'Moscone Convention Center',
          address: '747 Howard St',
          city: 'San Francisco',
          country: 'United States',
          coordinates: { lat: 37.7842, lng: -122.4016 }
        },
        organizer: organizers[0]._id,
        status: EXPO_STATUS.PUBLISHED,
        isFeatured: true,
        registrationFee: 0,
        boothLayout: { rows: 5, cols: 10, totalBooths: 50 },
        tags: ['Artificial Intelligence', 'Robotics', 'Quantum', 'Cloud', 'Cybersecurity']
      },
      {
        title: 'World Clean Energy & EcoGrid Summit',
        description: 'Connecting over 4,000 renewable energy executives, solar grid engineers, battery innovators, and global environmental policymakers paving the highway toward carbon neutrality.',
        shortDescription: 'The defining renewable energy, hydrogen and solar infrastructure expo.',
        category: 'Renewable Energy',
        coverImage: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80',
        images: [
          'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1000&q=80'
        ],
        startDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(now.getTime() + 33 * 24 * 60 * 60 * 1000),
        registrationDeadline: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000),
        venue: {
          name: 'Bella Center Copenhagen',
          address: 'Center Boulevard 5',
          city: 'Copenhagen',
          country: 'Denmark',
          coordinates: { lat: 55.6375, lng: 12.5794 }
        },
        organizer: organizers[1]._id,
        status: EXPO_STATUS.PUBLISHED,
        isFeatured: true,
        registrationFee: 150,
        boothLayout: { rows: 5, cols: 10, totalBooths: 50 },
        tags: ['CleanTech', 'Solar', 'Wind Energy', 'ESG', 'Battery Tech']
      },
      {
        title: 'BioMed & Healthcare Horizons 2027',
        description: 'Showcasing the vanguard of digital therapeutics, clinical AI diagnostics, surgical robotics, and next-generation gene therapies reshaping modern medicine.',
        shortDescription: 'Global stage for biomedical innovators and life sciences pioneers.',
        category: 'Healthcare',
        coverImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
        images: [
          'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1000&q=80'
        ],
        startDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
        endDate: new Date(now.getTime() + 48 * 24 * 60 * 60 * 1000),
        registrationDeadline: new Date(now.getTime() + 40 * 24 * 60 * 60 * 1000),
        venue: {
          name: 'ExCeL London Exhibition Centre',
          address: 'Royal Victoria Dock, 1 Western Gateway',
          city: 'London',
          country: 'United Kingdom',
          coordinates: { lat: 51.5075, lng: 0.0298 }
        },
        organizer: organizers[0]._id,
        status: EXPO_STATUS.PUBLISHED,
        isFeatured: true,
        registrationFee: 0,
        boothLayout: { rows: 5, cols: 10, totalBooths: 50 },
        tags: ['Biotech', 'Genomics', 'MedTech', 'Digital Health', 'AI Diagnostics']
      }
    ]);

    console.log('[Seed] 6. Generating Booth Grids (50 booths per expo)...');
    for (const expo of expos) {
      const booths = await bulkCreateBooths(expo._id, 5, 10);
      expo.stats.boothCount = booths.length;
      await expo.save();
    }

    console.log('[Seed] 7. Assigning 5 Approved Exhibitor Applications to Booths at Expo 1...');
    const expo1 = expos[0];
    const expo1Booths = await Booth.find({ expo: expo1._id }).sort({ boothNumber: 1 });

    const assignedBoothCodes = ['A01', 'A02', 'B05', 'C03', 'E10'];

    for (let i = 0; i < exhibitors.length; i++) {
      const exhibitor = exhibitors[i];
      const booth = expo1Booths.find((b) => b.boothNumber === assignedBoothCodes[i]) || expo1Booths[i];

      // Mark booth occupied
      booth.status = BOOTH_STATUS.OCCUPIED;
      booth.assignedTo = exhibitor.user;
      booth.assignedExhibitor = exhibitor._id;
      await booth.save();

      // Create approved application
      await Application.create({
        expo: expo1._id,
        exhibitor: exhibitor._id,
        user: exhibitor.user,
        status: APPLICATION_STATUS.APPROVED,
        booth: booth._id,
        boothPreferences: [booth.boothNumber],
        notes: `Confirmed primary booth space for ${exhibitor.companyName}`,
        adminNotes: 'Application vetted and approved by exhibition steering committee.',
        reviewedAt: new Date(),
        reviewedBy: organizers[0]._id
      });
    }

    expo1.stats.occupiedBooths = 5;
    expo1.stats.exhibitorCount = 5;
    await expo1.save();

    console.log('[Seed] 8. Creating 10 Attendee Registrations for Expo 1...');
    for (let i = 0; i < attendeeUsers.length; i++) {
      const attendee = attendeeUsers[i];
      await Registration.create({
        expo: expo1._id,
        attendee: attendee._id,
        ticketType: i < 3 ? 'vip' : 'free',
        status: REGISTRATION_STATUS.REGISTERED
      });
    }
    expo1.stats.attendeeCount = 10;
    await expo1.save();

    console.log('[Seed] 9. Creating 3 Keynote & Workshop Sessions per Expo...');
    for (const expo of expos) {
      await Session.create([
        {
          expo: expo._id,
          title: `Opening Keynote: The Frontier of ${expo.category}`,
          description: `An inspiring opening address exploring transformative disruptions and market opportunities across ${expo.category} in the coming decade.`,
          speakers: [
            {
              name: 'Dr. Evelyn Vance',
              title: 'Chief Futurist',
              company: 'MIT Media Lab',
              avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
            }
          ],
          startTime: new Date(expo.startDate.getTime() + 9 * 60 * 60 * 1000), // 09:00 AM
          endTime: new Date(expo.startDate.getTime() + 10.5 * 60 * 60 * 1000), // 10:30 AM
          location: 'Grand Auditorium A',
          category: 'Keynote',
          isFeatured: true,
          tags: ['Keynote', 'Innovation', 'Future']
        },
        {
          expo: expo._id,
          title: `Technical Deep-Dive: Scaling Enterprise Architecture`,
          description: 'A hands-on technical architectural review detailing zero-downtime clustering, edge computing, and fault tolerance at scale.',
          speakers: [
            {
              name: 'Marcus Sterling',
              title: 'Principal Systems Architect',
              company: 'Global Cloud Alliance',
              avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'
            }
          ],
          startTime: new Date(expo.startDate.getTime() + 11 * 60 * 60 * 1000), // 11:00 AM
          endTime: new Date(expo.startDate.getTime() + 12.5 * 60 * 60 * 1000), // 12:30 PM
          location: 'Innovation Hall Room 204',
          category: 'Technical Workshop',
          isFeatured: false,
          tags: ['Engineering', 'Architecture', 'Scaling']
        },
        {
          expo: expo._id,
          title: `Investor Roundtable & Venture Capital Panel`,
          description: 'Leading institutional venture investors debate early-stage valuations, growth multiples, and syndicate strategies for high-growth tech ventures.',
          speakers: [
            {
              name: 'David Miller',
              title: 'Managing Director',
              company: 'Apex Venture Capital',
              avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80'
            }
          ],
          startTime: new Date(expo.startDate.getTime() + 14 * 60 * 60 * 1000), // 02:00 PM
          endTime: new Date(expo.startDate.getTime() + 15.5 * 60 * 60 * 1000), // 03:30 PM
          location: 'Executive Ballroom C',
          category: 'Panel Discussion',
          isFeatured: true,
          tags: ['Venture Capital', 'Investments', 'Funding']
        }
      ]);
    }

    console.log('[Seed] 10. Creating Sample Messages and System Notifications...');
    const chatUser1 = attendeeUsers[0];
    const chatUser2 = exhibitorUsers[0];
    const conversationId = [chatUser1._id.toString(), chatUser2._id.toString()].sort().join('_');

    await Message.create([
      {
        sender: chatUser1._id,
        recipient: chatUser2._id,
        conversationId,
        content: `Hi Sarah! We loved NovaTech's recent robotics demos. Can we arrange a booth meeting during Global Tech Nexus?`,
        isRead: true
      },
      {
        sender: chatUser2._id,
        recipient: chatUser1._id,
        conversationId,
        content: `Hello David! Absolutely, we would love to meet you and demo the NovaBot X1 Prime in person.`,
        isRead: false
      }
    ]);

    // Sample notifications
    await Notification.create([
      {
        user: exhibitorUsers[0]._id,
        type: 'booth',
        title: 'Booth Allocation Confirmed',
        body: 'Your booth A01 has been confirmed for Global Tech Nexus 2027.',
        link: `/exhibitor/booths`
      },
      {
        user: attendeeUsers[0]._id,
        type: 'registration',
        title: 'Registration Active',
        body: 'Welcome to EventSphere! Your pass for Global Tech Nexus is ready.',
        link: `/attendee/passes`
      }
    ]);

    console.log('------------------------------------------------------------');
    console.log('✅ SEED COMPLETED SUCCESSFULLY!');
    console.log('------------------------------------------------------------');
    console.log('Admin Credentials:     admin@eventsphere.com / Admin@123456');
    console.log('Organizer Credentials: organizer.elena@eventsphere.com / Admin@123456');
    console.log('Exhibitor Credentials: sarah.chen@novatech.io / Admin@123456');
    console.log('Attendee Credentials:  david.miller@gmail.com / Admin@123456');
    console.log('------------------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('❌ SEED ERROR:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedData();
}

module.exports = seedData;
