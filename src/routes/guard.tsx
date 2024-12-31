import { FC } from 'react';
import { Navigate } from 'react-router-dom';

interface RouteGuardProps {
  isAccessible: boolean;
  redirectTo: string;
  children: React.ReactNode;
}

const RouteGuard: FC<RouteGuardProps> = ({ isAccessible, redirectTo, children }) => {
  if (!isAccessible) {
    return <Navigate to={redirectTo} />;
  }
  return <>{children}</>;
};

export default RouteGuard;
