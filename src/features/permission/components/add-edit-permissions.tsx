import CustomCheckbox from '@/components/common/checkbox';
import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import TextAreaField from '@/components/form/form-text-area';
import TextField from '@/components/form/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouteNavigator } from '@/hooks';
import { create, getById, search, update } from '@/http/generic-api';
import { useRolesStore } from '@/stores';
import { IRole } from '@/types/roles';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { z } from 'zod';
import Header, { HeaderPageTitle } from '../../shared/header';
import { IPermission } from '@/types/permissions';
import { useUserPermissionsStore } from '@/stores/user-permissions';

interface Permission {
  id: string;
  name: string;
  route: string;
  createdAt: string;
  updatedAt: string;
  module: string;
  key: string;
  label: string;
  type: string;
  default: boolean;
}

const Schema = z.object({
  role: z.string(),
  description: z.string(),
});

export type RatingsDetailsInput = z.TypeOf<typeof Schema>;

const Permission = () => {
  const { goToRoute } = useRouteNavigator();
  const [loading, setLoading] = useState<boolean>(false);
  const [permissions, setPermissions] = useState<any>(null);
  const { setPermissions: setUserPermissions } = useUserPermissionsStore();
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
  const { id } = useParams();
  const [permissionsLoading, setPermissionsLoading] = useState<boolean>(false);

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      role: '',
      description: '',
    },
  });

  const fetch = async () => {
    try {
      const rolId = id as string;
      const response = await getById<IRole>('roles', rolId);
      if (response) {
        setSelectedPermissions((prev) => {
          const allChecked = response.permissions.every((perm) => selectedPermissions.has(perm));
          const updated = new Set(prev);
          response.permissions.forEach((perm) => {
            if (allChecked) {
              updated.delete(perm);
            } else {
              updated.add(perm);
            }
          });
          return updated;
        });

        form.setValue('role', response.name);
        form.setValue('description', response.description);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const onSubmit: SubmitHandler<RatingsDetailsInput> = async (values) => {
    const payload = {
      name: values.role,
      code: values.role.toUpperCase(),
      description: values.description,
      permissions: Array.from(selectedPermissions),
    };

    try {
      const perId = id as string;
      setLoading(true);
      if (id) {
        const response = await update<any, any>('roles', perId, payload);
        if (response) goToRoute('/permission');
      } else {
        const response = await create('roles', payload);
        if (response) goToRoute('/permission');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // const getPermissions = async () => {
  //   try {
  //     const response = await search<IPermission>('permissions', {
  //       serverPaging: false,
  //     });
  //     if (response) setUserPermissions(response.items);
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  const fetchPermissions = async () => {
    try {
      setPermissionsLoading(true);
      const response = await search('permissions', {
        serverPaging: false,
        query: { type: 'both' },
      });
      if (response) setPermissions(response.items);
    } catch (error) {
      console.log(error);
    } finally {
      setPermissionsLoading(false);
    }
  };

  const handleSelectAll = (permissions: Permission[]) => {
    const allChecked = permissions.every((perm) => selectedPermissions.has(perm.id));
    setSelectedPermissions((prev) => {
      const updated = new Set(prev);
      permissions.forEach((perm) => {
        if (allChecked) {
          updated.delete(perm.id);
        } else {
          updated.add(perm.id);
        }
      });
      return updated;
    });
  };

  const isModuleAllChecked = (permissions: Permission[]) =>
    permissions.every((action) => selectedPermissions.has(action.id));

  const groupByModule = (data: Permission[]) => {
    const grouped: Record<string, Permission[]> = {};

    data.forEach((item) => {
      if (!grouped[item.module]) {
        grouped[item.module] = [];
      }
      grouped[item.module].push(item);
    });

    const modules = Object.keys(grouped).map((moduleName) => ({
      module: moduleName,
      permissions: grouped[moduleName],
    }));
    console.log(modules);
    return modules;
  };

  const results = groupByModule(permissions || []);

  useEffect(() => {
    fetchPermissions();
  }, []);

  useEffect(() => {
    if (!permissionsLoading && id) {
      fetch();
    }
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>{id ? 'Edit' : 'Add'} Role</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title={`${id ? 'Edit' : 'Add'} Role | Bteam`} description="Role page for Bteam" name="Bteam" type="webapp" />

      {permissionsLoading ? (
        <RoleFormSkeleton />
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col">
            <div className="flex flex-col items-start space-y-2 box-shadow rounded-md py-4 px-5 md:w-max">
              <div className="flex flex-col md:flex-row items-start w-[100%] md:w-max gap-4">
                <TextField
                  label="Role Name"
                  isMandatory={true}
                  name="role"
                  control={form.control}
                  placeholder="Role Name"
                />
                <div className="flex items-center justify-center w-full md:w-max">
                  <LoadingButton isLoading={loading} className="px-16 md:mt-8 lg:mx-auto">
                    Save
                  </LoadingButton>
                </div>
              </div>
              <TextAreaField
                label="Role Description"
                name="description"
                control={form.control}
                placeholder="Description"
                formClass="w-full"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3 gap-4 py-5 items-start w-full">
              {results?.map((item: any) => (
                <div key={item.module} className="flex flex-col gap-3 box-shadow rounded-md px-5 py-4">
                  <div className="flex justify-between">
                    <Typography variant="body-small" className="font-medium uppercase">
                      {item.module}
                    </Typography>
                    <div className="flex gap-1 items-center">
                      <Checkbox
                        checked={isModuleAllChecked(item.permissions)}
                        onCheckedChange={() => handleSelectAll(item.permissions)}
                      />
                      <Typography variant="small">Select All</Typography>
                    </div>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-2 flex-col gap-2">
                    {item?.permissions?.map((action: Permission) => (
                      <CustomCheckbox
                        key={action.id}
                        checked={selectedPermissions.has(action.id)}
                        onCheckedChange={(checked) => {
                          setSelectedPermissions((prev) => {
                            const updated = new Set(prev);
                            if (checked) updated.add(action.id);
                            else updated.delete(action.id);
                            return updated;
                          });
                        }}
                        label={action.label}
                        className="pl-2"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </form>
        </Form>
      )}
    </Fragment>
  );
};

export default Permission;
export function RoleFormSkeleton() {
  return (
    <div className=" lg:space-y-0 space-y-6 flex lg:flex-row flex-col gap-10 lg:gap-5">
      {/* Role Name and Description */}
      <div className="flex items-end justify-between lg:justify-start  flex-col   gap-3">
        <div className="flex items-start w-full flex-row lg:flex-col gap-3">
          <div className="space-y-2 w-64">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2 w-64">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>

        <Skeleton className="h-10 w-24 lg:mx-auto" />
      </div>

      {/* Modules Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 py-5 w-full">
        {Array.from({ length: 12 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-3 box-shadow rounded-md px-5 py-4">
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-px w-full bg-gray-300" />
            <div className="grid grid-cols-2 gap-2 mt-2">
              {Array.from({ length: 4 }).map((__, i) => (
                <div key={i} className="flex items-center gap-2 pl-2">
                  <Skeleton className="h-4 w-4 rounded-sm" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
