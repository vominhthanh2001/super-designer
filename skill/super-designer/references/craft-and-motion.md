# Craft and motion

Use this while building. The first two sections are questions about expression; the rest is engineering that keeps the idea intact on real devices.

## 1. Composition
- The lead material gets the room first; everything else is fitted around it. If it ended up in a frame beside the text, the text is the lead.
- One idea per screen. Facts wait until someone asks: behind a press, further down, on the next screen. Hiding nothing and showing everything at once are not the same.
- As few families of type as the page can live with, and no fixed roles for them. Typewriter type is for things that line up in columns, not for sounding exact.
- A box needs a reason. Try space, scale or a change of ground before a border.
- Give each kind of content the form it has in its own world. If products, orders, policies and people all end up as the same rounded box, the content has not been designed yet.
- Set the difference between the largest and the smallest thing on purpose. Timid scale reads as a template.
- Break the rhythm at least once per page, where the subject gives a reason.
- Repeating units (catalogues, lists, orders) need a way in: a lead item, a grouping people really use, or a density made for scanning. Ask what the tenth row looks like.
- Admin and tools have subjects too. Lead with the decision the person came to make today, not with a row of totals. A queue on the left with details in the middle is one answer; ask what the real room looks like when someone runs this place without a computer.
- Words over a picture need a calm part of the picture, not a dark veil over all of it. Choose the crop for each screen size.

### When there is no photograph
"No picture available" is where pages turn into tables. Something can always be made, and one thing made well is worth more than ten icons:
- A thing with weight (cloth, water, paper, a vehicle, food) can be modelled and set in motion in the browser. A place can be drawn as one long picture. A word can be large enough to be a picture. None of these is the default; the subject decides.
- Look at it alone, full size, from close by and from three sides, before any page exists around it. Faults hide where two parts meet. Show it to the critic early.
- One source can serve every area: the public page shows the thing alive, the workplace uses small still pictures of the same thing.
- Let slow computers draw fewer pixels, not a worse page; stop drawing in hidden tabs; and have a still picture for `prefers-reduced-motion` and for browsers that cannot run it.

## 2. Motion
Start from the thing, not from a list of effects:
- How does it move outside the screen? How heavy is it, what drives it, how does it settle, what sound would it make?
- What is irregular about it? Real processes stall, bunch up and overshoot. Even timing is what makes motion look generated.
- Where does motion carry information: a wait, a weight, a cause, a change of state? Put your effort there first.
- What stays still so that this can be seen?

Kinds of motion, all optional: **ambient** (the place is alive while nobody touches it), **entrance**, **response** to a hand, **travel** between two places, **progress** of something real. A fly-to-cart, a bounce or a shimmer is one answer among many; use it only when the subject would do that.

**Ambient loops are allowed.** Build them from `transform`, `opacity` or `clip-path`; pause them off screen and in hidden tabs; stop them under `prefers-reduced-motion`; and if one runs longer than 5 seconds next to text people read, give it a pause control (WCAG 2.2.2). The benchmark judges them by measured frame rate.

Sequences matter more than single effects. For the peak, write the timeline down: what starts it, what overlaps, what holds, what the last frame leaves behind.

## 3. Cause and effect
- After every action the result is visible where the person is looking. If it lands elsewhere (a cart, a filtered list, an error at the top of a form), bring it into view or show it in place.
- Search shows results next to the field. A failed submit moves to the first wrong field; a corrected field clears its message at once. A confirmation page already knows the order it confirms.
- Confirm in place before reaching for a toast. Keep floating bars for undo, clear of docks and drawers.

## 4. Data
- Lead with the sentence the numbers add up to, then show them. Mark targets and limits on the chart itself.
- Round axis ticks, explicit locale (`vi-VN`, `en-US`), `white-space: nowrap` on prices and short IDs. A range called "7 days" shows 7 days.
- An empty meter is empty. Zero never keeps a sliver of colour.

## 5. Phone (375×812)
- Wide tables become stacked records with every field, or scroll with `data-scroll-hint="true"` and a visible cue.
- Sticky chrome at most 108px. No floating button over prices, totals or footers.
- `min-width: 0` on flex and grid children around horizontal scrollers, so `overflow-x: clip` never hides an action.
- The peak must exist on the phone in its own form. Shrinking it is not designing it.

## 6. Safari, and pages shown inside an app
- WebKit is another engine, not another Chrome. Try early whatever carries the idea there: canvas and 3D, blur, masks, `position: sticky` in scrollers, video, date fields. `sd shots` adds `*-safari.png` when WebKit is installed.
- On an iPhone the address bar moves and the keyboard covers half the screen. Nothing that has to be pressed may live only at the very bottom without `env(safe-area-inset-bottom)`, and a focused field has to stay visible above the keyboard.
- Inside an app there is no address bar and no back button: every page needs its own way back. Ask questions in the page, not with `confirm()`. Open things in place, not in a new window. Phone links, file picking and downloads work only if the app allows them, so offer the number as text too.
- Storage can be switched off or emptied. The page still opens and says what it cannot remember.
- These checks imitate. Before launch, open it once on a real iPhone and once inside the real app.

## 7. Engine notes
- `100svh`/`100dvh` instead of `100vh`; `viewport-fit=cover` with safe areas; page-enter keyframes end at `transform: none` so `position: fixed` keeps working.
- Custom listboxes render in a portal or stay inside the viewport, and `Escape` closes only the innermost layer. Closing overlays keep their content until they are gone.
- Animate `transform`, `opacity`, `clip-path`. Never `transition: all`. For anything that needs to repaint (a glow, a background shift), try a second layer whose opacity changes; if you keep the repaint, the benchmark must still hold its frame rate.
- `backdrop-filter` at most 12px, at most 2 visible layers, never on a scroller. Canvas DPR at most 1.5.
- Vietnamese and other stacked diacritics need `line-height` of at least 1.16 in display sizes and 1.35 in buttons and badges.
- Request the `opsz` axis only from fonts that have one. Ship an SVG favicon drawn from the same mark as the logo.
