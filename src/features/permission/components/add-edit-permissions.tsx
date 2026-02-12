import CustomCheckbox from '@/components/common/checkbox';
import DebouncedSearchInput from '@/components/common/debounced-input';
import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouteNavigator } from '@/hooks';
import { getById, search, update } from '@/http/generic-api';
import { usePermissionsStore } from '@/stores';
import { IRole, IRolePayload } from '@/types/permissions';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useLocation, useParams } from 'react-router-dom';
import { z } from 'zod';
import Header, { HeaderPageTitle } from '../../shared/header';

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
  const location = useLocation();
  const [loading, setLoading] = useState<boolean>(false);
  const [permissions, setPermissions] = useState<Permission[] | null>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
  const { id } = useParams();
  const [permissionsLoading, setPermissionsLoading] = useState<boolean>(false);
  const {
    filters,
    setFilters,
  } = usePermissionsStore();


  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      role: '',
      description: '',
    },
  });

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      setFilters({ ...filters, [key]: value });
    }
  };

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
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const onSubmit: SubmitHandler<RatingsDetailsInput> = async (values) => {
    const payload: IRolePayload = {
      name: values.role,
      code: values.role.toUpperCase(),
      description: values.description,
      permissions: Array.from(selectedPermissions),
    };

    try {
      const perId = id as string;
      setLoading(true);
      if (id) {
        const response = await update<IRolePayload, IRole>('roles', perId, payload);
        if (response) goToRoute('/permission');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      setPermissionsLoading(true);
      const response = await search<Permission>('permissions', {
        serverPaging: false,
        query: { type: 'both' },
      });
      if (response?.items) setPermissions(response.items);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
    return modules;
  };

  const filteredPermissions = permissions?.filter(
    (item) =>
      item.label.toLowerCase().includes(filters?.search?.toLowerCase() || '') ||
      item.module.toLowerCase().includes(filters?.search?.toLowerCase() || '')
  );

  const results = groupByModule(filteredPermissions || []);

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
        <HeaderPageTitle>{id && !location.state?.isNewRole ? 'Edit Role' : 'Add Role'}</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title={`${id ? 'Edit' : 'Add'} Role | Bteam`} description="Role page for Bteam" name="Bteam" type="webapp" />

      {permissionsLoading ? (
        <RoleFormSkeleton />
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col">

            <div className="flex flex-col sm:flex-row justify-between items-center px-1 mb-4 gap-4">
              <DebouncedSearchInput
                className="w-full border box-shadow"
                onSearch={(value) => handleFilterChange('search', value)}
                value={filters?.search}
                placeholder="Search..."
              />
              <LoadingButton isLoading={loading} className="px-8 w-full sm:w-auto">
                Save
              </LoadingButton>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3 gap-4 py-5 items-start w-full">
              {results?.map((item) => (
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
