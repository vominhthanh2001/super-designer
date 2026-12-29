# Pictures and movement

What the page looks like was agreed with the customer. This is about carrying it out well.

## Composition
- The thing people come for gets the room first; the rest is fitted around it. One thing is clearly the largest, and there is quiet around it.
- Give each kind of content the form it has in its own world. If products, orders, rules and people all end up as the same rounded box, nothing was designed. Before drawing a box try space, scale or a change of ground.
- Words over a picture need a calm part of the picture, not a dark veil. Choose the crop for each screen.
- A workplace leads with the decision someone came to make today, not with a row of totals.

## When there is no photograph
Something can always be made, and one thing made well beats ten icons. A thing with weight (cloth, water, paper, food, a vehicle) can be drawn and set in motion; a place can be one long picture; a word can be large enough to be a picture. Look at it alone, full size, before any page exists around it: faults hide where two parts meet. One source serves both areas, alive in public and small and still at work.

What makes a drawing look cheap or like a cartoon: outlines of one thickness, pure colours, perfect symmetry, no light from anywhere, everything the same size. What helps: one light, few related colours, edges that differ, real proportions, a little irregularity.

## Motion
How much of it, the customer says or the use does: a tool someone opens a hundred times a day moves only to answer; a page that presents one product may have a show. Unsure? It is a question for the customer.
- **Every movement has a reason:** it answers a hand, shows where something went, or shows how the thing behaves. No reason, no movement.
- Weight, cause, delay. Heavy things start late and settle slowly; light ones overshoot. Even timing and everything fading up from below is what makes motion look generated.
- If there is a show, there is one. Everything else is a short answer, in place, once, over before anyone waits for it.
- Let it carry information where it can: a wait, a change of state, where something went.
- **Ambient movement is allowed** if it can be ignored: slow, few things, never behind text people read. Next to reading text for longer than 5 seconds it needs a pause control.
- **Paint once what does not change; move what moves as one piece as its own layer.** The same evening sky with a kite ran at 21 frames a second repainted whole, and at 53 with the sky painted once and the kite moved by `transform`. Repaint every frame only what really changes shape.
- Animate `transform`, `opacity`, `clip-path`; never `transition: all`. A repaint (glow, shadow, gradient) moves to a second layer whose opacity changes.
- The still picture for `prefers-reduced-motion` is designed, not whatever frame came first.

## Technical traps
- A page-enter animation ends at `transform: none`, or `position: fixed` breaks inside it. `backdrop-filter` is expensive: small, few, never on something that scrolls.
- Vietnamese capitals carry two marks: leave room above them (`line-height`), and check that the font has them.
- Fonts: as few families as possible, `font-display: swap`, a fallback of similar width. Pictures carry `width` and `height`.
- Inside an app every page has its own way back, nothing opens a second window, and phone numbers are also there as text.
- `icon.svg` drawn from the same mark as the logo.
