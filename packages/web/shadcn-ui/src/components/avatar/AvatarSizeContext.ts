'use client';

import { createContext, useContext } from 'react';
import type { ThemeSize } from '../../types/shared';

/** Size shared by AvatarGroup with its avatars, and by AvatarRoot with its fallback and badge. */
export const AvatarSizeContext = createContext<ThemeSize | undefined>(undefined);

export const useAvatarSize = () => useContext(AvatarSizeContext);

export const AvatarSizeProvider = AvatarSizeContext.Provider;
