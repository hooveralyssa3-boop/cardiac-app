// src/types/data.d.ts

interface IAnatomyPhysiology {
  title: string;
  content: string;
  image: string;
  steps: { step: string; detail: string; }[];
}

interface IEcgBasic {
  component: string;
  represents: string;
  normal_characteristics: string;
  duration_details: string;
  clinical_relevance: string;
  abnormal_findings: string[];
}

export interface IRhythmInterpretationStep {
  step: string;
  description: string;
  key_focus: string;
  methods: string[];
  visual_cues: string;
  example_image: string;
  implications: string;
}

interface IEcgFeatures {
  rate: string;
  rhythm: string;
  p_wave: string;
  pr_interval: string;
  qrs_complex: string;
}

interface IClinicalInfo {
  pathophysiology: string;
  causes: string[];
  symptoms: string[];
  complications: string[];
}

interface IManagement {
  actions: string[];
  medications: string[];
  nursing_priorities: string[];
}

export interface IRhythm {
  id: string;
  name: string;
  image: string;
  category: string;
  ecg_features: IEcgFeatures;
  clinical_info: IClinicalInfo;
  management: IManagement;
}

interface IApplicationQuestionOption {
  id: string;
  text: string;
}

interface IApplicationQuestion {
  id: string;
  questionType: string;
  question_text: string;
  options: IApplicationQuestionOption[];
  correct_option_id: string;
  rationale: string;
  related_rhythm_id: string | null;
}

interface IMultipleChoiceOption {
  id: string;
  text: string;
  rationale_for_distractor?: string; // Optional for incorrect answers
}

export interface IInterpretationStepAnswerMultiChoice {
  options: IMultipleChoiceOption[];
  correct_id: string;
  correct_rationale: string;
}

export interface IPracticeInterpretationStepsAnswers {
  [key: string]: IInterpretationStepAnswerMultiChoice; // Add index signature
  rate: IInterpretationStepAnswerMultiChoice;
  rhythm: IInterpretationStepAnswerMultiChoice;
  p_wave: IInterpretationStepAnswerMultiChoice;
  pr_interval: IInterpretationStepAnswerMultiChoice;
  qrs_duration: IInterpretationStepAnswerMultiChoice;
  qt_interval: IInterpretationStepAnswerMultiChoice;
  overall_interpretation: IInterpretationStepAnswerMultiChoice;
  nursing_action: IInterpretationStepAnswerMultiChoice;
}

export interface IPracticeRhythm {
  id: string;
  name: string;
  image: string;
  interpretation_steps_answers: IPracticeInterpretationStepsAnswers;
}

export interface IData {
  anatomy_physiology: IAnatomyPhysiology[];
  ecg_basics: IEcgBasic[];
  rhythm_interpretation_steps: IRhythmInterpretationStep[];
  rhythms: IRhythm[]; 
  key_terms: { term: string; definition: string; }[];
  application_questions: IApplicationQuestion[];
  practice_rhythms: IPracticeRhythm[];
}
