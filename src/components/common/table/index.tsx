import React, { HTMLProps } from 'react';
import cn from '../../../utils/cn';

export const Table: React.FC<HTMLProps<HTMLTableElement>> = ({ children, className, ...props }) => {
  return (
    <table className={cn('w-full bg-white', className)} {...props}>
      {children}
    </table>
  );
};

export const TableHead: React.FC<HTMLProps<HTMLTableSectionElement>> = ({ children, className, ...props }) => {
  return (
    <thead className={cn('border-b', className)} {...props}>
      {children}
    </thead>
  );
};

export const TableBody: React.FC<HTMLProps<HTMLTableSectionElement>> = ({ children, className, ...props }) => {
  return (
    <tbody className={cn(className)} {...props}>
      {children}
    </tbody>
  );
};

export const TableRow: React.FC<HTMLProps<HTMLTableRowElement>> = ({ children, className, ...props }) => {
  return (
    <tr className={cn(className)} {...props}>
      {children}
    </tr>
  );
};

export const TableHeader: React.FC<HTMLProps<HTMLTableCellElement>> = ({ className, children, ...props }) => {
  return (
    <th className={cn('px-2 py-3 text-left text-sm font-semibold text-gray-600', className)} {...props}>
      {children}
    </th>
  );
};

export const TableData: React.FC<HTMLProps<HTMLTableCellElement>> = ({ className, children, ...props }) => {
  return (
    <td className={cn('px-2 py-4 text-xs text-gray-700', className)} {...props}>
      {children}
    </td>
  );
};
