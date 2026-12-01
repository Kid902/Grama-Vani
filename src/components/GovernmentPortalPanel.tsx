import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Printer,
} from 'lucide-react';
import { formatPhoneInPairs } from '../lib/normalizer.ts';
import type {
  CanonicalGrievanceState,
  ExtendedPortalMeta,
  FSMState,
} from '../types/gramaVani.ts';

interface GovernmentPortalPanelProps {
  canonicalState: CanonicalGrievanceState;
  meta: ExtendedPortalMeta;
}

const FSM_STEPS: { key: FSMState; label: string; short: string }[] = [
  { key: 'GREETING', label: '1. Greeting', short: 'Greeting' },
  { key: 'CAPTURE_ISSUE', label: '2. Issue', short: 'Issue' },
  { key: 'CAPTURE_LOCATION', label: '3. Location', short: 'Location' },
  { key: 'CAPTURE_IDENTITY', label: '4. Identity', short: 'Identity' },
  { key: 'READBACK_CONFIRM', label: '5. Readback', short: 'Confirm' },
  { key: 'SUBMITTED', label: '6. Submitted', short: 'Submitted' },
];

function getStepIndex(state: FSMState): number {
  if (state === 'CORRECTION_MODE') return 4;
  return FSM_STEPS.findIndex((s) => s.key === state);
}

function AshokaChakraEmblem() {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg
      viewBox="0 0 64 64"
      className="w-11 h-11 text-blue-950 shrink-0"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
      {spokes.map((angle) => (
        <line
          key={angle}
          x1="32"
          y1="9"
          x2="32"
          y2="27"
          stroke="currentColor"
          strokeWidth="1.25"
          transform={`rotate(${angle} 32 32)`}
        />
      ))}
    </svg>
  );
}

