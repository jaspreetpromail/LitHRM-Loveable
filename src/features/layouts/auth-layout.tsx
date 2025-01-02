import image from '../../assets/images/img1.png';

const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex w-full h-dvh">
      <div className="w-3/5 block md:hidden">
        <img className="w-full h-full object-cover object-right drop-shadow-login" src={image} alt="" />
      </div>
      <div className="w-2/5 h-full flex justify-center items-center">
        <div className="px-8 py-12 rounded-xl bg-white z-10">{children}</div>
      </div>
    </div>
  );
};

export default AuthLayout;
