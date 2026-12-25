import { useState } from 'react';
import { useMutation, useReactiveVar } from '@apollo/client';
import { Heart, MapPin, Phone, Star } from 'lucide-react';
import { LIKE_TARGET_CLINIC } from '@/apollo/mutation';
import { authVar, toastVar } from '@/apollo/store';
import { API_URL } from '@/libs/config';
import { errorText } from '@/libs/errors';
import { formatPhone, formatPrice } from '@/libs/format';
import { clinicLocationLabel, clinicTypeLabel } from '@/libs/labels';
import { Clinic } from '@/libs/types/clinic';

export default function ClinicCard({ clinic }: { clinic: Clinic }) {
	const member = useReactiveVar(authVar);
	const [liked, setLiked] = useState(Boolean(clinic.meLiked?.[0]?.myFavorite));
	const [likes, setLikes] = useState(clinic.clinicLikes);
	const [imageFailed, setImageFailed] = useState(false);
	const [likeClinic, { loading }] = useMutation<{ likeTargetClinic: { clinicLikes: number } }>(LIKE_TARGET_CLINIC);
	const image = clinic.clinicImages[0];

	const likeHandler = async () => {
		if (loading) return;
		try {
			const { data } = await likeClinic({ variables: { clinicId: clinic._id } });
			setLiked((value) => !value);
			if (data) setLikes(data.likeTargetClinic.clinicLikes);
		} catch (error) {
			toastVar(errorText(error));
		}
	};

	return (
		<article className="border-line flex gap-4 rounded-3xl border bg-white p-4">
			<div className="bg-field relative size-24 shrink-0 overflow-hidden rounded-2xl sm:size-32">
				{image && !imageFailed ? (
					<img
						src={`${API_URL}/${image}`}
						alt=""
						onError={() => setImageFailed(true)}
						className="size-full object-cover"
					/>
				) : (
					<span aria-hidden="true" className="text-deep flex size-full items-center justify-center text-4xl font-light">
						{clinic.clinicTitle.charAt(0)}
					</span>
				)}
			</div>
			<div className="flex min-w-0 flex-1 flex-col gap-1.5">
				<div className="flex items-start justify-between gap-2">
					<h3 className="text-lg leading-snug font-medium break-words">{clinic.clinicTitle}</h3>
					{member && (
						<button
							type="button"
							aria-pressed={liked}
							aria-label={`${clinic.clinicTitle}: yoqdi`}
							onClick={likeHandler}
							className="text-soft hover:text-high aria-pressed:text-high -mt-2 -mr-2 inline-flex min-h-11 min-w-11 items-center justify-center gap-1 text-sm"
						>
							<Heart size={20} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
							{likes > 0 && likes}
						</button>
					)}
				</div>
				<p className="text-soft flex items-start gap-1.5 text-sm">
					<MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
					<span>
						{clinicLocationLabel[clinic.clinicLocation]}, {clinic.clinicAddress}
					</span>
				</p>
				<p className="text-sm">
					{clinicTypeLabel[clinic.clinicType]}, ko‘rik {formatPrice(clinic.clinicPrice)}
				</p>
				<div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
					<p className="flex items-center gap-1 text-sm">
						{clinic.clinicComments > 0 ? (
							<>
								<Star size={16} className="text-leaf" fill="currentColor" aria-hidden="true" />
								<strong className="font-semibold">{String(clinic.clinicRating).replace('.', ',')}</strong>
								<span className="text-soft">{clinic.clinicComments} ta sharh</span>
							</>
						) : (
							<span className="text-soft">Hali sharh yo‘q</span>
						)}
					</p>
					<a
						href={`tel:${clinic.clinicPhone}`}
						className="text-deep inline-flex min-h-11 items-center gap-1.5 text-sm font-medium hover:underline"
					>
						<Phone size={16} aria-hidden="true" />
						{formatPhone(clinic.clinicPhone)}
					</a>
				</div>
			</div>
		</article>
	);
}
