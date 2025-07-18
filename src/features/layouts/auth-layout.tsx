import Logo from '@/components/common/logo';
import image from '../../assets/images/img1.png';

const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex w-full h-dvh transition-all duration-1000">
      <div className="w-3/5 hidden lg:flex relative">
        {/* <Logo /> */}
        <img className="w-full h-full object-cover object-right drop-shadow-login" src={image} alt="" />
      </div>
      <div className="w-full lg:w-2/5  h-full flex justify-center items-center">
        <div className="p-5 rounded-xl bg-white z-10">{children}</div>
      </div>
    </div>
  );
};

export default AuthLayout;
