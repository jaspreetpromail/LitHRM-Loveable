import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { search } from '@/http/generic-api';
import { useDialogStore, useDocumentsStore } from '@/stores';
import { IDocuments } from '@/types/employee';
import cn from '@/utils/cn';
import { Edit, Loader, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DeleteDocument from './components/delete-document';
import DocumentsDetails from './components/documents-detials';
import UploadDocuments from './components/upload-documents';
import { useUserPermissionsStore } from '@/stores/user-permissions';

const DocumentList = ({ id }: { id: string }) => {
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities, setEntities, pageNo, pageSize } = useDocumentsStore();
  const { hasPermission } = useUserPermissionsStore();

  const fetch = async () => {
    try {
      if (!hasPermission('documents', 'search')) {
        return;
      }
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
      <div className="flex flex-col md:flex-row gap-4 px-5 justify-between items-center">
        <div className="flex items-center">
          <div className="flex items-center">
            <div className="bg-primary h-2 w-2 rounded-full" />
            <div className="bg-primary h-[1px] w-3" />
          </div>
          <Typography variant="body" className="font-medium">
            Documents
          </Typography>
        </div>
        {hasPermission('documents', 'create') && (
          <Button className="rounded-md" onClick={() => onDialogChange('upload-documents', true, { employeeId: id })}>
            Add Documents
          </Button>
        )}
      </div>
      <div className="bg-white rounded-xl px-3">
        {loading ? (
          <TableRow>
            <TableCell colSpan={6} className="font-medium h-96">
              <Loader />
            </TableCell>
          </TableRow>
        ) : entities && entities.length > 0 ? (
          <Table className={cn('w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Documents</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entities.length > 0 &&
                entities.map((item) => (
                  <>
                    {/* {item?.map((doc) => ( */}
                    <TableRow key={item?.id}>
                      <TableCell className="text-xs py-3">{item.name || 'N/a'}</TableCell>
                      <TableCell className="py-3">{item.media?.length || 'N/a'}</TableCell>

                      <TableCell className="text-right py-3 flex justify-end gap-2 items-center">
                        {hasPermission('documents', 'get') && (
                          <Button
                            size={'sm'}
                            className="box-shadow"
                            onClick={() => onDialogChange('doc-details', true, { id: item.id })}
                          >
                            View
                          </Button>
                        )}
                        {hasPermission('documents', 'update') && (
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="box-shadow"
                            onClick={() => onDialogChange('upload-documents', true, { ...item, employeeId: id })}
                          >
                            <Edit size={16} />
                          </Button>
                        )}
                        {hasPermission('documents', 'delete') && (
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-red-500 text-red-500"
                            onClick={() => onDialogChange('doc-delete', true, { id: item.id })}
                          >
                            <Trash size={16} />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                    {/* ))} */}
                  </>
                ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex justify-center items-center h-16">
            <EntitiesNotFound name="Documents" />
          </div>
        )}
      </div>

      <UploadDocuments refetch={fetch} dialogKey="upload-documents" />
      <DocumentsDetails refetch={fetch} dialogKey="doc-details" />
      <DeleteDocument refetch={fetch} dialogKey="doc-delete" />
    </Fragment>
  );
};

export default DocumentList;

//  const onSubmit: SubmitHandler<UploadDocumentsInput> = async (values) => {
//     const formData = new FormData();

//     files.forEach((file) => {
//       formData.append('documents', file);
//     });

//     formData.append('employee', data?.employeeId);
//     formData.append('name', values.name);
//     try {
//       setLoading(true);
//       if (data?.id) {
//         const response = await upload(`/documents/${data?.id}`, formData);
//         console.log("update document response: ", response);
//       } else {
//         const response = await upload('/documents', formData);
//         console.log("upload document response: ", response);
//       }
//       onDialogChange(dialogKey, false);
//       form.reset();
//       setFiles([]);
//       refetch();
//     } catch (error) {
//       toast.error('Unable to upload documents');
//     } finally {
//       setLoading(false);
//     }
//   };
