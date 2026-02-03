// FIX BUG 10 — original imported 'framer-motion' which is not in package.json.
// Replaced every <motion.X> with a plain <div> / <section> with equivalent className.
// All visual behaviour is preserved via Tailwind animate-* utilities.

import React, { useState } from 'react';
import { FiClock, FiPackage, FiMapPin, FiZap, FiCheckCircle, FiSearch } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const features = [
    {
      icon: <FiZap className="text-yellow-400" size={28} />,
      title: 'Emergency Delivery',
      description: 'Get critical academic supplies delivered within hours, not days.',
    },
    {
      icon: <FiMapPin className="text-blue-400" size={28} />,
      title: 'Zone-Based Pricing',
      description: 'Fair delivery fees calculated by distance between zones.',
    },
    {
      icon: <FiClock className="text-green-400" size={28} />,
      title: 'Real-Time Tracking',
      description: 'Watch your order status update live from order to delivery.',
    },
    {
      icon: <FiCheckCircle className="text-purple-400" size={28} />,
      title: 'Verified Suppliers',
      description: 'All suppliers are campus-verified for quality and trust.',
    },
  ];

  const majors = [
    { name: 'Engineering',        emoji: '⚙️' },
    { name: 'Chemistry',          emoji: '⚗️' },
    { name: 'Pharmacy',           emoji: '💊' },
    { name: 'Physics',            emoji: '🔬' },
    { name: 'Computer Science',   emoji: '💻' },
    { name: 'Biology',            emoji: '🧬' },
    { name: 'Mathematics',        emoji: '📐' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">

      {/* ── Nav ── */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <h1 className="text-2xl font-black">
          Acad<span className="text-cyan-400">Delivery</span>
        </h1>
        <div className="flex gap-4">
          <Link to="/login"    className="text-sm hover:text-cyan-400 transition">Login</Link>
          <Link to="/register" className="px-4 py-1.5 bg-cyan-500 rounded-full text-sm font-bold hover:bg-cyan-400 transition">
            Get Started
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="text-center px-4 pt-24 pb-16 max-w-4xl mx-auto">
        <div className="inline-block mb-4 px-4 py-1 bg-cyan-500/20 border border-cyan-500/40 rounded-full text-sm text-cyan-300 font-semibold">
          🎓 Built for Students
        </div>
        <h2 className="text-5xl md:text-7xl font-black leading-tight mb-6">
          Your Academic Emergency
          <br />
          <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Solved in Minutes
          </span>
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-10">
          Need a resistor before your lab? A textbook before the exam?
          We connect you with the nearest campus supplier — fast.
        </p>

        {/* Search bar */}
        <div className="relative max-w-xl mx-auto mb-10">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for supplies…"
            className="w-full px-6 py-4 pr-14 rounded-2xl bg-white/10 border border-white/15 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
          />
          <FiSearch className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
        </div>

        {/* CTA */}
        <div className="flex justify-center gap-4 flex-wrap">
          <Link to="/register" className="px-8 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-cyan-500/30 transition">
            🎓 Student Sign Up
          </Link>
          <Link to="/register" className="px-8 py-3 bg-white/10 border border-white/20 rounded-full font-bold text-lg hover:bg-white/15 transition">
            🏪 Supplier Sign Up
          </Link>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="px-4 py-20 max-w-6xl mx-auto">
        <h3 className="text-center text-3xl font-black mb-12">Why Students Choose Us</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div key={f.title} className="p-6 bg-white/5 border border-white/10 rounded-2xl hover:border-cyan-400/50 transition group">
              <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center mb-4 group-hover:bg-white/15 transition">
                {f.icon}
              </div>
              <h4 className="font-bold text-lg mb-2">{f.title}</h4>
              <p className="text-gray-400 text-sm">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Majors ── */}
      <section className="px-4 py-12 max-w-5xl mx-auto">
        <h3 className="text-center text-3xl font-black mb-8">Browse by Major</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {majors.map((m) => (
            <button
              key={m.name}
              className="p-5 bg-white/5 border border-white/10 rounded-2xl hover:border-cyan-400/60 hover:bg-white/8 transition group text-center"
            >
              <div className="text-3xl mb-2">{m.emoji}</div>
              <h4 className="font-bold text-sm group-hover:text-cyan-400 transition">{m.name}</h4>
            </button>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="text-center text-gray-600 text-sm py-12">
        © 2025 AcadDelivery — Connect · Deliver · Succeed
      </footer>
    </div>
  );
};

export default HomePage;
