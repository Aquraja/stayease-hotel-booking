import type { ComponentPropsWithoutRef, ReactNode } from "react";
import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";

export function Dropdown({
  trigger,
  children,
  align = "end",
}: {
  trigger: ReactNode;
  children: ReactNode;
  align?: "start" | "center" | "end";
}) {
  return (
    <DropdownPrimitive.Root>
      <DropdownPrimitive.Trigger asChild>{trigger}</DropdownPrimitive.Trigger>
      <DropdownPrimitive.Portal>
        <DropdownPrimitive.Content
          align={align}
          sideOffset={8}
          className="z-[80] min-w-48 rounded-xl border border-stayease-border bg-white p-1.5 text-stayease-ink shadow-xl outline-none data-[state=open]:animate-fade-in"
        >
          {children}
        </DropdownPrimitive.Content>
      </DropdownPrimitive.Portal>
    </DropdownPrimitive.Root>
  );
}

export function DropdownItem(props: ComponentPropsWithoutRef<typeof DropdownPrimitive.Item>) {
  return <DropdownPrimitive.Item {...props} className={`flex min-h-10 cursor-pointer items-center rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-stayease-canvas data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45 ${props.className ?? ""}`} />;
}

export function DropdownLabel(props: ComponentPropsWithoutRef<typeof DropdownPrimitive.Label>) {
  return <DropdownPrimitive.Label {...props} className={`px-3 py-2 text-xs font-semibold uppercase tracking-wide text-stayease-ink/55 ${props.className ?? ""}`} />;
}

export function DropdownSeparator(props: ComponentPropsWithoutRef<typeof DropdownPrimitive.Separator>) {
  return <DropdownPrimitive.Separator {...props} className={`my-1 h-px bg-stayease-border ${props.className ?? ""}`} />;
}
