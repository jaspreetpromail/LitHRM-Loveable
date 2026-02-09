import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import Container from '@/features/layouts/container';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { useAuthStore, useDialogStore } from '@/stores';
import { IOrganizations } from '@/types/organization';
import cn from '@/utils/cn';
import { Edit, Loader, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { get } from '@/http/generic-api';
import EditCustomDomain from './edit-custom-domain';

const CustomDomains = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [organization, setOrganization] = useState<IOrganizations | null>(null);
  const { user } = useAuthStore();
  const organizationId = user?.organization?.id;

  const fetchOrganization = async () => {
    try {
      setLoading(true);
      if (!organizationId) {
        toast.error('Organization ID not found');
        return;
      }
      const response = await get<IOrganizations>(`organizations/${organizationId}`);
      if (response) {
        setOrganization(response);
      } else {
        toast.error('No organization data found');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganization();
  }, [organizationId]);

  return (
    <Fragment>
      <div>
        <Typography variant="h5" className="font-medium">
          Custom Domains
        </Typography>
        <Typography variant="body-small" className="text-muted-foreground">
          Add your own subdomain to access your LMS
        </Typography>
      </div>
      {/* <Container pagination={true}> */}
        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', organization === null && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                <TableHeader className="min-w-32 sticky left-0 bg-white">Domain Name</TableHeader>
                <TableHeader className="min-w-32">Status</TableHeader>
                <TableHeader className="min-w-32 sticky right-0 text-end pr-3 bg-white">Actions</TableHeader>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={3}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                <TableRow className="hover:bg-[#F2F2F2] group">
                  <TableData className="text-primary text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                    {organization?.hostName}
                  </TableData>
                  <TableData className="text-[#4A4949] text-xs">{organization?.status}</TableData>
                  {/* Actions */}
                  <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onDialogChange('add-edit-custom-domain', true, organization)}
                        className="border-primary"
                      >
                        <Edit size={16} />
                      </Button>
                    </div>
                  </TableData>
                </TableRow>
              )}

              {organization === null && !loading && (
                <TableRow>
                  <TableData colSpan={3}>
                    <EntitiesNotFound name="Custom Domains" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      {/* </Container> */}
      {dialogs['add-edit-custom-domain'] && (
        <EditCustomDomain dialogKey="add-edit-custom-domain" fetchAgain={fetchOrganization} />
      )}
    </Fragment>
  );
};

export default CustomDomains;
