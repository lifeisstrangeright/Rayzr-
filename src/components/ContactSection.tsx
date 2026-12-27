import React, { useEffect, useState } from 'react';
import { Check, Copy, Mail, MessageSquare, Send } from 'lucide-react';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatINR,
  IndustryId,
  PackageId,
  siteConfig,
} from '../config/demoOptions';
import { QuoteEstimatePayload } from './QuoteCalculator';

interface ContactSectionProps {
  selection:number;
  preselectedIndustry?: IndustryId | '';
  preselectedPackage?: PackageId | '';
  quotePayload?: QuoteEstimatePayload | null;
}

interface FormState {
  businessName: string;
  contactPerson: string;
  category: string;
  email: string;
  phone: string;
  preferredPackage: string;
  budget: string;
  requirements: string;
  consent: boolean;
  websiteHoneypot: string;
}

const INITIAL_STATE: FormState = {
  businessName: '',
  contactPerson: '',
  category: 'Restaurant',
  email: '',
  phone: '',
  preferredPackage: 'Professional (₹5,999)',
  budget: '',
  requirements: '',
  consent: false,
  websiteHoneypot: '',
};

const INDUSTRY_MAP: Record<IndustryId, string> = {
  restaurants: 'Restaurant',
  cafes: 'Café',
  gyms: 'Gym / Fitness Studio',
  products: 'Product Brand / E-commerce',
  salons: 'Salon / Beauty Studio',
};

const PACKAGE_MAP: Record<PackageId, string> = {
  basic: 'Basic (₹2,999)',
  professional: 'Professional (₹5,999)',
  premium: 'Premium (₹9,999)',
};

