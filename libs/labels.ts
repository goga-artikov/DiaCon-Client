import { ClinicLocation, ClinicType } from './enums/clinic.enum';
import { GlucoseLevel, MeasureType } from './enums/glucose.enum';
import { DiabetesType } from './enums/health-profile.enum';

export const measureTypeLabel: Record<MeasureType, string> = {
	[MeasureType.FASTING]: 'Och qoringa',
	[MeasureType.BEFORE_MEAL]: 'Ovqatdan oldin',
	[MeasureType.AFTER_MEAL]: 'Ovqatdan keyin',
	[MeasureType.BEDTIME]: 'Yotishdan oldin',
	[MeasureType.RANDOM]: 'Boshqa payt',
};

export const levelLabel: Record<GlucoseLevel, string> = {
	[GlucoseLevel.LOW]: 'Yo‘lakdan past',
	[GlucoseLevel.NORMAL]: 'Yo‘lak ichida',
	[GlucoseLevel.HIGH]: 'Yo‘lakdan yuqori',
};

export const diabetesTypeLabel: Record<DiabetesType, string> = {
	[DiabetesType.TYPE_1]: '1-tur diabet',
	[DiabetesType.TYPE_2]: '2-tur diabet',
	[DiabetesType.GESTATIONAL]: 'Homiladorlik diabeti',
	[DiabetesType.PREDIABETES]: 'Prediabet',
};

export const clinicTypeLabel: Record<ClinicType, string> = {
	[ClinicType.PUBLIC]: 'Davlat',
	[ClinicType.PRIVATE]: 'Xususiy',
};

export const clinicLocationLabel: Record<ClinicLocation, string> = {
	[ClinicLocation.TASHKENT_CITY]: 'Toshkent shahri',
	[ClinicLocation.TASHKENT]: 'Toshkent viloyati',
	[ClinicLocation.ANDIJAN]: 'Andijon',
	[ClinicLocation.BUKHARA]: 'Buxoro',
	[ClinicLocation.FERGANA]: 'Farg‘ona',
	[ClinicLocation.JIZZAKH]: 'Jizzax',
	[ClinicLocation.KARAKALPAKSTAN]: 'Qoraqalpog‘iston',
	[ClinicLocation.KASHKADARYA]: 'Qashqadaryo',
	[ClinicLocation.KHOREZM]: 'Xorazm',
	[ClinicLocation.NAMANGAN]: 'Namangan',
	[ClinicLocation.NAVOI]: 'Navoiy',
	[ClinicLocation.SAMARKAND]: 'Samarqand',
	[ClinicLocation.SIRDARYA]: 'Sirdaryo',
	[ClinicLocation.SURKHANDARYA]: 'Surxondaryo',
};
