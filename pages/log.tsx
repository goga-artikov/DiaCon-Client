import { FormEvent, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery } from '@apollo/client';
import { CREATE_GLUCOSE_LOG } from '@/apollo/mutation';
import { GET_HEALTH_PROFILE } from '@/apollo/query';
import { toastVar } from '@/apollo/store';
import RangeMarker from '@/libs/components/glucose/RangeMarker';
import { defineLevel, levelText } from '@/libs/components/glucose/level';
import AppLayout from '@/libs/components/layout/AppLayout';
import Button, { ButtonLink } from '@/libs/components/ui/Button';
import Notice, { FormError } from '@/libs/components/ui/Notice';
import { defaultTarget, glucoseLimit } from '@/libs/config';
import { MeasureType } from '@/libs/enums/glucose.enum';
import { MemberType } from '@/libs/enums/member.enum';
import { errorText, isNoProfile } from '@/libs/errors';
import { dayKey, formatTarget, formatTime } from '@/libs/format';
import { useRequiredMember } from '@/libs/hooks/useMember';
import { levelLabel, measureTypeLabel } from '@/libs/labels';
import { HealthProfile } from '@/libs/types/health-profile';

const guessMeasureType = (hour: number) => {
	if (hour >= 4 && hour < 9) return MeasureType.FASTING;
	if (hour >= 21 || hour < 4) return MeasureType.BEDTIME;
	return MeasureType.AFTER_MEAL;
};

const textButton = 'text-deep min-h-11 font-medium underline underline-offset-4';

const findProblem = (value: number) => {
	if (Number.isNaN(value)) return 'Glukometrdagi sonni kiriting, masalan 6,8.';
	if (value > glucoseLimit.max) return 'Bu son mg/dL’ga o‘xshaydi. mmol/L’da kiriting: mg/dL qiymatni 18 ga bo‘ling.';
	if (value < glucoseLimit.min) return `Qiymat ${glucoseLimit.min} dan kichik bo‘lmasin.`;
	return '';
};

export default function Log() {
	const router = useRouter();
	const member = useRequiredMember(MemberType.USER);
	const [text, setText] = useState('');
	const [measureType, setMeasureType] = useState(() => guessMeasureType(new Date().getHours()));
	const [note, setNote] = useState<string | null>(null);
	const [when, setWhen] = useState<string | null>(null);
	const [problem, setProblem] = useState('');
	const profileQuery = useQuery<{ getHealthProfile: HealthProfile }>(GET_HEALTH_PROFILE, { skip: !member });
	const [createLog, { loading }] = useMutation(CREATE_GLUCOSE_LOG);

	const profile = profileQuery.data?.getHealthProfile;
	const min = profile?.glucoseTargetMin ?? defaultTarget.min;
	const max = profile?.glucoseTargetMax ?? defaultTarget.max;
	const value = text.trim() ? Number(text.trim().replace(',', '.')) : NaN;
	const valid = !findProblem(value);
	const level = valid ? defineLevel(value, min, max) : null;

	const submitHandler = async (event: FormEvent) => {
		event.preventDefault();
		if (loading) return;
		const found = findProblem(value);
		setProblem(found);
		if (found) return;
		const measuredAt = when ? new Date(when) : null;
		if (measuredAt && measuredAt > new Date()) return setProblem('Kelajakdagi vaqtni kiritib bo‘lmaydi.');
		try {
			await createLog({
				variables: {
					input: {
						glucoseValue: value,
						measureType,
						...(note?.trim() && { glucoseNote: note.trim() }),
						...(measuredAt && { measuredAt: measuredAt.toISOString() }),
					},
				},
			});
			toastVar('Yozuv saqlandi');
			await router.push('/today');
		} catch (error) {
			setProblem(errorText(error));
		}
	};

	const openTime = () => {
		const now = new Date();
		setWhen(`${dayKey(now)}T${formatTime(now)}`);
	};

	return (
		<AppLayout>
			<div className="mx-auto max-w-xl px-5 py-5">
				<h1 className="text-3xl font-normal tracking-tight">Qand kiritish</h1>
				{isNoProfile(profileQuery.error) ? (
					<div className="mt-6">
						<Notice
							title="Avval profilingizni to‘ldiring"
							action={<ButtonLink href="/profile">Profilni to‘ldirish</ButtonLink>}
						>
							Diabet turini tanlaganingizdan keyin yozuv kiritishingiz mumkin.
						</Notice>
					</div>
				) : (
					<form onSubmit={submitHandler} noValidate className="mt-4 flex flex-col gap-5">
						<div className="bg-field rounded-3xl px-5 pt-5 pb-5">
							<label htmlFor="value" className="block">
								Glukometrdagi son, mmol/L
							</label>
							<input
								id="value"
								inputMode="decimal"
								autoComplete="off"
								autoFocus
								maxLength={5}
								placeholder="0,0"
								value={text}
								onChange={(event) => {
									setText(event.target.value.replace(/[^\d.,]/g, ''));
									setProblem('');
								}}
								aria-describedby="value-level value-problem"
								className="placeholder:text-ink/25 w-full bg-transparent py-1 text-7xl leading-tight font-normal tracking-tight outline-none"
							/>
							<RangeMarker value={valid ? value : null} min={min} max={max} size="large" />
							<p id="value-level" aria-live="polite" className="mt-3 min-h-6">
								{level ? (
									<span className={`font-semibold ${levelText[level]}`}>{levelLabel[level]}</span>
								) : (
									`Yo‘lagingiz ${formatTarget(min)} dan ${formatTarget(max)} gacha`
								)}
							</p>
						</div>

						<fieldset>
							<legend className="mb-3 font-medium">Qachon o‘lchadingiz?</legend>
							<div className="flex flex-wrap gap-2">
								{Object.values(MeasureType).map((type) => (
									<label
										key={type}
										className="border-line has-checked:bg-ink has-checked:border-ink has-focus-visible:outline-deep inline-flex min-h-12 cursor-pointer items-center rounded-full border bg-white px-5 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
									>
										<input
											type="radio"
											name="measureType"
											className="sr-only"
											checked={measureType === type}
											onChange={() => setMeasureType(type)}
										/>
										{measureTypeLabel[type]}
									</label>
								))}
							</div>
						</fieldset>

						<div className="-my-2 flex flex-wrap items-center gap-x-6">
							<p>
								{when === null ? 'Vaqti: hozir. ' : 'Vaqtini pastda belgilang.'}
								{when === null && (
									<button type="button" onClick={openTime} className={textButton}>
										O‘zgartirish
									</button>
								)}
							</p>
							{note === null && (
								<button type="button" onClick={() => setNote('')} className={textButton}>
									Izoh qo‘shish
								</button>
							)}
						</div>

						{when !== null && (
							<label className="flex flex-col gap-1.5">
								O‘lchangan vaqt
								<input
									type="datetime-local"
									className="input"
									value={when}
									onChange={(event) => setWhen(event.target.value || null)}
								/>
							</label>
						)}

						{note !== null && (
							<label className="flex flex-col gap-1.5">
								Izoh
								<input
									className="input"
									autoFocus
									maxLength={200}
									placeholder="Masalan: osh yedim, yurib keldim"
									value={note}
									onChange={(event) => setNote(event.target.value)}
								/>
							</label>
						)}

						<div>
							<div id="value-problem">
								<FormError>{problem}</FormError>
							</div>
							<Button type="submit" busy={loading} className="mt-2 w-full">
								Saqlash
							</Button>
						</div>
					</form>
				)}
			</div>
		</AppLayout>
	);
}
