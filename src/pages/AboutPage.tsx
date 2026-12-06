import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { ResilientImage } from '../components/ResilientImage';
import { useStudio } from '../context/StudioContext';

const PROCESS_STEPS = [
  {
    step: '01.',
    title: 'Discover',
    description: "Understand the client's business, goals and requirements.",
  },
  {
    step: '02.',
    title: 'Strategize',
    description: 'Plan the right digital solution for the project.',
  },
  {
    step: '03.',
    title: 'Create',
    description: 'Develop, design and refine the deliverables.',
  },
  {
    step: '04.',
    title: 'Deliver & Improve',
    description:
      'Present the completed project and provide support according to the agreed scope.',
  },
];

export function AboutPage() {
  const { data } = useStudio();
  const { siteContent } = data;

  return (
    <>
      <PageMeta
        title="About Fakhrul Bashar — Bashar AI Studio"
        description="Technology Meets Creativity. Meet Fakhrul Bashar, Engineering student, entrepreneur, and AI enthusiast behind Bashar AI Studio."
      />

      {/* Hero Split */}
      <section className="bg-white border-b border-[#E2E8F0] py-16 lg:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold text-[#2563EB]">
                Founder &amp; Studio Story
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-[#111827] leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', textWrap: 'balance' }}
              >
                {siteContent.aboutHeadline}
              </h1>
              <p className="text-lg sm:text-xl text-[#111827] font-medium leading-relaxed max-w-2xl">
                {siteContent.founderIntro}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Start a Conversation</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-sm font-semibold text-[#111827] transition-colors whitespace-nowrap"
                >
                  View Services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:p-4">
                <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-slate-100">
                  <ResilientImage
                    src={siteContent.founderPortraitUrl}
                    alt={`Portrait of ${siteContent.founderName}, Founder of Bashar AI Studio`}
                    fallbackTitle={siteContent.founderName}
                    priority
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="pt-4 pb-1 px-2 flex items-center justify-between">
                  <div>
                    <p className="font-display text-base font-bold text-[#111827]">
                      {siteContent.founderName}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Founder · Bashar AI Studio
                    </p>
                  </div>
                  <Link
                    to="/admin?tab=content"
                    className="text-xs font-medium text-[#2563EB] hover:underline"
                  >
                    Update Photo
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Narrative Pillars */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {[
              { title: 'About Me', body: siteContent.aboutMeText },
              { title: 'My Vision', body: siteContent.aboutVisionText },
              { title: 'What I Do', body: siteContent.aboutWhatIDoText },
              { title: 'My Approach', body: siteContent.aboutApproachText },
            ].map((block) => (
              <article
                key={block.title}
                className="rounded-2xl bg-white border border-[#E2E8F0] p-7 sm:p-8 space-y-3"
              >
                <h2 className="font-display text-xl font-bold text-[#111827]">
                  {block.title}
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                  {block.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* HOW I WORK */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-12">
            <p className="text-xs font-semibold text-[#7C3AED]">Process</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827]">
              How I Work
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              A straightforward four-step workflow designed to keep communication clear from initial brief to delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 space-y-3"
              >
                <span className="inline-block font-mono-tabular text-sm font-bold text-[#2563EB]">
                  {item.step}
                </span>
                <h3 className="font-display text-lg font-bold text-[#111827]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
