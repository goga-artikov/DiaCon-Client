import { jwtDecode } from 'jwt-decode';
import { authVar } from '@/apollo/store';
import { MemberType } from './enums/member.enum';
import { AuthMember } from './types/member';

const TOKEN_KEY = 'accessToken';

export const getToken = () => (typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY));

const readToken = (token: string | null): AuthMember | null => {
	if (!token) return null;
	try {
		const member = jwtDecode<AuthMember>(token);
		const expired = member.exp ? member.exp * 1000 < Date.now() : false;
		return expired ? null : member;
	} catch {
		return null;
	}
};

export const restoreAuth = () => {
	authVar(readToken(getToken()));
};

export const saveAuth = (token: string) => {
	localStorage.setItem(TOKEN_KEY, token);
	const member = readToken(token);
	authVar(member);
	return member;
};

export const clearAuth = () => {
	localStorage.removeItem(TOKEN_KEY);
	authVar(null);
};

export const homePath = (memberType: MemberType) => {
	if (memberType === MemberType.USER) return '/today';
	if (memberType === MemberType.DOCTOR) return '/patients';
	return '/clinics';
};
