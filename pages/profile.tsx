import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import { CREATE_HEALTH_PROFILE, UPDATE_HEALTH_PROFILE } from '@/apollo/mutation';
import { GET_DOCTORS, GET_HEALTH_PROFILE, GET_MEMBER } from '@/apollo/query';
import { toastVar } from '@/apollo/store';
import { clearAuth } from '@/libs/auth';
import AppLayout from '@/libs/components/layout/AppLayout';
import Button from '@/libs/components/ui/Button';
import Notice, { FormError, Loading } from '@/libs/components/ui/Notice';
import { DiabetesType } from '@/libs/enums/health-profile.enum';
import { MemberType } from '@/libs/enums/member.enum';
import { errorText, isNoProfile } from '@/libs/errors';
import { displayName, formatTarget } from '@/libs/format';
import { useRequiredMember } from '@/libs/hooks/useMember';
import { diabetesTypeLabel } from '@/libs/labels';
import { List } from '@/libs/types/common';
import { HealthProfile } from '@/libs/types/health-profile';
import { MemberPreview } from '@/libs/types/member';

function HealthForm() {
	const router = useRouter();
	const [diabetesType, setDiabetesType] = useState<DiabetesType | null>(null);
	const [doctorId, setDoctorId] = useState('');
	const [problem, setProblem] = useState('');
	const profileQuery = useQuery<{ getHealthProfile: HealthProfile }>(GET_HEALTH_PROFILE, {
		fetchPolicy: 'cache-and-network',
	});
	const doctorsQuery = useQuery<{ getDoctors: Pick<List<MemberPreview>, 'list'> }>(GET_DOCTORS, {
		variables: { input: { page: 1, limit: 100, search: {} } },
	});
	const [createProfile, creating] = useMutation(CREATE_HEALTH_PROFILE);
	const [updateProfile, updating] = useMutation(UPDATE_HEALTH_PROFILE);
	const busy = creating.loading || updating.loading;

	const profile = profileQuery.data?.getHealthProfile;
	const doctors = doctorsQuery.data?.getDoctors.list ?? [];

	useEffect(() => {
		if (!profile) return;
		setDiabetesType(profile.diabetesType);
		setDoctorId(profile.doctorData ? (profile.doctorId ?? '') : '');
	}, [profile]);

	const submitHandler = async (event: FormEvent) => {
		event.preventDefault();
		if (busy) return;
		if (!diabetesType) return setProblem('Diabet turini tanlang.');
		setProblem('');
		const input = { diabetesType, doctorId: doctorId || null };
		try {
			if (profile) {
				await updateProfile({ variables: { input }, refetchQueries: [GET_HEALTH_PROFILE] });
				toastVar('Profil saqlandi');
			} else {
				await createProfile({ variables: { input } });
				toastVar('Profil tayyor. Birinchi o‘lchovni kiriting');
				await router.push('/log');
			}
		} catch (error) {
			setProblem(errorText(error));
		}
	};

	if (profileQuery.loading && !profile) return <Loading />;
	if (profileQuery.error && !isNoProfile(profileQuery.error)) {
		return <Notice title="Profil ochilmadi">{errorText(profileQuery.error)}</Notice>;
	}

	return (
		<form
			onSubmit={submitHandler}
			noValidate
			className="border-line flex flex-col gap-6 rounded-3xl border bg-white p-6"
		>
			{!profile && <p className="text-lg">Ikki savolga javob bering, keyin birinchi o‘lchovni kiritasiz.</p>}
			<fieldset>
				<legend className="mb-3 font-medium">Diabet turi</legend>
				<div className="grid gap-2 sm:grid-cols-2">
					{Object.values(DiabetesType).map((type) => (
						<label
							key={type}
							className="border-line has-checked:border-ink has-checked:bg-[#dcf5ea] flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4"
						>
							<input
								type="radio"
								name="diabetesType"
								className="accent-ink size-4"
								checked={diabetesType === type}
								onChange={() => {
									setDiabetesType(type);
									setProblem('');
								}}
							/>
							{diabetesTypeLabel[type]}
						</label>
					))}
				</div>
			</fieldset>
			<div className="flex flex-col gap-1.5">
				<label htmlFor="doctor" className="font-medium">
					Shifokorim
				</label>
				<select id="doctor" className="input" value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
					<option value="">Hozircha tanlamayman</option>
					{doctors.map((doctor) => (
						<option key={doctor._id} value={doctor._id}>
							{displayName(doctor)}
							{doctor.clinicData && `, ${doctor.clinicData.clinicTitle}`}
						</option>
					))}
				</select>
				<p className="text-soft text-sm">
					Tanlagan shifokoringiz qand kundaligingizni ko‘radi. Boshqa hech kim ko‘rmaydi.
				</p>
			</div>
			{profile && (
				<p>
					Yo‘lagingiz:{' '}
					<strong className="font-semibold">
						{formatTarget(profile.glucoseTargetMin)} dan {formatTarget(profile.glucoseTargetMax)} mmol/L gacha
					</strong>
					. Uni faqat shifokoringiz o‘zgartiradi.
				</p>
			)}
			<div>
				<FormError>{problem}</FormError>
				<Button type="submit" busy={busy} className="mt-1 w-full sm:w-auto">
					{profile ? 'Saqlash' : 'Davom etish'}
				</Button>
			</div>
		</form>
	);
}

export default function Profile() {
	const client = useApolloClient();
	const router = useRouter();
	const member = useRequiredMember(MemberType.USER, MemberType.DOCTOR, MemberType.ADMIN);
	const { data } = useQuery<{ getMember: MemberPreview }>(GET_MEMBER, {
		skip: !member,
		variables: { memberId: member?._id },
	});

	const logOutHandler = async () => {
		await router.push('/');
		clearAuth();
		await client.clearStore();
	};

	return (
		<AppLayout>
			<div className="mx-auto flex max-w-2xl flex-col gap-5 px-5 py-6">
				{!member ? (
					<Loading />
				) : (
					<>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<div>
								<h1 className="text-3xl font-normal tracking-tight">
									{displayName(data?.getMember ?? { memberNick: member.memberNick, memberFullName: null })}
								</h1>
								{member.memberType === MemberType.DOCTOR && (
									<p className="text-soft mt-1">
										Shifokor{data?.getMember.clinicData && `, ${data.getMember.clinicData.clinicTitle}`}
									</p>
								)}
								{member.memberType === MemberType.ADMIN && <p className="text-soft mt-1">Administrator</p>}
							</div>
							<Button tone="plain" onClick={logOutHandler}>
								Chiqish
							</Button>
						</div>
						{member.memberType === MemberType.USER && <HealthForm />}
					</>
				)}
			</div>
		</AppLayout>
	);
}
