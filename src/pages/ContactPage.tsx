import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { apiRequest } from '../services/api.ts';
import { useToast } from '../context/ToastContext.tsx';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      });
      showToast(res.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF4EC] py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">Concierge</p>
          <h1 className="font-serif-display text-4xl font-normal text-[#2A2118]">Get in Touch</h1>
          <p className="text-base text-[#4A3D30] leading-relaxed">
            Whether you are planning bespoke corporate gift boxes, wholesale tastings, or need assistance with an existing order, our concierge team responds within one business day.
          </p>

          <div className="space-y-4 pt-4 border-t border-[#2A2118]/12 text-sm text-[#2A2118]">
            <div className="flex items-start gap-3">
              <Mail className="w-4.5 h-4.5 text-[#C79A67] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Email</p>
                <p className="text-[#5E4E3E]">concierge@hiven.store</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4.5 h-4.5 text-[#C79A67] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Phone</p>
                <p className="text-[#5E4E3E] tabular-nums">+91 80 4123 8910 (Mon–Sat, 10 AM – 6 PM IST)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4.5 h-4.5 text-[#C79A67] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Atelier</p>
                <p className="text-[#5E4E3E]">14 Lavelle Road, Shanthala Nagar, Bengaluru 560001</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="p-6 sm:p-8 rounded-2xl bg-[#F2E6D3]/60 border border-[#2A2118]/12 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#5E4E3E] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#5E4E3E] mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.12em] text-[#5E4E3E] mb-1.5">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Order inquiry, Corporate Gifting, Product question..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.12em] text-[#5E4E3E] mb-1.5">Message</label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
