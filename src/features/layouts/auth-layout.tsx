import image from '../../assets/images/img1.png';

const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex w-full h-dvh transition-all duration-1000">
      <div className="w-1/2 hidden lg:flex relative">
        {/* <Logo /> */}
        <img className="w-full h-full object-cover object-right drop-shadow-login" src={image} alt="" />
      </div>
      <div className="w-full lg:w-1/2 h-full flex justify-center items-center">
        <div className="px-12 py-8 rounded-xl bg-white z-10 w-full max-w-lg">{children}</div>
      </div>
    </div>
  );
};

export default AuthLayout;
