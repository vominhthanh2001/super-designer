# Craft and motion

## Composition
- The material gets the room first; the rest is fitted around it. If it ended up in a frame beside the text, the text is the lead.
- One idea per screen. Facts wait until someone asks. One thing much larger than you dare, and quiet around it: timid scale reads as a template.
- Give each kind of content the form it has in its own world. If products, orders, policies and people all end up as the same rounded box, nothing was designed. A box needs a reason; try space, scale or a change of ground first.
- Break the rhythm once, where the subject gives a reason. Ask what the tenth row looks like.
- Words over a picture need a calm part of the picture, not a dark veil. Choose the crop for each screen.
- A workplace leads with the decision someone came to make today, not with a row of totals. What would this room look like without a computer?
- Words inside a picture (a ticket, a screenshot) shrink with it. Build them as text.

## When there is no photograph
Something can always be made, and one thing made well beats ten icons. A thing with weight (cloth, water, paper, food, a vehicle) can be drawn and set in motion; a place can be one long picture; a word can be large enough to be a picture. Look at it alone, full size, before any page exists around it: faults hide where two parts meet. One source serves both areas, alive in public and small and still at work.

What makes a drawing look cheap or like a cartoon: outlines of one thickness, pure colours, perfect symmetry, no light from anywhere, everything the same size. What helps: one light, few related colours, edges that differ, real proportions, a little irregularity.

## Motion
- Weight, cause, delay. Heavy things start late and settle slowly; light ones overshoot. Even timing and everything fading up from below is what makes motion look generated.
- Spend it on the one signature movement. Everything else is an answer: 120 to 250 ms, in place, once.
- Let it carry information where it can: a wait, a change of state, where something went.
- **Ambient movement is allowed** if it can be ignored: slow, few things, never behind text people read. Next to reading text for longer than 5 seconds it needs a pause control.
- **Paint once what does not change; move what moves as one piece as its own layer.** The same evening sky with a kite ran at 21 frames a second repainted whole, and at 53 with the sky painted once and the kite moved by `transform`. Repaint every frame only what really changes shape.
- Animate `transform`, `opacity`, `clip-path`; never `transition: all`. A repaint (glow, shadow, gradient) moves to a second layer whose opacity changes.
- The still picture for `prefers-reduced-motion` is designed, not whatever frame came first.

## Cause and effect
- The result is visible where the person is looking. If it lands elsewhere, bring it into view. A confirmation already knows the order it confirms.
- Lead with the sentence the numbers add up to, then show them. An empty meter is empty. A label stands where its value is.

## Phone, Safari, apps
- Wide tables become stacked records with every field. Sticky parts take 108px at most. `min-width: 0` on children of flex and grid around anything that scrolls sideways.
- `100svh`/`100dvh`, never `100vh` alone. What has to be pressed at the bottom needs `env(safe-area-inset-bottom)` and must not hide under the keyboard.
- Inside an app every page has its own way back, nothing opens a second window, and phone numbers are also there as text.
- A page-enter animation ends at `transform: none`, or `position: fixed` breaks inside it. `backdrop-filter` 12px at most, two layers, never on a scroller.
- Vietnamese capitals carry two marks: `line-height` of at least 1.16 in display sizes. Check that the font has them.
- Fonts: two families, `font-display: swap`, a fallback of similar width. Pictures carry `width` and `height`, and are as large as they are shown, not larger.
- `icon.svg` drawn from the same mark as the logo.
