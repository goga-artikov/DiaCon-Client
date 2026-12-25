import { DiabetesType } from '../enums/health-profile.enum';
import { GlucoseLog } from './glucose';
import { MemberPreview } from './member';

export interface HealthProfile {
	_id: string;
	memberId: string;
	doctorId: string | null;
	diabetesType: DiabetesType;
	glucoseTargetMin: number;
	glucoseTargetMax: number;
	memberData: MemberPreview | null;
	doctorData?: MemberPreview | null;
	lastGlucoseLog?: GlucoseLog | null;
}
