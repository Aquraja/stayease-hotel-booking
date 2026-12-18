"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-stayease-ink/50 p-4 backdrop-blur-[2px] data-[state=open]:animate-fade-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[71] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-stayease-border bg-white p-5 shadow-2xl focus:outline-none sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <Dialog.Title className="font-serif text-heading font-semibold text-stayease-ink">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <button type="button" aria-label="Close dialog" className="rounded-lg p-2 text-stayease-ink/60 hover:bg-stayease-canvas hover:text-stayease-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary">×</button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
