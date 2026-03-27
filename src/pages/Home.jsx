import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicAPI } from '../services/api';
import bunkBg from '../assets/bunk-bg.png';
import hpLogo from '../assets/hp-logo.png';

const Home = () => {
  const [bunkInfo, setBunkInfo] = useState({
    name: 'HP Petrol Bunk',
    phone: '09849608214',
    address: 'Ground Floor Narsampet, Warangal Rd, Maheswaram, Telangana 506331',
    location: { latitude: 17.934185023150558, longitude: 79.85744885215156 }
  });
  const [prices, setPrices] = useState({ petrol: null, diesel: null });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const run = async () => {
      const [bunkRes, pricesRes] = await Promise.allSettled([
        publicAPI.getBunkInfo(),
        publicAPI.getPrices()
      ]);

      if (bunkRes.status === 'fulfilled' && bunkRes.value?.data) {
        setBunkInfo((prev) => ({
          ...prev,
          ...bunkRes.value.data,
          location: bunkRes.value.data.location || prev.location
        }));
      }

      if (pricesRes.status === 'fulfilled' && pricesRes.value?.data) {
        setPrices(pricesRes.value.data);
      } else {
        setPrices({ petrol: 96.78, diesel: 87.9, updatedAt: new Date().toISOString() });
      }
    };
    run();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  const mapSrc = useMemo(() => {
    const lat = bunkInfo?.location?.latitude;
    const lon = bunkInfo?.location?.longitude;
    if (typeof lat !== 'number' || typeof lon !== 'number') return null;
    const q = encodeURIComponent(`${lat},${lon}`);
    return `https://www.google.com/maps?q=${q}&z=16&output=embed`;
  }, [bunkInfo]);

  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        @keyframes homeMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
      <div className="bg-primary-950 text-white/90 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-10 flex items-center">
            <div className="w-full overflow-hidden relative">
              <div className="flex w-max" style={{ animation: 'homeMarquee 18s linear infinite' }}>
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-8 pr-8">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">PETROL</span>
                      <span className="px-2 py-1 rounded-md bg-white/10">
                        ₹{prices?.petrol != null ? Number(prices.petrol).toFixed(2) : '—'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">DIESEL</span>
                      <span className="px-2 py-1 rounded-md bg-white/10">
                        ₹{prices?.diesel != null ? Number(prices.diesel).toFixed(2) : '—'}
                      </span>
                    </div>
                    <div className="text-white/70 text-sm">
                      Updated: {prices?.updatedAt ? new Date(prices.updatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </div>
                    <div className="text-white/40">•</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <header className="text-white relative overflow-hidden">
        <div
          className="absolute inset-0 bg-center bg-cover"
          style={{ backgroundImage: `url(${bunkBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-primary-950/70 to-black/70" />
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary-500/20 blur-3xl animate-pulse" />
        <div className="absolute -bottom-28 -right-28 w-80 h-80 rounded-full bg-cyan-400/10 blur-3xl animate-pulse" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between">
            <div className={`transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
              <div className="flex items-center gap-3">
                <img src={hpLogo} alt="HP" className="h-10 w-10 rounded-full bg-white p-1" />
                <h1 className="text-3xl font-bold">{bunkInfo?.name || 'HP Petrol Bunk'}</h1>
              </div>
              <p className="mt-3 text-white/80 max-w-2xl">
                A modern system for sales, stock, shifts, and attendance—built for smooth bunk operations.
              </p>
              <div className="mt-4 text-sm text-white/80 space-y-1">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5">📍</span>
                  <span>{bunkInfo?.address || 'Ground Floor Narsampet, Warangal Rd, Maheswaram, Telangana 506331'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>📞</span>
                  <span>{bunkInfo?.phone || '09849608214'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>🕙</span>
                  <span>Open · Closes 10 pm</span>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/login/manager" className="btn-primary px-6 py-3">
                  Manager Login
                </Link>
                <Link to="/login/operator" className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-lg transition-colors">
                  Operator Login
                </Link>
                <Link to="/dashboard" className="bg-white text-primary-900 hover:bg-gray-100 px-6 py-3 rounded-lg transition-colors">
                  Go to Dashboard
                </Link>
              </div>
            </div>

            <div className={`w-full lg:w-[420px] transition-all duration-700 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-white/10 backdrop-blur">
                <div className="p-6">
                  <div className="text-sm text-white/80">Bunk Image</div>
                  <div className="mt-4 h-44 rounded-xl overflow-hidden border border-white/10 relative">
                    <img src={bunkBg} alt="Bunk" className="h-full w-full object-cover scale-[1.03] hover:scale-[1.06] transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-white/80">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <div className="text-white font-semibold">Live dashboards</div>
                      <div className="mt-1">Manager & Operator</div>
                    </div>
                    <div className="p-3 bg-white/10 rounded-xl">
                      <div className="text-white font-semibold">Location-aware</div>
                      <div className="mt-1">Login near bunk</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold text-gray-800">About the bunk</h2>
            <p className="mt-3 text-gray-600">
              This system helps you manage daily operations: sales entries, stock levels, shift tracking,
              and attendance reports in one place.
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-gray-50 border">
                <div className="font-semibold text-gray-800">Address</div>
                <div className="text-gray-600 text-sm mt-1">{bunkInfo?.address || '—'}</div>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 border">
                <div className="font-semibold text-gray-800">Phone</div>
                <div className="text-gray-600 text-sm mt-1">{bunkInfo?.phone || '—'}</div>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 border">
                <div className="font-semibold text-gray-800">Plus code</div>
                <div className="text-gray-600 text-sm mt-1">WVM5+J2 Maheswaram, Telangana</div>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 border">
                <div className="font-semibold text-gray-800">Status</div>
                <div className="text-gray-600 text-sm mt-1">Open · Closes 10 pm</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold text-gray-800">Bunk map location</h2>
            <p className="mt-3 text-gray-600">
              The map shows the bunk GPS location saved during first manager setup.
            </p>
            <div className="mt-4 rounded-2xl overflow-hidden border bg-gray-50">
              {mapSrc ? (
                <iframe
                  title="Bunk map"
                  src={mapSrc}
                  className="w-full h-72"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="h-72 flex items-center justify-center text-gray-600 text-sm">
                  Location not set yet. Complete manager setup to save bunk coordinates.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-bold text-gray-800">Quick actions</h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link to="/login/manager" className="p-4 rounded-xl border hover:border-primary-400 hover:bg-primary-50 transition-colors">
              <div className="font-semibold text-gray-800">Manager Login</div>
              <div className="text-sm text-gray-600 mt-1">View reports and manage operators</div>
            </Link>
            <Link to="/login/operator" className="p-4 rounded-xl border hover:border-primary-400 hover:bg-primary-50 transition-colors">
              <div className="font-semibold text-gray-800">Operator Login</div>
              <div className="text-sm text-gray-600 mt-1">Start shift and record sales</div>
            </Link>
            <Link to="/register/manager" className="p-4 rounded-xl border hover:border-primary-400 hover:bg-primary-50 transition-colors">
              <div className="font-semibold text-gray-800">Manager Register</div>
              <div className="text-sm text-gray-600 mt-1">First time setup only</div>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-sm text-gray-600 flex flex-col sm:flex-row gap-2 justify-between">
          <div>© {new Date().getFullYear()} {bunkInfo?.name || 'Petrol Bunk'}</div>
          <div className="text-gray-500">Built with React + Node</div>
        </div>
      </footer>
    </div>
  );
};

export default Home;

