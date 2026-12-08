import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  ariaLabel: string;
  defaultTabId?: string;
  activeTabId?: string;
  onTabChange?: (tabId: string) => void;
  className?: string;
}

export function Tabs({
  tabs,
  ariaLabel,
  defaultTabId,
  activeTabId: controlledActiveTabId,
  onTabChange,
  className = '',
}: TabsProps) {
  const baseId = useId();
  const [uncontrolledTabId, setUncontrolledTabId] = useState<string>(
    () => defaultTabId ?? tabs[0]?.id ?? '',
  );
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  if (tabs.length === 0) {
    return null;
  }

  const isControlled = controlledActiveTabId !== undefined;
  const resolvedActiveId = isControlled
    ? controlledActiveTabId
    : uncontrolledTabId;

  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === resolvedActiveId),
  );
  const currentTabId = tabs[activeIndex]?.id ?? tabs[0].id;

  const selectTabByIndex = (nextIndex: number, moveFocus: boolean) => {
    const targetTab = tabs[nextIndex];
    if (!targetTab) return;

    if (!isControlled) {
      setUncontrolledTabId(targetTab.id);
    }
    onTabChange?.(targetTab.id);

    if (moveFocus) {
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const lastIndex = tabs.length - 1;
    let nextIndex: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case 'ArrowLeft':
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    // Automatic activation: moving keyboard focus immediately activates the tab
    selectTabByIndex(nextIndex, true);
  };

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        className="flex flex-wrap gap-1 border-b border-[#E2E8F0]"
      >
        {tabs.map((tab, index) => {
          const isSelected = tab.id === currentTabId;
          const tabDomId = `${baseId}-tab-${tab.id}`;
          const panelDomId = `${baseId}-panel-${tab.id}`;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={tabDomId}
              aria-selected={isSelected}
              aria-controls={panelDomId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectTabByIndex(index, false)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`relative -mb-px min-h-[42px] whitespace-nowrap shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors duration-150 ${
                isSelected
                  ? 'border-[#6366F1] text-[#4338CA]'
                  : 'border-transparent text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => {
        const isSelected = tab.id === currentTabId;
        const tabDomId = `${baseId}-tab-${tab.id}`;
        const panelDomId = `${baseId}-panel-${tab.id}`;

        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={panelDomId}
            aria-labelledby={tabDomId}
            hidden={!isSelected}
            tabIndex={isSelected ? 0 : -1}
            className={
              isSelected
                ? 'block pt-5 text-sm leading-relaxed text-[#334155]'
                : 'hidden'
            }
          >
            {tab.content}
          </div>
        );
      })}
    </div>
  );
}
