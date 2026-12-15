import React from 'react';
import {
  BookOpen,
  GraduationCap,
  Layers,
  Mail,
  Phone,
} from 'lucide-react';
import { AUTHOR_PROFILE, SITE_CONTACT_CONFIG } from '../../data/siteConfig';
import { InfoPageId } from '../../data/units';

interface AboutAuthorPageProps {
  onOpenInfoPage: (page: InfoPageId) => void;
}

export const AboutAuthorPage: React.FC<AboutAuthorPageProps> = ({
  onOpenInfoPage,
}) => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="border-b border-slate-200 pb-4">
        <div className="text-xs font-mono font-semibold uppercase tracking-wide text-[#1b3f73]">
          Faculty Academic Profile
        </div>
        <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
          About the Author
        </h2>
      </header>

      {/* Primary Profile Card */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="bg-[#102a4c] text-white px-5 sm:px-6 py-5 sm:py-6 flex items-center gap-4 sm:gap-5">
          <div
            aria-label="Author initials ML"
            className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-lg bg-[#eef4fb] border border-blue-200/80 shadow-xs flex items-center justify-center text-xl sm:text-2xl md:text-[26px] font-bold tracking-wider text-[#102a4c] select-none shrink-0"
          >
            ML
          </div>

          <div className="min-w-0 space-y-0.5">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span>{AUTHOR_PROFILE.name}</span>
              <span className="text-xs sm:text-sm font-medium text-blue-200 tracking-normal">
                ({AUTHOR_PROFILE.memberships.map((m) => m.acronym).join(', ')})
              </span>
            </h3>
            <p className="text-sm font-medium text-blue-100">
              {AUTHOR_PROFILE.designation} · {AUTHOR_PROFILE.department}
            </p>
            <p className="text-xs sm:text-sm text-slate-300">
              {AUTHOR_PROFILE.institution}, {AUTHOR_PROFILE.location}
            </p>
          </div>
        </div>
      </section>

      {/* Four Clean, Concise Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Academic Background */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
            <GraduationCap className="w-4 h-4 text-[#1b3f73]" />
            <h3 className="text-sm sm:text-base font-bold text-[#102a4c]">
              Academic Background
            </h3>
          </div>

          <ul className="space-y-2.5 text-xs sm:text-sm">
            {AUTHOR_PROFILE.qualifications.map((q) => (
              <li
                key={q.degree}
                className="flex items-start justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-[#102a4c]">
                    {q.degree}
                    {q.specialization ? ` — ${q.specialization}` : ''}
                  </div>
                  <div className="text-xs text-slate-600">{q.institution}</div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#1b3f73] shrink-0">
                  {q.year}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* 2. Research Interests */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
            <Layers className="w-4 h-4 text-[#1b3f73]" />
            <h3 className="text-sm sm:text-base font-bold text-[#102a4c]">
              Research Interests
            </h3>
          </div>

          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <li>Telecommunications and sensor communication networks.</li>
            <li>Electronic circuit design, analog amplifiers, and small-signal modeling.</li>
            <li>Embedded systems, IoT, and machine learning applications.</li>
          </ul>
        </section>

        {/* 3. Teaching & Educational Contributions */}
        <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
            <BookOpen className="w-4 h-4 text-[#1b3f73]" />
            <h3 className="text-sm sm:text-base font-bold text-[#102a4c]">
              Teaching &amp; Educational Contributions
            </h3>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            With over 17 years of undergraduate engineering teaching experience since 2007—including serving as Assistant Professor (2011–2018) and Associate Professor (2018–Present) in the Department of ECE at Kuppam Engineering College—{AUTHOR_PROFILE.name} has developed this Electronic Circuit Analysis (ECA) learning platform for B.Tech ECE students, bringing together visual prerequisites, step-by-step circuit derivations, structured four-level numerical problems, and topic-wise quizzes. He has also developed digital learning resources for Microprocessors and Microcontrollers.
          </p>

          <div className="pt-3 border-t border-slate-100">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wide text-slate-500">
              Authored Book
            </div>
            <div className="mt-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 text-xs sm:text-sm">
              <span className="font-semibold text-[#102a4c]">
                Hands-On with 8086 &amp; 8051: A Lab Manual for Microprocessors and Microcontrollers{' '}
                <span className="font-normal text-slate-600">(2025)</span>
              </span>
              <span className="font-mono text-xs text-[#1b3f73] shrink-0">
                ISBN: 978-93-344-2115-6
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Simple Contact Strip */}
      <section className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
          {SITE_CONTACT_CONFIG.email && (
            <a
              href={`mailto:${SITE_CONTACT_CONFIG.email}`}
              className="inline-flex items-center gap-1.5 font-mono text-[#1b3f73] hover:underline"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{SITE_CONTACT_CONFIG.email}</span>
            </a>
          )}
          {SITE_CONTACT_CONFIG.phone && (
            <a
              href={`tel:${SITE_CONTACT_CONFIG.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 font-mono text-[#1b3f73] hover:underline"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{SITE_CONTACT_CONFIG.phone}</span>
            </a>
          )}
        </div>
        <button
          type="button"
          onClick={() => onOpenInfoPage('contact-feedback')}
          className="px-4 py-2 rounded bg-[#102a4c] text-white text-xs font-semibold hover:bg-[#1b3f73] transition-colors self-start md:self-center shrink-0"
        >
          Contact &amp; Feedback
        </button>
      </section>
    </div>
  );
};
