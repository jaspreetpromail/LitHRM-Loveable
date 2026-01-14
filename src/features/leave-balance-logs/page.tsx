import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import DatePickerSelect from '@/components/common/date-picker-select';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Button } from '@/components/ui/button';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useEmployeeStore, useLeaveBalanceLogsStore, useLeaveTypeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee } from '@/types/employee';
import { ILeaveType } from '@/types/leaves';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Loader } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Container from '../layouts/container';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import { ILeaveBalanceLog } from '@/types/leave-balance-log';
search;

export interface IAssets {
    id: string;
    serialNumber: string;
    description: string;
    descriptionType: string;
    title: string;
}

const LeaveBalanceLogs = () => {
    const [loading, setLoading] = useState<boolean>(false);
    const {
        filters,
        setFilters,
        entities,
        setEntities,
        pageNo,
        pageSize,
        totalRecords,
        isNextDisabled,
        isPrevDisabled,
        setPageNumber,
        setPageSize,
        reset,
    } = useLeaveBalanceLogsStore();
    const { hasPermission } = useUserPermissionsStore();
    const multiSelect = useMultiSelect(entities);
    const [requestLoading, setRequestLoading] = useState<boolean>(false);
    const { entities: employee, setEntities: setEmployee } = useEmployeeStore();

    const handleFilterChange = (key: keyof typeof filters, value: any) => {
        if (filters[key] !== value) {
            if (value === 'all') {
                setFilters({ ...filters, [key]: '' });
            } else {
                setFilters({ ...filters, [key]: value });
            }
        }
    };

    const deleteSelectedItems = async () => {
        if (!multiSelect.selectedCount) {
            toast.error('No assets selected');
            return;
        }
        const Ids = multiSelect.getSelectedKeys() as string[];

        try {
            if (!hasPermission('leaveBalanceLogs', 'bulkDelete')) {
                return;
            }
            setLoading(true);
            const response = await removeBulk('leaveBalanceLogs/bulk/delete', { ids: Ids });

            if (response) {
                toast.success('Selected Leave Balance Logs deleted successfully');
                multiSelect.clearSelection();
                fetch();
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    const fetch = async () => {
        try {
            if (!hasPermission('leaveBalanceLogs', 'search')) {
                return;
            }
            setLoading(true);
            const response = await search<ILeaveBalanceLog>('leaveBalanceLogs', {
                pageNo,
                pageSize,
                query: filters,
            });
            if (response) setEntities(response);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };
    const { entities: leaveType, setEntities: setLeaveType } = useLeaveTypeStore();

    const leaveTypeOptions = [
        ...(leaveType?.map((item) => ({ value: item?.id, label: item?.name })) || []),
        { value: 'all', label: 'All' },
    ];

    const fetchLeaveType = async () => {
        try {
            if (!hasPermission('leaveTypes', 'search')) {
                return;
            }
            setRequestLoading(true);
            const response = await search<ILeaveType>('leaveTypes', {
                serverPaging: false,
            });
            if (response) {
                setLeaveType(response);
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setRequestLoading(false);
        }
    };

    const empOptions = [
        ...(employee?.map((item) => ({ value: item?.id, label: item?.fullName })) || []),
        { value: 'all', label: 'All' },
    ];

    const fetchEmployees = async () => {
        try {
            if (!hasPermission('profiles', 'search')) {
                return;
            }
            setLoading(true);
            const response = await search<IEmployee>('profiles', {
                serverPaging: false,
                query: { status: 'active' },
            });
            if (response) {
                setEmployee(response);
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    useEffect(() => {
        fetchLeaveType();
    }, []);

    useEffect(() => {
        fetch();
    }, [filters, pageNo, pageSize]);

    useEffect(() => {
        return () => {
            setFilters({});
            reset();
        };
    }, []);

    const showActionColumn = hasPermission('leaveBalanceLogs', 'update') || hasPermission('leaveBalanceLogs', 'delete');

    return (
        <Fragment>
            <Header>
                <HeaderPageTitle>Leave Balance Logs</HeaderPageTitle>
                <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
            </Header>
            <SEO
                title="Leave Balance Logs | Bteam"
                description="Leave Balance Logs page for Bteam"
                name="Bteam"
                type="webapp"
            />
            <Container pagination={true}>
                {multiSelect.selectedCount === 0 && (
                    <div className="bg-[#E3E5E7] rounded-t-md px-4 py-3">
                        <div className="flex flex-col lg:flex-row gap-3">
                            <div className="flex-1">
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                                    <div className="w-full">
                                        <DebouncedSearchInput
                                            className="w-full"
                                            onSearch={(value: string) => handleFilterChange('search', value)}
                                            value={filters?.employeeName}
                                            placeholder="Search..."
                                        />
                                    </div>

                                    <FilterSelect
                                        className="w-full"
                                        placeholder="Filter"
                                        options={leaveTypeOptions}
                                        onChange={(value) => handleFilterChange('leaveType', value)}
                                    />

                                    <FilterSelect
                                        className="w-full"
                                        placeholder="Filter By Employees"
                                        options={empOptions}
                                        onChange={(value) => handleFilterChange('employee', value)}
                                    />

                                    <DatePickerSelect
                                        placeholder="From Date"
                                        date={filters?.from ? new Date(filters.from) : undefined}
                                        setDate={(date) => {
                                            handleFilterChange('from', date ? date.toISOString() : '');
                                        }}
                                    />

                                    <DatePickerSelect
                                        placeholder="To Date"
                                        date={filters?.to ? new Date(filters.to) : undefined}
                                        setDate={(date) => {
                                            handleFilterChange('to', date ? date.toISOString() : '');
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {multiSelect.selectedCount > 0 && (
                    // hasPermission('assetDetails', 'bulkDelete') &&
                    <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
                        <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
                            Delete Selected Leave Balance Logs ({multiSelect.selectedCount})
                        </Button>
                    </div>
                )}

                <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
                    <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
                        <TableHead>
                            <TableRow className="text-xs border-b h-12">
                                {/* {hasPermission('leaveBalanceLogs', 'bulkDelete') && ( */}
                                <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                                </TableHeader>
                                {/* )} */}
                                <TableHeader className={cn('min-w-32', !hasPermission('leaveBalanceLogs', 'bulkDelete') && 'pl-8')}>
                                    Employee Id
                                </TableHeader>
                                <TableHeader className="min-w-32">Full Name</TableHeader>
                                <TableHeader className="min-w-32">Employee Type</TableHeader>
                                <TableHeader className="min-w-32">From Date</TableHeader>
                                <TableHeader className="min-w-32">To Date</TableHeader>
                                <TableHeader className="min-w-20">Total</TableHeader>
                                <TableHeader className="min-w-20">Carry Forward</TableHeader>
                                <TableHeader className="min-w-20 text-end pr-8">Used</TableHeader>
                                {/* <TableHeader className="min-w-20 text-end pr-8 sticky right-0 bg-white">Actions</TableHeader> */}
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableData colSpan={12}>
                                        <div className="h-96 flex justify-center items-center">
                                            <Loader />
                                        </div>
                                    </TableData>
                                </TableRow>
                            ) : (
                                entities?.map((item) => {
                                    return (
                                        <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                                            {/* {hasPermission('leaveBalanceLogs', 'bulkDelete') && ( */}
                                            <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#f2f2f2]">
                                                <MultiSelectCheckbox
                                                    checked={multiSelect.isSelected(item)}
                                                    onCheckedChange={() => multiSelect.toggleItem(item)}
                                                />
                                            </TableData>
                                            {/* )} */}
                                            <TableData
                                                className={cn(
                                                    'text-[#4A4949] text-xs',
                                                    !hasPermission('leaveBalanceLogs', 'bulkDelete') && 'pl-8',
                                                )}
                                            >
                                                {item.employee?.employeeId}
                                            </TableData>
                                            <TableData className="text-[#4A4949] text-xs">{item.employee?.fullName}</TableData>
                                            <TableData className="text-[#4A4949] text-xs">{item.employee?.employeeType}</TableData>
                                            <TableData className="text-[#4A4949] text-xs">
                                                {dateUtil(item.cycle?.from).format('dd MMM yyyy')}
                                            </TableData>
                                            <TableData className="text-[#4A4949] text-xs">
                                                {dateUtil(item.cycle?.to).format('dd MMM yyyy')}
                                            </TableData>
                                            <TableData className="text-[#4A4949] text-xs">{item.opening}</TableData>
                                            <TableData className="text-[#4A4949] text-xs">{item.carryForward}</TableData>
                                            <TableData className="text-[#4A4949] text-xs text-end pr-10">{item.used}</TableData>
                                        </TableRow>
                                    );
                                })
                            )}

                            {entities.length === 0 && !loading && (
                                <TableRow>
                                    <TableData colSpan={12}>
                                        <EntitiesNotFound name="Leave Balance Logs" />
                                    </TableData>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Container>
            {!requestLoading && (
                <Pagination
                    pageNo={pageNo}
                    pageSize={pageSize}
                    totalRecords={totalRecords}
                    isNextDisabled={isNextDisabled}
                    isPrevDisabled={isPrevDisabled}
                    setPageNumber={setPageNumber}
                    setPageSize={setPageSize}
                />
            )}
        </Fragment>
    );
};

export default LeaveBalanceLogs;
