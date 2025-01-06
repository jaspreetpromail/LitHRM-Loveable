import { Fragment, useState } from 'react';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import UserCreate from './components/user-create';
import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import UserPassword from './components/user-password';
import { useStepStore } from './components/user-step-store';

const AddEmployee = () => {
  const { step } = useStepStore();
  console.log(step)
  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employees</HeaderPageTitle>
      </Header>

      <div className="h-6"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4">
        <div className="col-span-2 px-14">
          {step === 'step1' && <UserCreate />}
          {step === 'step2' && <UserPassword />}
        </div>
        <div>5</div>
      </div>
    </Fragment>
  );
};

export default AddEmployee;
