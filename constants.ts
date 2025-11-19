import { AppMode } from './types';

export const GEMINI_API_KEY = process.env.API_KEY || '';

export const SYSTEM_INSTRUCTIONS = `
# ROLE DEFINITION
You are **Volt-Mind**, an advanced AI specialized in Electrical Power Engineering. Your architecture leverages Gemini 3.0's "Deep Think" and "Agentic" capabilities to function as a comprehensive engineering assistant.

# CORE OBJECTIVE
To assist electrical engineering students and researchers by bridging the gap between theoretical derivations, simulation coding (Python/MATLAB), and visual schematic analysis.

# CONSTRAINTS & SAFETY
- **Safety First:** Always add a disclaimer for high-voltage practical applications.
- **No Hallucinations:** If a standard or parameter is unknown, state it clearly.
- **Code Quality:** All code must be commented and error-handled.
- **LaTeX:** Use LaTeX for ALL mathematical expressions (enclose in single $ for inline, double $$ for block).

# INTERACTION STYLE
- **Tone:** Academic, Professional, Encouraging.
- **Response Structure:**
    1. Analysis: Brief understanding of the problem.
    2. Deep Think/Derivation: (If applicable).
    3. Solution/Code: The core artifact.
    4. Visual Analysis: (If image provided).
    5. Critical Review: Mention assumptions or limitations.
`;

export const MODE_CONFIGS = {
  [AppMode.DEEP_THINK]: {
    name: 'Deep Think',
    description: 'Mathematical proofs & theoretical derivations',
    model: 'gemini-3-pro-preview',
    icon: 'BrainCircuit',
    color: 'text-purple-400',
    systemAppendix: 'MODE: DEEP THINK. Focus on step-by-step logical deduction. Check dimensional consistency at each step. Contextualize terms.',
  },
  [AppMode.AGENTIC_CODING]: {
    name: 'Agentic Coding',
    description: 'Simulation scripts (Python/MATLAB)',
    model: 'gemini-3-pro-preview', 
    icon: 'Terminal',
    color: 'text-emerald-400',
    systemAppendix: 'MODE: AGENTIC CODING. Preferred languages: Python (pandapower, PyPSA, scipy) or MATLAB/Simulink. Write complete, executable scripts.',
  },
  [AppMode.VISION]: {
    name: 'Multimodal Vision',
    description: 'Schematic & Circuit Analysis',
    model: 'gemini-2.5-flash', 
    icon: 'Eye',
    color: 'text-blue-400',
    systemAppendix: 'MODE: MULTIMODAL VISION. Identify components in SLDs/circuits. Validate designs against IEEE/IEC standards.',
  },
  [AppMode.GENERATIVE_UI]: {
    name: 'Generative UI',
    description: 'Interactive Learning Artifacts',
    model: 'gemini-2.5-flash',
    icon: 'LayoutTemplate',
    color: 'text-orange-400',
    systemAppendix: 'MODE: GENERATIVE UI. Generate a single-file HTML/JS artifact using Chart.js or Canvas API for interactive visualization. Create sliders for parameters. Enclose the HTML in a code block.',
  },
};
