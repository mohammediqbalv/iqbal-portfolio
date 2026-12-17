import { PortfolioSection } from './PortfolioSection';
import { ContactIcons } from '../components/ContactIcons';
import { site } from '../data/site';

interface ContactSectionProps {
  isOpen: boolean;
  isClosing: boolean;
  onBack: () => void;
}

export function ContactSection({ isOpen, isClosing, onBack }: ContactSectionProps) {
  return (
    <PortfolioSection
      title="Contact Me"
      isOpen={isOpen}
      isClosing={isClosing}
      onBack={onBack}
    >
      <div className="about-layout">
        <h2 className="about-heading">
          Let's talk.
        </h2>
        <div className="about-body contact-body">
          <ContactIcons />
          <p className="contact-message">
            {site.location} · {site.phone}
          </p>
          <div className="contact-name-badge">
            {site.name}
          </div>
        </div>
      </div>
    </PortfolioSection>
  );
}
