import Spinner from '@/components/common/loaders/spinner';
import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { get, getById } from '@/http/generic-api';
import { useDialogStore, useSidebarStore } from '@/stores';
import { Policy } from '@/types/policies';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import DeletePolicy from './delete-policy';
import EditPolicy from './edit-policy';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';
import { Trash } from 'lucide-react';
import DOMPurify from 'dompurify';
import { Paths } from '@/constants';
import Loader from '@/components/common/loaders/loader';

const PoliciesDetails = () => {
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const { onDialogChange } = useDialogStore();
  const [policies, setPolicies] = useState<Policy | null>(null);
  const navigate = useNavigate();

  const fetchPolicy = async () => {
    try {
      setLoading(true);
      const policyId = id as string;
      const response = await getById<Policy>('policies', policyId);
      if (response) setPolicies(response);
      console.log(response);
    } catch (error) {
      console.log(error);
      toast.error('Unable to get policies');
    } finally {
      setLoading(false);
    }
  };

  const decodeHtml = (html: string) => {
    // Decode HTML entities using a temporary textarea
    const textarea = document.createElement('textarea');
    textarea.innerHTML = html;
    const decodedString = textarea.value;

    // Parse the decoded HTML as a full document
    const parser = new DOMParser();
    const doc = parser.parseFromString(decodedString, 'text/html');

    // Serialize back to a full HTML string
    const fullHtml = `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;

    // Sanitize the full document, allowing `<html>` and `<head>`
    const sanitizedHtml = DOMPurify.sanitize(fullHtml, { WHOLE_DOCUMENT: true });

    return sanitizedHtml;
  };

  const deletePolicy = (id: any) => {
    onDialogChange('deletePolicy', true, id);
  };

  const editPolicy = (item: Policy) => {
    onDialogChange('editPolicy', true, item);
  };

  useEffect(() => {
    fetchPolicy();
  }, [id]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Details</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        {loading ? (
          <div className="h-96 flex justify-center items-center">
            <Loader />
          </div>
        ) : (
          <div className="p-4 bg-white">
            <div className="h-full space-y-4">
              <div className="flex gap-2 items-center">
                <Typography variant="body"> {policies?.policyCategory}</Typography>

                <div className="flex gap-2">
                  <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" alt="calendar icon" />
                  <Typography variant="small">{dateUtil(policies?.createdAt).format('dd MMM, yyyy HH:mm')}</Typography>
                </div>
                <div className="flex gap-2">
                  {/* <Button size={'sm'} variant={'outline'}  onClick={() => navigate(Paths.ADD_POLICY, { state: policies })}>
                    <Edit size={16} />
                  </Button>
                  <Button size={'sm'} variant={'outline'} onClick={(e) => deletePolicy(policies?.id)}>
                    <Trash size={16} />
                  </Button> */}
                </div>
              </div>
              {policies?.link}
              <div dangerouslySetInnerHTML={{ __html: decodeHtml(policies?.text || '') }} />
            </div>
          </div>
        )}
      </div>

      <DeletePolicy fetchAgain={fetchPolicy} dialogKey="deletePolicy" />
    </Fragment>
  );
};

export default PoliciesDetails;
