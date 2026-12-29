/**
 * Deterministic explanation builder. Numbers come only from SolverResult.
 * Pure TypeScript — no React Native imports.
 */
import type { SolverResult } from './types';
import type { TeachingStyle } from './constants';

export interface ExplainBeat {
  id: string;
  title: string;
  body: string;
  highlight: string;
  predictPrompt?: string;
}

export interface Explanation {
  style: TeachingStyle;
  title: string;
  beats: ExplainBeat[];
  boxedAnswer: string;
}

export function buildExplanation(
  moduleTitle: string,
  problemStatement: string,
  result: SolverResult,
  style: TeachingStyle,
): Explanation {
  const answer = result.values[0]
    ? `${result.values[0].label} = ${result.values[0].formatted}`
    : result.error ?? 'No numeric answer';

  if (!result.ok) {
    return {
      style,
      title: `${moduleTitle}: cannot solve yet`,
      beats: [
        {
          id: 'invalid',
          title: 'Stop and repair the inputs',
          body: result.error ?? 'The solver rejected this case.',
          highlight: 'warning',
        },
      ],
      boxedAnswer: result.error ?? 'No solution',
    };
  }

  if (style === 'deep') {
    return {
      style,
      title: `${moduleTitle}: Deep Intuition`,
      beats: [
        {
          id: 'physical',
          title: 'What is actually happening physically?',
          body: `${problemStatement} Status after solving: ${result.status}.`,
          highlight: 'scene',
        },
        {
          id: 'clues',
          title: 'Clues in the wording',
          body: result.thinking.problemClues.join(' '),
          highlight: 'labels',
        },
        {
          id: 'law',
          title: 'Why pick this law and axis?',
          body: `${result.thinking.whyThisLaw} ${result.thinking.whyThisAxis}`,
          highlight: 'axes',
        },
        {
          id: 'predict',
          title: 'Pause and predict',
          body: 'Before looking at the next line, name the direction of the unknown and the unit you expect.',
          highlight: 'unknown',
          predictPrompt: result.thinking.commonMistakes[0] ?? 'Which way does the unknown point?',
        },
        ...result.steps.map((s, i) => ({
          id: `step-${i}`,
          title: s.title,
          body: `${s.expression}${s.note ? ` — ${s.note}` : ''}`,
          highlight: s.kind,
        })),
        {
          id: 'traps',
          title: 'Common traps',
          body: result.thinking.commonMistakes.join(' '),
          highlight: 'warning',
        },
        {
          id: 'check',
          title: 'Physical sanity check',
          body: result.thinking.checkMethod,
          highlight: 'answer',
        },
      ],
      boxedAnswer: answer,
    };
  }

  return {
    style,
    title: `${moduleTitle}: Concise Walkthrough`,
    beats: [
      { id: 'statement', title: 'Problem', body: problemStatement, highlight: 'scene' },
      {
        id: 'knowns',
        title: 'Knowns and conversions',
        body: result.thinking.problemClues.join(' '),
        highlight: 'labels',
      },
      {
        id: 'diagram',
        title: 'Diagram setup',
        body: result.thinking.whyThisAxis,
        highlight: 'axes',
      },
      ...result.steps.map((s, i) => ({
        id: `step-${i}`,
        title: s.title,
        body: s.expression,
        highlight: s.kind,
      })),
      { id: 'answer', title: 'Boxed answer', body: answer, highlight: 'answer' },
    ],
    boxedAnswer: answer,
  };
}

export function thinkingCard(result: SolverResult): {
  clues: string[];
  why: string;
  chain: string[];
  verify: string;
} {
  return {
    clues: result.thinking.problemClues,
    why: `${result.thinking.whyThisLaw} ${result.thinking.whyThisAxis}`,
    chain: result.thinking.thoughtChain.length
      ? result.thinking.thoughtChain
      : result.steps.map((s) => s.title),
    verify: result.thinking.checkMethod,
  };
}