export function GovernmentPortalPanel({
  canonicalState,
  meta,
}: GovernmentPortalPanelProps) {
  const [viewMode, setViewMode] = useState<'split' | 'draft' | 'json'>('split');
  const [copiedJson, setCopiedJson] = useState(false);

  const activeIdx = getStepIndex(canonicalState.state);
  const isSubmitted = canonicalState.state === 'SUBMITTED';
  const isRTI = canonicalState.grievanceType === 'RTI';
  const isCorrection = canonicalState.state === 'CORRECTION_MODE';

  const canonicalJsonString = JSON.stringify(canonicalState, null, 2);

  const isFieldFresh = (field: string) => meta.lastUpdatedFields.includes(field);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(canonicalJsonString);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadJsonReceipt = () => {
    const receipt = {
      ...canonicalState,
      departmentLocal: meta.departmentLocal,
      ministry: meta.ministry,
      category: meta.category,
      urgency: meta.urgency,
      issueSummaryHindi: meta.issueSummaryHindi,
      registrationNumber: meta.registrationNumber,
      submittedAt: meta.submittedAt || new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${canonicalState.trackingId || canonicalState.callId}-receipt.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const todayFormatted =
    meta.submittedAt ||
    new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  return (
    <section
      aria-label="Live Government Portal and Audit Inspector"
      className="bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden lg:h-[calc(100vh-148px)] lg:min-h-[680px]"
    >
      {/* Portal Top Header + View Switcher */}
      <div className="no-print px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Live Government Portal &amp; Audit Inspector
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
            <span>{isRTI ? 'RTI Online Portal (Act 2005)' : 'CPGRAMS Public Grievance Portal'}</span>
            <span aria-hidden="true">·</span>
            <span>NLU: {meta.nluEngine}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Retries: {canonicalState.retryCount}</span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Inspector view mode"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0"
        >
          {(
            [
              { id: 'split', label: 'Draft + JSON' },
              { id: 'draft', label: 'Official Draft' },
              { id: 'json', label: 'JSON & Audit' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={viewMode === tab.id}
              onClick={() => setViewMode(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6-State FSM Progress Strip */}
      <div className="no-print px-5 py-3 bg-slate-50 border-b border-slate-200">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {FSM_STEPS.map((step, idx) => {
            const isComplete = idx < activeIdx || isSubmitted;
            const isCurrent = idx === activeIdx && !isSubmitted;
            return (
              <div
                key={step.key}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center justify-between gap-1 ${
                  isSubmitted && step.key === 'SUBMITTED'
                    ? 'bg-green-700 border-green-700 text-white'
                    : isCurrent
                      ? 'bg-blue-900 border-blue-900 text-white'
                      : isComplete
                        ? 'bg-white border-green-300 text-green-900'
                        : 'bg-white border-slate-200 text-slate-400'
                }`}
              >
                <span className="truncate">{step.short}</span>
                {isComplete && <Check className="w-3.5 h-3.5 shrink-0" />}
              </div>
            );
          })}
        </div>

        {isCorrection && (
          <div className="mt-2.5 px-3 py-2 rounded-lg bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-950 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
            <span>
              CORRECTION_MODE Active — Waiting for caller to specify which field (Name, Village, or Issue) needs correction.
            </span>
          </div>
        )}
      </div>

      {/* Auto-Mapped Department Routing Summary */}
      <div className="no-print px-5 py-3 border-b border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="min-w-0">
          <div className="text-xs text-slate-500">Auto-Mapped Department</div>
          <div
            className={`text-sm font-bold text-slate-900 truncate mt-0.5 ${
              isFieldFresh('department') ? 'animate-field-fill rounded px-1 -mx-1' : ''
            }`}
          >
            {canonicalState.department || 'Awaiting citizen issue...'}
          </div>
          {meta.departmentLocal && (
            <div className="text-xs text-slate-600 truncate">{meta.departmentLocal}</div>
          )}
        </div>

        <div className="min-w-0">
          <div className="text-xs text-slate-500">Ministry &amp; Filing Track</div>
          <div className="text-sm font-semibold text-slate-900 truncate mt-0.5">
            {isRTI ? 'RTI Application (Sec 6(1))' : 'CPGRAMS Public Grievance'}
          </div>
          <div className="text-xs text-slate-600 truncate">
            {meta.ministry || 'Pending auto-classification'}
          </div>
        </div>

        <div className="min-w-0">
          <div className="text-xs text-slate-500">Priority &amp; Tracking Reference</div>
          <div className="flex items-center gap-2 text-sm font-semibold mt-0.5">
            <span
              className={
                meta.urgency === 'High'
                  ? 'text-red-700'
                  : meta.urgency === 'Medium'
                    ? 'text-amber-700'
                    : 'text-slate-700'
              }
            >
              {meta.urgency} Urgency
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono tabular-nums text-blue-900">
              {canonicalState.trackingId || 'Drafting'}
            </span>
          </div>
          <div className="text-xs text-slate-600 truncate">
            {meta.category || 'Category auto-routed from speech'}
          </div>
        </div>
      </div>

      {/* Scrollable Main Content: Official Bilingual Draft + Canonical JSON */}
      <div className="flex-1 overflow-y-auto p-5 bg-slate-50/70 space-y-5">
        <div
          className={`grid gap-5 ${
            viewMode === 'split' ? 'grid-cols-1 xl:grid-cols-12 items-start' : 'grid-cols-1'
          }`}
        >
          {/* Official Bilingual CPGRAMS / RTI Letter Draft */}
          {viewMode !== 'json' && (
            <article
              aria-label="Official Bilingual Government Form Draft"
              className={`print-only-document bg-white border border-slate-300 rounded-xl overflow-hidden ${
                viewMode === 'split' ? 'xl:col-span-7' : ''
              }`}
            >
              {/* Subtle Tricolor Top Hairline */}
              <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-slate-200 to-green-700" />

              <div className="p-5 sm:p-6 space-y-5">
                {/* Official Government Header */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div className="flex items-start gap-3">
                    <AshokaChakraEmblem />
                    <div>
                      <p className="text-xs font-bold tracking-wide text-blue-950">
                        GOVERNMENT OF INDIA / भारत सरकार
                      </p>
                      <h3 className="text-base font-extrabold text-slate-950 leading-snug mt-0.5">
                        {isRTI
                          ? 'Application under Right to Information Act, 2005 (Section 6(1))'
                          : 'CPGRAMS Public Grievance Registration Form'}
                      </h3>
                      <p className="text-xs font-medium text-slate-600 mt-0.5">
                        {isRTI
                          ? 'सूचना का अधिकार अधिनियम, 2005 की धारा 6(1) के अंतर्गत आवेदन'
                          : 'केंद्रीकृत लोक शिकायत निवारण (CPGRAMS) — ग्राम-वाणी वॉइस पोर्टल'}
                      </p>
                    </div>
                  </div>

                  {/* Verified & Submitted Official Stamp */}
                  {isSubmitted ? (
                    <div className="border-2 border-green-700 bg-green-50 px-3 py-1.5 rounded-md text-right shrink-0">
                      <div className="flex items-center justify-end gap-1 text-xs font-extrabold text-green-800 tracking-wide">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>VERIFIED &amp; SUBMITTED</span>
                      </div>
                      <div className="font-mono text-xs font-bold text-green-950 tabular-nums mt-0.5">
                        {canonicalState.trackingId}
                      </div>
                    </div>
                  ) : (
                    <div className="text-right text-xs text-slate-500 font-mono tabular-nums shrink-0">
                      <div>REF: {canonicalState.callId}</div>
                      <div>{todayFormatted}</div>
                    </div>
                  )}
                </div>

                {/* Addressee Block */}
                <div className="text-xs sm:text-sm text-slate-800 space-y-1">
                  <div className="font-semibold text-slate-900">
                    To / सेवा में:
                  </div>
                  <div
                    className={
                      isFieldFresh('department') ? 'animate-field-fill rounded px-1 -mx-1' : ''
                    }
                  >
                    {isRTI ? 'Central / State Public Information Officer (PIO), ' : 'Nodal Grievance Officer, '}
                    <span className="font-semibold">
                      {canonicalState.department || '[Pending Department Auto-Routing]'}
                    </span>
                  </div>
                  {meta.departmentLocal && (
                    <div className="text-slate-600">{meta.departmentLocal}</div>
                  )}
                  <div className="text-slate-600">
                    District / ज़िला:{' '}
                    <span
                      className={`font-semibold text-slate-900 ${
                        isFieldFresh('district') ? 'animate-field-fill rounded px-1' : ''
                      }`}
                    >
                      {canonicalState.district || '—'}
                    </span>
                  </div>
                </div>

                {/* Structured Bilingual Citizen Details Table */}
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <tbody className="divide-y divide-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 bg-slate-50 font-semibold text-slate-600 w-2/5">
                          Applicant Name / आवेदक का नाम
                        </th>
                        <td
                          className={`py-2.5 px-3 font-semibold text-slate-950 ${
                            isFieldFresh('applicantName') ? 'animate-field-fill' : ''
                          }`}
                        >
                          {canonicalState.applicantName || (
                            <span className="text-slate-400 font-normal">Awaiting voice input...</span>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2.5 px-3 bg-slate-50 font-semibold text-slate-600">
                          Village &amp; District / गाँव एवं ज़िला
                        </th>
                        <td
                          className={`py-2.5 px-3 font-semibold text-slate-950 ${
                            isFieldFresh('village') || isFieldFresh('district')
                              ? 'animate-field-fill'
                              : ''
                          }`}
                        >
                          {canonicalState.village || canonicalState.district ? (
                            `${canonicalState.village || '—'}, ${canonicalState.district || '—'}`
                          ) : (
                            <span className="text-slate-400 font-normal">Awaiting location...</span>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-2.5 px-3 bg-slate-50 font-semibold text-slate-600">
                          Mobile / मोबाइल नंबर
                        </th>
                        <td
                          className={`py-2.5 px-3 font-mono tabular-nums font-semibold text-slate-950 ${
                            isFieldFresh('contactNumber') ? 'animate-field-fill' : ''
                          }`}
                        >
                          {canonicalState.contactNumber ? (
                            <span>
                              +91 {canonicalState.contactNumber}{' '}
                              <span className="text-xs font-normal text-slate-500">
                                ({formatPhoneInPairs(canonicalState.contactNumber)})
                              </span>
                            </span>
                          ) : (
                            <span className="text-slate-400 font-sans font-normal">
                              Awaiting contact number...
                            </span>
                          )}
                        </td>
                      </tr>
                      {meta.registrationNumber && (
                        <tr>
                          <th className="py-2.5 px-3 bg-slate-50 font-semibold text-slate-600">
                            Registration ID / पंजीकरण संख्या
                          </th>
                          <td className="py-2.5 px-3 font-mono tabular-nums font-semibold text-slate-950">
                            {meta.registrationNumber}
                          </td>
                        </tr>
                      )}
                      <tr>
                        <th className="py-2.5 px-3 bg-slate-50 font-semibold text-slate-600">
                          Filing Type / श्रेणी
                        </th>
                        <td className="py-2.5 px-3 font-semibold text-blue-950">
                          {isRTI
                            ? 'RTI Request (सूचना का अधिकार आवेदन)'
                            : 'CPGRAMS Public Grievance (लोक शिकायत)'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Bilingual Subject & Description */}
                <div className="space-y-3">
                  <div
                    className={`space-y-1.5 ${
                      isFieldFresh('issueSummary') ? 'animate-field-fill rounded-lg p-2 -m-2' : ''
                    }`}
                  >
                    <h4 className="text-xs font-bold text-slate-700">
                      {isRTI
                        ? 'Subject & Particulars of Information Sought (English)'
                        : 'Grievance Statement (English)'}
                    </h4>
                    <p className="text-sm text-slate-900 leading-relaxed">
                      {canonicalState.issueSummary ||
                        'Speak your civic issue on the left phone panel to auto-draft this official English statement.'}
                    </p>
                    {isRTI && meta.rtiInformationSought && (
                      <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <span className="font-semibold text-slate-900">Information Requested: </span>
                        {meta.rtiInformationSought}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200 space-y-1.5">
                    <h4 className="text-xs font-bold text-slate-700">
                      {isRTI
                        ? 'मांगी गई जानकारी का विवरण (हिन्दी अनुवाद)'
                        : 'शिकायत का संक्षिप्त विवरण (हिन्दी अनुवाद)'}
                    </h4>
                    <p className="text-sm text-slate-900 leading-relaxed">
                      {meta.issueSummaryHindi ||
                        'बाएँ पैनल पर अपनी समस्या बोलें — यहाँ हिन्दी में औपचारिक विवरण स्वतः तैयार हो जाएगा।'}
                    </p>
                    {isRTI && meta.rtiInformationSoughtHindi && (
                      <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <span className="font-semibold text-slate-900">वांछित सूचना: </span>
                        {meta.rtiInformationSoughtHindi}
                      </p>
                    )}
                  </div>
                </div>

                {/* Voice Consent Verification & Signature Footer */}
                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-end justify-between gap-4 text-xs text-slate-600">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-800">
                      Voice Verification Consent / मौखिक पुष्टि
                    </div>
                    <div>
                      {isSubmitted
                        ? `Confirmed orally on Toll-Free 1800-11-VANI (${todayFormatted}).`
                        : 'Pending mandatory oral readback confirmation in State 4.'}
                    </div>
                    {isRTI && (
                      <div className="text-slate-500">
                        BPL / Rural Citizen Voice Filing — Statutory 30-day PIO reply window applies.
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    <div className="font-semibold text-slate-900">
                      {canonicalState.applicantName || 'Citizen Applicant'}
                    </div>
                    <div className="text-slate-500">
                      Voice-Authenticated via Grama-Vani
                    </div>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Canonical JSON State Inspector + Normalization Audit */}
          {viewMode !== 'draft' && (
            <div
              className={`no-print space-y-4 ${
                viewMode === 'split' ? 'xl:col-span-5' : ''
              }`}
            >
              {/* Exact Canonical JSON State Card */}
              <div className="bg-slate-950 text-slate-100 rounded-xl border border-slate-800 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>Canonical State JSON</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy JSON</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="p-4 text-xs leading-relaxed font-mono overflow-x-auto text-emerald-300 tabular-nums">
                  <code>{canonicalJsonString}</code>
                </pre>
              </div>

              {/* Regional Phonetic & Spoken Number Normalization Audit */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800">
                    Accent, Hinglish &amp; Number Normalization Audit
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {meta.normalizations.length} resolved
                  </span>
                </div>

                {meta.normalizations.length === 0 ? (
                  <p className="px-4 py-4 text-xs text-slate-500">
                    Regional pronunciations (e.g., vidhwa/bidhwa pention, rasan, bijli khamba) and spoken numbers (chaar mahine, nau aath saat...) resolved silently during the call will be audited here.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {meta.normalizations.map((hit, idx) => (
                      <div
                        key={`audit-${idx}`}
                        className="px-4 py-2.5 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-slate-500 truncate">
                            &ldquo;{hit.rawPhrase}&rdquo;
                          </div>
                          <div className="font-semibold text-slate-900 mt-0.5">
                            {hit.normalizedValue}
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-slate-500 shrink-0">
                          {hit.category}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Portal Action Bar (Download Official PDF / Print Receipt) */}
      <div className="no-print px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          {isSubmitted ? (
            <span className="font-semibold text-green-800">
              Form locked &amp; submitted · Tracking ID{' '}
              <span className="font-mono tabular-nums">{canonicalState.trackingId}</span>
            </span>
          ) : (
            <span>
              Complete voice readback confirmation to lock and generate official tracking receipt.
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadJsonReceipt}
            disabled={!isSubmitted}
            className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>JSON Receipt</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            disabled={!isSubmitted}
            className="h-10 px-4 rounded-lg bg-blue-900 hover:bg-blue-950 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
          >
            <Printer className="w-4 h-4" />
            <span>Download Official PDF / Print Receipt</span>
          </button>
        </div>
      </div>
    </section>
  );
}
