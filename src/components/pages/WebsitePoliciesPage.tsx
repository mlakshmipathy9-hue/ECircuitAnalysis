import React from 'react';
import {
  AlertTriangle,
  Copyright,
  FileText,
  Shield,
} from 'lucide-react';
import { AUTHOR_PROFILE } from '../../data/siteConfig';
import { InfoPageId } from '../../data/units';

export type PolicyPageId =
  | 'privacy-policy'
  | 'terms-of-use'
  | 'educational-disclaimer'
  | 'copyright-info';

interface WebsitePoliciesPageProps {
  activePolicy: PolicyPageId;
  onSelectPolicy: (policy: PolicyPageId) => void;
  onOpenContact: (page: InfoPageId) => void;
}

const POLICY_TABS: {
  id: PolicyPageId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'privacy-policy', label: 'Privacy Policy', icon: Shield },
  { id: 'terms-of-use', label: 'Terms of Use', icon: FileText },
  {
    id: 'educational-disclaimer',
    label: 'Educational Disclaimer',
    icon: AlertTriangle,
  },
  { id: 'copyright-info', label: 'Copyright Information', icon: Copyright },
];

export const WebsitePoliciesPage: React.FC<WebsitePoliciesPageProps> = ({
  activePolicy,
  onSelectPolicy,
  onOpenContact,
}) => {
  return (
    <div className="space-y-6">
      {/* Policy Switcher Bar */}
      <nav
        aria-label="Website Policies"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        {POLICY_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.id === activePolicy;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectPolicy(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`px-3.5 py-2.5 rounded-lg border text-left text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
                active
                  ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== 1. PRIVACY POLICY ==================== */}
      {activePolicy === 'privacy-policy' && (
        <article className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <header className="px-5 sm:px-6 py-5 bg-slate-50 border-b border-slate-200">
            <div className="text-xs font-mono font-semibold uppercase text-[#1b3f73]">
              Website Policy
            </div>
            <h2 className="mt-1 text-2xl font-bold text-[#102a4c]">
              Privacy Policy
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              How this Electronic Circuit Analysis (ECA) educational website handles browser storage and user interactions.
            </p>
          </header>

          <div className="p-5 sm:p-6 space-y-5 text-sm text-slate-700 leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                1. No Account Registration or Personal Profiling
              </h3>
              <p>
                This website is an open undergraduate educational resource. It does not require user registration, login credentials, student roll numbers, or personal profile creation to read theory notes, view circuit diagrams, solve numerical problems, or attempt practice quizzes.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                2. Local Browser Storage
              </h3>
              <p>
                Certain interactive features—such as locally saved feedback drafts, error reports, or topic suggestions on the Contact &amp; Feedback page—use your web browser’s built-in <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">localStorage</code>. This information stays on your own device and is not automatically uploaded to a central user database by the website. You can remove these entries at any time using the Clear button on the page or through your browser settings.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                3. Interactive Help Requests &amp; Hosting Infrastructure
              </h3>
              <p>
                Standard web hosting infrastructure may process routine technical request logs (such as page load requests) required to serve the website reliably. If you choose to submit a question inside the optional ECA Help section, the text of your query is transmitted solely to generate an educational explanation; do not enter sensitive personal, financial, or confidential data into any input box on this website.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                4. Advertising &amp; Third-Party Tracking
              </h3>
              <p>
                This educational platform does not run commercial advertisements, behavioral ad networks, or paid data-broker trackers.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                5. Policy Updates
              </h3>
              <p>
                This Privacy Policy reflects the current technical operation of the site and may be updated whenever new educational features are introduced. Questions regarding privacy practices may be raised via the{' '}
                <button
                  type="button"
                  onClick={() => onOpenContact('contact-feedback')}
                  className="text-[#1b3f73] font-semibold underline hover:text-[#102a4c]"
                >
                  Contact and Feedback
                </button>{' '}
                page.
              </p>
            </section>
          </div>
        </article>
      )}

      {/* ==================== 2. TERMS OF USE ==================== */}
      {activePolicy === 'terms-of-use' && (
        <article className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <header className="px-5 sm:px-6 py-5 bg-slate-50 border-b border-slate-200">
            <div className="text-xs font-mono font-semibold uppercase text-[#1b3f73]">
              Website Policy
            </div>
            <h2 className="mt-1 text-2xl font-bold text-[#102a4c]">
              Terms of Use
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Guidelines governing academic access and responsible use of this Electronic Circuit Analysis (ECA) learning platform.
            </p>
          </header>

          <div className="p-5 sm:p-6 space-y-5 text-sm text-slate-700 leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                1. Permitted Academic Use
              </h3>
              <p>
                Students, educators, and self-learners are welcome to access and use the notes, circuit diagrams, interactive parameter explorers, numerical problems, and quizzes on this website for personal study, examination preparation, laboratory understanding, and non-commercial classroom instruction.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                2. Restrictions on Commercial Redistribution
              </h3>
              <p>
                You may not scrape, repackage, mirror, or sell the original content, schematics, or problem sets from this website as part of a commercial product, paid course bundle, or competing website without prior written permission from the author.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                3. Content Revisions and Availability
              </h3>
              <p>
                Course modules, derivations, diagrams, and practice problems may be revised, expanded, or reorganized periodically to improve clarity and align with academic syllabi. Continuous uninterrupted availability is not guaranteed.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                4. Responsible Use
              </h3>
              <p>
                Users agree not to misuse interactive features, attempt to disrupt site availability, or misrepresent educational outputs as certified engineering sign-offs.
              </p>
            </section>
          </div>
        </article>
      )}

      {/* ==================== 3. EDUCATIONAL DISCLAIMER ==================== */}
      {activePolicy === 'educational-disclaimer' && (
        <article className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <header className="px-5 sm:px-6 py-5 bg-slate-50 border-b border-slate-200">
            <div className="text-xs font-mono font-semibold uppercase text-[#1b3f73]">
              Website Policy
            </div>
            <h2 className="mt-1 text-2xl font-bold text-[#102a4c]">
              Educational Disclaimer
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Scope and engineering modeling assumptions of the circuit analyses, equations, and numerical problems presented on this platform.
            </p>
          </header>

          <div className="p-5 sm:p-6 space-y-5 text-sm text-slate-700 leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                1. Instructional Purpose Only
              </h3>
              <p>
                All lecture notes, circuit schematics, interactive graphs, numerical calculations, and design examples on this website are provided strictly for undergraduate academic education in Electronic Circuit Analysis (ECA).
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                2. Textbook Idealizations &amp; Modeling Assumptions
              </h3>
              <p>
                In accordance with standard university textbooks, analytical calculations use idealized semiconductor and circuit approximations—such as constant silicon forward drop (V<sub>BE</sub> ≈ 0.7 V), room-temperature thermal voltage (V<sub>T</sub> ≈ 26 mV), piecewise-linear operating regions, midband short-circuit coupling/bypass capacitors, and nominal transistor current gain (β). Practical hardware exhibits component tolerances, temperature drift, parasitic inductances, package capacitances, and non-linearities not captured by hand-calculation models.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                3. Verification Before Hardware Implementation
              </h3>
              <p>
                Designs and calculated resistor/capacitor values shown on this platform must be independently verified using circuit simulation (such as SPICE), manufacturer component datasheets, power-dissipation checks, and laboratory breadboard testing before being constructed or deployed in practical, commercial, or safety-sensitive hardware.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                4. Error Reporting
              </h3>
              <p>
                While every effort is made to verify equations, schematics, and numerical solutions, typographical or calculation discrepancies may occasionally occur. Students and faculty are encouraged to flag any suspected error using the{' '}
                <button
                  type="button"
                  onClick={() => onOpenContact('contact-feedback')}
                  className="text-[#1b3f73] font-semibold underline hover:text-[#102a4c]"
                >
                  Report an Error
                </button>{' '}
                option.
              </p>
            </section>
          </div>
        </article>
      )}

      {/* ==================== 4. COPYRIGHT INFORMATION ==================== */}
      {activePolicy === 'copyright-info' && (
        <article className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <header className="px-5 sm:px-6 py-5 bg-slate-50 border-b border-slate-200">
            <div className="text-xs font-mono font-semibold uppercase text-[#1b3f73]">
              Website Policy
            </div>
            <h2 className="mt-1 text-2xl font-bold text-[#102a4c]">
              Copyright Information
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Ownership, attribution, and academic usage guidelines for original materials and cited engineering references.
            </p>
          </header>

          <div className="p-5 sm:p-6 space-y-5 text-sm text-slate-700 leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                1. Ownership of Original Course Materials
              </h3>
              <p>
                Unless otherwise noted, all original instructional text, step-by-step analytical derivations, custom SVG circuit diagrams, interactive visualizations, numerical problem sets, and conceptual quizzes on this Electronic Circuit Analysis (ECA) educational website are the academic work of{' '}
                <strong>{AUTHOR_PROFILE.name}</strong> ({AUTHOR_PROFILE.designation},{' '}
                {AUTHOR_PROFILE.department}, {AUTHOR_PROFILE.institution},{' '}
                {AUTHOR_PROFILE.location}).
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                2. Classroom &amp; Educational Attribution
              </h3>
              <p>
                Students and educators may reference or project pages from this site for non-commercial academic study and classroom teaching provided clear attribution is maintained to the Electronic Circuit Analysis (ECA) platform and its author.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                3. Referenced Textbooks &amp; Third-Party Works
              </h3>
              <p>
                Standard engineering textbooks and reference books listed in the Course Syllabus (including works by Sedra &amp; Smith, Millman &amp; Halkias, Millman &amp; Taub, Razavi, Neamen, and Boylestad &amp; Nashelsky) are cited purely for academic syllabus alignment and further reading. All copyrights, titles, and trademarks of those publications belong exclusively to their respective authors and publishers.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-bold text-[#102a4c]">
                4. Attribution Inquiries
              </h3>
              <p>
                For permissions, academic collaboration, or attribution corrections, please reach out through the{' '}
                <button
                  type="button"
                  onClick={() => onOpenContact('contact-feedback')}
                  className="text-[#1b3f73] font-semibold underline hover:text-[#102a4c]"
                >
                  Contact and Feedback
                </button>{' '}
                page.
              </p>
            </section>
          </div>
        </article>
      )}
    </div>
  );
};
