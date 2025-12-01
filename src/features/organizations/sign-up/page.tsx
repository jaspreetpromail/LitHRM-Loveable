import { Typography } from "@/components/common/typography";
import { Button } from "@/components/ui/button";
import { create } from "@/http/generic-api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import VerifyAccount from "./components/verify-account";
import { Eye, EyeOff } from "lucide-react";

const Schema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  companyName: z.string().min(1, "Company name is required"),
  hostName: z.string().min(1, "Host name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type SignUpResponse = {
  authTokenId?: string;
  orgId?: string;
};

export type SignUpInput = z.infer<typeof Schema>;

const SignUp = () => {
  const [showVerify, setShowVerify] = useState(false);
  const [authTokenId, setAuthTokenId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    setError,
  } = useForm<SignUpInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      fullName: "",
      companyName: "",
      hostName: "",
      email: "",
      password: "",
    },
  });

  const companyNameValue = watch("companyName");
  const hostNameValue = watch("hostName");

  useEffect(() => {
    const trimmed = companyNameValue.trim();
    const spaceIndex = trimmed.indexOf(" ");
    const firstWord = spaceIndex === -1 ? trimmed : trimmed.slice(0, spaceIndex);

    const normalized = firstWord
      .split("")
      .filter((char) => {
        const isLetter = (char >= "A" && char <= "Z") || (char >= "a" && char <= "z");
        const isNumber = char >= "0" && char <= "9";
        return isLetter || isNumber || char === "-";
      })
      .join("")
      .toLowerCase();

    if (normalized && hostNameValue !== normalized) {
      setValue("hostName", normalized);
    }
  }, [companyNameValue, hostNameValue, setValue]);

  const onSubmit = async (payload: SignUpInput) => {
    try {
      console.log(payload);

      const response = await create<SignUpInput, SignUpResponse>("/organizations/signUp", {
        fullName: payload.fullName,
        email: payload.email,
        hostName: payload.hostName,
        password: payload.password,
        companyName: payload.companyName,
      });
      
      if (response) {
        const { authTokenId, orgId } = response;
        
        if (orgId) {
          sessionStorage.setItem("organizationId", orgId);
        }
        
        if (authTokenId) {
          setAuthTokenId(authTokenId);
          setShowVerify(true);
        }
      }
    } catch (error: any) {
      const message = error?.response?.data?.message ?? "Signup failed";
      setError("email", { type: "manual", message });
      console.error("Signup failed:", error);
    }
  };

  if (showVerify) {
    return (
      <div className="mx-auto flex w-full h-full flex-col shadow-xl lg:flex-row">
        <div className="flex w-full items-center justify-center p-6 sm:p-12 lg:w-1/2">
          <VerifyAccount authTokenId={authTokenId} onBack={() => setShowVerify(false)} />
        </div>
        <div className="relative w-full h-screen lg:w-1/2">
          <img
            src="/images/stationary-workplace-workspace-.avif"
            alt="Workspace illustration"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full h-full flex-col shadow-xl lg:flex-row">
      <div className="w-full p-10 lg:w-1/2 lg:p-14">
        <div className="mx-auto w-full max-w-md">
          <Typography variant="h2" className="font-semibold text-gray-900">
            Create an account
          </Typography>
          <Typography variant="body-small" className="mt-2 text-gray-500">
            Start your journey with us today
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-10 bg-white space-y-3 box-shadow shadow-lg rounded-lg border p-8">
            <div>
              <Typography
                variant="body-small"
                className="font-medium text-gray-700"
              >
                Full Name
              </Typography>
              <input
                id="fullName"
                type="text"
                placeholder="John Doe"
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs text-gray-900 shadow-sm focus:border-primary focus:outline-none"
                {...register("fullName")}
              />
              
              {errors.fullName && (
                <Typography variant="table" className="mt-1 text-xs text-red-500">
                  {errors.fullName.message}
                </Typography>
              )}
            </div>

            <div>
              <Typography
                variant="body-small"
                className="font-medium text-gray-700"
              >
                Company Name
              </Typography>
              <input
                id="companyName"
                type="text"
                placeholder="Acme Inc."
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs text-gray-900 shadow-sm focus:border-primary focus:outline-none"
                {...register("companyName")}
              />
              {errors.companyName && (
                <Typography variant="table" className="mt-1 text-xs text-red-500">
                  {errors.companyName.message}
                </Typography>
              )}
            </div>

            <div>
              <Typography
                variant="body-small"
                className="font-medium text-gray-700"
              >
                Host Name
              </Typography>
              <div className="relative mt-2">
                <input
                  id="hostName"
                  type="text"
                  placeholder="host.example.com"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-20 text-xs text-gray-900 shadow-sm focus:border-primary focus:outline-none"
                  {...register("hostName")}
                />
                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-medium text-gray-500">
                  IntelHRM
                </span>
              </div>
              {errors.hostName && (
                <Typography variant="table" className="mt-1 text-xs text-red-500">
                  {errors.hostName.message}
                </Typography>
              )}
            </div>

            <div>
              <Typography
                variant="body-small"
                className="font-medium text-gray-700"
              >
                Email
              </Typography>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs text-gray-900 shadow-sm focus:border-primary focus:outline-none"
                {...register("email")}
              />
              {errors.email && (
                <Typography variant="table" className="mt-1 text-xs text-red-500">
                  {errors.email.message}
                </Typography>
              )}
            </div>

           <div>
              <Typography
                variant="body-small"
                className="font-medium text-gray-700"
              >
                Password
              </Typography>
              <div className="relative mt-2">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-10 text-xs text-gray-900 shadow-sm focus:border-primary focus:outline-none"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {!errors.password && (
                <Typography
                  variant="table"
                  className="mt-1 text-xs text-gray-500"
                >
                  Must be at least 8 characters long
                </Typography>
              )}
              {errors.password && (
                <Typography variant="table" className="mt-1 text-xs text-red-500">
                  {errors.password.message}
                </Typography>
              )}
            </div>

            <Button
              type="submit"
              className={`w-full rounded-xl px-4 py-4 text-xs font-semibold text-white shadow-md transition ${isSubmitting ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <Typography
            variant="body-small"
            className="mt-6 text-center text-gray-500"
          >
            Already have an account? Sign in
          </Typography>

          <Typography
            variant="body-small"
            className="mt-6 text-center text-xs text-gray-400"
          >
            By creating an account, you agree to our Terms of Service and
            Privacy Policy
          </Typography>
        </div>
      </div>

      <div className="relative w-full h-screen lg:w-1/2">
        <img
          src="/images/stationary-workplace-workspace-.avif"
          alt="signup-image"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </div>
  );
};

export default SignUp;