import LoadingButton from '@/components/common/loading-button';
import OtpInput from '@/components/common/otp-input';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Paths } from '@/constants';
import { create } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useThemeStore } from '@/stores/theme';
import { AuthModel } from '@/types/auth';
import { Fragment, useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

interface VerifyOTP {
  authTokenId: string;
  activationCode: string;
}

interface LocationState {
  email: string;
  authTokenId: string;
  type: string;
}

const VerifyEmail = () => {
  const { state }: { state: LocationState } = useLocation();
  const { loginPageLogo } = useThemeStore();

  const route = useNavigate();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const login = useAuthStore((state) => state.login);

  if (!!state?.authTokenId === false) {
    if (state?.type === 'register') {
      return <Navigate to={Paths.REGISTER} replace />;
    } else if (state?.type === 'forgot') {
      return <Navigate to={Paths.FORGOT_PASSWORD} replace />;
    }
  }

  const onChange = (value: string) => setOtp(value);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (otp.split(' ')[0].length !== 4) {
      setError('OTP is not valid');
      return;
    } else if (otp.split(' ')[0].length === 4) {
      setError('');
    }

    if (state.type == 'register') {
      const response = await create<VerifyOTP, AuthModel>('auths/verifyOTP', {
        authTokenId: state.authTokenId,
        activationCode: otp,
      });
      login(response);
    } else if (state.type == 'forgot') {
      const user = await create<VerifyOTP, AuthModel>('auths/verifyOTP', {
        authTokenId: state.authTokenId,
        activationCode: otp,
      });
      route(Paths.RESET_PASSWORD, {
        replace: true,
        state: { OTPverified: true, userId: user.id, authToken: user.session.accessToken },
      });
    }
  };

  useEffect(() => {
    if (otp.split(' ')[0].length === 4) {
      setError('');
    }
  }, [otp]);

  return (
    <Fragment>
      <SEO title="Verify email" description="Verify email page" name="" type="article" />
      <div className="flex flex-col justify-left items-left">
        <div className="mb-10 flex flex-col gap-4 items-left justify-left">
          <img src={loginPageLogo || '/icons/login-page-logo.svg'} className="h-16 w-40 mb-4 object-contain" alt="" />
          <div className="flex gap-2">
            <Typography variant="h3">Verify</Typography>
            <Typography variant="h3" className="text-primary">
              Email
            </Typography>
          </div>
          <Typography variant="small" className="text-[#5F5F6E]">
            Enter the OTP sent to your registration email address.
          </Typography>
        </div>

        <OtpInput
          className="w-12 h-12 border-primary focus:ring-primary focus:ring-2 focus:outline-none"
          value={otp}
          valueLength={4}
          onChange={onChange}
        />
        <span className="text-sm font-medium text-destructive">{error}</span>

        <div className="flex items-center justify-center pt-10">
          <LoadingButton className="w-full font-bold" onClick={onSubmit}>Verify</LoadingButton>
        </div>
      </div>
    </Fragment>
  );
};

export default VerifyEmail;
