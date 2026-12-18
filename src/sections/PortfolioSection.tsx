import { useEffect, useState, type ReactNode } from 'react';

interface PortfolioSectionProps {
  title: string;
  isOpen: boolean;
  isClosing: boolean;
  onBack: () => void;
  children: ReactNode;
}

export function PortfolioSection({
  title,
  isOpen,
  isClosing,
  onBack,
  children,
}: PortfolioSectionProps) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (isOpen && !isClosing) {
      const id = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(id);
    }
    setEntered(false);
  }, [isOpen, isClosing]);

  if (!isOpen && !isClosing) return null;

  return (
    <div
      className={`section-overlay ${entered && !isClosing ? 'is-open' : ''} ${isClosing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="section-content-wrapper">
        <button type="button" className="navigate-btn" onClick={onBack}>
          navigate aakkuuu1
        </button>
        {children}
      </div>
    </div>
  );
}
