import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, search, update } from '@/http/generic-api';
import { useDialogStore, usePermissionsStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { Role } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AssignRoleProps {
  dialogKey: string;
  refetch: () => void;
}

interface AssignRole {
  roleId: string;
}

const Schema = z.object({
  role: z.string().min(1, 'role is required'),
});

export type AssignRoleInput = z.TypeOf<typeof Schema>;

const AssignRole: React.FC<AssignRoleProps> = ({ dialogKey, refetch }) => {
  const [loading, setLoading] = useState(false);
  const { dialogs, onDialogChange, data } = useDialogStore();
  const { entities, filters, setEntities } = usePermissionsStore();
      const { hasPermission } = useUserPermissionsStore();

  const form = useForm<AssignRoleInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      role: '',
    },
  });

  const fetch = async () => {
    try {
       if (!hasPermission('roles', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<Role>('roles', {
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoading(false);
    }
  };

  const rolOptions = entities?.map((item) => ({
    value: item.id,
    label: item.name,
  }));

  useEffect(() => {
    fetch();
  }, []);

  const onSubmit: SubmitHandler<AssignRoleInput> = async (values) => {
    const id = data?.id;
    const payload = {
      roleId: values.role,
    };

    try {
       if (!hasPermission('users', 'updateRole')) {
        return;
      }
      setLoading(true);
      await update<AssignRole, any>('users', `${id}/updateRole`, payload);
      refetch();
      onDialogChange(dialogKey, false);
      form.reset();
    } catch (error) {
      console.error('Failed to update role', error);
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
  if (data?.updateRole && data?.roleId) {
    form.setValue('role', data.roleId);
  }
}, [data, form]);

  return (
    <CustomDialog title="Assign Role" className="max-w-[500px] rounded-lg" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2 mb-4 mt-4">
            <div className="grid grid-cols-1">
              <SelectField
                label="Assign Role"
                options={rolOptions}
                name="role"
                control={form.control}
                placeholder="Assign Role"
              />
            </div>
          </div>

          <div className="flex justify-center ml-1 gap-3">
            <LoadingButton
              isLoading={loading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AssignRole;
