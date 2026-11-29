import React from 'react';
import {
  Compass,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Split,
  Map,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  HelpCircle,
  Users,
  Award,
  ChevronRight
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {

  const faqs = [
    {
      q: 'How does PathPilot match me with careers?',
      a: 'We evaluate your unique mix of education, stated interests, self-reported skills, and assessment responses across 5 weighted dimensions. Unlike black-box algorithms, we clearly explain every match factor.'
    },
    {
      q: 'Do I need prior technical experience?',
      a: 'Not at all! PathPilot supports career tracks across Technology, Product, Design, Business Analytics, and Marketing, with roadmaps that start with beginner-friendly foundations.'
    },
    {
      q: 'Are the recommended courses free?',
      a: 'PathPilot prioritizes high-quality free resources from university programs, open-source documentation, and YouTube educators, alongside top-rated professional certificate options.'
    },
    {
      q: 'Can I change my target career later?',
      a: 'Yes! You can explore different career paths, compare skill gaps, and switch your active learning roadmap at any time without losing completed progress.'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* 1. Hero Section */}
      <section className="relative pt-16 pb-20 overflow-hidden border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Subtle Tag */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/70 text-indigo-700 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Personalized Career & Education Guidance for Students</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            Your career path shouldn't feel confusing.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Discover careers tailored to your interests and skills, pinpoint exactly what you're missing, and follow a clear, 5-phase learning roadmap to land your dream role.
          </p>

          {/* Primary Action Group */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              onClick={() => onNavigate('register')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <span>Build My Career Plan</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('login')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl border border-slate-200/80 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-indigo-600" />
              <span>Sign In to PathPilot</span>
            </button>
          </div>

          {/* Core Visual Diagram */}
          <div className="mt-14 max-w-4xl mx-auto p-6 sm:p-8 bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-left">
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">
                  Step 1
                </span>
                <h4 className="text-xs font-bold text-slate-900 mb-1">Your Profile</h4>
                <p className="text-[11px] text-slate-500">Education, skills, interests & work style</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">
                  Step 2
                </span>
                <h4 className="text-xs font-bold text-slate-900 mb-1">Career Match</h4>
                <p className="text-[11px] text-slate-500">Explainable fit scores with transparent reasons</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">
                  Step 3
                </span>
                <h4 className="text-xs font-bold text-slate-900 mb-1">Skill Gap Analysis</h4>
                <p className="text-[11px] text-slate-500">Strong vs Developing vs Missing requirements</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">
                  Step 4
                </span>
                <h4 className="text-xs font-bold text-slate-900 mb-1">Personalized Roadmap</h4>
                <p className="text-[11px] text-slate-500">5 structured learning phases with top resources</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Feature Walkthrough: The 4 Core Capabilities */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Designed specifically to take you from confusion to clarity.
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              No generic advice. Every recommendation maps directly to verified industry roles and realistic hiring bars.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-slate-50/60 rounded-xl p-6 border border-slate-200/80">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-4">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Transparent Career Matching
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Receive match scores categorized into Strong, Good, and Explore tiers. We detail exact reasons why a role fits you, from existing skills to education alignment.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-slate-50/60 rounded-xl p-6 border border-slate-200/80">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <Split className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Actionable Skill Gap Breakdown
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                See exactly where you stand against market requirements. Compare what you have, what needs leveling up, and what is missing entirely.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-slate-50/60 rounded-xl p-6 border border-slate-200/80">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-4">
                <Map className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                5-Phase Learning Roadmap
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Follow a step-by-step path from Foundations and Core Competencies to Applied Projects, Specialization, and Portfolio Interview Prep.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Explore Career Categories */}
      <section className="py-16 bg-slate-50/50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                Extensive Catalog
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                Explore in-demand domains
              </h2>
            </div>
            <button
              onClick={() => onNavigate('explore-careers')}
              className="mt-3 sm:mt-0 text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>View all 20+ career paths</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {[
              { title: 'Software Eng.', count: '5 Paths', icon: '💻' },
              { title: 'Data & AI', count: '4 Paths', icon: '📊' },
              { title: 'Product & Mgmt', count: '3 Paths', icon: '🚀' },
              { title: 'Design & UX', count: '2 Paths', icon: '🎨' },
              { title: 'Cybersecurity', count: '2 Paths', icon: '🛡️' },
              { title: 'Cloud & DevOps', count: '2 Paths', icon: '☁️' }
            ].map(cat => (
              <button
                key={cat.title}
                onClick={() => onNavigate('explore-careers')}
                className="p-4 bg-white rounded-xl border border-slate-200/80 hover:border-indigo-300 hover:shadow-xs text-left transition-all group"
              >
                <span className="text-2xl mb-2 block">{cat.icon}</span>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600">
                  {cat.title}
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">{cat.count}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Trust, Safety & Ethics Reassurance */}
      <section className="py-14 bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-indigo-50/50 rounded-2xl border border-indigo-100 p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-5">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Ethical Advisory & Data Commitment
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                PathPilot exists to empower students. We do not sell user profiles to recruiters or promote low-value paid courses over superior free alternatives. Every recommendation is generated transparently from your verified input.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-slate-700">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Transparent scoring algorithm
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Free & open-source course prioritization
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Zero locked paywalls
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ Section */}
      <section className="py-16 bg-slate-50/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-slate-500 mt-1">Everything you need to know about PathPilot</p>
          </div>

          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div key={i} className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs">
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>{f.q}</span>
                </h4>
                <p className="text-xs text-slate-600 mt-2 pl-6 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Bottom Banner CTA */}
      <section className="py-16 bg-indigo-600 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ready to find your career direction?
          </h2>
          <p className="mt-3 text-sm text-indigo-100 max-w-xl mx-auto leading-relaxed">
            Join thousands of college learners mapping their path forward with confidence.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => onNavigate('register')}
              className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-50 text-indigo-700 text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Get Started for Free
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="w-full sm:w-auto px-6 py-3 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold rounded-xl transition-colors border border-indigo-500/60 cursor-pointer"
            >
              Sign In to Your Account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
