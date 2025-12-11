import LoadingButton from "@/components/common/loading-button";
import SEO from "@/components/common/seo";
import SignupOtpInput from "@/components/common/signup-otp-input";
import { Typography } from "@/components/common/typography";
import { create } from "@/http/generic-api";
import { useSignupStore } from "@/stores";
import { AuthModel } from "@/types/auth";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Fragment } from "react/jsx-runtime";


interface VerifyAccountProps {
  authTokenId: string;
  onBack?: () => void;
}

const VerifyAccount = ({ authTokenId, onBack }: VerifyAccountProps) => {
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { setAccessToken } = useSignupStore();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  useEffect(() => {
    if (otp.length === 4) {
      setError('');
    }
  }, [otp]);

  const onChange = (value: string) => setOtp(value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!authTokenId) {
      setError("Missing verification token. Please restart signup.");
      return;
    }
    if (otp.split(' ')[0].length !== 4) {
      setError('OTP is not valid');
      return;
    } else if (otp.split(' ')[0].length === 4) {
      setError('');
    }

    setIsSubmitting(true);
    try {
      const res = await create<unknown, AuthModel>("/organizations/verifyOTP", {
        authTokenId,
        activationCode: otp,
      });
      setAccessToken(res.session.accessToken);
      navigate('/organization/plans');
    } catch (error: any) {
      const message = error?.response?.data?.message ?? "Verification failed. Please try again.";
      setError(message);
      console.error("OTP verification failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend || !authTokenId) return;

    try {
      await create("/auths/resendOtp", { authTokenId });
      setCountdown(30);
      setCanResend(false);
      setOtp('');
      setError('');
    } catch (error: any) {
      const message = error?.response?.data?.message ?? "Failed to resend OTP. Please try again.";
      setError(message);
      console.error("Failed to resend OTP:", error);
    }
  };

  return (
    <Fragment>
      <SEO title="Verify email" description="Verify email page" name="" type="article" />
      <div className="w-[300px] space-y-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between w-full">
            {onBack && (
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center text-xs font-medium text-gray-600 hover:text-primary"
                >
                  <ArrowLeft className="flex item-left" />
                </button>
              </div>
            )}
            <div className="flex items-center justify-center flex-1">
              <Typography variant="h2" className="font-semibold">
                Verify
                <Typography as="span" variant="h2" className="font-semibold text-primary pl-2">
                  Email
                </Typography>
              </Typography>
            </div>
          </div>
          <Typography variant="small">Enter the OTP sent to your registration email address.</Typography>
        </div>
        <SignupOtpInput value={otp} valueLength={4} onChange={onChange} />
        {error && <span className="text-xs font-medium text-destructive">{error}</span>}

        <div className="flex items-center justify-center pt-2">
          <button
            type="button"
            onClick={handleResendOTP}
            disabled={!canResend}
            className={`text-sm font-medium ${canResend
                ? 'text-primary hover:underline cursor-pointer'
                : 'text-gray-400 cursor-not-allowed'
              }`}
          >
            {canResend ? 'Resend OTP' : `Resend OTP in ${countdown}s`}
          </button>
        </div> 
        <div className="flex items-center justify-center pt-4">
          <LoadingButton isLoading={isSubmitting} onClick={handleSubmit}>
            Verify
          </LoadingButton>
        </div>


      </div>
    </Fragment>
  );
};
export default VerifyAccount;