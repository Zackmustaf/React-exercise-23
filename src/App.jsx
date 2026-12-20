import { useEffect, useState } from 'react';

const STORAGE_KEY = 'developer_application_form_v1';

const ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'UI/UX Designer',
  'Product Manager',
];

const SKILLS = [
  'React',
  'JavaScript',
  'TypeScript',
  'Node.js',
  'Python',
  'Java',
  'UI Design',
  'API Development',
];

const initialValues = {
  fullName: '',
  email: '',
  role: '',
  experience: '',
  skills: [],
  termsAccepted: false,
  notifications: false,
};

function validateField(name, value) {
  switch (name) {
    case 'fullName': {
      const trimmed = value.trim();
      if (!trimmed) return 'Full name is required.';
      if (!/^[A-Za-z ]{2,30}$/.test(trimmed)) {
        return 'Use 2-30 letters and spaces only (no special characters).';
      }
      return '';
    }
    case 'email': {
      const trimmed = value.trim();
      if (!trimmed) return 'Email is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
        return 'Please enter a valid email address.';
      }
      return '';
    }
    case 'role':
      return value ? '' : 'Please select a role.';
    case 'experience': {
      if (value === '' || value === null || value === undefined) {
        return 'Years of experience is required.';
      }
      const num = Number(value);
      if (Number.isNaN(num) || !Number.isFinite(num)) {
        return 'Must be a valid number.';
      }
      if (num < 0 || num > 50) {
        return 'Experience must be between 0 and 50 years.';
      }
      return '';
    }
    case 'skills':
      return Array.isArray(value) && value.length > 0
        ? ''
        : 'Select at least one skill.';
    case 'termsAccepted':
      return value ? '' : 'You must accept the terms and conditions.';
    default:
      return '';
  }
}

function validateAll(values) {
  const fields = ['fullName', 'email', 'role', 'experience', 'skills', 'termsAccepted'];
  return fields.reduce((acc, field) => {
    const error = validateField(field, values[field]);
    if (error) acc[field] = error;
    return acc;
  }, {});
}

