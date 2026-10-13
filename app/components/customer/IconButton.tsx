// path: app/components/customer/IconButton.tsx
import type { ReactNode } from "react";

interface IconButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: ReactNode;
}

export default function IconButton({ label, onClick, disabled, danger, children }: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`p-2 rounded-lg transition-all disabled:opacity-30 ${
        danger ? "text-red-400 hover:bg-red-500/20" : "text-gray-300 hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}