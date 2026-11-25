const mongoose = require('mongoose');
const User = require('../models/User');
const Show = require('../models/Show');
const Booking = require('../models/Booking');
const config = require('../config/env');
const { generateBookingReference } = require('../utils/bookingReference');

const seedDatabase = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);

    await Booking.deleteMany({});
    await Show.deleteMany({});
    await User.deleteMany({});

    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@bookmyshow.dev',
      password: 'Admin@123password',
      role: 'admin',
      authProvider: 'local',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
    });

    const standardUser = await User.create({
      name: 'Alex Morgan',
      email: 'user@bookmyshow.dev',
      password: 'User@123password',
      role: 'user',
      authProvider: 'local',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
    });

    const sampleShows = [
      {
        title: 'Interstellar: The IMAX Experience',
        description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity survival.',
        category: 'movie',
        venue: 'PVR IMAX Dome, Lower Parel',
        city: 'mumbai',
        showTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
        totalSeats: 40,
        availableSeats: 37,
        bookedSeatNumbers: ['A1', 'A2', 'A3'],
        ticketPrice: 18.5,
        createdBy: adminUser._id,
        status: 'upcoming',
        posterUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: 'Coldplay: Music of the Spheres World Tour',
        description: 'Experience an electrifying live concert featuring visual spectacles and planetary anthems.',
        category: 'concert',
        venue: 'DY Patil Stadium',
        city: 'mumbai',
        showTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
        totalSeats: 50,
        availableSeats: 48,
        bookedSeatNumbers: ['B4', 'B5'],
        ticketPrice: 95.0,
        createdBy: adminUser._id,
        status: 'upcoming',
        posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: 'Stand-Up Live with Zakir Khan',
        description: 'An evening of relatable storytelling, witty punchlines, and hearty laughs with India favourite comedian.',
        category: 'comedy',
        venue: 'NCPA Auditorium, Nariman Point',
        city: 'mumbai',
        showTime: new Date(Date.now() + 72 * 60 * 60 * 1000),
        totalSeats: 30,
        availableSeats: 30,
        bookedSeatNumbers: [],
        ticketPrice: 28.0,
        createdBy: adminUser._id,
        status: 'upcoming',
        posterUrl: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: 'Premier League: Arsenal vs Manchester City Live Screening',
        description: 'Giant-screen stadium atmosphere screening with stadium audio and interactive fan chant sessions.',
        category: 'sports',
        venue: 'Smaaash Arena, Koramangala',
        city: 'bengaluru',
        showTime: new Date(Date.now() + 36 * 60 * 60 * 1000),
        totalSeats: 40,
        availableSeats: 38,
        bookedSeatNumbers: ['C1', 'C2'],
        ticketPrice: 14.0,
        createdBy: adminUser._id,
        status: 'upcoming',
        posterUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: 'Oppenheimer 70mm Special Screening',
        description: 'Christopher Nolan landmark biographical thriller presented in pristine high-resolution projection.',
        category: 'movie',
        venue: 'Cinepolis Mega Mall, Connaught Place',
        city: 'delhi',
        showTime: new Date(Date.now() + 96 * 60 * 60 * 1000),
        totalSeats: 35,
        availableSeats: 35,
        bookedSeatNumbers: [],
        ticketPrice: 16.0,
        createdBy: adminUser._id,
        status: 'upcoming',
        posterUrl: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?auto=format&fit=crop&w=800&q=80'
      },
      {
        title: 'Hans Zimmer: Live in Symphonic Concert',
        description: 'Breathtaking live orchestral performances of cinematic classics from Inception, Dune, and Gladiator.',
        category: 'concert',
        venue: 'Jawaharlal Nehru Stadium',
        city: 'delhi',
        showTime: new Date(Date.now() + 120 * 60 * 60 * 1000),
        totalSeats: 60,
        availableSeats: 60,
        bookedSeatNumbers: [],
        ticketPrice: 110.0,
        createdBy: adminUser._id,
        status: 'upcoming',
        posterUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80'
      }
    ];

    const createdShows = await Show.insertMany(sampleShows);

    const initialBooking = await Booking.create({
      user: standardUser._id,
      show: createdShows[0]._id,
      seats: ['A1', 'A2', 'A3'],
      totalAmount: 3 * createdShows[0].ticketPrice,
      bookingReference: generateBookingReference(),
      status: 'confirmed',
      emailSent: true
    });

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    process.exit(1);
  }
};

seedDatabase();
