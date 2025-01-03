import { Fragment } from 'react';

const Logo = () => {
  return (
    <Fragment>
      <div className="w-16 h-16 bg-gradient-to-b from-primary-light to-primary absolute z-10 left-10 top-10 rounded-2xl -rotate-12 box-shadow hover:rotate-45 transition-all ease-in duration-300"></div>
      <div className="w-max bg-transparent flex justify-center items-center z-10 left-[3.6rem] top-12 absolute text-white text-5xl font-medium">
        B
      </div>
    </Fragment>
  );
};

export default Logo;