export default function App() {
  const [values, setValues] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return initialValues;
      return { ...initialValues, ...JSON.parse(saved) };
    } catch {
      return initialValues;
    }
  });

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch {
      // Ignore storage quota errors
    }
  }, [values]);

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setValues((prev) => ({ ...prev, [name]: nextValue }));
    setTouched((prev) => ({ ...prev, [name]: true }));

    const errorMessage = validateField(name, nextValue);
    setErrors((prev) => {
      const next = { ...prev };
      if (errorMessage) next[name] = errorMessage;
      else delete next[name];
      return next;
    });
  };

  const handleSkillToggle = (skill) => {
    const exists = values.skills.includes(skill);
    const nextSkills = exists
      ? values.skills.filter((item) => item !== skill)
      : [...values.skills, skill];

    setValues((prev) => ({ ...prev, skills: nextSkills }));
    setTouched((prev) => ({ ...prev, skills: true }));

    const errorMessage = validateField('skills', nextSkills);
    setErrors((prev) => {
      const next = { ...prev };
      if (errorMessage) next.skills = errorMessage;
      else delete next.skills;
      return next;
    });
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const errorMessage = validateField(name, values[name]);
    setErrors((prev) => {
      const next = { ...prev };
      if (errorMessage) next[name] = errorMessage;
      else delete next[name];
      return next;
    });
  };

  const handleReset = () => {
    setValues(initialValues);
    setTouched({});
    setErrors({});
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateAll(values);
    setErrors(validationErrors);
    setTouched({
      fullName: true,
      email: true,
      role: true,
      experience: true,
      skills: true,
      termsAccepted: true,
    });

    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setSubmittedRecord({
        ...values,
        experience: Number(values.experience),
        submittedAt: new Date().toLocaleString(),
      });
      setIsSubmitting(false);
      handleReset();
    }, 900);
  };

  const getInputClass = (field) => {
    const base =
      'w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2';
    if (errors[field] && touched[field]) {
      return `${base} border-red-500 bg-red-50/40 focus:border-red-500 focus:ring-red-200`;
    }
    if (touched[field] && !errors[field] && values[field] !== '') {
      return `${base} border-emerald-500 bg-emerald-50/30 focus:border-emerald-500 focus:ring-emerald-200`;
    }
    return `${base} border-slate-300 bg-white focus:border-indigo-500 focus:ring-indigo-200`;
  };

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 sm:p-8 shadow-sm border border-slate-200">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Developer Application Form
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Complete all required fields. Validation runs in real time as you type.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* 1. Full Name */}
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Full Name <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400"
              >
                👤
              </span>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={values.fullName}
                onChange={handleFieldChange}
                onBlur={handleBlur}
                placeholder="e.g. zakariye mustafe"
                aria-invalid={Boolean(errors.fullName && touched.fullName)}
                aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                className={getInputClass('fullName')}
              />
            </div>
            {errors.fullName && touched.fullName && (
              <p
                id="fullName-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {errors.fullName}
              </p>
            )}
          </div>

          {/* 2. Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Email Address <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400"
              >
                ✉️
              </span>
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleFieldChange}
                onBlur={handleBlur}
                placeholder="zack@example.com"
                aria-invalid={Boolean(errors.email && touched.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className={getInputClass('email')}
              />
            </div>
            {errors.email && touched.email && (
              <p
                id="email-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* 3. Role & 4. Experience */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Role Selection <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400"
                >
                  💼
                </span>
                <select
                  id="role"
                  name="role"
                  value={values.role}
                  onChange={handleFieldChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(errors.role && touched.role)}
                  aria-describedby={errors.role ? 'role-error' : undefined}
                  className={getInputClass('role')}
                >
                  <option value="">Select a role...</option>
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              {errors.role && touched.role && (
                <p
                  id="role-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600"
                >
                  {errors.role}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="experience"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Years of Experience <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400"
                >
                  ⏳
                </span>
                <input
                  id="experience"
                  name="experience"
                  type="number"
                  min={0}
                  max={50}
                  value={values.experience}
                  onChange={handleFieldChange}
                  onBlur={handleBlur}
                  placeholder="0 - 50"
                  aria-invalid={Boolean(errors.experience && touched.experience)}
                  aria-describedby={
                    errors.experience ? 'experience-error' : undefined
                  }
                  className={getInputClass('experience')}
                />
              </div>
              {errors.experience && touched.experience && (
                <p
                  id="experience-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600"
                >
                  {errors.experience}
                </p>
              )}
            </div>
          </div>

          {/* 5. Skills */}
          <fieldset
            aria-describedby={errors.skills ? 'skills-error' : undefined}
            className="space-y-2"
          >
            <legend className="text-sm font-medium text-slate-800">
              Skills <span className="text-red-600">*</span>{' '}
              <span className="text-xs font-normal text-slate-500">
                (Select at least one)
              </span>
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {SKILLS.map((skill) => {
                const checked = values.skills.includes(skill);
                return (
                  <label
                    key={skill}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition ${
                      checked
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-900 font-medium'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleSkillToggle(skill)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{skill}</span>
                  </label>
                );
              })}
            </div>
            {errors.skills && touched.skills && (
              <p
                id="skills-error"
                role="alert"
                className="text-xs font-medium text-red-600"
              >
                {errors.skills}
              </p>
            )}
          </fieldset>

          {/* 6. Terms & 7. Notifications */}
          <div className="space-y-3 rounded-xl bg-slate-50 p-4 border border-slate-200">
            <div>
              <label className="flex items-start gap-2.5 text-sm text-slate-800 cursor-pointer">
                <input
                  id="termsAccepted"
                  name="termsAccepted"
                  type="checkbox"
                  checked={values.termsAccepted}
                  onChange={handleFieldChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(
                    errors.termsAccepted && touched.termsAccepted
                  )}
                  aria-describedby={
                    errors.termsAccepted ? 'terms-error' : undefined
                  }
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>
                  I agree to the Terms &amp; Conditions{' '}
                  <span className="text-red-600">*</span>
                </span>
              </label>
              {errors.termsAccepted && touched.termsAccepted && (
                <p
                  id="terms-error"
                  role="alert"
                  className="mt-1 pl-6 text-xs font-medium text-red-600"
                >
                  {errors.termsAccepted}
                </p>
              )}
            </div>

            <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                id="notifications"
                name="notifications"
                type="checkbox"
                checked={values.notifications}
                onChange={handleFieldChange}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Send me email notifications about updates and roles</span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Application'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:opacity-60"
            >
              Reset Form
            </button>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {submittedRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="flex items-center gap-2.5 text-emerald-700">
              <span className="text-xl" aria-hidden="true">
                ✅
              </span>
              <h2 id="success-modal-title" className="text-lg font-bold">
                Application Submitted
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-600">
              Submitted on {submittedRecord.submittedAt}.
            </p>

            <dl className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Name</dt>
                <dd className="font-medium text-slate-900">
                  {submittedRecord.fullName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Email</dt>
                <dd className="font-medium text-slate-900">
                  {submittedRecord.email}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Role</dt>
                <dd className="font-medium text-slate-900">
                  {submittedRecord.role}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Experience</dt>
                <dd className="font-medium text-slate-900">
                  {submittedRecord.experience} yrs
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Skills</dt>
                <dd className="font-medium text-slate-900 text-right">
                  {submittedRecord.skills.join(', ')}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Notifications</dt>
                <dd className="font-medium text-slate-900">
                  {submittedRecord.notifications ? 'Enabled' : 'Disabled'}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setSubmittedRecord(null)}
              className="mt-5 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}