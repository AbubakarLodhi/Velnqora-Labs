import type { Metadata } from "next";
import { PageHero } from "@/components/Blocks";
import { ContactForm } from "@/components/ContactForm";
import { ArrowRight } from "@/components/Icons";
import { services, site } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact Velnqora Labs",
  description: "Tell Velnqora Labs about your website, mobile app, AI automation, machine learning, or digital marketing project.",
  openGraph: {
    title: "Start a Project with Velnqora Labs",
    description: "Share what you want to build, improve, or explore with our digital technology team.",
  },
};

type SearchParams = Promise<{ email?: string | string[]; service?: string }>;

export default async function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  const { email: input, service } = await searchParams;
  const selectedService = services.find((item) => item.slug === service)?.title ?? "";
  const email = Array.isArray(input) ? input[0] : input;

  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        eyebrow="Start a conversation"
        title="Tell us what you’re looking to make possible."
        lead="Share a little about your project, what you want to achieve, and where you are in the process. A clear brief starts with a few useful details."
      />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container contact-layout">
          <aside className="contact-intro">
            <h2 className="display-3">A good place to start</h2>
            <p className="muted">You don’t need every detail figured out. It helps to share:</p>
            <ul className="check-list">
              <li>The challenge or opportunity you have in mind</li>
              <li>Who the product, service, or campaign is for</li>
              <li>Any timing, budget, or technical considerations</li>
            </ul>
            <p className="contact-notice">
              Prefer to email us directly? <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
            <a className="link-arrow" href="#contact-form">
              Contact our team <ArrowRight size={16} />
            </a>
          </aside>
          <ContactForm key={JSON.stringify([email, selectedService])} defaultEmail={email ?? ""} defaultService={selectedService} />
        </div>
      </section>
    </>
  );
}
