import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import CheckboxField from '@/components/form/checkbox-field';
import { Button } from '@/components/ui/button';
import { Fragment } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import Header, { HeaderPageTitle } from '../shared/header';
import LoadingButton from '@/components/common/loading-button';

const modules = ['Employees' , 'Attendance', 'Leaves', 'Rating', 'Policies'];
const actions = ['View', 'Create', 'Edit', 'Delete'];

type FormValues = {
  [module: string]: {
    [action: string]: boolean;
  };
};

const Permission = () => {
  const methods = useForm<FormValues>({
    defaultValues: modules.reduce((acc, module) => {
      acc[module] = actions.reduce(
        (a, action) => {
          a[action] = false;
          return a;
        },
        {} as Record<string, boolean>,
      );
      return acc;
    }, {} as FormValues),
  });

  const { control, handleSubmit } = methods;

  const onSubmit = (data: FormValues) => {
    console.log('Submitted Permissions:', data);
  };

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Permission</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Permission | Bteam" description="Permission page for Bteam" name="Bteam" type="webapp" />

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-10 gap-10">
          <div className="flex flex-col items-center space-y-6 rounded-lg p-6 bg-white">
            {modules.map((module) => (
              <div key={module} className="flex border-b space-x-8 p-2">
                <Typography variant="table" className="font-medium mt-1">
                  {module}
                </Typography>
                <div className="max-">
                  {actions.map((action) => (
                    <div className="flex items-center space-y-2 space-x-2" key={action}>
                      <CheckboxField name={`${module}.${action}`} control={control} />
                      <Typography variant="table">{action}</Typography>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center">
            <LoadingButton className='px-10'>Save</LoadingButton>
          </div>
        </form>
      </FormProvider>
    </Fragment>
  );
};

export default Permission;
