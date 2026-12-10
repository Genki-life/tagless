import React from 'react';

const FIXED_AVATAR_MAP: Record<string, string> = {
  // Primary user & known personas
  晚: './avatars/avatar-5.jpg',
  林晚: './avatars/avatar-5.jpg',
  满: './avatars/avatar-1.jpg',
  林小满: './avatars/avatar-1.jpg',
  哲: './avatars/avatar-2.jpg',
  冷面阿哲: './avatars/avatar-2.jpg',
  冰: './avatars/avatar-4.jpg',
  可乐加冰: './avatars/avatar-4.jpg',
  野: './avatars/avatar-8.jpg',
  陆野: './avatars/avatar-8.jpg',
  屿: './avatars/avatar-6.jpg',
  阿屿: './avatars/avatar-6.jpg',
  溪: './avatars/avatar-3.jpg',
  小溪: './avatars/avatar-3.jpg',
  默: './avatars/avatar-7.jpg',
  陈默: './avatars/avatar-7.jpg',
  鹿: './avatars/avatar-9.jpg',
  白鹿: './avatars/avatar-9.jpg',
  甲: './avatars/avatar-6.jpg',
  潜: './avatars/avatar-2.jpg',
  局: './avatars/avatar-4.jpg',
  耳: './avatars/avatar-1.jpg',
  机: './avatars/avatar-7.jpg',
};

const AVATAR_POOL = [
  './avatars/avatar-1.jpg',
  './avatars/avatar-2.jpg',
  './avatars/avatar-3.jpg',
  './avatars/avatar-4.jpg',
  './avatars/avatar-5.jpg',
  './avatars/avatar-6.jpg',
  './avatars/avatar-7.jpg',
  './avatars/avatar-8.jpg',
  './avatars/avatar-9.jpg',
];

export function getFixedAvatarSrc(seed?: string): string {
  const key = (seed || '').trim();
  if (!key) return AVATAR_POOL[0];
  if (FIXED_AVATAR_MAP[key]) return FIXED_AVATAR_MAP[key];
  // Match by last character or first character if known
  for (const ch of key) {
    if (FIXED_AVATAR_MAP[ch]) return FIXED_AVATAR_MAP[ch];
  }
  // Deterministic hash fallback
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return AVATAR_POOL[hash % AVATAR_POOL.length];
}

interface UserAvatarProps {
  seed?: string;
  alt?: string;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({ seed, alt = '用户头像', className = 'w-10 h-10' }) => {
  return (
    <img
      src={getFixedAvatarSrc(seed)}
      alt={alt}
      draggable={false}
      className={`rounded-full object-cover shrink-0 select-none ${className}`}
    />
  );
};
