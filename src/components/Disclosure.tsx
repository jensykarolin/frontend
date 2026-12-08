import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DisclosureProps {
  id?: string;
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  isOpen?: boolean;
  onToggle?: (nextOpen: boolean) => void;
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

export function Disclosure({
  id,
  title,
  children,
  defaultOpen = false,
  isOpen: controlledIsOpen,
  onToggle,
  headingLevel = 3,
  className = '',
}: DisclosureProps) {
  const generatedId = useId();
  const baseId = id ?? generatedId;
  const buttonId = `${baseId}-trigger`;
  const panelId = `${baseId}-panel`;

  const [uncontrolledOpen, setUncontrolledOpen] = useState<boolean>(defaultOpen);
  const isControlled = controlledIsOpen !== undefined;
  const expanded = isControlled ? controlledIsOpen : uncontrolledOpen;

  const handleToggle = () => {
    const next = !expanded;
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
    onToggle?.(next);
  };

  const HeadingTag = `h${headingLevel}` as const;

  return (
    <div
      className={`border-b border-[#E2E8F0] last:border-b-0 ${className}`}
    >
      <HeadingTag className="m-0">
        <button
          type="button"
          id={buttonId}
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={handleToggle}
          className="flex min-h-[48px] w-full items-center justify-between gap-4 py-3.5 text-left text-base font-semibold text-[#0F172A] transition-colors duration-150 hover:text-[#4F46E5]"
        >
          <span>{title}</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#475569] transition-transform duration-150 ${
              expanded ? 'rotate-180 text-[#4F46E5]' : 'rotate-0'
            }`}
            aria-hidden="true"
          />
        </button>
      </HeadingTag>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        hidden={!expanded}
        className={
          expanded
            ? 'block pb-4 text-sm leading-relaxed text-[#334155]'
            : 'hidden'
        }
      >
        {children}
      </div>
    </div>
  );
}
