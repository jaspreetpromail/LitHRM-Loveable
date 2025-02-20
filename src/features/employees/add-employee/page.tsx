import { Fragment } from 'react';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useAddEmployeeFormStore } from './add-employee-form.store';
import cn from '@/utils/cn';
import PersonalInformation from './components/personal-information';
import OfficialInformation from './components/official-information';
import TaxInformation from './components/tax-information';
import SetPassword from './components/set-password';
import SalaryDetails from './components/salary-details';
import LeaveDetails from './components/leave-details';
import { EmployeeFormSteps } from './add-employee-form.store';
import { useSidebarStore } from '@/stores';

const AddEmployee = () => {
  const { expanded } = useSidebarStore();
  const { currentStep, setFormData, completedSteps } = useAddEmployeeFormStore();

  const steps = [
    { name: 'Personal Information', step: 'STEP 1', stepName: EmployeeFormSteps.PersonalInfo },
    { name: 'Official Information', step: 'STEP 2', stepName: EmployeeFormSteps.OfficialInfo },
    { name: 'Tax Information', step: 'STEP 3', stepName: EmployeeFormSteps.TaxInfo },
    { name: 'Set Password', step: 'STEP 4', stepName: EmployeeFormSteps.SetPassword },
    // { name: 'Salary Details', step: 'STEP 5', stepName: EmployeeFormSteps.SalaryDetails },
    // { name: 'Leave Details', step: 'STEP 6', stepName: EmployeeFormSteps.LeaveDetails },
  ];

  const renderStepComponent = () => {
    switch (currentStep) {
      case EmployeeFormSteps.PersonalInfo:
        return <PersonalInformation />;
      case EmployeeFormSteps.OfficialInfo:
        return <OfficialInformation />;
      case EmployeeFormSteps.TaxInfo:
        return <TaxInformation />;
      case EmployeeFormSteps.SetPassword:
        return <SetPassword />;
      // case EmployeeFormSteps.SalaryDetails:
      //   return <SalaryDetails />;
      // case EmployeeFormSteps.LeaveDetails:
      //   return <LeaveDetails />;
      default:
        return <PersonalInformation />;
    }
  };

  const renderStepName = () => {
    switch (currentStep) {
      case EmployeeFormSteps.PersonalInfo:
        return 'Personal Information';
      case EmployeeFormSteps.OfficialInfo:
        return 'Official Information';
      case EmployeeFormSteps.TaxInfo:
        return 'Tax Information';
      case EmployeeFormSteps.SetPassword:
        return 'Set Password';
      // case EmployeeFormSteps.SalaryDetails:
      //   return 'Salary Details';
      // case EmployeeFormSteps.LeaveDetails:
      //   return 'Leave Details';
      default:
        return 'Personal Information';
    }
  };

  const handleStepChange = (stepName: EmployeeFormSteps) => {
    if (completedSteps.includes(stepName)) {
      setFormData({ currentStep: stepName });
    }
  };

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Add Employee's</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Step Component */}
        <div className="order-2 lg:order-1  lg:col-span-2 px-0 lg:px-14">{renderStepComponent()}</div>

        {/* Sidebar Steps */}
        <div className="order-1 lg:order-2 flex gap-3 flex-col rounded-lg box-shadow">
          <div className="h-16 lg:flex hidden px-4 text-sm items-center bg-light-pink rounded-t-lg">Add Employee</div>
          <div className="h-16 flex px-4 lg:hidden items-center bg-light-pink rounded-t-md ">
            {steps?.find((step) => step.stepName === currentStep)?.name}
          </div>
          <div
            className={cn(
              'flex gap-1 flex-row lg:flex-col overflow-y-scroll lg:h-[calc(100dvh-170px)] rounded-b-lg lg:overflow-x-scroll no-scrollbar px-6 py-4',
              expanded ? 'lg:w-full w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-144px)] lg:w-full',
            )}
          >
            {steps.map((step, index) => {
              const isActive = completedSteps.includes(step.stepName);
              return (
                <div key={step.step} className="flex flex-col lg:flex-row gap-4">
                  <div className="flex flex-row lg:flex-col gap-1 items-center">
                    <div
                      className={cn(
                        'h-8 w-8 text-basic border rounded-sm flex items-center justify-center cursor-pointer ',
                        step.stepName === currentStep || completedSteps.includes(step.stepName)
                          ? 'border-primary text-primary'
                          : '',
                      )}
                      onClick={() => handleStepChange(step.stepName)}
                    >
                      0{index + 1}
                    </div>
                    {step.stepName !== EmployeeFormSteps.LeaveDetails && (
                      <div
                        className={cn(
                          'border-b-2 w-12 lg:w-0 lg:border-b-0 lg:border-r-2 lg:h-12',
                          isActive ? 'border-primary ' : '',
                        )}
                      />
                    )}
                  </div>
                  <div>
                    <div className={cn('text-xs', isActive ? 'text-primary' : '')}>{step.step}</div>
                    <div className="lg:block hidden text-sm">{step.name}</div>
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
