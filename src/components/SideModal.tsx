import { Fragment, ReactNode } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface SideModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function SideModal({ isOpen, onClose, title, children, footer }: SideModalProps) {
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
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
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
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div
                    className="flex h-full flex-col shadow-xl"
                    style={{ backgroundColor: 'var(--color-card)' }}
                  >
                    {/* Header */}
                    <div
                      className="flex items-center justify-between px-4 py-4 border-b"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      <Dialog.Title
                        className="text-lg font-semibold"
                        style={{ color: 'var(--color-text)' }}
                      >
                        {title}
                      </Dialog.Title>
                      <button
                        type="button"
                        className="rounded-md p-2 transition-colors"
                        style={{ color: 'var(--color-text-secondary)' }}
                        onClick={onClose}
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto px-4 py-6">
                      {children}
                    </div>

                    {/* Footer */}
                    {footer && (
                      <div
                        className="flex items-center justify-end gap-3 px-4 py-4 border-t"
                        style={{
                          borderColor: 'var(--color-border)',
                          backgroundColor: 'var(--color-sidebar-hover)',
                        }}
                      >
                        {footer}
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
