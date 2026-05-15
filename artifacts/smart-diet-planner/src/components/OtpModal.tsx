import { useRef, useState, useEffect, useCallback, type KeyboardEvent, type ClipboardEvent } from "react";
import { Shield, RotateCcw, CheckCircle2, AlertCircle, Loader2, X, Mail } from "lucide-react";

// ---------------------------------------------------------------------------
// OTP Modal — dark neon theme matching the app's design system
//
// Props:
//   email        – the address the code was sent to (shown in the UI)
//   onVerify     – called with the 6-digit string when the user submits
//   onResend     – called when the user clicks "Resend" (after 30-s cooldown)
//   onClose      – called when the user closes / cancels the modal
//   loading      – show spinner on the submit button while verifying
//   resendLoading – show spinner on the resend button while re-sending
//   error        – error message to show (clears automatically on new input)
// ---------------------------------------------------------------------------

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECS = 30;

interface OtpModalProps {
  email: string;
  onVerify: (otp: string) => void;
  onResend: () => void;
  onClose: () => void;
  loading?: boolean;
  resendLoading?: boolean;
  error?: string;
}

export default function OtpModal({
  email,
  onVerify,
  onResend,
  onClose,
  loading = false,
  resendLoading = false,
  error,
}: OtpModalProps) {
  // Each cell is one digit
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  // Resend countdown timer
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECS);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-start the countdown when the modal mounts
  useEffect(() => {
    const id = setInterval(() => {
      setCooldown((s) => {
        if (s <= 1) { clearInterval(id); return 0; }
        return s - 1;
      });
    }, 1_000);
    return () => clearInterval(id);
  }, []);

  // Reset countdown after resend
  const handleResend = useCallback(() => {
    setDigits(Array(OTP_LENGTH).fill(""));
    setCooldown(RESEND_COOLDOWN_SECS);
    inputRefs.current[0]?.focus();
    onResend();

    // Re-start timer
    const id = setInterval(() => {
      setCooldown((s) => {
        if (s <= 1) { clearInterval(id); return 0; }
        return s - 1;
      });
    }, 1_000);
  }, [onResend]);

  // Focus first input on mount
  useEffect(() => {
    setTimeout(() => inputRefs.current[0]?.focus(), 80);
  }, []);

  const otp = digits.join("");
  const isComplete = otp.length === OTP_LENGTH && digits.every((d) => d !== "");

  function handleChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1); // only last digit
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
    if (e.key === "ArrowLeft" && index > 0) inputRefs.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
    if (e.key === "Enter" && isComplete && !loading) onVerify(otp);
  }

  // Support paste — fill all 6 boxes from clipboard
  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill("");
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  }

  return (
    /* Backdrop */
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      {/* Blurred dark overlay */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal card */}
      <div className="relative w-full max-w-md bg-gray-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Decorative gradient top bar */}
        <div className="h-1 w-full bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500" />

        <div className="p-7">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-gray-300 hover:bg-white/5 transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Icon + heading */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/10">
              <Shield className="w-7 h-7 text-emerald-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">Verify your email</h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              We sent a 6-digit code to
            </p>
            <div className="inline-flex items-center gap-1.5 mt-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <Mail className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-300 text-sm font-medium truncate max-w-[220px]">{email}</span>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="flex items-start gap-2.5 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl mb-5">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* OTP digit boxes */}
          <div className="flex gap-2 justify-center mb-6" aria-label="Enter OTP">
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                pattern="\d*"
                maxLength={2}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={handlePaste}
                aria-label={`Digit ${i + 1}`}
                className={`w-11 h-14 text-center text-xl font-bold rounded-xl border transition-all duration-200 outline-none bg-gray-800/60 text-white
                  ${digit
                    ? "border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                    : "border-white/10"
                  }
                  focus:border-emerald-400/80 focus:shadow-[0_0_16px_rgba(16,185,129,0.25)] focus:bg-gray-800
                  caret-emerald-400`}
              />
            ))}
          </div>

          {/* Submit button */}
          <button
            onClick={() => isComplete && !loading && onVerify(otp)}
            disabled={!isComplete || loading}
            className="w-full py-3 rounded-xl font-semibold text-sm text-white transition-all duration-300
              bg-gradient-to-r from-emerald-500 to-teal-500
              shadow-lg shadow-emerald-500/20
              hover:shadow-emerald-500/40 hover:-translate-y-0.5
              disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none
              flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying…
              </>
            ) : isComplete ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Verify & Create Account
              </>
            ) : (
              "Enter the 6-digit code"
            )}
          </button>

          {/* Resend row */}
          <div className="flex items-center justify-center gap-2 mt-5 text-sm">
            <span className="text-gray-500">Didn't receive it?</span>
            {cooldown > 0 ? (
              <span className="text-gray-600">
                Resend in <span className="text-gray-400 font-medium tabular-nums">{cooldown}s</span>
              </span>
            ) : (
              <button
                onClick={handleResend}
                disabled={resendLoading}
                className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium transition disabled:opacity-50"
              >
                {resendLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="w-3.5 h-3.5" />
                )}
                Resend code
              </button>
            )}
          </div>

          <p className="text-center text-xs text-gray-600 mt-3">
            Code expires in 5 minutes
          </p>
        </div>
      </div>
    </div>
  );
}
