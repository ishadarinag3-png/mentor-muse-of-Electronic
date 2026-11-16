import type { CanonicalChapterSectionMapItem, ComponentCategoryId, ComponentChapter } from './types';

/**
 * STANDARD 19-SECTION ENGINEERING COMPONENT CHAPTER TEMPLATE
 *
 * Every chapter in the Component Engineering Library must map its lessons
 * and engineering reference material across these 19 canonical sections.
 */
export const CANONICAL_19_SECTION_TITLES: readonly {
  sectionNumber: number;
  canonicalTitle: string;
  requiredFocus: string;
}[] = [
  {
    sectionNumber: 1,
    canonicalTitle: '1. Component Overview',
    requiredFocus: 'Fundamental definition, primary circuit role, schematic symbols (IEEE/IEC), and unit conventions.',
  },
  {
    sectionNumber: 2,
    canonicalTitle: '2. Physical Principle',
    requiredFocus: 'Microscopic and electromagnetic physics governing charge carriers, fields, or energy storage/dissipation.',
  },
  {
    sectionNumber: 3,
    canonicalTitle: '3. Internal Construction',
    requiredFocus: 'Substrate materials, resistive/dielectric/semiconductor layers, terminations, encapsulation, and package styles.',
  },
  {
    sectionNumber: 4,
    canonicalTitle: '4. Mathematical Model and Equations',
    requiredFocus: 'Constitutive I–V equations, power/energy relationships, frequency-dependent parasitic models, and assumptions.',
  },
  {
    sectionNumber: 5,
    canonicalTitle: '5. Component Types and Variants',
    requiredFocus: 'Clear engineering distinction between linear fixed, variable, nonlinear dependent, and protection devices.',
  },
  {
    sectionNumber: 6,
    canonicalTitle: '6. Complete Application Catalogue',
    requiredFocus: 'Comprehensive catalogue of real-world analogue, digital, power, RF, sensor, and instrumentation circuit roles.',
  },
  {
    sectionNumber: 7,
    canonicalTitle: '7. Datasheet Parameters Explained',
    requiredFocus: 'Line-by-line engineering interpretation of rated values, tolerances, temperature coefficients, derating curves, and limits.',
  },
  {
    sectionNumber: 8,
    canonicalTitle: '8. Circuit Examples with Explanations',
    requiredFocus: 'Annotated schematics with reference designators, node voltages, current directions, and operating mechanics.',
  },
  {
    sectionNumber: 9,
    canonicalTitle: '9. Step-by-Step Worked Calculations',
    requiredFocus: 'Complete numerical design examples showing formula, substitution, units, standard value selection, and thermal check.',
  },
  {
    sectionNumber: 10,
    canonicalTitle: '10. Interactive Calculators',
    requiredFocus: 'Range-validated interactive engineering calculators with step-by-step derivations and thermal/voltage warnings.',
  },
  {
    sectionNumber: 11,
    canonicalTitle: '11. Selection Guide for Real Designs',
    requiredFocus: 'Systematic workflow using actual power, ambient temperature, manufacturer derating curves, working voltage, and pulse energy.',
  },
  {
    sectionNumber: 12,
    canonicalTitle: '12. Common Design Mistakes',
    requiredFocus: 'Real engineering pitfalls (e.g., ignoring divider loading, missing Kelvin sense, violating SMD working voltage, shared parallel LED resistor).',
  },
  {
    sectionNumber: 13,
    canonicalTitle: '13. Testing and Measurement Guide',
    requiredFocus: 'In-circuit vs. out-of-circuit multimeter procedures, 4-wire Kelvin resistance measurement, and thermal imaging checks.',
  },
  {
    sectionNumber: 14,
    canonicalTitle: '14. Failure Modes and Troubleshooting',
    requiredFocus: 'Open-circuit, value drift, sulfur corrosion, pulse overload, dielectric arcing, and structured fault isolation.',
  },
  {
    sectionNumber: 15,
    canonicalTitle: '15. Practical Projects',
    requiredFocus: 'Hands-on breadboard/PCB build projects with bill of materials, calculations, build steps, and verification tables.',
  },
  {
    sectionNumber: 16,
    canonicalTitle: '16. Summary Tables',
    requiredFocus: 'Quick-reference comparison matrices across component technologies, packages, tolerances, TCRs, and applications.',
  },
  {
    sectionNumber: 17,
    canonicalTitle: '17. Related Components',
    requiredFocus: 'Cross-links to complementary passive, active, sensor, and protection component categories.',
  },
  {
    sectionNumber: 18,
    canonicalTitle: '18. Quiz and Self-Check Questions',
    requiredFocus: 'Quantitative and conceptual verification questions with full engineering explanations.',
  },
  {
    sectionNumber: 19,
    canonicalTitle: '19. AI Mentor Prompts',
    requiredFocus: 'Curated one-click engineering design and troubleshooting prompts for deep interactive exploration with the AI Mentor.',
  },
];

export function createCanonical19SectionMapping(
  lessonIdsBySection: Record<number, { summary: string; lessonIds: string[] }>,
): CanonicalChapterSectionMapItem[] {
  return CANONICAL_19_SECTION_TITLES.map((tpl) => {
    const custom = lessonIdsBySection[tpl.sectionNumber];
    return {
      sectionNumber: tpl.sectionNumber,
      canonicalTitle: tpl.canonicalTitle,
      summary: custom?.summary ?? tpl.requiredFocus,
      coveredInLessonIds: custom?.lessonIds ?? [],
    };
  });
}

export function createPlannedChapterBlueprint(
  categoryId: ComponentCategoryId,
  chapterNumber: number,
  title: string,
  subtitle: string,
  executiveSummary: string,
): Pick<
  ComponentChapter,
  'id' | 'categoryId' | 'chapterNumber' | 'title' | 'subtitle' | 'executiveSummary' | 'canonical19Sections'
> {
  return {
    id: `comp-ch-${String(chapterNumber).padStart(2, '0')}-${categoryId.replace('comp-cat-', '').slice(3)}`,
    categoryId,
    chapterNumber,
    title,
    subtitle,
    executiveSummary,
    canonical19Sections: createCanonical19SectionMapping({}),
  };
}
