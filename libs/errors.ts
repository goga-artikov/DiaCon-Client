import { ApolloError } from '@apollo/client';

const messages: Record<string, string> = {
	'No member with that member nick!': 'Bunday foydalanuvchi yo‘q. Ismni tekshiring yoki ro‘yxatdan o‘ting.',
	'Wrong password, try again!': 'Parol noto‘g‘ri. Qayta urinib ko‘ring.',
	'You have been blocked!': 'Hisobingiz bloklangan. Administratorga murojaat qiling.',
	'This member nick or phone is already used, please try another one!':
		'Bu ism yoki telefon raqami band. Boshqasini kiriting.',
	'Health profile already exists!': 'Profilingiz allaqachon yaratilgan. Sahifani yangilang.',
	'No active doctor with that id!': 'Bu shifokor endi faol emas. Boshqasini tanlang.',
	'This member is not your patient!': 'Bu bemor sizga biriktirilmagan.',
	'Minimum target must be lower than maximum target!': 'Pastki chegara yuqori chegaradan kichik bo‘lsin.',
	'Measured date cannot be in the future!': 'Kelajakdagi vaqtni kiritib bo‘lmaydi.',
};

export const NO_HEALTH_PROFILE = 'Health profile is not found, please create it first!';

export const isNoProfile = (error?: ApolloError) => Boolean(error?.message.includes(NO_HEALTH_PROFILE));

export const errorText = (error: unknown) => {
	if (error instanceof ApolloError) {
		if (error.networkError) return 'Serverga ulanib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.';
		return messages[error.message] ?? 'Amal bajarilmadi. Kiritilgan ma’lumotni tekshirib, qayta urinib ko‘ring.';
	}
	return 'Amal bajarilmadi. Qayta urinib ko‘ring.';
};
