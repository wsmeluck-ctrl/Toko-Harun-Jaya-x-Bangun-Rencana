import type { WizardDims, WizardState, WizardAction } from '@/types';

export const emptyDims: WizardDims = {
  p: null,
  l: null,
  t: null,
  pintu: null,
  jendela: null,
};

export const initialWizardState: WizardState = {
  step: 'pick',
  jobType: null,
  dimensions: emptyDims,
  tier: 'standar',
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
        dimensions: state.jobType === action.jobType ? state.dimensions : emptyDims,
      };
    case 'SET_DIMENSIONS':
      return { ...state, dimensions: action.dimensions, error: null };
    case 'CALCULATE':
      return { ...state, step: 'result', result: action.result, error: null };
    case 'SET_TIER':
      return { ...state, tier: action.tier, result: action.result };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'BACK_TO_INPUT':
      return { ...state, step: 'input', result: null, error: null };
    case 'RESET':
      return { ...initialWizardState, mode: state.mode, tier: state.tier };
    case 'TOGGLE_MODE':
      return { ...state, mode: state.mode === 'awam' ? 'tukang' : 'awam' };
    case 'RESTORE':
      return { ...state, ...action.state };
    default:
      return state;
  }
}
