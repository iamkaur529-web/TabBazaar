import React, { useState } from 'react';
import { ChevronDown, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

const FAQS = {
  en: [
    {
      q: 'Why are online payments disabled right now?',
      a: 'This build is the TabBazaar prototype. Real payments remain intentionally disabled until a live payment gateway and secure backend are integrated and verified.',
    },
    {
      q: 'Are these listings, sellers, and prices real?',
      a: 'No. Every sample product, seller name, and enquiry is clearly labeled DEMO to show the full marketplace workflow without inventing fake reviews or misleading discounts.',
    },
    {
      q: 'How are Refurbished and Used tablet grades defined?',
      a: 'Grade A refurbished units show minimal wear with tested battery health and refurbisher warranty. Grade B allows visible light cosmetic marks. Used listings disclose honest owner wear notes and typically carry short seller-check periods.',
    },
    {
      q: 'How do TabBazaar affiliate links work?',
      a: 'When approved partner links go live, clicking them redirects you to the partner retailer. TabBazaar may earn a small commission without increasing your purchase price.',
    },
    {
      q: 'When are seller fees charged?',
      a: 'Seller listing, commission, and sponsored placement fees are only active when explicitly enabled by the platform admin and connected to live billing. During this DEMO, all fees are ₹0.',
    },
  ],
  hi: [
    {
      q: 'ऑनलाइन भुगतान अभी बंद क्यों है?',
      a: 'यह TabBazaar का प्रोटोटाइप संस्करण है। सुरक्षित बैकएंड और पेमेंट गेटवे जुड़ने तक असली भुगतान जानबूझकर बंद रखा गया है।',
    },
    {
      q: 'क्या ये लिस्टिंग, विक्रेता और कीमतें असली हैं?',
      a: 'नहीं। सभी नमूना उत्पाद, विक्रेता नाम और पूछताछ स्पष्ट रूप से DEMO चिह्नित हैं ताकि बिना नकली रिव्यू या फर्जी डिस्काउंट के कार्यप्रणाली दिखाई जा सके।',
    },
    {
      q: 'रीफर्बिश्ड और पुराने टैबलेट की ग्रेडिंग कैसे होती है?',
      a: 'Grade A रीफर्बिश्ड यूनिट में कम निशान और जांची हुई बैटरी हेल्थ व वारंटी होती है। Grade B में हल्के बाहरी निशान हो सकते हैं। पुराने टैबलेट में विक्रेता द्वारा सही स्थिति नोट्स दिए जाते हैं।',
    },
    {
      q: 'TabBazaar एफिलिएट लिंक कैसे काम करते हैं?',
      a: 'लाइव होने पर स्वीकृत पार्टनर लिंक पर क्लिक करने से आप पार्टनर स्टोर पर जाएंगे। बिना आपकी कीमत बढ़ाए TabBazaar को छोटा कमीशन मिल सकता है।',
    },
    {
      q: 'विक्रेता शुल्क कब लिया जाता है?',
      a: 'लिस्टिंग, कमीशन और प्रायोजित शुल्क केवल एडमिन द्वारा चालू करने और लाइव बिलिंग जुड़ने पर लागू होते हैं। इस DEMO में सभी शुल्क ₹0 हैं।',
    },
  ],
};

export function SupportPage() {
  const { lang, t, addTicket } = useMarketplace();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Support');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    addTicket({
      name: name.trim(),
      email: email.trim(),
      topic,
      message: message.trim(),
    });
    setName('');
    setEmail('');
    setMessage('');
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-blue-700">DEMO · Contact & Help</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{t.support.title}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{t.support.sub}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">{t.support.formTitle}</h2>

          {sent && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
              <CheckCircle2 className="h-4 w-4 text-blue-700" />
              <span>{t.support.sentMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.support.name} *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.support.email} *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.support.topic}</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="General Support">General Support</option>
                <option value="Warranty & Condition">Warranty & Condition</option>
                <option value="Seller Onboarding">Seller Onboarding</option>
                <option value="Affiliate Links">Affiliate Links</option>
                <option value="Report Listing">Report Listing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.support.message} *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              {t.support.sendBtn}
            </button>
          </form>
        </section>

        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">{t.support.infoTitle}</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">{t.support.emailLabel}</dt>
                <dd className="font-mono text-slate-900">support@tabbazaar.example</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.support.hoursLabel}</dt>
                <dd className="text-slate-900">{t.support.hoursValue}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.support.locationLabel}</dt>
                <dd className="text-slate-900">{t.support.locationValue}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      {/* FAQ Accordion */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">{t.support.faqTitle}</h2>
        <div className="mt-4 divide-y divide-slate-200">
          {FAQS[lang].map((item, idx) => {
            const open = openIdx === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? null : idx)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                      open ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {open && <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
