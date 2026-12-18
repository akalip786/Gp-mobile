// Party branding and membership form definitions, taken from
// "The Sign-in Section of the App". Keep the option values in sync with
// Gp-backend/src/config/membershipFields.js.

export const PARTY_NAME = 'Aam Loeg Itehad';
// TODO: replace with the official slogan once the party provides it.
export const PARTY_SLOGAN = 'The digital voice of the common people';

// Admins publish the text as a content page with this slug.
export const TERMS_PAGE = { slug: 'membership-terms', fallbackTitle: 'Membership Terms & Conditions' };

const option = (value, label) => ({ value, label });

export const GENDERS = [option('male', 'Male'), option('female', 'Female'), option('other', 'Other')];
export const CIVIL_STATUSES = [
  option('single', 'Single'),
  option('married', 'Married'),
  option('divorced', 'Divorced'),
  option('widowed', 'Widowed'),
];
export const BLOOD_GROUPS = [
  ...['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((value) => option(value, value)),
  option('unknown', "Don't know"),
];

export const LEADER_FIELDS = [
  { name: 'aboutYourself', label: 'Describe Yourself', required: true },
  { name: 'careerGoals', label: 'Career Goals', required: true },
  { name: 'lifeObjectives', label: 'Life Objectives', required: true },
  { name: 'skillsExpertise', label: 'Skills & Expertise', required: true },
  { name: 'leadershipQualities', label: 'Leadership Qualities', required: true },
  { name: 'servicesOffered', label: 'Services that you can offer', required: true },
  { name: 'hobbies', label: 'Hobbies' },
  { name: 'achievements', label: 'Achievements' },
  { name: 'previousPoliticalAffiliations', label: 'Previous Political Affiliations' },
  { name: 'memberships', label: 'Memberships' },
  { name: 'roleModels', label: 'Role Model(s)' },
  { name: 'contribution', label: 'Contribution' },
  { name: 'references', label: 'References' },
  { name: 'importantNotes', label: 'Important Notes' },
];
