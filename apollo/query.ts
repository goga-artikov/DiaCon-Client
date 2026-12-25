import { gql } from '@apollo/client';

const GLUCOSE_LOG_FIELDS = gql`
	fragment GlucoseLogFields on GlucoseLog {
		_id
		glucoseValue
		glucoseLevel
		measureType
		glucoseNote
		measuredAt
	}
`;

export const HEALTH_PROFILE_FIELDS = gql`
	fragment HealthProfileFields on HealthProfile {
		_id
		memberId
		doctorId
		diabetesType
		glucoseTargetMin
		glucoseTargetMax
	}
`;

export const GET_HEALTH_PROFILE = gql`
	query GetHealthProfile($memberId: String) {
		getHealthProfile(memberId: $memberId) {
			...HealthProfileFields
			memberData {
				_id
				memberNick
				memberFullName
			}
			doctorData {
				_id
				memberNick
				memberFullName
			}
		}
	}
	${HEALTH_PROFILE_FIELDS}
`;

export const GET_MY_PATIENTS = gql`
	query GetMyPatients($input: PatientsInquiry!) {
		getMyPatients(input: $input) {
			list {
				...HealthProfileFields
				memberData {
					_id
					memberNick
					memberFullName
				}
				lastGlucoseLog {
					...GlucoseLogFields
				}
			}
			metaCounter {
				total
			}
		}
	}
	${HEALTH_PROFILE_FIELDS}
	${GLUCOSE_LOG_FIELDS}
`;

export const GET_GLUCOSE_LOGS = gql`
	query GetGlucoseLogs($input: GlucoseLogsInquiry!) {
		getGlucoseLogs(input: $input) {
			list {
				...GlucoseLogFields
			}
			metaCounter {
				total
			}
		}
	}
	${GLUCOSE_LOG_FIELDS}
`;

export const GET_GLUCOSE_STATS = gql`
	query GetGlucoseStats($input: GlucoseStatsInquiry!) {
		getGlucoseStats(input: $input) {
			total
			average
			lowest
			highest
			lowCount
			normalCount
			highCount
			inRangePercent
			glucoseTargetMin
			glucoseTargetMax
			days {
				date
				average
				lowest
				highest
				total
			}
		}
	}
`;

export const GET_CLINICS = gql`
	query GetClinics($input: ClinicsInquiry!) {
		getClinics(input: $input) {
			list {
				_id
				clinicType
				clinicLocation
				clinicAddress
				clinicTitle
				clinicPhone
				clinicPrice
				clinicImages
				clinicDesc
				clinicLikes
				clinicComments
				clinicRating
				meLiked {
					myFavorite
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_DOCTORS = gql`
	query GetDoctors($input: DoctorsInquiry!) {
		getDoctors(input: $input) {
			list {
				_id
				memberNick
				memberFullName
				clinicData {
					_id
					clinicTitle
				}
			}
		}
	}
`;

export const GET_MEMBER = gql`
	query GetMember($memberId: String!) {
		getMember(memberId: $memberId) {
			_id
			memberNick
			memberFullName
			clinicData {
				_id
				clinicTitle
			}
		}
	}
`;
