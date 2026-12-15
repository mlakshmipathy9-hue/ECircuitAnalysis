import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  Clock,
  Copy,
  Lightbulb,
  Mail,
  MessageSquare,
  Phone,
  Trash2,
} from 'lucide-react';
import { AUTHOR_PROFILE, SITE_CONTACT_CONFIG } from '../../data/siteConfig';
import { COURSE_UNITS } from '../../data/units';

type SubmissionCategory = 'feedback' | 'error-report' | 'topic-suggestion';

interface SavedSubmission {
  id: string;
  category: SubmissionCategory;
  name: string;
  role: string;
  section: string;
  subject: string;
  errorType?: string;
  details: string;
  createdAt: string;
}

const STORAGE_KEY = 'eca_contact_submissions_v1';

const SECTION_OPTIONS = [
  'Course Syllabus',
  'Prerequisites — 1. Network Analysis Basics',
  'Prerequisites — 2. BJT Fundamentals',
  'Prerequisites — 3. BJT Biasing & DC Analysis',
  'Prerequisites — 4. Amplifier Analysis',
  'Prerequisites — 5. BJT Equivalent Circuits & Models',
  ...COURSE_UNITS.map((u) => `${u.code}: ${u.title}`),
  'Topic 1.5 — RC-Coupled Amplifier Numerical Problems',
  'General Website / Navigation',
];

const ERROR_TYPES = [
  'Mathematical Equation / Derivation',
  'Circuit Diagram / Graph Label',
  'Numerical Calculation / Answer',
  'Typographical / Formatting Issue',
  'Interactive Control / Display Issue',
];

