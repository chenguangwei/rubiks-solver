import type { SeoArticlePage } from './seo'

export type SeoArticleTarget = 'mini2x2' | 'revenge4x4' | 'scan' | SeoArticlePage

export type SeoArticle = {
  kicker: string
  title: string
  intro: string
  primaryCta: {
    label: string
    href: string
    target: SeoArticleTarget
  }
  highlights: string[]
  sections: {
    title: string
    body: string
    items?: string[]
  }[]
  related: {
    label: string
    href: string
    target: SeoArticleTarget
  }[]
}

export const SEO_ARTICLES: Record<SeoArticlePage, SeoArticle> = {
  how2x2: {
    kicker: '2x2 beginner guide',
    title: "How to Solve a 2x2 Rubik's Cube",
    intro:
      'The 2x2 cube is a corner-only puzzle: there are no edge pieces and no fixed center stickers, so the solve is about placing and twisting eight corners.',
    primaryCta: {
      label: 'Open the 2x2 solver',
      href: '/2x2x2-solver',
      target: 'mini2x2',
    },
    highlights: [
      'A 2x2 solve is shorter than a 3x3 solve, but corner tracking matters more.',
      'Use legal random scrambles before practicing algorithms.',
      'Follow playback to connect each move to a corner change.',
    ],
    sections: [
      {
        title: '2x2 method at a glance',
        body:
          'A simple beginner path is to solve one layer, orient the last-layer corners, then permute those corners until every side matches.',
        items: [
          'Choose one face color and build the first layer with all four corners aligned.',
          'Keep the solved layer on the bottom while you turn the top corners.',
          'Use short right-hand or left-hand triggers to twist corners without losing the first layer.',
          'Finish by cycling the last-layer corners into the correct positions.',
        ],
      },
      {
        title: 'Common 2x2 mistakes',
        body:
          'Most failed 2x2 solves come from treating it like a tiny 3x3. Instead, track corner orientation and corner position separately.',
        items: [
          'Do not look for edge pieces; the puzzle only has corners.',
          'Do not assume colors have fixed centers, because the 2x2 has no visible centers.',
          'If one corner looks twisted by itself, recheck the full state before blaming the algorithm.',
        ],
      },
      {
        title: 'Practice with playback',
        body:
          'Use the online 2x2 solver to generate legal scrambles, run the browser solver, and step through the route while watching the preview.',
      },
    ],
    related: [
      { label: 'Read the 4x4 guide', href: '/how-to-solve-a-4x4-rubiks-cube', target: 'how4x4' },
      { label: 'Try the 3x3 solver', href: '/?mode=solve', target: 'scan' },
    ],
  },
  how4x4: {
    kicker: '4x4 beginner guide',
    title: "How to Solve a 4x4 Rubik's Cube",
    intro:
      'The beginner 4x4 route is reduction: solve the centers, pair the edges, then finish it like a 3x3 while watching for parity.',
    primaryCta: {
      label: 'Open the 4x4 practice solver',
      href: '/4x4x4-solver',
      target: 'revenge4x4',
    },
    highlights: [
      'A 4x4 solve becomes easier once you reduce it into a 3x3-like state.',
      '4x4 centers are movable, so color scheme matters early.',
      'Parity can appear on 4x4 even when your 3x3 method is correct.',
    ],
    sections: [
      {
        title: '4x4 method at a glance',
        body:
          'Start by making six solid centers, pair all twelve edge pairs, then solve the reduced cube with the 3x3 method you already know.',
        items: [
          'Build opposite centers first so the color scheme stays consistent.',
          'Pair matching edge pieces before treating the cube as a 3x3.',
          'Keep wide moves like Uw and Rw in your notation so your practice history remains reversible.',
        ],
      },
      {
        title: 'Parity cases to expect',
        body:
          'A 4x4 has no fixed centers and can reach states that look impossible on a 3x3. The two common beginner surprises are OLL parity and PLL parity.',
        items: [
          'OLL parity usually looks like one flipped last-layer edge pair.',
          'PLL parity usually looks like two pieces need to swap after the 3x3 solve is nearly done.',
          'Parity is not a broken cube; it is part of even-layer cube solving.',
        ],
      },
      {
        title: 'Use SolveJoy honestly',
        body:
          'The 4x4 page is a known-history practice solver. It can replay generated scrambles and tracked manual histories, but it does not claim arbitrary 4x4 state solving.',
      },
    ],
    related: [
      { label: 'Open the 2x2 guide', href: '/how-to-solve-a-2x2-rubiks-cube', target: 'how2x2' },
      { label: 'Try the 3x3 solver', href: '/?mode=solve', target: 'scan' },
    ],
  },
  cubeStats: {
    kicker: 'Cube solving statistics',
    title: "How Many People Can Solve a Rubik's Cube?",
    intro:
      "There is no single official live count of how many people can solve a Rubik's Cube, so published numbers should be treated as estimates rather than precise measurements.",
    primaryCta: {
      label: 'Try the 3x3 solver',
      href: '/?mode=solve',
      target: 'scan',
    },
    highlights: [
      'Solving once, solving from memory, and speedcubing are separate milestones.',
      'Common estimates vary because they measure different levels of ability.',
      'Online tutorials make the group larger over time, but not easy to count precisely.',
    ],
    sections: [
      {
        title: 'Why the number is hard to measure',
        body:
          'Cube solving ability is rarely tracked in a standardized global survey, and people define success differently.',
        items: [
          'Some counts include anyone who solved once with instructions.',
          'Some people can solve a cube from memory but do not compete.',
          'Online tutorials and solver apps keep changing how many people can learn.',
        ],
      },
      {
        title: 'What counts as being able to solve it',
        body:
          'A practical definition is solving a scrambled 3x3 to completion without needing the cube to be reset by someone else.',
        items: [
          'Beginner solvers may use a printed method or app guidance.',
          'Independent solvers can finish from memory, even if slowly.',
          'Speedcubers optimize inspection, recognition, algorithms, and turning speed.',
        ],
      },
      {
        title: 'How to join that group',
        body:
          'Start with a simple method, practice on legal scrambles, and use visual playback when you want to understand what a move changed.',
      },
    ],
    related: [
      { label: 'Learn with the 2x2 guide', href: '/how-to-solve-a-2x2-rubiks-cube', target: 'how2x2' },
      { label: 'Read the 4x4 guide', href: '/how-to-solve-a-4x4-rubiks-cube', target: 'how4x4' },
    ],
  },
}