export function ContactSection({
  selection,
  preselectedIndustry = '',
  preselectedPackage = '',
  quotePayload = null,
}: ContactSectionProps) {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<'idle' | 'sent' | 'needs-config' | 'error'>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preselectedIndustry) {
      setSubmitState('idle'); setForm((prev) => ({ ...prev, category: INDUSTRY_MAP[preselectedIndustry] }));
    }
  }, [preselectedIndustry,selection]);

  useEffect(() => {
    if (preselectedPackage) {
      setSubmitState('idle'); setForm((prev) => ({ ...clearEstimate(prev), preferredPackage: PACKAGE_MAP[preselectedPackage] }));
    }
  }, [preselectedPackage,selection]);

  useEffect(() => {
    if (!quotePayload) return;
    setSubmitState('idle');
    const summary = [
      `Quote Calculator Estimate (${formatINR(quotePayload.estimatedTotal)} one-time, subject to scope):`,
      `- Pages requested: ${quotePayload.pages}`,
      `- Booking functionality: ${quotePayload.booking ? 'Yes' : 'No'}`,
      `- Basic admin dashboard: ${quotePayload.admin ? 'Yes' : 'No'}`,
      `- Custom scroll animations: ${quotePayload.animations ? 'Yes' : 'No'}`,
      `- Optional maintenance: ${quotePayload.maintenance ? 'Yes (from ₹499/mo)' : 'No'}`,
    ].join('\n');

    setForm((prev) => ({
      ...prev,
      category: quotePayload.industry,
      preferredPackage: PACKAGE_MAP[quotePayload.packageId],
      budget: formatINR(quotePayload.estimatedTotal),
      requirements: [summary, prev.requirements.replace(/^Quote Calculator Estimate[\s\S]*?- Optional maintenance:[^\n]*\n*/,'')].filter(Boolean).join('\n\n'),
    }));
  }, [quotePayload]);

  function clearEstimate(prev:FormState){ return prev.requirements.startsWith('Quote Calculator Estimate') ?
    {...prev,budget:'',requirements:prev.requirements.replace(/^Quote Calculator Estimate[\s\S]*?- Optional maintenance:[^\n]*\n*/,'')} : prev; }

  const buildBriefText = (): string =>
    [
      `Rayzr Digital Project Enquiry`,
      `Business Name: ${form.businessName.trim()}`,
      `Contact Person: ${form.contactPerson.trim()}`,
      `Category: ${form.category}`,
      `Email: ${form.email.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Preferred Package: ${form.preferredPackage}`,
      form.budget.trim() ? `Optional Budget: ${form.budget.trim()}` : null,
      `Project Requirements:\n${form.requirements.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!form.businessName.trim()) next.businessName = 'Please enter your business name.';
    if (!form.contactPerson.trim()) next.contactPerson = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (!/^([+]?[0-9][0-9 ()-]{8,20}[0-9])$/.test(form.phone.trim()) || phoneDigits.length < 10 || phoneDigits.length > 15) {
      next.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (form.requirements.trim().length < 12) {
      next.requirements = 'Please share a brief description of your requirements.';
    }
    if (!form.consent) {
      next.consent = 'Please confirm permission for us to contact you about this enquiry.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCopied(false);

    // Honeypot anti-spam guard
    if (form.websiteHoneypot.trim() !== '') {
      return;
    }

    if (!validate()) {
      requestAnimationFrame(()=>document.querySelector<HTMLElement>('#contact [aria-invalid="true"]')?.focus());
      return;
    }

    const endpoint = siteConfig.contact.enquiryEndpoint.trim();

    if (!endpoint.startsWith('https://')) {
      setSubmitState('needs-config');
      setFeedbackMessage(
        'Your brief is ready. Nothing has been sent. Choose a channel below, then confirm in your app.'
      );
      requestAnimationFrame(()=>document.querySelector('#contact [role=status]')?.scrollIntoView({block:'nearest'}));
      return;
    }

    setSubmitting(true);
    setSubmitState('idle');
    setFeedbackMessage('');

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        redirect:'error',signal:AbortSignal.timeout(12000),
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          businessName: form.businessName.trim(),
          contactPerson: form.contactPerson.trim(),
          category: form.category,
          email: form.email.trim(),
          phone: form.phone.trim(),
          preferredPackage: form.preferredPackage,
          budget: form.budget.trim(),
          requirements: form.requirements.trim(),
          consent: form.consent,
          submittedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      setSubmitState('sent');
      setFeedbackMessage('Thank you. Your enquiry has been delivered successfully.');
      setForm(INITIAL_STATE);
    } catch {
      setSubmitState('error');
      setFeedbackMessage(
        'We could not reach the enquiry endpoint right now. Please copy your brief below or contact us directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const mailtoUrl = buildMailtoUrl(
    `Website Enquiry – ${form.businessName || 'New Project'}`,
    buildBriefText()
  );
  const waUrl = buildWhatsAppUrl(buildBriefText());

  const inputBase = 'field';
  return (
    <section id="contact" className="wrap sectionSpace split" tabIndex={-1}>
      <div>
        <p className="kicker">06 / Enquiries</p><h2>Start your <em>project.</em></h2>
        <p className="bio">Tell us about your business. Review your brief here, then send it in WhatsApp or your email app.</p>
        <a className="direct" href={'tel:+'+siteConfig.contact.whatsappNumber}>{siteConfig.contact.phoneDisplay}</a>
        <a className="direct" href={'mailto:'+siteConfig.contact.email}>{siteConfig.contact.email}</a>
        <a className="direct" href={buildWhatsAppUrl('Hi Rayzr Digital, I’d like to start a project.')!}>Chat on WhatsApp ↗</a>
      </div>
      <div>
          <form onChange={()=>{setSubmitState('idle');setErrors({})}}
            onSubmit={handleSubmit}
            noValidate
          >
            {/* Hidden anti-spam honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website_hp">Leave blank</label>
              <input
                id="website_hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.websiteHoneypot}
                onChange={(e) => setForm({ ...form, websiteHoneypot: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="businessName" className="block text-xs font-medium text-[#D4D7DF]">
                  Business name *
                </label>
                <input
                  id="businessName" aria-invalid={!!errors.businessName} aria-describedby={errors.businessName ? 'businessNameError' : undefined}
                  type="text"
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="e.g., Spice Courtyard"
                  className={inputBase}
                />
                {errors.businessName && (
                  <p id="businessNameError" role="alert" className="mt-1 text-xs text-rose-300">{errors.businessName}</p>
                )}
              </div>

              <div>
                <label htmlFor="contactPerson" className="block text-xs font-medium text-[#D4D7DF]">
                  Contact person *
                </label>
                <input
                  id="contactPerson" aria-invalid={!!errors.contactPerson} aria-describedby={errors.contactPerson ? 'contactPersonError' : undefined}
                  type="text"
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  placeholder="Your full name"
                  className={inputBase}
                />
                {errors.contactPerson && (
                  <p id="contactPersonError" role="alert" className="mt-1 text-xs text-rose-300">{errors.contactPerson}</p>
                )}
              </div>

              <div>
                <label htmlFor="category" className="block text-xs font-medium text-[#D4D7DF]">
                  Business category
                </label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className={inputBase}
                >
                  <option value="Restaurant">Restaurant</option>
                  <option value="Café">Café</option>
                  <option value="Gym / Fitness Studio">Gym / Fitness Studio</option>
                  <option value="Salon / Beauty Studio">Salon / Beauty Studio</option>
                  <option>Product Brand / E-commerce</option><option value="Other Business">Other Business</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="preferredPackage"
                  className="block text-xs font-medium text-[#D4D7DF]"
                >
                  Preferred package
                </label>
                <select
                  id="preferredPackage"
                  value={form.preferredPackage}
                  onChange={(e) => setForm({ ...clearEstimate(form), preferredPackage: e.target.value })}
                  className={inputBase}
                >
                  <option value="Basic (₹2,999)">Basic (₹2,999)</option>
                  <option value="Professional (₹5,999)">Professional (₹5,999)</option>
                  <option value="Premium (₹9,999)">Premium (₹9,999)</option>
                  <option value="Custom Quotation">Custom Quotation</option>
                </select>
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-medium text-[#D4D7DF]">
                  Email address *
                </label>
                <input
                  id="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'emailError' : undefined}
                  type="email" autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@yourbusiness.com"
                  className={inputBase}
                />
                {errors.email && (
                  <p id="emailError" role="alert" className="mt-1 text-xs text-rose-300">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs font-medium text-[#D4D7DF]">
                  Phone number *
                </label>
                <input
                  id="phone" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'phoneError' : undefined}
                  type="tel" autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98XXXXXXXX"
                  className={inputBase}
                />
                {errors.phone && (
                  <p id="phoneError" role="alert" className="mt-1 text-xs text-rose-300">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="budget" className="block text-xs font-medium text-[#D4D7DF]">
                Optional budget estimate
              </label>
              <input
                id="budget"
                type="text"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                placeholder="e.g., ₹5,999 – ₹8,000"
                className={inputBase}
              />
            </div>

            <div className="mt-5">
              <label htmlFor="requirements" className="block text-xs font-medium text-[#D4D7DF]">
                Project requirements *
              </label>
              <textarea
                id="requirements" maxLength={1800} aria-invalid={!!errors.requirements} aria-describedby={errors.requirements ? 'requirementsError' : undefined}
                rows={4}
                value={form.requirements}
                onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                placeholder="Tell us what pages, menus, booking flow, or features you need..."
                className={inputBase}
              />
              {errors.requirements && (
                <p id="requirementsError" role="alert" className="mt-1 text-xs text-rose-300">{errors.requirements}</p>
              )}
            </div>

            <div className="mt-5">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#B8BDC9]">
                <input
                  type="checkbox" id="consent" aria-invalid={!!errors.consent}
                  checked={form.consent}
                  onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-[#7C5CFF]"
                />
                <span>
                  I consent to Rayzr Digital contacting me regarding this website enquiry.
                </span>
              </label>
              {errors.consent && (
                <p id="consentError" role="alert" className="mt-1 text-xs text-rose-300">{errors.consent}</p>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#F5F4F0] px-6 py-3 text-sm font-semibold text-[#08080A] hover:bg-[#9E86FF] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Submitting...' : 'Review your brief'}
              </button>
            </div>

            {/* Honest Feedback Banner */}
            {submitState !== 'idle' && (
              <div
                role="status"
                className={`mt-6 rounded-lg border p-4 text-xs leading-relaxed ${
                  submitState === 'sent'
                    ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-100'
                    : submitState === 'error'
                      ? 'border-rose-400/35 bg-rose-400/10 text-rose-100'
                      : 'border-amber-400/35 bg-amber-400/10 text-amber-100'
                }`}
              >
                <p className="font-medium">{feedbackMessage}</p>{submitState!=='sent' && <pre className="brief">{buildBriefText()}</pre>}

                {submitState !== 'sent' && (
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex items-center gap-1.5 rounded border border-white/25 bg-black/30 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/50 cursor-pointer"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {copied ? 'Enquiry brief copied' : 'Copy enquiry brief'}
                    </button>

                    {mailtoUrl && (
                      <a
                        href={mailtoUrl}
                        className="inline-flex items-center gap-1.5 rounded border border-white/25 bg-black/30 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/50"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Open email client
                      </a>
                    )}

                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded border border-white/25 bg-black/30 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/50"
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        Open WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </form>
        </div>
    </section>
  );
}
