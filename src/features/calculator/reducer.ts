import type { WizardState, WizardAction } from '@/types';

export const initialWizardState: WizardState = {
  step: 'pick',
  jobType: null,
  dimensions: { p: null, l: null, t: null },
  result: null,
  error: null,
  mode: 'awam',
};

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'PICK_JOB':
      return {
        ...state,
        jobType: action.jobType,
        step: 'input',
        result: null,
        error: null,
        dimensions:
          state.jobType === action.jobType
            ? state.dimensions
            : { p: null, l: null, t: null },
      };
    case 'SET_DIMENSIONS':
      return { ...state, dimensions: action.dimensions, error: null };
    case 'CALCULATE':
      return { ...state, step: 'result', result: action.result, error: null };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'BACK_TO_INPUT':
      return { ...state, step: 'input', result: null, error: null };
    case 'RESET':
      return { ...initialWizardState, mode: state.mode };
    case 'TOGGLE_MODE':
      return { ...state, mode: state.mode === 'awam' ? 'tukang' : 'awam' };
    case 'RESTORE':
      return { ...state, ...action.state };
    default:
      return state;
  }
}
