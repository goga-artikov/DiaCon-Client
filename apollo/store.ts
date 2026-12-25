import { makeVar } from '@apollo/client';
import { AuthMember } from '@/libs/types/member';

export const authVar = makeVar<AuthMember | null | undefined>(undefined);
export const toastVar = makeVar<string | null>(null);
