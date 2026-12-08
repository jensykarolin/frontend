import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Keyboard,
  RotateCcw,
} from 'lucide-react';
import { Modal } from './components/Modal';
import { Tabs, type TabItem } from './components/Tabs';
import { Disclosure } from './components/Disclosure';

interface ChecklistItem {
  id: string;
  component: 'modal' | 'tabs' | 'disclosure';
  title: string;
  instruction: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  // Modal checklist
  {
    id: 'modal-initial-focus',
    component: 'modal',
    title: 'Initial focus',
    instruction:
      'Open the modal with Enter or Space and verify focus lands inside the dialog immediately.',
  },
  {
    id: 'modal-tab-trap',
    component: 'modal',
    title: 'Tab focus trapping',
    instruction:
      'Press Tab repeatedly inside the modal and confirm focus loops without reaching background controls.',
  },
  {
    id: 'modal-shift-tab',
    component: 'modal',
    title: 'Shift + Tab navigation',
    instruction:
      'Press Shift + Tab on the first focusable element and verify focus wraps to the last element.',
  },
  {
    id: 'modal-escape-close',
    component: 'modal',
    title: 'Escape closing',
    instruction:
      'Press Escape while the modal is open and confirm it dismisses immediately.',
  },
  {
    id: 'modal-focus-restore',
    component: 'modal',
    title: 'Focus restoration',
    instruction:
      'After closing the modal via Cancel, Close, or Escape, verify focus returns to the Open Modal button.',
  },
  // Tabs checklist
  {
    id: 'tabs-tab-nav',
    component: 'tabs',
    title: 'Tab navigation',
    instruction:
      'Press Tab into the tablist (lands on active tab), then Tab again to enter the active panel content.',
  },
  {
    id: 'tabs-arrow-nav',
    component: 'tabs',
    title: 'Left and Right Arrow navigation',
    instruction:
      'Use ArrowRight and ArrowLeft to move between tabs and confirm wrapping from last to first.',
  },
  {
    id: 'tabs-home-end',
    component: 'tabs',
    title: 'Home and End navigation',
    instruction:
      'Press Home to jump to Profile and End to jump to Notifications.',
  },
  {
    id: 'tabs-selected-state',
    component: 'tabs',
    title: 'Correct selected tab',
    instruction:
      'Verify only the active tab has aria-selected="true" and tabIndex={0}, while inactive tabs use tabIndex={-1}.',
  },
  {
    id: 'tabs-panel-content',
    component: 'tabs',
    title: 'Correct panel content',
    instruction:
      'Confirm each tab automatically reveals its matching tabpanel and hides the others.',
  },
  // Disclosure checklist
  {
    id: 'disclosure-enter',
    component: 'disclosure',
    title: 'Enter activation',
    instruction:
      'Focus a FAQ question button and press Enter to expand and collapse its answer.',
  },
  {
    id: 'disclosure-space',
    component: 'disclosure',
    title: 'Space activation',
    instruction:
      'Focus a FAQ question button and press Space to expand and collapse its answer.',
  },
  {
    id: 'disclosure-expanded-state',
    component: 'disclosure',
    title: 'Correct expanded state',
    instruction:
      'Confirm aria-expanded updates between "false" (collapsed) and "true" (expanded).',
  },
  {
    id: 'disclosure-hidden-content',
    component: 'disclosure',
    title: 'Hidden content handling',
    instruction:
      'Collapse a FAQ item with a link inside and press Tab to verify the hidden link is skipped.',
  },
];

const STORAGE_KEY = 'accessible-playground-checklist-v1';

const COMPONENT_GROUPS: Array<{
  key: ChecklistItem['component'];
  heading: string;
  description: string;
}> = [
  {
    key: 'modal',
    heading: 'Modal Dialog Checklist',
    description: 'Verify focus trapping, Escape handling, and trigger restoration.',
  },
  {
    key: 'tabs',
    heading: 'Tabs Checklist',
    description: 'Verify roving tabIndex, arrow wrapping, and automatic panel switching.',
  },
  {
    key: 'disclosure',
    heading: 'Disclosure Checklist',
    description: 'Verify Enter/Space activation and hidden panel isolation.',
  },
];

