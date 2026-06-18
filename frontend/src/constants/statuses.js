export const PIPELINE_STATUS = {
  NOT_CONTACTED: 'Not Contacted',
  IN_PROGRESS: 'In Progress',
  APPLIED: 'Applied',
  UNINTERESTED: 'Uninterested',
};

export const APPLICATION_STAGE = {
  APPLIED: 'Applied',
  PROCESSING_FEE_PAID: 'Processing Fee Paid',
  FORMS_SUBMITTED: 'Forms Submitted',
  UNIVERSITY_FEE_PAID: 'University Fee Paid',
  ADMITTED: 'Admitted to University',
};

export const STATUS_STYLES = {
  NOT_CONTACTED: 'bg-slate-100 text-slate-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  APPLIED: 'bg-green-100 text-green-800',
  UNINTERESTED: 'bg-red-100 text-red-700',
};

export const STAGE_STYLES = {
  APPLIED: 'bg-green-50 text-green-800 border-green-200',
  PROCESSING_FEE_PAID: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  FORMS_SUBMITTED: 'bg-teal-50 text-teal-800 border-teal-200',
  UNIVERSITY_FEE_PAID: 'bg-lime-50 text-lime-800 border-lime-200',
  ADMITTED: 'bg-green-100 text-green-900 border-green-300',
};

export const ACTIVE_STATUSES = ['NOT_CONTACTED', 'IN_PROGRESS'];

export const OUTCOMES = [
  { value: 'INTERESTED', label: 'Interested' },
  { value: 'NOT_INTERESTED', label: 'Not Interested' },
  { value: 'NO_ANSWER', label: 'No Answer' },
  { value: 'CALL_BACK_LATER', label: 'Call Back Later' },
  { value: 'WRONG_NUMBER', label: 'Wrong Number' },
];
