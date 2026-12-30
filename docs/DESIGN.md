# SolveJoy learning scene

## 1. Theme

A floating island supports one working cube. A fox invites the player to make a single turn, then explains what changed. Keep the cube large enough to follow an individual sticker.

## 2. Palette

Use sky blue behind the cube, cream `#fffdf2` on controls and dark teal `#163c49` for text. Emerald marks actions and the current lesson. Gold identifies a hint, a star or an active move. Preserve the six conventional face colors in the puzzle.

## 3. Type

Local Fredoka Variable gives titles and level numbers rounded shapes. Nunito Variable keeps longer instructions distinct from headings. Use system CJK fallbacks for Chinese, Japanese and Korean. Keep face letters uppercase and show prime marks clearly.

## 4. Components

The logo returns to the warm-ups. The header offers Full solve, Party, Cube Solver and a book icon for the guide. Below the six warm-ups, show the six puzzle types, daily puzzle and cooperative games. Keep lesson stars and puzzle stamps separate. Players can start anywhere on either path.

The puzzle strip connects each memory round to its solver. A player watches one to three turns and chooses the inverse of each in reverse order. A wrong answer keeps the same step active. Replay starts the scramble again. Switching puzzles starts a fresh round and keeps earned stamps.

## 5. Layout

Keep the scene and primary controls together. The stage and coach share a row on large screens. On the home page, three reversible examples connect observation to practice. Solver actions below the warm-ups can use the current 3×3 position. A valid shared cube URL opens the solver directly.

## 6. Depth and motion

Project the actual 3×3 cubies and turn the selected layer. A faint shadow grounds the cube. Keep dais, sky and fox as separate textures. Gold outlines track stickers and a curved arrow shows the next turn. The warm-up demo turns a face and reverses it. Only a player move can finish a lesson. The six puzzle trail uses TwistyPlayer to show corner and wide turns. Reduced motion shows successive positions. Sound effects start muted.

## 7. Interaction rules

In the first lesson, tapping or swiping the framed white sticker up follows the arrow. Where swipes are enabled, an outer sticker can turn the top, right or front layer. Drag the center or empty space to orbit. With the cube focused, a face letter turns it and Shift reverses direction. The warm-ups show a wrong move until the player undoes it. Give the next turn in everyday language for physical practice. Camera input begins only when requested.

Party uses one tab per game. Pass after a move in Patterns, after choosing a clue in Mystery duo and after lighting a lantern in Lantern festival. Hide the target during the blind handoff. Each code restores one snapshot. Players pass the newest code to continue on another device. See [玩法与分享](PLAY.md).

## 8. Small screens

Below 801px, stack the cube and lesson and move the fox to the corner of the panel. Wrap the path into two rows. Keep real actions available without hover and preserve a separate button for every direction.

## 9. Artwork source

The following prompts were used with the built-in image generator. The background was also the visual reference for the dais. WebP files are local, with alpha preserved for both foreground assets. The cube is rendered from application state and the geometric logo is a separate SVG.

### `src/art/sky.webp`

Create a polished gorgeous illustrated background plate for an original joyful 3D educational puzzle game. Very wide panoramic landscape 2.35:1 aspect ratio, edge to edge full bleed. An idyllic, breezy pastel sky archipelago at midday, brilliant light cerulean / turquoise-blue sky fading to very light cyan near bottom, soft cream white billowy cumulus clouds around the edges, a few tiny far-away bird silhouettes. Scenic, luminous, looks like a premium handcrafted animated feature or a beautiful designer casual game environment. Cheerful, whimsical low-poly rounded block shapes with tactile painted 3D materials, appealing sunlit surfaces, rich minty emerald shadows and soft ambient occlusion. Several small floating islands of softly rounded tan blocky rock with thick pillowy bright spring green grassy tops, some small cube-shaped trimmed topiary trees, scattered little yellow-white flowers, a tiny picturesque windmill with coral red roof on a floating island partially cropped by the far LEFT edge at mid-height. Faint distant floating islands. Beautiful sense of depth and scale. Small waterfalls trailing down into clouds. A little sunlit grassy flower-covered cliff edge peeks in at bottom left and bottom right corners, frame composition; tiny drifting green leaves. Main visual elements grouped close to left and right margins, keep large open sky center calm, clear and uncluttered for gameplay overlay. Background only, NO typography, NO logo, NO UI, NO people or animals, NO character, NO puzzle cubes, NO large foreground platform. Inviting and art directed like a premium cozy puzzle adventure.

### `src/art/fox.webp`

Transparent background, original mascot sticker asset, premium polished 3D animated family film character. Single cute bright tangerine orange baby fox explorer from upper torso up, facing slightly toward the left, wide happy open smile, two big triangular pointed ears with dark umber tips and warm rosy-pink interiors, tiny tuft of orange hair, little black button nose, round shiny dark chocolate large eyes with catchlights, cream cheek fluff and muzzle, subtle blush, a tied teal bandana around neck. Big head, tiny body. Looking at us. One little paw waving enthusiastically, other little paw resting as if on top of an INVISIBLE horizontal ledge at bottom. Show paws. Like a very high quality soft little vinyl toy with subtle textured soft fur, polished stylized 3D game render, bright sky lighting. Very clear, graphic silhouette, no thick outlines. A welcoming cheerful playful guide for a puzzle adventure. Centered, square, close crop but fully visible ears with small safe margin. No scenery, no text, no extra props, no pedestal, no box, no patterns, transparent alpha cutout.

### `src/art/island.webp`

Create an isolated floating grass island PLATFORM sprite as a transparent PNG game prop to match this sunny 3D game scenery reference. Use the reference ONLY for style, lighting and colors. ONE SINGLE small floating island, wide oval disk seen slightly from above like a pedestal, isolated on transparent background. Horizontal, about 3.2:1 ratio, landscape canvas with minimal empty margins. Flat grassy lime-green inviting top surface in a broad low foreshortened ellipse, centered on it is a LARGE round pale cream sandstone tile dais made of chunky beveled stone pie wedges around a solid stone center, its top clean and empty. Designed to put a large toy above the platform later. Foreshortened ellipse stage should take 70% width, no decoration on it. Lush tiny grass tufts, a few LITTLE charming daisies and tiny yellow flowers and small leafy plants either side of dais. Low rounded chunky warm ocher block rocks underside extending only a short way down under the grass like a floating miniature island. The entire object is visible, isolated, no surrounding landscape. High quality sunny friendly cozy animated 3D aesthetic, beautiful subtle shadows, playful, crisp, not too busy, not photoreal. No sky, no floating debris, no trees, no additional objects, no text, no characters, NO cube. Genuine transparent alpha.
