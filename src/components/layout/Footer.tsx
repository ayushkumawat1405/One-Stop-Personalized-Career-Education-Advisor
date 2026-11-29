import React from 'react';
import { Compass, Heart, Shield, Sparkles } from 'lucide-react';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <Compass className="w-4 h-4" />
              </div>
              <span className="text-base font-extrabold text-white tracking-tight">PathPilot</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Empowering college students and early-career learners to navigate career choices, close skill gaps, and follow structured learning paths.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Explore</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate?.('explore-careers')}
                  className="hover:text-white transition-colors"
                >
                  Career Directory
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('assessment')}
                  className="hover:text-white transition-colors"
                >
                  Career Aptitude Assessment
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('resources')}
                  className="hover:text-white transition-colors"
                >
                  Curated Learning Library
                </button>
              </li>
            </ul>
          </div>

          {/* Paths */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Popular Domains</h4>
            <ul className="space-y-2 text-slate-400">
              <li>Data Science & Analytics</li>
              <li>Full Stack Web Engineering</li>
              <li>Product Management & Strategy</li>
              <li>Cloud Architecture & DevOps</li>
            </ul>
          </div>

          {/* Ethical Advisory Commitment */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              <span>Advisory Ethics</span>
            </h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              PathPilot recommendations are weighted transparently across your skills, interests, and stated goals. We never sell your data or gate essential guidance behind deceptive paywalls.
            </p>
          </div>
        </div>

        {/* Disclaimer Notice */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-slate-500 text-center sm:text-left">
            Disclaimer: Salary ranges, job outlook projections, and course recommendations are synthesized from verified industry benchmarks and educational repositories for informational planning purposes.
          </p>
          <div className="text-[11px] text-slate-500 whitespace-nowrap">
            © {new Date().getFullYear()} PathPilot Inc. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
