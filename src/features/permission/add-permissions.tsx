import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import CheckboxField from '@/components/form/checkbox-field';
import TextAreaField from '@/components/form/form-text-area';
import TextField from '@/components/form/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouteNavigator } from '@/hooks';
import { create, get, search, update } from '@/http/generic-api';
import { useRolesStore } from '@/stores';
import { IRole } from '@/types/roles';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { z } from 'zod';
import Header, { HeaderPageTitle } from '../shared/header';
import { Interface } from 'readline/promises';

interface PermissionAction {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}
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
interface PermissionModule {
  name: string;
  actions: PermissionAction;
}

interface PermissionResponse {
  role: IRole;
  description: string;
  permissions: PermissionModule[];
}

const MODULES = [
  'dashboard',
  'employees',
  'attendance',
  'timeLines',
  'rating',
  'salary',
  'noticeBoard',
  'policies',
  'projects',
  'workShift',
  'administrator',
  'leaves',
  'calendar',
] as const;

const ACTIONS = ['view', 'create', 'edit', 'delete'] as const;

const Schema = z.object({
  role: z.string(),
  description: z.string(),
  ...Object.fromEntries(
    MODULES.map((module) => [
      module,
      z.object({
        view: z.boolean().default(false),
        create: z.boolean().default(false),
        edit: z.boolean().default(false),
        delete: z.boolean().default(false),
      }),
    ]),
  ),
});

export type RatingsDetailsInput = z.TypeOf<typeof Schema>;

const Permission = () => {
  const { entities, setEntities } = useRolesStore();
  const { goToRoute } = useRouteNavigator();
  const [loading, setLoading] = useState<boolean>(false);
  const [permissions, setPermissions] = useState<any>(null);
  const [skipAutoViewEnforce, setSkipAutoViewEnforce] = useState<boolean>(false);
  const { id } = useParams();

  const [permissionsLoading, setPermissionsLoading] = useState<boolean>(false);

  const defaultValues = {
    role: '',
    description: '',
    ...Object.fromEntries(
      MODULES.map((module) => [{ module: { ...Object.fromEntries(ACTIONS.map((action) => [action, false])) } }]),
    ),
  };

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues,
  });

  const fetch = async () => {
    try {
      const response = await search<IRole>('roles', {
        serverPaging: false,
        query: {},
      });
      if (response) setEntities(response);
    } catch (error) {
      console.log(error);
    }
  };

  const onSubmit: SubmitHandler<RatingsDetailsInput> = async (values) => {
    const { role, description, ...rest } = values;

    const permissions = Object.entries(rest).map(([name, actions]) => ({
      name,
      actions,
    }));

    const payload = {
      role,
      code: role.toUpperCase(),
      description,
      permissions,
    };

    console.log(payload);

    // try {
    //   const perId = id as string;
    //   setLoading(true);
    //   if (id) {
    //     const response = await update<any, PermissionResponse>('userPermissions', perId, payload);
    //     if (response) goToRoute('/permission');
    //   } else {
    //     const response = await create('userPermissions', payload);
    //     if (response) goToRoute('/permission');
    //   }
    // } catch (error) {
    //   console.error(error);
    // } finally {
    //   setLoading(false);
    // }
  };
  type ModuleKey = (typeof MODULES)[number];

  const fetchPermissions = async () => {
    try {
      setPermissionsLoading(true);
      const response = await search<any>('permissions', {
        serverPaging: false,
      });
      if (response) setPermissions(response.items);
      console.log(response.items);
    } catch (error) {
      console.log(error);
    } finally {
      setPermissionsLoading(false);
    }
  };

  const handleSelectAll = (module: ModuleKey) => {
    const current = form.getValues(module);
    const allChecked = ACTIONS.every((action) => current?.[action]);

    setSkipAutoViewEnforce((pre) => !pre);

    ACTIONS.forEach((action) => {
      form.setValue(`${module}.${action}`, !allChecked);
    });
  };

  const isModuleAllChecked = (module: ModuleKey) => ACTIONS.every((action) => form.getValues(`${module}.${action}`));

  useEffect(() => {
    const subscription = form.watch((values) => {
      if (skipAutoViewEnforce) return;

      MODULES.forEach((module: ModuleKey) => {
        const moduleValues = values[module];
        const shouldViewBeTrue = moduleValues?.create || moduleValues?.edit || moduleValues?.delete;

        const allChecked = ACTIONS.every((action) => moduleValues?.[action]);

        if (shouldViewBeTrue && !moduleValues?.view && !allChecked) {
          form.setValue(`${module}.view` as keyof RatingsDetailsInput, true);
        }
      });
    });

    return () => subscription.unsubscribe();
  }, [form, skipAutoViewEnforce]);

  const groupByModule = (data: Permission[]) => {
    const grouped: Record<string, Permission[]> = {};

    data.forEach((item) => {
      if (!grouped[item.module]) {
        grouped[item.module] = [];
      }
      grouped[item.module].push(item);
    });

    return Object.keys(grouped).map((moduleName) => ({
      module: moduleName,
      permissions: grouped[moduleName],
    }));
  };

  const results = groupByModule(permissions || []);

  useEffect(() => {
    fetch();
  }, []);

  useEffect(() => {
    fetchPermissions();
  }, []);

  useEffect(() => {
    if (!permissionsLoading && id) {
      const permissionValues = permissions?.permissions.reduce((acc: any, item: any) => {
        acc[item.name] = { ...item.actions };
        return acc;
      }, {});

      form.reset({
        role: permissions?.role?.name,
        description: permissions?.role.description,
        ...permissionValues,
      });
    }
  }, [permissions, permissionsLoading]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>{id ? 'Edit' : 'Add'} Permission</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO
        title={`${id ? 'Edit' : 'Add'} Permission | Bteam`}
        description="Permission page for Bteam"
        name="Bteam"
        type="webapp"
      />

      {permissionsLoading ? (
        <RoleFormSkeleton />
      ) : (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className=" lg:space-y-0 space-y-6 flex lg:flex-row flex-col gap-10 lg:gap-5"
          >
            <div className="flex items-end justify-between lg:justify-start  flex-col   gap-3">
              <div className="flex items-start w-full flex-row lg:flex-col gap-3">
                <TextField
                  label="Role Name"
                  isMandatory={true}
                  name="role"
                  control={form.control}
                  placeholder="Role Name"
                />
                <TextAreaField
                  label="Role Description"
                  name="description"
                  control={form.control}
                  placeholder="Description"
                />
              </div>

              <LoadingButton isLoading={loading} className="px-10 lg:mx-auto ">
                Save
              </LoadingButton>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3 gap-4 py-5 items-start w-full">
              {results?.map((item: any) => (
                <div key={item.module} className="flex flex-col gap-3 box-shadow rounded-md px-5 py-4">
                  <div className="flex justify-between">
                    <Typography variant="body-small" className="font-medium uppercase">
                      {item.module}
                    </Typography>
                    <div className="flex gap-1 items-center">
                      <Checkbox />
                      {/* <Checkbox checked={isModuleAllChecked(module)} onCheckedChange={() => handleSelectAll(module)} /> */}
                      <Typography variant="small">Select All</Typography>
                    </div>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-2 flex-col gap-2">
                    {item?.permissions?.map((action: Permission) => (
                      <CheckboxField
                        key={`${item.module}.${action}`}
                        className="pl-2"
                        name={`${item.module}.${action}`}
                        label={action.label}
                        control={form.control}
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
