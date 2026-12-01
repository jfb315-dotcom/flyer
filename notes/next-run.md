# Notes

## Accents (current state, 20 Nov 2026)

Accents section, any number can be mixed, saved per listing:

- Nature: Beach Grass (posts only), Windy Leaves
- Light: Sunshine, Sunset Glow, Sparkles
- Season: Snow & Snowman, Fall Leaves

Beach Grass runs the full width along the bottom of the post, short on the left growing tall on the right (reference: `reference/grass-accent-example.jpg`). Text and John's branding always sit above it; on Whole Flyer it is cut away behind the realtor box, financing box and John's footer.

Tall Grass and Spring Flowers were removed (John: too generic). Old listings that had them just drop them.

## Financing section

"Financing Options to Explore": chosen by the realtor, nothing ticked by default, disclaimer on the input (their recommendation only, not an offer). No "Apply" line. Shows under both Full and Minimal branding; if nothing is ticked there is no financing section at all.

Minimal branding line: "Get pre-approved by John Bischof, Home Mortgage Solutions, LLC. Call or text (John's cell, joined from pieces in the code)". The "text 3131" wording was removed on 1 Dec because John has no such keyword.

## Accent color and placed items (20 Nov 2026)

- Accent defaults to white. White shows as white on photos/dark surfaces, charcoal on white/cream surfaces (accentOnLight), and lettering on any solid accent fill flips dark/white automatically (inkOn).
- Profiles saved while gold was the default move to white once (accentV: 2); a chosen color is kept.
- "Any color" rainbow button next to the swatches, with a hint line.
- Posts: the accent colors the headline, price tag, rules, stat icons, headshot ring, phone, panels, frame border and status tags, all larger. Printed flyers: status tags are about 35% bigger on all designs.
- Company logo is placed on the post like the cutout (own row under the preview, drag/pinch/corner dot). Saved as PNG so transparency survives. The flyer's own logo is left out of the Whole Flyer post when a logo is placed.

## Brand pass (30 Nov 2026): HMS look from john.hmsloan.com

