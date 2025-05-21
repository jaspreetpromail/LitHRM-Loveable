import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import CheckboxField from '@/components/form/checkbox-field';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import Header, { HeaderPageTitle } from '../shared/header';
import { Typography } from '@/components/common/typography';
import SelectField from '@/components/form/select-field';
import { create, search, update } from '@/http/generic-api';
import { useRolesStore } from '@/stores';
import { IRole } from '@/types/roles';
import { useParams } from 'react-router-dom';
import { useRouteNavigator } from '@/hooks';

interface PermissionAction {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

interface PermissionModule {
  name: string;
  actions: PermissionAction;
}

interface PermissionResponse {
  role: IRole;
  permissions: PermissionModule[];
}

const MODULES = ['employees', 'attendance', 'leaves', 'rating', 'policies'] as const;
const ACTIONS = ['view', 'create', 'edit', 'delete'] as const;

const Schema = z.object({
  role: z.string(),
  employees: z.object({
    view: z.boolean().default(false),
    create: z.boolean().default(false),
    edit: z.boolean().default(false),
    delete: z.boolean().default(false),
  }),
  attendance: z.object({
    view: z.boolean().default(false),
    create: z.boolean().default(false),
    edit: z.boolean().default(false),
    delete: z.boolean().default(false),
  }),
  leaves: z.object({
    view: z.boolean().default(false),
    create: z.boolean().default(false),
    edit: z.boolean().default(false),
    delete: z.boolean().default(false),
  }),
  rating: z.object({
    view: z.boolean().default(false),
    create: z.boolean().default(false),
    edit: z.boolean().default(false),
    delete: z.boolean().default(false),
  }),
  policies: z.object({
    view: z.boolean().default(false),
    create: z.boolean().default(false),
    edit: z.boolean().default(false),
    delete: z.boolean().default(false),
  }),
});

export type RatingsDetailsInput = z.TypeOf<typeof Schema>;

const Permission = () => {
  const { entities, setEntities } = useRolesStore();
  const { goToRoute } = useRouteNavigator();
  const [loading, setLoading] = useState<boolean>(false);
  const [permissions, setPermissions] = useState<PermissionResponse | null>(null);
  const { id } = useParams();

  const [permissionsLoading, setPermissionsLoading] = useState<boolean>(false);

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      role: '',
      employees: { view: false, create: false, edit: false, delete: false },
      attendance: { view: false, create: false, edit: false, delete: false },
      leaves: { view: false, create: false, edit: false, delete: false },
      rating: { view: false, create: false, edit: false, delete: false },
      policies: { view: false, create: false, edit: false, delete: false },
    },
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

  const roleOptions = entities?.map((item) => ({
    label: item?.name,
    value: item?.id,
  }));

  const onSubmit: SubmitHandler<RatingsDetailsInput> = async (values) => {
    const { role, ...rest } = values;

    const permissions = Object.entries(rest).map(([name, actions]) => ({
      name,
      actions,
    }));

    const payload = {
      role,
      permissions,
    };

    try {
      const perId = id as string;
      setLoading(true);
      if (id) {
        const response = await update<any, PermissionResponse>('userPermissions', perId, payload);
        if (response) goToRoute('/permissions');
      } else {
        const response = await create('userPermissions', payload);
        if (response) goToRoute('/permissions');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const subscription = form.watch((values) => {
      const modules = ['employees', 'attendance', 'leaves', 'rating', 'policies'] as const;

      modules.forEach((module) => {
        const moduleValues = values[module];
        if (moduleValues?.create || moduleValues?.edit || moduleValues?.delete) {
          if (!moduleValues?.view) {
            form.setValue(`${module}.view`, true);
          }
        }
      });
    });

    return () => subscription.unsubscribe();
  }, [form]);

  const fetchPermissions = async () => {
    try {
      setPermissionsLoading(true);
      const response = await search<PermissionResponse>('userPermissions', {
        serverPaging: false,
        query: { role: form.watch('role') },
      });
      if (response) setPermissions(response.items[0]);
    } catch (error) {
      console.log(error);
    } finally {
      setPermissionsLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'role' && value.role) {
        fetchPermissions(); // fetchPermissions must update `permissions`
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!permissionsLoading && id) {
      const permissionValues = permissions?.permissions.reduce((acc: any, item: any) => {
        acc[item.name] = { ...item.actions };
        return acc;
      }, {});

      form.reset({
        role: permissions?.role?.id,
        ...permissionValues,
      });
    }
  }, [permissions, permissionsLoading]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Permission</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Permission | Bteam" description="Permission page for Bteam" name="Bteam" type="webapp" />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10 gap-10">
          <SelectField
            label="Select Role"
            isMandatory={true}
            name="role"
            control={form.control}
            options={roleOptions}
            placeholder="Roles"
          />

          <div className="flex gap-10 flex-wrap px-10 py-5 items-start">
            {MODULES.map((module) => (
              <div key={module} className="flex gap-4">
                <Typography variant="body-small" className="font-medium capitalize">
                  {module}
                </Typography>
                <div className="flex flex-col gap-2">
                  {ACTIONS.map((action) => (
                    <CheckboxField
                      key={`${module}.${action}`}
                      className="pl-2"
                      name={`${module}.${action}`}
                      label={action.charAt(0).toUpperCase() + action.slice(1)}
                      control={form.control}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center">
            <LoadingButton isLoading={loading} className="px-10">
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </Fragment>
  );
};

export default Permission;
