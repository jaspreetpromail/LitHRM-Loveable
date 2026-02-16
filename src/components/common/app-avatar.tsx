import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type AppAvatarProps = {
  src?: string | null;
  name?: string | null;
  className?: string;
  alt?: string;
  onClick?: () => void;
};

const COLORS = [
  'bg-sky-400',
  'bg-green-400',
  'bg-orange-400',
  'bg-pink-400',
  'bg-yellow-400',
  'bg-blue-400',
  'bg-gray-400',
  'bg-red-400',
  'bg-purple-400',
  'bg-indigo-400',
  'bg-teal-400',
  'bg-cyan-400',
  'bg-lime-400',
];

const getInitials = (name?: string | null) => {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? '';
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
};

const colorIndexFromString = (s?: string | null) => {
  if (!s) return 0;
  let hash = 0;
  for (let i = 0; i < s.length; i++) hash = (hash << 5) - hash + s.charCodeAt(i);
  return Math.abs(hash) % COLORS.length;
};

const AppAvatar: React.FC<AppAvatarProps> = ({ src, name, className, alt, onClick }) => {
  const initials = getInitials(name);
  const colorClass = COLORS[colorIndexFromString(name)];
  const showFallbackImage = !src && !initials;

  return (
    <Avatar className={`${showFallbackImage ? 'border border-primary' : ''} ${className || ''}`} onClick={onClick}>
      {src ? (
        <AvatarImage
          className="object-cover object-top"
          src={src}
          alt={alt || name || 'avatar'}
        />
      ) : initials ? (
        <AvatarFallback className={`text-white font-semibold ${colorClass}`}>
          {initials}
        </AvatarFallback>
      ) : (
        <AvatarFallback className="bg-white">
          <img
            className="p-2"
            src="/images/sidebar-inactive/Employees.svg"
            alt="default avatar"
          />
        </AvatarFallback>
      )}
    </Avatar>
  );
};

export default AppAvatar;
