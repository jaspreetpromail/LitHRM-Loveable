import { Typography } from '@/components/common/typography';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import EditOfficialInformation from './edit-official-information';
import EditTaxInformation from './edit-tax-information';
import EditSalaryDetails from './edit-salary-details';

const Schema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email'),
  phoneNumber: z.string().min(1, 'Phone number is required'),
  position: z.string().optional(),
  department: z.string().optional(),
});

type EmployeeFormData = z.infer<typeof Schema>;

const EditEmployee = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<any>({
    resolver: zodResolver(Schema),
    defaultValues: {
      fullName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      position: '',
      department: '',
    },
  });

  //   useEffect(() => {
  //     if (employee) {
  //       form.reset({
  //         firstName: employee.firstName || '',
  //         lastName: employee.lastName || '',
  //         email: employee.user?.email || '',
  //         phoneNumber: employee.user?.phone || '',
  //         position: employee.designation?.name || '',
  //         department: employee.department?.name || '',
  //       });
  //     }
  //   }, [employee]);

  const employeeFields = [
    { label: 'Full Name', name: '--' },
    { label: 'Contact Number', name: '--' },
    { label: 'Email', name: '--' },
    { label: 'Date Of Birth', name: '--' },
    { label: 'Blood Group', name: '--' },
    { label: 'Emergency Contact Name', name: '--' },
    { label: 'Emergency Contact Number', name: '--' },
    { label: 'Marital Status', name: '--' },
    { label: 'Highest Education', name: '--' },
    { label: 'Address', name: '--' },
    { label: 'Permanent Address', name: '--' },
  ];

  return (
    <Fragment>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-2">
        <div className="flex items-center">
          <div className="flex items-center">
            <div className="bg-primary h-2 w-2 rounded-full" />
            <div className="bg-primary h-[1px] w-3" />
          </div>
          <Typography variant="body" className="font-medium">
            Personal Information
          </Typography>
        </div>
        <div className="flex items-center gap-2">
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 transition-colors"
            >
              <Pencil className="w-4 h-4" />
              Edit
            </button>
          ) : (
            <div className="flex gap-4">
              <button
                type="button"
                // onClick={form.handleSubmit(onSubmit)}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-primary text-white text-sm rounded-md hover:bg-primary/90 transition-colors"
              >
                {isLoading ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  form.reset();
                }}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Employee Fields */}
      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 text-sm">
          {employeeFields.map((field) => (
            <div key={field.name} className="space-y-2 lg:flex lg:justify-between lg:gap-20 2xl:w-4/3">
              <Typography variant="body-small" className="text-gray-500 font-medium">
                {field.label}
              </Typography>
              {isEditing ? (
                <Controller
                  name={field.name}
                  control={form.control}
                  render={({ field: controllerField }) => (
                    <Input
                      {...controllerField}
                      className="border rounded-md px-2 py-1 h-8 sm:h-4 md:h-8 text-sm w-full lg:w-2/3"
                    />
                  )}
                />
              ) : (
                <Typography variant="body" className="text-gray-700 font-normal lg:w-2/3">
                  {field?.name || '--'}
                </Typography>
              )}
            </div>
          ))}
        </div>
      )}
      <EditOfficialInformation />
      <EditTaxInformation />
      <EditSalaryDetails />
    </Fragment>
  );
};

export default EditEmployee;
