import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById } from '@/http/generic-api';
import { useSidebarStore } from '@/stores';
import { Policy } from '@/types/policies';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import DOMPurify from 'dompurify';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';

const PoliciesDetails = () => {
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const [policies, setPolicies] = useState<Policy | null>(null);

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

  useEffect(() => {
    fetchPolicy();
  }, [id]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Policy Details</HeaderPageTitle>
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
              </div>
              {policies?.link}
              <div className='container-policies' dangerouslySetInnerHTML={{ __html: policies?.text || '' }} />
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
};

export default PoliciesDetails;