export const ContactFeedbackPage: React.FC = () => {
  const [category, setCategory] = useState<SubmissionCategory>('feedback');
  const [name, setName] = useState('');
  const [role, setRole] = useState('B.Tech ECE Student');
  const [section, setSection] = useState(SECTION_OPTIONS[0]);
  const [errorType, setErrorType] = useState(ERROR_TYPES[0]);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SavedSubmission[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [submissions]);

  const categoryLabel = (cat: SubmissionCategory) => {
    if (cat === 'error-report') return 'Error Report';
    if (cat === 'topic-suggestion') return 'Topic Suggestion';
    return 'General Feedback';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedNotice(null);

    if (!subject.trim()) {
      setFormError('Please provide a brief subject or title before submitting.');
      return;
    }
    if (details.trim().length < 10) {
      setFormError('Please enter at least 10 characters in the description field.');
      return;
    }

    const entry: SavedSubmission = {
      id: `${Date.now()}`,
      category,
      name: name.trim() || 'Anonymous Learner',
      role,
      section,
      subject: subject.trim(),
      errorType: category === 'error-report' ? errorType : undefined,
      details: details.trim(),
      createdAt: new Date().toLocaleString(),
    };

    setSubmissions((prev) => [entry, ...prev].slice(0, 20));
    setSubject('');
    setDetails('');
    setSubmittedNotice(
      SITE_CONTACT_CONFIG.email
        ? 'Your entry has been recorded below. You can copy it or send it directly using the configured institutional email link.'
        : 'Your entry has been saved locally in this browser below. Copy the formatted record to share it with the department or faculty coordinator.',
    );
  };

  const formatEntryText = (entry: SavedSubmission) => {
    const lines = [
      `Category: ${categoryLabel(entry.category)}`,
      `Submitted By: ${entry.name} (${entry.role})`,
      `Section / Topic: ${entry.section}`,
    ];
    if (entry.errorType) {
      lines.push(`Error Type: ${entry.errorType}`);
    }
    lines.push(`Subject: ${entry.subject}`);
    lines.push(`Details:\n${entry.details}`);
    lines.push(`Timestamp: ${entry.createdAt}`);
    return lines.join('\n');
  };

  const handleCopy = async (entry: SavedSubmission) => {
    try {
      await navigator.clipboard.writeText(formatEntryText(entry));
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleDeleteEntry = (id: string) => {
    setSubmissions((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <header className="border-b border-slate-200 pb-5">
        <div className="text-xs font-mono font-semibold uppercase tracking-wide text-[#1b3f73]">
          Academic Communication
        </div>
        <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
          Contact and Feedback
        </h2>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          Reach the Electronic Circuit Analysis (ECA) course coordinator, share learning feedback, report an equation or diagram correction, or suggest an additional syllabus topic.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Configurable Institutional Contact Information */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h3 className="text-sm font-bold text-[#102a4c]">
                Contact Information
              </h3>
            </div>
            <div className="p-4 space-y-4 text-xs sm:text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#1b3f73] mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold text-[#102a4c]">
                    {AUTHOR_PROFILE.name}
                  </div>
                  <div className="text-xs text-slate-600">
                    {AUTHOR_PROFILE.designation}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    {SITE_CONTACT_CONFIG.department}
                    <br />
                    {SITE_CONTACT_CONFIG.institution}
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#1b3f73] mt-0.5 shrink-0" />
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-semibold text-slate-800">
                    Email Address
                  </div>
                  {SITE_CONTACT_CONFIG.email ? (
                    <div className="flex flex-col gap-0.5">
                      <a
                        href={`mailto:${SITE_CONTACT_CONFIG.email}`}
                        className="text-xs font-mono text-[#1b3f73] hover:underline break-all"
                      >
                        {SITE_CONTACT_CONFIG.email}
                      </a>
                      {SITE_CONTACT_CONFIG.secondaryEmail &&
                        SITE_CONTACT_CONFIG.secondaryEmail !==
                          SITE_CONTACT_CONFIG.email && (
                          <a
                            href={`mailto:${SITE_CONTACT_CONFIG.secondaryEmail}`}
                            className="text-xs font-mono text-slate-600 hover:text-[#1b3f73] hover:underline break-all"
                          >
                            {SITE_CONTACT_CONFIG.secondaryEmail}
                          </a>
                        )}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500">
                      Not configured. Set <code className="font-mono text-[11px] bg-slate-100 px-1 rounded">VITE_CONTACT_EMAIL</code> in environment configuration to publish an official email.
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#1b3f73] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-800">
                    Mobile Number
                  </div>
                  {SITE_CONTACT_CONFIG.phone ? (
                    <a
                      href={`tel:${SITE_CONTACT_CONFIG.phone.replace(/\s+/g, '')}`}
                      className="text-xs font-mono text-[#1b3f73] hover:underline"
                    >
                      {SITE_CONTACT_CONFIG.phone}
                    </a>
                  ) : (
                    <div className="text-xs text-slate-500">
                      Not configured. Set <code className="font-mono text-[11px] bg-slate-100 px-1 rounded">VITE_CONTACT_PHONE</code> in environment configuration to display a contact number.
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#1b3f73] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-800">
                    Academic Consultation Hours
                  </div>
                  <div className="text-xs text-slate-600">
                    {SITE_CONTACT_CONFIG.officeHours ||
                      'Available during regular institutional working hours via the ECE Department.'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs text-slate-600 leading-relaxed">
            <div className="font-semibold text-[#102a4c]">
              How Submissions Work
            </div>
            <p>
              This platform runs directly in your browser without a remote account database. Submissions are stored locally in your browser so you can review, copy, or forward them via email when an institutional email address is configured.
            </p>
          </div>
        </aside>

        {/* Right Column: Interactive Feedback / Error Report / Topic Suggestion Form */}
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            {/* Mode Selector Tabs */}
            <div
              className="grid grid-cols-1 sm:grid-cols-3 border-b border-slate-200 bg-slate-50"
              role="tablist"
              aria-label="Submission type"
            >
              {[
                {
                  id: 'feedback' as const,
                  label: 'General Feedback',
                  icon: MessageSquare,
                },
                {
                  id: 'error-report' as const,
                  label: 'Report an Error',
                  icon: AlertCircle,
                },
                {
                  id: 'topic-suggestion' as const,
                  label: 'Suggest a Topic',
                  icon: Lightbulb,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setCategory(tab.id);
                      setFormError(null);
                      setSubmittedNotice(null);
                    }}
                    className={`px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${
                      active
                        ? 'bg-white text-[#102a4c] border-[#1e3a5f]'
                        : 'text-slate-600 border-transparent hover:text-[#102a4c] hover:bg-slate-100/70'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
              <div className="text-xs text-slate-600 leading-relaxed">
                {category === 'feedback' &&
                  'Share comments on explanation clarity, pacing, diagrams, or practice problems to help improve this ECA course website.'}
                {category === 'error-report' &&
                  'Spotted a sign error, unit typo, schematic label issue, or numerical discrepancy? Specify the exact section and correction below.'}
                {category === 'topic-suggestion' &&
                  'Suggest an additional ECE circuit derivation, worked numerical example, waveform diagram, or assessment quiz aligned with the syllabus.'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1 text-xs">
                  <span className="font-semibold text-slate-700">
                    Your Name (optional)
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., S. Ananya"
                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#1e3a5f]"
                  />
                </label>

                <label className="block space-y-1 text-xs">
                  <span className="font-semibold text-slate-700">Role</span>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#1e3a5f]"
                  >
                    <option value="B.Tech ECE Student">B.Tech ECE Student</option>
                    <option value="Engineering Student (Other Branch)">
                      Engineering Student (Other Branch)
                    </option>
                    <option value="Faculty / Instructor">
                      Faculty / Instructor
                    </option>
                    <option value="Academic Reviewer">Academic Reviewer</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1 text-xs">
                  <span className="font-semibold text-slate-700">
                    Related Course Section
                  </span>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#1e3a5f]"
                  >
                    {SECTION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                {category === 'error-report' && (
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold text-slate-700">
                      Error Category
                    </span>
                    <select
                      value={errorType}
                      onChange={(e) => setErrorType(e.target.value)}
                      className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#1e3a5f]"
                    >
                      {ERROR_TYPES.map((err) => (
                        <option key={err} value={err}>
                          {err}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-slate-700">
                  {category === 'error-report'
                    ? 'Brief Summary of the Error *'
                    : category === 'topic-suggestion'
                      ? 'Proposed Topic or Resource Title *'
                      : 'Subject *'}
                </span>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={
                    category === 'error-report'
                      ? 'e.g., Sign convention in Loop 2 KVL step'
                      : category === 'topic-suggestion'
                        ? 'e.g., Worked numerical on Cascode high-frequency cutoff'
                        : 'e.g., Feedback on DC load-line diagrams'
                  }
                  className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#1e3a5f]"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-slate-700">
                  {category === 'error-report'
                    ? 'Exact Location & Suggested Correction *'
                    : category === 'topic-suggestion'
                      ? 'Topic Scope & Syllabus Context *'
                      : 'Feedback Message *'}
                </span>
                <textarea
                  rows={4}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={
                    category === 'error-report'
                      ? 'Describe the step, equation, figure number, or calculation and what should be corrected.'
                      : category === 'topic-suggestion'
                        ? 'Describe the concept, diagram, or numerical problem you would like added.'
                        : 'Write your feedback or suggestion here.'
                  }
                  className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#1e3a5f]"
                />
              </label>

              {formError && (
                <div className="rounded border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
                  {formError}
                </div>
              )}

              {submittedNotice && (
                <div className="rounded border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                  {submittedNotice}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-[#102a4c] text-white text-xs font-semibold hover:bg-[#1b3f73] transition-colors"
                >
                  {category === 'error-report'
                    ? 'Record Error Report'
                    : category === 'topic-suggestion'
                      ? 'Record Topic Suggestion'
                      : 'Record Feedback'}
                </button>
              </div>
            </form>
          </section>

          {/* Locally Recorded Entries Log */}
          {submissions.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 sm:px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                <h3 className="text-xs font-mono font-bold uppercase text-[#102a4c]">
                  Recorded Submissions (Saved Locally · {submissions.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setSubmissions([])}
                  className="text-xs text-slate-500 hover:text-rose-700 transition-colors"
                >
                  Clear All
                </button>
              </div>
              <div className="divide-y divide-slate-200">
                {submissions.map((entry) => {
                  const mailtoHref = SITE_CONTACT_CONFIG.email
                    ? `mailto:${encodeURIComponent(SITE_CONTACT_CONFIG.email)}?subject=${encodeURIComponent(`[ECA ${categoryLabel(entry.category)}] ${entry.subject}`)}&body=${encodeURIComponent(formatEntryText(entry))}`
                    : null;
                  return (
                    <div key={entry.id} className="p-4 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-[#1b3f73] bg-slate-100 px-2 py-0.5 rounded">
                            {categoryLabel(entry.category)}
                          </span>
                          <span className="font-semibold text-slate-900">
                            {entry.subject}
                          </span>
                        </div>
                        <span className="text-slate-500 font-mono text-[11px]">
                          {entry.createdAt}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        <span className="font-medium text-slate-800">{entry.name}</span> ({entry.role}) · {entry.section}
                        {entry.errorType ? ` · ${entry.errorType}` : ''}
                      </div>
                      <p className="text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 rounded border border-slate-200 p-2.5">
                        {entry.details}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(entry)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-semibold"
                        >
                          {copiedId === entry.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Summary
                            </>
                          )}
                        </button>
                        {mailtoHref && (
                          <a
                            href={mailtoHref}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#1e3a5f] text-[#102a4c] hover:bg-slate-50 font-semibold"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            Send via Email
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          aria-label="Delete recorded submission"
                          className="ml-auto inline-flex items-center gap-1 px-2 py-1 rounded text-slate-500 hover:text-rose-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
