import { gql } from '@apollo/client';
import { HEALTH_PROFILE_FIELDS } from './query';

export const LOGIN = gql`
	mutation Login($input: LoginInput!) {
		login(input: $input) {
			_id
			accessToken
		}
	}
`;

export const SIGNUP = gql`
	mutation Signup($input: MemberInput!) {
		signup(input: $input) {
			_id
			accessToken
		}
	}
`;

export const CREATE_HEALTH_PROFILE = gql`
	mutation CreateHealthProfile($input: HealthProfileInput!) {
		createHealthProfile(input: $input) {
			...HealthProfileFields
		}
	}
	${HEALTH_PROFILE_FIELDS}
`;

export const UPDATE_HEALTH_PROFILE = gql`
	mutation UpdateHealthProfile($input: HealthProfileUpdate!) {
		updateHealthProfile(input: $input) {
			...HealthProfileFields
		}
	}
	${HEALTH_PROFILE_FIELDS}
`;

export const UPDATE_GLUCOSE_TARGET = gql`
	mutation UpdateGlucoseTarget($input: GlucoseTargetUpdate!) {
		updateGlucoseTarget(input: $input) {
			...HealthProfileFields
		}
	}
	${HEALTH_PROFILE_FIELDS}
`;

export const CREATE_GLUCOSE_LOG = gql`
	mutation CreateGlucoseLog($input: GlucoseLogInput!) {
		createGlucoseLog(input: $input) {
			_id
			glucoseLevel
		}
	}
`;

export const REMOVE_GLUCOSE_LOG = gql`
	mutation RemoveGlucoseLog($glucoseLogId: String!) {
		removeGlucoseLog(glucoseLogId: $glucoseLogId) {
			_id
		}
	}
`;

export const LIKE_TARGET_CLINIC = gql`
	mutation LikeTargetClinic($clinicId: String!) {
		likeTargetClinic(clinicId: $clinicId) {
			_id
			clinicLikes
		}
	}
`;
