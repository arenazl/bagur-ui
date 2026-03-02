import { Fragment, ReactNode } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface SideModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  stickyFooter?: ReactNode;
  stickyHeader?: ReactNode;
}

export default function SideModal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  stickyFooter,
  stickyHeader,
}: SideModalProps) {
  const resolvedFooter = footer || stickyFooter;

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-300"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-lg">
                  <div
                    className="flex h-full flex-col shadow-xl relative"
                    style={{ backgroundColor: 'var(--color-card)' }}
                  >
                    {/* Accent line */}
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1"
                      style={{
                        background: `linear-gradient(180deg, var(--color-primary) 0%, var(--color-primary-hover) 100%)`,
                      }}
                    />

                    {/* Header */}
                    <div
                      className="flex items-center justify-between px-6 py-4 flex-shrink-0 border-b"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      <div>
                        <Dialog.Title
                          className="text-lg font-semibold"
                          style={{ color: 'var(--color-text)' }}
                        >
                          {title}
                        </Dialog.Title>
                        {description && (
                          <p
                            className="text-sm mt-1"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            {description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="rounded-lg p-2 transition-all duration-200 hover:scale-110 hover:rotate-90 active:scale-95"
                        style={{
                          color: 'var(--color-text-secondary)',
                          backgroundColor: 'var(--color-sidebar-hover)',
                        }}
                        onClick={onClose}
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Sticky Header */}
                    {stickyHeader && (
                      <div
                        className="px-6 py-3 flex-shrink-0 border-b"
                        style={{
                          borderColor: 'var(--color-border)',
                          backgroundColor: 'var(--color-sidebar-hover)',
                        }}
                      >
                        {stickyHeader}
                      </div>
                    )}

                    {/* Content */}
                    <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
                      {children}
                    </div>

                    {/* Footer */}
                    {resolvedFooter && (
                      <div
                        className="flex-shrink-0 px-6 py-4 border-t"
                        style={{
                          borderColor: 'var(--color-border)',
                          backgroundColor: 'var(--color-sidebar-hover)',
                        }}
                      >
                        {resolvedFooter}
                      </div>
                    )}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
