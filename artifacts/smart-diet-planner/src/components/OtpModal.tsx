import { useRef, useState, useEffect, useCallback, type KeyboardEvent, type ClipboardEvent } from "react";
import { Shield, RotateCcw, CheckCircle2, AlertCircle, Loader2, X, Mail } from "lucide-react";
import { motion } from "framer-motion";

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
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECS);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const id = setInterval(() => {
      setCooldown((s) => {
        if (s <= 1) { clearInterval(id); return 0; }
        return s - 1;
      });
    }, 1_000);
    return () => clearInterval(id);
  }, []);

  const handleResend = useCallback(() => {
    setDigits(Array(OTP_LENGTH).fill(""));
    setCooldown(RESEND_COOLDOWN_SECS);
    inputRefs.current[0]?.focus();
    onResend();

    const id = setInterval(() => {
      setCooldown((s) => {
        if (s <= 1) { clearInterval(id); return 0; }
        return s - 1;
      });
    }, 1_000);
  }, [onResend]);

  useEffect(() => {
    setTimeout(() => inputRefs.current[0]?.focus(), 80);
  }, []);

  const otp = digits.join("");
  const isComplete = otp.length === OTP_LENGTH && digits.every((d) => d !== "");

  function handleChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />

        <div className="p-8">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-5 shadow-inner">
              <Shield className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Verify your email</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              We sent a 6-digit code to
            </p>
            <div className="inline-flex items-center gap-2 mt-2 px-4 py-1.5 bg-slate-50 border border-slate-200 rounded-full">
              <Mail className="w-4 h-4 text-emerald-500" />
              <span className="text-slate-700 text-sm font-medium truncate max-w-[220px]">{email}</span>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl mb-6">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-3 justify-center mb-8" aria-label="Enter OTP">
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
                className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 transition-all duration-200 outline-none bg-white text-slate-900
                  ${digit
                    ? "border-emerald-400 bg-emerald-50/30"
                    : "border-slate-200"
                  }
                  focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:bg-white
                  caret-emerald-500`}
              />
            ))}
          </div>

          <button
            onClick={() => isComplete && !loading && onVerify(otp)}
            disabled={!isComplete || loading}
            className="w-full py-3.5 rounded-xl font-semibold text-sm text-white transition-all duration-300
              bg-gradient-to-r from-emerald-500 to-teal-500
              shadow-lg shadow-emerald-500/20
              hover:shadow-emerald-500/40 hover:-translate-y-0.5
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none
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

          <div className="flex items-center justify-center gap-2 mt-6 text-sm">
            <span className="text-slate-500">Didn't receive it?</span>
            {cooldown > 0 ? (
              <span className="text-slate-600">
                Resend in <span className="text-slate-900 font-medium tabular-nums">{cooldown}s</span>
              </span>
            ) : (
              <button
                onClick={handleResend}
                disabled={resendLoading}
                className="flex items-center gap-1.5 text-emerald-600 hover:text-emerald-700 font-semibold transition disabled:opacity-50"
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

          <p className="text-center text-xs text-slate-400 mt-4">
            Code expires in 5 minutes
          </p>
        </div>
      </motion.div>
    </div>
  );
}
