import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { get, search } from '@/http/generic-api';
import { useDialogStore, useDocumentsStore } from '@/stores';
import { IDocuments } from '@/types/employee';
import cn from '@/utils/cn';
import { Loader, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import UploadDocuments from './components/upload-documents';
import { Typography } from '@/components/common/typography';

const EmployeeDetailsTabs = ({ id }: { id: string }) => {
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities, setEntities, pageNo, pageSize } = useDocumentsStore();

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<IDocuments>('documents', {
        pageNo,
        pageSize,
        query: { employeeId: id },
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error('Unable get Employee');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetch();
    }
  }, []);

  return (
    <Fragment>
      <div className="flex px-5 justify-between items-center">
        <div className="flex items-center">
          <div className="flex items-center">
            <div className="bg-primary h-2 w-2 rounded-full" />
            <div className="bg-primary h-[1px] w-3" />
          </div>
          <Typography variant="body" className="font-medium">
            Documents
          </Typography>
        </div>
        <Button className="rounded-md" onClick={() => onDialogChange('upload-documents', true, { id })}>
          Add Documents
        </Button>
      </div>
      <div className="bg-white rounded-xl px-3">
        {loading ? (
          <TableRow>
            <TableCell colSpan={6} className="font-medium h-96">
              <Loader />
            </TableCell>
          </TableRow>
        ) : entities && entities.length > 0 ? (
          <Table className={cn('w-max lg:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entities.length > 0 &&
                entities.map((item) => (
                  <TableRow key={item?.id}>
                    <TableCell className="font-medium py-3">{item?.name || 'N/a'}</TableCell>

                    <TableCell className="text-right py-3 flex justify-end gap-2 items-center">
                      <Button size={'sm'} className="box-shadow rounded-md">
                        View
                      </Button>

                      <Button size={'sm'} variant={'outline'} className="box-shadow rounded-md ">
                        <Trash size={16} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex justify-center items-center h-96">
            <EntitiesNotFound name="Documents" />
          </div>
        )}
      </div>

      <UploadDocuments dialogKey="upload-documents" />
    </Fragment>
  );
};

export default EmployeeDetailsTabs;
