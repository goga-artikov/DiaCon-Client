import { MemberType } from '../enums/member.enum';
import { Clinic } from './clinic';

export interface AuthMember {
	_id: string;
	memberType: MemberType;
	memberNick: string;
	memberFullName?: string;
	exp?: number;
}

export interface MemberPreview {
	_id: string;
	memberNick: string;
	memberFullName: string | null;
	clinicData?: Pick<Clinic, '_id' | 'clinicTitle'> | null;
}
