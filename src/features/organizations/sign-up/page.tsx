import LoadingButton from "@/components/common/loading-button";
import SEO from "@/components/common/seo";
import { Typography } from "@/components/common/typography";
import { Form } from "@/components/ui/form";
import TextFields from "@/features/auth/components/text-fileds";
import { create } from "@/http/generic-api";
import { useSignupStore } from "@/stores";
import { zodResolver } from "@hookform/resolvers/zod";
import { Fragment, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import VerifyAccount from "./components/verify-account";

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
  const { setAuthTokenId, authTokenId } = useSignupStore();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const form =
    useForm<SignUpInput>({
      resolver: zodResolver(Schema),
      defaultValues: {
        fullName: "",
        companyName: "",
        hostName: "",
        email: "",
        password: "",
      },
    });

  const companyNameValue = form.watch("companyName");
  const hostNameValue = form.watch("hostName");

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
      form.setValue("hostName", normalized);
    }
  }, [companyNameValue, hostNameValue, form.setValue]);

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
        const { authTokenId: tokenId, orgId } = response;

        if (orgId) {
          sessionStorage.setItem("organizationId", orgId);
        }

        if (tokenId) {
          setAuthTokenId(tokenId);
          setShowVerify(true);
        }
      }
    } catch (error: any) {
      const message = error?.response?.data?.message ?? "Signup failed";
      console.error("Signup failed:", error);
    }
  };


  if (showVerify) {
    return (
      <div className="mx-auto flex w-full h-full flex-col shadow-xl lg:flex-row">
        <div className="flex w-full items-center justify-center p-6 sm:p-12 lg:w-1/2">
          <VerifyAccount authTokenId={authTokenId!} onBack={() => setShowVerify(false)} />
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
    <Fragment>
      <SEO title="Login | Bteam" description="Login page for Bteam" name="Bteam" type="webapp" />
      <div className="mx-auto flex w-full h-full flex-col shadow-xl lg:flex-row">
        <div className="w-full p-10 lg:w-1/2 lg:p-14">
          <div className="mx-auto w-full max-w-md">
            <Typography variant="h2" className="font-semibold text-gray-900">
              Create an account
            </Typography>
            <Typography variant="body-small" className="mt-2 text-gray-500">
              Start your journey with us today
            </Typography>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="mt-10 bg-white space-y-4 box-shadow shadow-lg rounded-lg border p-8">
                <TextFields
                  name="fullName"
                  control={form.control}
                  type="text"
                  label="Full Name"
                  placeholder="Full Name"
                />
                <TextFields
                  name="companyName"
                  control={form.control}
                  type="text"
                  label="Company Name"
                  placeholder="Enter Company Name"
                />

                <TextFields
                  name="hostName"
                  control={form.control}
                  type="text"
                  label="Host Name"
                  placeholder="Enter Host Name"
                />

                <TextFields
                  name="email"
                  control={form.control}
                  type="email"
                  label="Email"
                  placeholder="Enter Email"
                />
                <div className="pb-4">
                  <TextFields
                    name="password"
                    control={form.control}
                    type="password"
                    label="Password"
                    placeholder="Enter Password"
                  />
                </div>

                <LoadingButton
                  isLoading={isLoading}
                  className="bg-primary py-3 px-20 text-white font-bold hover:bg-primary w-full rounded-xl text-xs font-semibold shadow-md"
                >
                  Log in
                </LoadingButton>
              </form>
            </Form>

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
    </Fragment>
  );
};

export default SignUp;