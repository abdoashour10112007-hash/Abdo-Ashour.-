import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastBanner() {
  const { toast, clearToast } = useApp();

  if (!toast) return null;

  const Icon =
    toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info;
  const borderColor =
    toast.tone === 'success'
      ? 'border-emerald-500/40'
      : toast.tone === 'error'
        ? 'border-red-500/40'
        : 'border-[#299BFF]/40';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-md bg-[#0B1020] ${borderColor} border rounded-xl px-4 py-3 shadow-2xl flex items-start gap-3 text-sm text-white`}
    >
      <Icon
        className={`w-5 h-5 shrink-0 mt-0.5 ${
          toast.tone === 'success'
            ? 'text-emerald-400'
            : toast.tone === 'error'
              ? 'text-red-400'
              : 'text-[#299BFF]'
        }`}
        aria-hidden="true"
      />
      <p className="flex-1 leading-relaxed">{toast.message}</p>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Dismiss notification"
        className="text-slate-400 hover:text-white p-1"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
