import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { authVar } from '@/apollo/store';
import { homePath } from '../auth';
import { MemberType } from '../enums/member.enum';

export const useRequiredMember = (...allowed: MemberType[]) => {
	const router = useRouter();
	const member = useReactiveVar(authVar);
	const hasAccess = Boolean(member && allowed.includes(member.memberType));

	useEffect(() => {
		if (member === null) router.replace('/login');
		else if (member && !hasAccess) router.replace(homePath(member.memberType));
	}, [member, hasAccess, router]);

	return hasAccess ? member : null;
};
