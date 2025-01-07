import { Fragment } from 'react';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import UserCreate from './components/user-create';
import UserPassword from './components/user-password';
import { useAddEmployeeFormStore } from './add-employee-form.store';
import cn from '@/utils/cn';
import OfficialInfo from './components/official-info';
import TaxInfo from './components/tax-info';
import SalaryDetails from './components/salary-details';
import LeaveDetails from './components/leave-details';

const AddEmployee = () => {
  const { step: currentStep, setFormData, completedSteps } = useAddEmployeeFormStore();

  const steps = [
    { name: 'Personal Information', step: 'STEP 1', stepName: 'personalInfo' },
    { name: 'Official Information', step: 'STEP 2', stepName: 'officialInfo' },
    { name: 'Tax Information', step: 'STEP 3', stepName: 'taxInfo' },
    { name: 'Set Password', step: 'STEP 4', stepName: 'password' },
    { name: 'Salary Details', step: 'STEP 5', stepName: 'salary' },
    { name: 'Add Leave Details', step: 'STEP 6', stepName: 'leaveDetails' },
  ];

  const renderStepComponent = () => {
    switch (currentStep) {
      case 'personalInfo':
        return <UserCreate />;
      case 'officialInfo':
        return <OfficialInfo />;
      case 'taxInfo':
        return <TaxInfo />;
      case 'password':
        return <UserPassword />;
      case 'salary':
        return <SalaryDetails />;
      case 'leaveDetails':
        return <LeaveDetails />;
      default:
        return null;
    }
  };

  const handleStepBack = (stepName: string) => {
    setFormData({ step: stepName });
  };

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employees</HeaderPageTitle>
      </Header>

      <div className="h-6"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4">
        {/* Step Component */}
        <div className="col-span-2 px-14">{renderStepComponent()}</div>

        {/* Sidebar Steps */}
        <div className="flex gap-3 flex-col">
          <div className="h-20 flex px-4 items-center bg-light-pink rounded-md">Add Employee</div>
          <div className="flex gap-2 flex-col">
            {steps.map((step, index) => {
              const isActive = completedSteps.includes(step.stepName);
              return (
                <div key={step.step} className="flex gap-4">
                  <div className="flex flex-col gap-1 items-center">
                    <div
                      className={cn(
                        'h-10 w-10 text-basic border rounded-sm flex items-center justify-center',
                        isActive ? 'border-primary text-primary' : '',
                      )}
                      onClick={() => handleStepBack(step.stepName)}
                    >
                      0{index + 1}
                    </div>
                    {step.name !== 'Add Leave Details' && (
                      <div className={cn('border-r-2 h-12', isActive ? 'border-primary ' : '')} />
                    )}
                  </div>
                  <div>
                    <div className={cn('text-xs', isActive ? 'text-primary' : '')}>{step.step}</div>
                    <div className="text-sm">{step.name}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default AddEmployee;
