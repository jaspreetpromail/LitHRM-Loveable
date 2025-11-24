import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { create } from '@/http/generic-api';
import { ArrowLeft, Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const OTP_LENGTH = 4;

type VerifyAccountProps = {
  authTokenId: string | null;
  onBack?: () => void;
};

const VerifyAccount = ({ authTokenId, onBack }: VerifyAccountProps) => {
  const [code, setCode] = useState(Array(OTP_LENGTH).fill(""));
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [activeInput, setActiveInput] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>(Array(OTP_LENGTH).fill(null));
  const navigate = useNavigate();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const digitsOnly = e.target.value.replace(/[^0-9]/g, '');
    const newCode = [...code];

    if (!digitsOnly) {
      newCode[index] = '';
      setCode(newCode);
      return;
    }

    const nextDigit = digitsOnly[digitsOnly.length - 1];
    newCode[index] = nextDigit;
    setCode(newCode);

    if (index < OTP_LENGTH - 1) {
      setActiveInput(index + 1);
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace') {
      if (code[index]) {
        const newCode = [...code];
        newCode[index] = '';
        setCode(newCode);
        return;
      }

      if (index > 0) {
        const newCode = [...code];
        newCode[index - 1] = '';
        setCode(newCode);
        setActiveInput(index - 1);
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleResendCode = () => {
    console.log('Resending verification code...');
    setCountdown(30);
    setCanResend(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const activationCode = code.join("");
    if (!authTokenId) {
      setSubmitError("Missing verification token. Please restart signup.");
      return;
    }
    if (activationCode.length !== OTP_LENGTH) {
      setSubmitError("Enter the 4-digit code sent to your email.");
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const res = await create("/organizations/verifyOTP", {
        authTokenId,
        activationCode,
      });
      navigate('/organization/plans');
    } catch (error: any) {
      const message = error?.response?.data?.message ?? "Verification failed. Please try again.";
      setSubmitError(message);
      console.error("OTP verification failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return ( 
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50">
            <Mail className="h-10 w-10 text-primary" />
          </div>
          <Typography variant="h3" className="font-semibold text-gray-900">
            Verify Your Email
          </Typography>
          <Typography variant="body-small" className="mt-2 text-gray-500">
            Enter the 4-digit code sent to your email
          </Typography>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-white box-shadow shadow-lg rounded-lg border p-8">
          <div className="space-y-2">
            <div className="flex justify-center space-x-2">
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={(el: HTMLInputElement | null) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleCodeChange(e, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onClick={() => setActiveInput(index)}
                  className={`h-12 w-12 rounded-lg border-2 text-center text-xl font-medium focus:border-primary focus:outline-none ${
                    activeInput === index ? 'border-primary' : 'border-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <Button
            type="submit"
            className={`w-full rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm focus:outline-none ${
              isSubmitting ? 'opacity-75 cursor-not-allowed' : 'hover:bg-primary'
            }`}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Verifying...' : 'Verify Account'}
          </Button>

          {submitError && (
            <Typography variant="body-small" className="text-sm text-center text-red-500">
              {submitError}
            </Typography>
          )}

          <div className="text-center text-sm">
            <span className="text-gray-500">Didn&apos;t receive a code? </span>
            <button
              type="button"
              onClick={handleResendCode}
              disabled={!canResend}
              className={`font-medium ${canResend ? 'text-orange-500 hover:text-primary' : 'text-gray-400'}`}
            >
              {canResend ? 'Resend Code' : `Resend in ${countdown}s`}
            </button>
          </div>
        </form>

        <div className="mt-6 border-t border-gray-200 pt-6 text-center">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back
            </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyAccount;
