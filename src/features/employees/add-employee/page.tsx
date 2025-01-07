import { Fragment, useState } from 'react';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import UserCreate from './components/user-create';
import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import UserPassword from './components/user-password';
import { useFormStore } from './components/user-create.store';
import cn from '@/utils/cn';
import OfficialInfo from './components/official-info';
import TaxInfo from './components/tax-info';
import SalaryDetails from './components/salary-details';
import LeaveDetails from './components/leave-details';

const AddEmployee = () => {
  const { formData } = useFormStore();

  const steps = [
    { name: 'Personal Information', step: 'STEP 1', stepName: 'personalInfo' },
    { name: 'Official Information', step: 'STEP 2', stepName: 'officialInfo' },
    { name: 'tax Information', step: 'STEP 3', stepName: 'taxInfo' },
    { name: 'Set Password', step: 'STEP 4', stepName: 'password' },
    { name: 'Salary Details', step: 'STEP 5', stepName: 'salary' },
    { name: 'Add Leave Details', step: 'STEP 6', stepName: 'leaveDetails' },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employees</HeaderPageTitle>
      </Header>

      <div className="h-6"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4">
        <div className="col-span-2 px-14">
          {formData.step === 'personalInfo' && <UserCreate />}
          {formData.step === 'officialInfo' && <OfficialInfo />}
          {formData.step === 'taxInfo' && <TaxInfo />}
          {formData.step === 'password' && <UserPassword />}
          {formData.step === 'salary' && <SalaryDetails />}
          {formData.step === 'leaveDetails' && <LeaveDetails />}
        </div>
        <div className="flex gap-3 flex-col">
          <div className="h-20 flex px-4 items-center bg-light-pink rounded-md">Add Employee</div>
          <div className="h-full flex gap-2 flex-col">
            {steps.map((step, i) => (
              <div key={step?.step} className="flex gap-4">
                <div className="flex flex-col gap-1 items-center">
                  <div
                    className={cn(
                      'h-10 w-10 text-basic border rounded-sm flex items-center justify-center',
                      step.stepName === formData.step ? 'border-primary text-primary' : '',
                    )}
                  >
                    0{i + 1}
                  </div>
                  {step.name !== 'Add Leave Details' && <div className="border-r-2 h-12" />}
                </div>
                <div>
                  <div className={cn('text-xs', step.stepName === formData.step ? 'text-primary' : '')}>
                    {step?.step}
                  </div>
                  <div className="text-sm">{step?.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default AddEmployee;