export default function App() {
  // Modal demo state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEmptyModalOpen, setIsEmptyModalOpen] = useState(false);
  const [displayName, setDisplayName] = useState('Jordan Lee');
  const [draftName, setDraftName] = useState('Jordan Lee');
  const [modalFeedback, setModalFeedback] = useState<string>('');
  const modalInputId = useId();
  const testingHeadingRef = useRef<HTMLHeadingElement | null>(null);

  // Tabs demo interactive state
  const [activeTab, setActiveTab] = useState<string>('profile');
  const [keyboardHintsEnabled, setKeyboardHintsEnabled] = useState<boolean>(true);
  const [liveAnnouncementsEnabled, setLiveAnnouncementsEnabled] = useState<boolean>(true);
  const [notifyAuditReminders, setNotifyAuditReminders] = useState<boolean>(true);
  const [notifyApgDigest, setNotifyApgDigest] = useState<boolean>(false);
  const [unreadAlerts, setUnreadAlerts] = useState<number>(2);

  // Disclosure demo state
  const [faqOpenMap, setFaqOpenMap] = useState<Record<string, boolean>>({
    react: false,
    typescript: false,
    accessibility: false,
  });

  // Checklist persistence
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (parsed && typeof parsed === 'object') {
          return parsed as Record<string, boolean>;
        }
      }
    } catch {
      // Ignore malformed storage
    }
    return {};
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedItems]);

  const testedCount = useMemo(
    () => CHECKLIST_ITEMS.filter((item) => Boolean(checkedItems[item.id])).length,
    [checkedItems],
  );
  const totalChecks = CHECKLIST_ITEMS.length;

  const openPrimaryModal = () => {
    setDraftName(displayName);
    setIsModalOpen(true);
  };

  const handleModalSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draftName.trim();
    if (trimmed) {
      setDisplayName(trimmed);
      setModalFeedback(`Saved display name "${trimmed}". Focus returned to trigger.`);
    } else {
      setModalFeedback('Submitted without changing display name. Focus returned to trigger.');
    }
    setIsModalOpen(false);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setModalFeedback('Modal closed without saving. Focus returned to the Open Modal button.');
  };

  const handleEmptyModalClose = () => {
    setIsEmptyModalOpen(false);
    setModalFeedback('Empty-focusables modal dismissed. Focus returned to trigger.');
  };

  const toggleChecklistItem = (id: string) => {
    setCheckedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const resetChecklist = () => {
    setCheckedItems({});
  };

  const jumpToTesting = () => {
    const section = document.getElementById('testing');
    section?.scrollIntoView({ behavior: 'smooth' });
    testingHeadingRef.current?.focus({ preventScroll: true });
  };

  const tabItems: TabItem[] = [
    {
      id: 'profile',
      label: 'Profile',
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Reviewer Profile
            </h3>
            <p className="mt-1 text-sm text-[#475569]">
              Active profile details used across the playground demonstrations.
            </p>
          </div>
          <dl className="grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-[#475569]">Display Name</dt>
              <dd className="mt-1 text-sm font-semibold text-[#0F172A]">
                {displayName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#475569]">Role</dt>
              <dd className="mt-1 text-sm font-semibold text-[#0F172A]">
                Frontend Accessibility Engineer
              </dd>
            </div>
          </dl>
          <div className="pt-1">
            <button
              type="button"
              onClick={openPrimaryModal}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors duration-150 hover:bg-[#F8FAFC]"
            >
              Edit display name in modal
            </button>
          </div>
        </div>
      ),
    },
    {
      id: 'settings',
      label: 'Settings',
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Playground Behavior
            </h3>
            <p className="mt-1 text-sm text-[#475569]">
              Adjust live feedback cues while testing keyboard navigation.
            </p>
          </div>
          <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={keyboardHintsEnabled}
                onChange={(e) => setKeyboardHintsEnabled(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#6366F1]"
              />
              <span>
                <span className="block text-sm font-medium text-[#0F172A]">
                  Show keyboard shortcut reference
                </span>
                <span className="block text-xs text-[#475569]">
                  Displays keycaps alongside each component demonstration.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={liveAnnouncementsEnabled}
                onChange={(e) => setLiveAnnouncementsEnabled(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#6366F1]"
              />
              <span>
                <span className="block text-sm font-medium text-[#0F172A]">
                  Polite status announcements
                </span>
                <span className="block text-xs text-[#475569]">
                  Updates the aria-live status message when modal actions complete.
                </span>
              </span>
            </label>
          </div>
        </div>
      ),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      content: (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">
                Audit Alerts
              </h3>
              <p className="mt-1 text-sm text-[#475569]">
                <span className="tabular-nums font-medium text-[#0F172A]">
                  {unreadAlerts}
                </span>{' '}
                unread items in queue
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUnreadAlerts(0)}
              disabled={unreadAlerts === 0}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors duration-150 hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Mark all read
            </button>
          </div>

          <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={notifyAuditReminders}
                onChange={(e) => setNotifyAuditReminders(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#6366F1]"
              />
              <span className="text-sm text-[#0F172A]">
                Keyboard focus-trap verification reminders
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={notifyApgDigest}
                onChange={(e) => setNotifyApgDigest(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#6366F1]"
              />
              <span className="text-sm text-[#0F172A]">
                W3C ARIA Authoring Practices update notes
              </span>
            </label>
          </div>
        </div>
      ),
    },
  ];

  const anyFaqOpen = Object.values(faqOpenMap).some(Boolean);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-4">
          <a
            href="#playground"
            className="whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-[#0F172A]"
          >
            Accessible Components Playground
          </a>

          <nav
            aria-label="Primary navigation"
            className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#475569]"
          >
            <a
              href="#playground"
              className="whitespace-nowrap shrink-0 hover:text-[#0F172A] hover:underline hover:underline-offset-4"
            >
              Playground
            </a>
            <a
              href="#components"
              className="whitespace-nowrap shrink-0 hover:text-[#0F172A] hover:underline hover:underline-offset-4"
            >
              Components
            </a>
            <a
              href="#guide"
              className="whitespace-nowrap shrink-0 hover:text-[#0F172A] hover:underline hover:underline-offset-4"
            >
              Accessibility Guide
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={jumpToTesting}
              className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap shrink-0 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#4F46E5]"
            >
              Testing Checklist
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* Hero Section */}
        <section
          id="playground"
          className="border-b border-[#E2E8F0] bg-white py-14 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-6">
            <p className="text-sm font-medium text-[#475569]">
              <span>React + TypeScript</span>
              <span aria-hidden="true" className="mx-2 text-[#CBD5E1]">
                ·
              </span>
              <span>Learn, explore and test accessible React components</span>
            </p>

            <h1 className="mt-4 max-w-2xl text-[clamp(2.25rem,4vw,3.25rem)] font-bold leading-[1.12] tracking-tight text-[#0F172A] [text-wrap:balance]">
              Build Interfaces Everyone Can Use.
            </h1>

            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#334155]">
              Every component below is built from scratch with semantic HTML,
              explicit ARIA roles, and predictable keyboard interaction—no
              headless UI libraries or hidden shortcuts. Put your mouse aside and
              test each pattern with <span className="kbd-key">Tab</span>,{' '}
              <span className="kbd-key">Arrow</span> keys,{' '}
              <span className="kbd-key">Enter</span>,{' '}
              <span className="kbd-key">Space</span>, and{' '}
              <span className="kbd-key">Escape</span>.
            </p>

            {/* Three Component Summary Cards */}
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              <article className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A]">
                    Modal Dialog
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    Traps keyboard focus inside an active overlay, locks the
                    background with <code className="font-mono text-xs text-[#0F172A]">inert</code>,
                    and restores focus to the trigger on close.
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#475569]">
                  <span className="font-mono">role=&quot;dialog&quot;</span>
                  <a
                    href="#modal-demo"
                    className="font-semibold text-[#4F46E5] hover:underline hover:underline-offset-4"
                  >
                    Test Modal
                  </a>
                </div>
              </article>

              <article className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A]">Tabs</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    Uses roving <code className="font-mono text-xs text-[#0F172A]">tabIndex</code>{' '}
                    with automatic activation, Left/Right arrow wrapping, and
                    Home/End shortcuts.
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#475569]">
                  <span className="font-mono">role=&quot;tablist&quot;</span>
                  <a
                    href="#tabs-demo"
                    className="font-semibold text-[#4F46E5] hover:underline hover:underline-offset-4"
                  >
                    Test Tabs
                  </a>
                </div>
              </article>

              <article className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A]">
                    Disclosure
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    Semantic <code className="font-mono text-xs text-[#0F172A]">&lt;button&gt;</code>{' '}
                    triggers paired with <code className="font-mono text-xs text-[#0F172A]">aria-expanded</code>{' '}
                    and non-focusable collapsed panels.
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#475569]">
                  <span className="font-mono">aria-expanded</span>
                  <a
                    href="#disclosure-demo"
                    className="font-semibold text-[#4F46E5] hover:underline hover:underline-offset-4"
                  >
                    Test Disclosure
                  </a>
                </div>
              </article>
            </div>

            {/* Accessibility Verification Status Bar (driven strictly by real user checklist state) */}
            <div
              aria-label="Manual accessibility testing status"
              className="mt-8 flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white px-6 py-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3 sm:items-center">
                {testedCount === totalChecks ? (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D] sm:mt-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#4F46E5] sm:mt-0"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Verification Status:{' '}
                    {testedCount === 0
                      ? 'Not yet tested'
                      : testedCount === totalChecks
                        ? 'All manual checks verified'
                        : 'Manual testing in progress'}
                  </p>
                  <p className="text-xs text-[#475569]">
                    Keyboard compliance requires hands-on testing. Track each
                    criterion in the checklist below.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5 shrink-0">
                <span className="font-mono text-sm font-semibold tabular-nums text-[#0F172A]">
                  {testedCount} / {totalChecks} tested
                </span>
                <a
                  href="#testing"
                  className="text-sm font-semibold text-[#4F46E5] hover:underline hover:underline-offset-4 whitespace-nowrap"
                >
                  Open checklist
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Component Demonstrations */}
        <section id="components" className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl space-y-16 px-6">
            {/* 1. MODAL DIALOG DEMONSTRATION */}
            <div
              id="modal-demo"
              className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-[#4F46E5]">
                  01. Focus Trap &amp; Restoration
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">
                  Modal Dialog
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                  Opens a top-layer dialog via React portal while marking the
                  rest of the page <code className="font-mono text-xs text-[#0F172A]">inert</code>{' '}
                  and <code className="font-mono text-xs text-[#0F172A]">aria-hidden=&quot;true&quot;</code>{' '}
                  so background elements cannot be clicked or tabbed to.
                </p>

                {keyboardHintsEnabled ? (
                  <dl className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-xs">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">Move focus forward</dt>
                      <dd className="kbd-key">Tab</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">Move focus backward</dt>
                      <dd className="flex items-center gap-1">
                        <span className="kbd-key">Shift</span>
                        <span aria-hidden="true">+</span>
                        <span className="kbd-key">Tab</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">Dismiss dialog</dt>
                      <dd className="kbd-key">Escape</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">ARIA contract</dt>
                      <dd className="font-mono text-[#0F172A]">
                        role=&quot;dialog&quot; · aria-modal
                      </dd>
                    </div>
                  </dl>
                ) : null}
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
                <h3 className="text-base font-semibold text-[#0F172A]">
                  Interactive Modal Sandbox
                </h3>
                <p className="mt-1.5 text-sm text-[#475569]">
                  Current saved display name:{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    {displayName}
                  </strong>
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={openPrimaryModal}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#6366F1] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#4F46E5]"
                  >
                    Open Modal
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEmptyModalOpen(true)}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors duration-150 hover:bg-[#F8FAFC]"
                  >
                    Test Empty Modal Edge Case
                  </button>
                </div>

                {liveAnnouncementsEnabled ? (
                  <div
                    aria-live="polite"
                    className="mt-5 min-h-[24px] text-xs font-medium text-[#475569]"
                  >
                    {modalFeedback || 'Activate "Open Modal" using Enter, Space, or click.'}
                  </div>
                ) : null}
              </div>
            </div>

            <hr className="border-[#E2E8F0]" />

            {/* 2. TABS DEMONSTRATION */}
            <div
              id="tabs-demo"
              className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-[#4F46E5]">
                  02. Roving TabIndex &amp; Automatic Activation
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">
                  Tabs
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                  Only the selected tab participates in the document{' '}
                  <code className="font-mono text-xs text-[#0F172A]">Tab</code> order (
                  <code className="font-mono text-xs text-[#0F172A]">tabIndex=&#123;0&#125;</code>).
                  Arrow keys immediately move focus and activate the corresponding
                  panel.
                </p>

                {keyboardHintsEnabled ? (
                  <dl className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-xs">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">Enter / leave tablist</dt>
                      <dd className="kbd-key">Tab</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">Previous / next tab</dt>
                      <dd className="flex items-center gap-1">
                        <span className="kbd-key">←</span>
                        <span className="kbd-key">→</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">First / last tab</dt>
                      <dd className="flex items-center gap-1">
                        <span className="kbd-key">Home</span>
                        <span className="kbd-key">End</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">ARIA contract</dt>
                      <dd className="font-mono text-[#0F172A]">
                        tablist · tab · tabpanel
                      </dd>
                    </div>
                  </dl>
                ) : null}
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
                <Tabs
                  ariaLabel="Account settings sections"
                  tabs={tabItems}
                  activeTabId={activeTab}
                  onTabChange={setActiveTab}
                />
              </div>
            </div>

            <hr className="border-[#E2E8F0]" />

            {/* 3. DISCLOSURE DEMONSTRATION */}
            <div
              id="disclosure-demo"
              className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-[#4F46E5]">
                  03. Semantic Expand &amp; Collapse
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">
                  Disclosure FAQ
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                  Uses native <code className="font-mono text-xs text-[#0F172A]">&lt;button&gt;</code>{' '}
                  triggers linked via{' '}
                  <code className="font-mono text-xs text-[#0F172A]">aria-controls</code>.
                  Collapsed answers use <code className="font-mono text-xs text-[#0F172A]">hidden</code>{' '}
                  and <code className="font-mono text-xs text-[#0F172A]">display: none</code>{' '}
                  so hidden links cannot receive keyboard focus.
                </p>

                {keyboardHintsEnabled ? (
                  <dl className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-xs">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">Toggle section</dt>
                      <dd className="flex items-center gap-1">
                        <span className="kbd-key">Enter</span>
                        <span className="text-[#475569]">or</span>
                        <span className="kbd-key">Space</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">Navigate questions</dt>
                      <dd className="flex items-center gap-1">
                        <span className="kbd-key">Tab</span>
                        <span aria-hidden="true">/</span>
                        <span className="kbd-key">Shift+Tab</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#475569]">ARIA contract</dt>
                      <dd className="font-mono text-[#0F172A]">
                        aria-expanded · aria-controls
                      </dd>
                    </div>
                  </dl>
                ) : null}
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
                <div className="mb-3 flex items-center justify-between gap-4 border-b border-[#E2E8F0] pb-3">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    Frequently Asked Questions
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextState = !anyFaqOpen;
                      setFaqOpenMap({
                        react: nextState,
                        typescript: nextState,
                        accessibility: nextState,
                      });
                    }}
                    className="text-xs font-semibold text-[#4F46E5] hover:underline hover:underline-offset-4"
                  >
                    {anyFaqOpen ? 'Collapse all' : 'Expand all'}
                  </button>
                </div>

                <div>
                  <Disclosure
                    id="faq-react"
                    title="What is React?"
                    isOpen={faqOpenMap.react}
                    onToggle={(open) =>
                      setFaqOpenMap((prev) => ({ ...prev, react: open }))
                    }
                  >
                    <p>
                      React is a JavaScript library for building declarative,
                      component-based user interfaces. Because components manage
                      explicit state like <code className="font-mono text-xs text-[#0F172A]">isOpen</code>{' '}
                      and <code className="font-mono text-xs text-[#0F172A]">activeTab</code>,
                      ARIA attributes can stay synchronized with UI behavior.
                    </p>
                    <p className="mt-2">
                      <a
                        href="#guide"
                        className="font-medium text-[#4F46E5] underline underline-offset-4 hover:text-[#3730A3]"
                      >
                        Review React ARIA patterns in the guide
                      </a>
                    </p>
                  </Disclosure>

                  <Disclosure
                    id="faq-typescript"
                    title="What is TypeScript?"
                    isOpen={faqOpenMap.typescript}
                    onToggle={(open) =>
                      setFaqOpenMap((prev) => ({ ...prev, typescript: open }))
                    }
                  >
                    <p>
                      TypeScript adds static type checking on top of JavaScript.
                      Defining strict prop interfaces—without using{' '}
                      <code className="font-mono text-xs text-[#0F172A]">any</code>—helps
                      ensure required accessibility props such as{' '}
                      <code className="font-mono text-xs text-[#0F172A]">ariaLabel</code>,{' '}
                      <code className="font-mono text-xs text-[#0F172A]">title</code>, and
                      typed DOM refs are never omitted.
                    </p>
                    <p className="mt-2">
                      <a
                        href="#testing"
                        className="font-medium text-[#4F46E5] underline underline-offset-4 hover:text-[#3730A3]"
                      >
                        Verify component behavior in the checklist
                      </a>
                    </p>
                  </Disclosure>

                  <Disclosure
                    id="faq-accessibility"
                    title="What is Web Accessibility?"
                    isOpen={faqOpenMap.accessibility}
                    onToggle={(open) =>
                      setFaqOpenMap((prev) => ({ ...prev, accessibility: open }))
                    }
                  >
                    <p>
                      Web accessibility ensures websites and applications are
                      usable by everyone, including people relying on keyboards,
                      screen readers, switch devices, or magnification.
                      Following W3C ARIA Authoring Practices aligns custom
                      widgets with expected assistive technology conventions.
                    </p>
                  </Disclosure>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Accessibility Guide Section */}
        <section
          id="guide"
          className="border-t border-[#E2E8F0] bg-white py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                  Accessibility Implementation Guide
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#475569]">
                  Summary of W3C ARIA Authoring Practices Guide (APG) keyboard
                  contracts and attributes implemented across all three manual
                  components.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#475569]">
                <Keyboard className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
                <span>Visible focus rings enabled via :focus-visible</span>
              </div>
            </div>

            <div className="mt-8 overflow-x-auto rounded-xl border border-[#E2E8F0]">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                    <th scope="col" className="px-5 py-3.5">
                      Component
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Keyboard Support
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      ARIA Attributes
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Focus Management
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] bg-white text-[#334155]">
                  <tr>
                    <th
                      scope="row"
                      className="px-5 py-4 font-semibold text-[#0F172A]"
                    >
                      Modal Dialog
                    </th>
                    <td className="px-5 py-4 font-mono text-xs">
                      Tab, Shift+Tab, Escape, Enter, Space
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">
                      role=&quot;dialog&quot;, aria-modal=&quot;true&quot;,
                      aria-labelledby, aria-describedby
                    </td>
                    <td className="px-5 py-4">
                      Focuses first control (or dialog if empty), traps Tab,
                      sets background inert, restores trigger focus.
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      className="px-5 py-4 font-semibold text-[#0F172A]"
                    >
                      Tabs
                    </th>
                    <td className="px-5 py-4 font-mono text-xs">
                      Tab, ArrowLeft, ArrowRight, Home, End
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">
                      role=&quot;tablist&quot;, role=&quot;tab&quot;,
                      role=&quot;tabpanel&quot;, aria-selected, aria-controls,
                      aria-labelledby
                    </td>
                    <td className="px-5 py-4">
                      Roving tabIndex (active 0, inactive -1), automatic
                      activation, wraps arrows across ends.
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      className="px-5 py-4 font-semibold text-[#0F172A]"
                    >
                      Disclosure
                    </th>
                    <td className="px-5 py-4 font-mono text-xs">
                      Enter, Space, Tab, Shift+Tab
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">
                      &lt;button&gt;, aria-expanded, aria-controls,
                      aria-labelledby
                    </td>
                    <td className="px-5 py-4">
                      Native button activation; collapsed content hidden from
                      keyboard tab order.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Accessibility Testing Checklist Section */}
        <section
          id="testing"
          className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2
                  ref={testingHeadingRef}
                  tabIndex={-1}
                  className="text-2xl font-bold tracking-tight text-[#0F172A] outline-none"
                >
                  Accessibility Testing Checklist
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#475569]">
                  Manually verify each requirement using keyboard navigation
                  only, then mark items as tested. Progress saves locally in
                  your browser.
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="font-mono text-sm font-semibold tabular-nums text-[#0F172A]">
                  {testedCount} / {totalChecks} tested
                </span>
                <button
                  type="button"
                  onClick={resetChecklist}
                  disabled={testedCount === 0}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors duration-150 hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset checklist</span>
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {COMPONENT_GROUPS.map((group) => {
                const items = CHECKLIST_ITEMS.filter(
                  (item) => item.component === group.key,
                );
                const groupTested = items.filter((item) =>
                  Boolean(checkedItems[item.id]),
                ).length;

                return (
                  <section
                    key={group.key}
                    aria-labelledby={`checklist-heading-${group.key}`}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-6"
                  >
                    <div className="flex items-baseline justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                      <div>
                        <h3
                          id={`checklist-heading-${group.key}`}
                          className="text-base font-semibold text-[#0F172A]"
                        >
                          {group.heading}
                        </h3>
                        <p className="mt-1 text-xs text-[#475569]">
                          {group.description}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#475569] shrink-0">
                        {groupTested}/{items.length}
                      </span>
                    </div>

                    <ul className="mt-4 divide-y divide-[#F1F5F9]">
                      {items.map((item) => {
                        const isTested = Boolean(checkedItems[item.id]);
                        return (
                          <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                            <label className="flex cursor-pointer items-start gap-3">
                              <input
                                type="checkbox"
                                checked={isTested}
                                onChange={() => toggleChecklistItem(item.id)}
                                className="mt-1 h-4 w-4 shrink-0 rounded border-[#CBD5E1] text-[#6366F1]"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-semibold text-[#0F172A]">
                                    {item.title}
                                  </span>
                                  <span
                                    className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                                      isTested
                                        ? 'text-[#15803D]'
                                        : 'text-[#475569]'
                                    }`}
                                  >
                                    {isTested ? (
                                      <CheckCircle2
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <Circle
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span>{isTested ? 'Tested' : 'Untested'}</span>
                                  </span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                                  {item.instruction}
                                </p>
                              </div>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-6 text-xs text-[#475569] sm:flex-row sm:items-center">
          <p>
            Accessible Components Playground — Built with React, TypeScript, and
            semantic HTML.
          </p>
          <p>Manual keyboard verification checklist</p>
        </div>
      </footer>

      {/* Primary Interactive Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title="Edit Display Name"
        description="Update the reviewer name displayed in the playground. Focus stays trapped inside this dialog until dismissed."
        closeLabel="Close Edit Display Name dialog"
      >
        <form onSubmit={handleModalSubmit} className="space-y-5">
          <div>
            <label
              htmlFor={modalInputId}
              className="block text-sm font-semibold text-[#0F172A]"
            >
              Display name
            </label>
            <input
              id={modalInputId}
              type="text"
              value={draftName}
              onChange={(event) => setDraftName(event.target.value)}
              placeholder="Enter display name"
              className="mt-1.5 block min-h-[42px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={handleModalClose}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors duration-150 hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#6366F1] px-5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#4F46E5]"
            >
              Submit
            </button>
          </div>
        </form>
      </Modal>

      {/* Empty-Focusable-Elements Edge Case Modal */}
      <Modal
        isOpen={isEmptyModalOpen}
        onClose={handleEmptyModalClose}
        title="Empty Focusable Elements Edge Case"
        description="This dialog intentionally contains zero focusable buttons or inputs."
        showCloseButton={false}
      >
        <p className="text-sm leading-relaxed text-[#334155]">
          Because there are no focusable descendants inside this modal, initial
          focus is placed directly on the{' '}
          <code className="font-mono text-xs text-[#0F172A]">role=&quot;dialog&quot;</code>{' '}
          container, and <span className="kbd-key">Tab</span> /{' '}
          <span className="kbd-key">Shift+Tab</span> will not escape to the
          background. Press <span className="kbd-key">Escape</span> or click the
          backdrop to close and restore focus to the trigger.
        </p>
      </Modal>
    </div>
  );
}