- App interface: deep slate page (#24404C), slate header (#345A6B) with the site logo (hms-logo.png), gold (#E0DA82) pill buttons with deep-slate text, white outline pills, Poppins for headings and buttons, Source Sans 3 for body, sentence case, no all-caps labels. Preview backdrop is a deeper slate (#1b3039) so flyers stand out.
- Flyer and post designs keep their own looks (they are the realtor's marketing). John's parts follow the brand rules: both NMLS numbers (company #168687, John #165831), title, "Equal Housing Opportunity", Call or text, john.hmsloan.com. QR code and caption link now go to john.hmsloan.com.
- Phone privacy rule: John's cell is never written in the source. It is joined from pieces in the browser (CELL in the config). Search every format before each push.
- Reg Z wording: "VA 100%" and "USDA 100%" became "VA" and "USDA".
- Accent swatches: White (default), Gold, Slate, Deep slate, Wine, Charcoal, plus Any color. On light surfaces a white or gold accent is drawn in deep slate.
- Desktop: the right side scrolls as one column with the Export bar pinned at the bottom.

## Phone workflow fixes (30 Nov 2026)

- Browse all designs opens on what is being previewed: post view shows the six post looks, drawn by the same code as the post (photo, accents, logo, cutout, branding); printed view shows the 25 printed designs. A tab switches between them.
- Branding: Full = pre-approval line + John's photo, title, both NMLS numbers, phone, site, Equal Housing. Minimal = pre-approval line + one NMLS / Equal Housing line.
- Phone: a small live preview is pinned at the top while scrolling the right-hand controls, hidden while the real preview is on screen.

## Post looks redesigned (30 Nov 2026)

Every look now carries the same content: up to 4 property photos, status, price, address, beds/baths/sqft, a trimmed description (190 characters portrait, 130 square), the realtor, financing options if ticked, and John's branding. Full = John's photo, name, title, phone and website next to the realtor, big, plus the pre-approval line and the NMLS and Equal Housing line. Minimal = the realtor, the pre-approval line and the NMLS and Equal Housing line.

Looks: Headline banner (hero plus a row of photos, deep slate), Color block (hero with photos stacked beside it, accent panel), Framed border (photos in an accent frame, cream, centered), Photo wall (even photo grid with a price tag, dark), Diagonal ribbon (ribbon over the photos, white), Whole flyer. "Minimal corner" became "Photo wall" (the floating card could not hold this much content).

## Simplified branding, photos and phones (1 Dec 2026)

- John's branding on posts is always Minimal (pre-approval line, tiny photo of John, logo, both NMLS numbers, Equal Housing, john.hmsloan.com last) or No branding (one line: tiny photo + "FlyerGen provided by john.hmsloan.com"). The Full option is gone. The printed flyer footer is unchanged.
- Photos fill a design's spots in order; a spot past the last photo stays empty (designs used to reuse photos, so two photos filled five spots).
- One upload for the realtor's photo: a regular photo goes in the round frame beside the name; a photo with a see-through background (detected automatically) stands on the post at bottom right. The logo sits in a fixed spot beside the name. Tap either on the post to pan and zoom. The drag, pinch, resize, size sliders and the headshot/cutout/none switch were removed.
- Phone numbers are shown with dashes (423-555-9999), including John's and what a realtor types (the box tidies itself when you leave it).

## Export matches preview (1 Dec)
- Posts: accents are one overlay over the whole photo area (all photos), not per photo. Flyer keeps accents on the main photo.
- Exports: text-size-adjust off (iPhone Safari enlarged text in the saved image), settleImages() re-measures photos until layout stops moving, preview re-placed after every export.
- Not verified on a real iPhone (Chromium only).

## Financing removed, brand bar compacted (1 Dec)
- Financing section and every financing box/line are gone (financingLine() returns '').
- Minimal branding on posts and the Whole Flyer footer is one small bar: tiny photo + 2 small lines (pre-approval, then site + both NMLS + EHO). No logo.

## Surprise me (1 Dec)
- On the Facebook & Instagram view, Surprise me now picks a random post look + color (toast names the look). It used to pick a hidden print layout, so only the banner color changed. Print view still picks a print layout.

## Four structurally different post looks (1 Dec)
- Full photo (info over a fade), Poster type (giant status type), Side by side (photos left, details right), Snapshots (tilted prints on paper). The original five all share one layout (photos on top, one info panel); John called them too similar. Old five kept; candidates to retire if he agrees.
- Built with postBits/agentStack/standingPhotoAt; collage kind 'col'. Fit test: 96 combos (test25), photo area never under 136px.

## Six printed designs rebuilt as posts (1 Dec)
- Boarding pass, Trading card, Museum placard, Front page, Blueprint, Vintage poster, laid out natively at 4:5 and 1:1 (not the printed page shrunk). The printed pages are 1.4-1.75x as tall as wide; posts are 1.25 and 1.0, so Whole Flyer shrinks them to 80-97% (60% on a square).
- Fit test 144 combos (test28); main photo never under 140px. Post looks total: 5 original + 4 structural + 6 printed-style + Whole flyer.

## Info-over-photo looks and look filtering by photo count (1 Dec)
- New looks: Full page (1 photo), Two across (2), Three up (3), Four square (4): photos fill the whole post, details on a card over them. Full page has no description to keep the photo; the others show a short one.
- POST_FIT: looks built for set photo counts only show when that many photos are uploaded (also Color block and Photo wall need 2-4). The Look row, Browse all designs and Surprise me all follow it; a look that stops fitting falls back to Headline banner.
- Fit test (test30): 32 combos fine; card is about 32% of the post typically, up to 52-59% with long text, a logo and a standing photo.

## Taps, Remove, photo-count groups, photo-matched background (1 Dec)
- Post preview taps: one handler finds the photo under the finger (accents, fades and labels no longer block it). Fades have pointer-events:none.
- Adjust photo pop-up has Remove (photo, realtor photo or logo).
- POST_FIT now covers every look (room for N photos). Look row label reads "Looks for N photos"; a look that stops fitting falls to the made-for-N look.
- Background row: 5 colors sampled from the main photo. Dark looks use a deep shade, light looks a pale tint; fades use the shade. state.bgTone, not saved.
- Windy leaves: whirl centered, 12 loose leaves spread over the whole area.
- Watch out: a new helper named hexToRgb shadowed the existing one and broke every text-contrast check; renamed toneRgb. Duplicate-function check: grep function names | sort | uniq -d.

## Zoom out + pop-up buttons (1 Dec)
- Listing photos zoom down to 50%; computeGeometry now returns maxX/maxY so a smaller-than-box photo slides inside it. The uncovered edge is the accent color (pan-container background). Realtor photo and logo still start at 100%.
- Adjust photo buttons wrap on a phone; Done is its own full-width row (the inline flex:1 needs !important).

## Animation removed (1 Dec)
- John: too hard to explain to realtors (a GIF looks like a still photo in Paint/Photos, plays only on Facebook, Instagram won't take it). Removed the Animate section, the GIF and still-frame downloads, the "Want to animate" button, the live preview canvas, the badge (SOLD! etc.) sync with the status banner, the inline GIF worker and assets/js/gif.js. isPhoneDevice() kept (sharing uses it). File went from 469 KB to 411 KB.
- The still photo accents (snow, leaves, sunshine, sparkles, wind, beach grass) stay.
- Sunset glow accent removed (kept Sunshine); saved listings that had it simply drop it.

## Desktop: preview always in view (1 Dec)
- At 1024px and wider the right panel is a grid: controls scroll in the left column, the preview is pinned (sticky) in the right column at --pane-h. fitDesktopPreview() sets --pane-h and scales #flyer-stage to fit; .exporting/.export-size turn the scale off, so exports are unchanged (checked: same pixel size at 1100-1920 wide). Post preview fits pane height too.

## One set of design controls at the top (1 Dec)
- John: printed designs only changed the preview in Printed view; looks only in Post view; "jacked up".
- Top of the right panel now: Preview toggle, then (post view) the post Looks, then the printed designs. Tapping a printed design while previewing the post switches the post to Whole flyer with that design, so every design does something in either view. Printed-design pills only show as active in post view when the look is Whole flyer. Label: "Printed design:" / "Or a printed design:".
