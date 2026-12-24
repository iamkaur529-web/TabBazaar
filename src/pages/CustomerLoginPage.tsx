import React, { useState } from 'react';
import { LogOut, Globe } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProductCard } from '../components/ProductCard';
import { formatDateShort } from '../utils/format';

export function CustomerLoginPage() {
  const {
    lang,
    t,
    user,
    signInDemo,
    signOutDemo,
    setLanguage,
    products,
    wishlistIds,
    enquiries,
    navigate,
  } = useMarketplace();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    signInDemo({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim() || 'India',
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-blue-700">DEMO · Customer Account</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{t.login.title}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{t.login.sub}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Login or signed-in profile */}
        <section className="lg:col-span-5 space-y-6">
          {user ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-blue-700">{t.login.signedInAs}</p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">{user.name}</h2>
                  <p className="mt-0.5 text-sm text-slate-600">{user.email}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {user.city} {user.phone ? `· ${user.phone}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={signOutDemo}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.login.signOut}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">{t.login.signInHeading}</h2>
              <form onSubmit={handleSignIn} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.login.nameLabel} *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.login.emailLabel} *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.login.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.login.cityLabel}
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  {t.login.signInBtn}
                </button>
              </form>
            </div>
          )}

          {/* Language Preference */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Globe className="h-4 w-4 text-blue-700" aria-hidden="true" />
              {t.login.prefsTitle}
            </h2>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`flex-1 rounded-lg border px-4 py-2 text-sm font-semibold ${
                  lang === 'en'
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`flex-1 rounded-lg border px-4 py-2 text-sm font-semibold ${
                  lang === 'hi'
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                हिंदी (Hindi)
              </button>
            </div>
          </div>

          {/* Saved Enquiries */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">{t.login.enquiriesTitle}</h2>
            {enquiries.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">{t.login.enquiriesEmpty}</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100 space-y-3">
                {enquiries.map((enq) => (
                  <li key={enq.id} className="pt-3 first:pt-0 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 truncate">
                        {enq.productTitle}
                      </span>
                      <span className="text-xs font-medium text-blue-700 shrink-0">
                        {enq.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{enq.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatDateShort(enq.createdAt, lang)} · {enq.id}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Wishlist */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              {t.login.wishlistTitle} ({wishlistProducts.length})
            </h2>
            <button
              type="button"
              onClick={() => navigate('all')}
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              {t.home.viewAll}
            </button>
          </div>

          {wishlistProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
              {t.login.wishlistEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {wishlistProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
