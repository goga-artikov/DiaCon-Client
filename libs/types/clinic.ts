import { ClinicLocation, ClinicType } from '../enums/clinic.enum';
import { MeLiked } from './common';

export interface Clinic {
	_id: string;
	clinicType: ClinicType;
	clinicLocation: ClinicLocation;
	clinicAddress: string;
	clinicTitle: string;
	clinicPhone: string;
	clinicPrice: number;
	clinicImages: string[];
	clinicDesc: string | null;
	clinicLikes: number;
	clinicComments: number;
	clinicRating: number;
	meLiked: MeLiked[] | null;
}

export interface ClinicsInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: 'ASC' | 'DESC';
	search: {
		locationList?: ClinicLocation[];
		typeList?: ClinicType[];
		text?: string;
	};
}
