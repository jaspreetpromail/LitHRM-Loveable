import { Typography } from "@/components/common/typography";
import { useThemeStore } from "@/stores/theme";


const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex w-full h-dvh transition-all duration-1000">
      <div className="w-1/2 hidden lg:flex relative">
        {/* <Logo /> */}
        <img className="w-full h-full p-4 rounded-[32px] object-cover" src="/images/login-page-img.svg" alt="" />
        <div className="absolute bottom-28 inset-x-0 p-4 flex flex-col gap-4 items-center justify-center">
          <div className="flex gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-white" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
          </div>
          <Typography variant="h2" className="text-white font-bold text-center">Simplify HR. Empower your people.</Typography>
          <Typography variant="body-small" className="text-white max-w-[400px] text-center">All your employees, payroll, and performance—managed in one place.</Typography>
        </div>
      </div>

      <div className="w-full lg:w-1/2 h-full flex justify-center items-center">
        <div className="px-12 py-8 rounded-xl bg-white z-10 w-full max-w-lg">{children}</div>
      </div>
    </div>
  );
};

export default AuthLayout;
