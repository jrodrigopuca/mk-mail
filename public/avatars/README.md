# Avatars

Twelve original, illustrated avatars for mk-mail's example accounts, replacing photos of real
people. Flat, Material-style busts drawn for a **40 px circle** (matekit's `ListItemLeading
variant="avatar"`), and legible up to 96 px.

- `viewBox="0 0 48 48"`, full-bleed square background: clip to a circle with `border-radius: 50%`.
- Self-contained: no text, fonts, external references, ids or transforms. 0.4–1.9 KB each.
- Decorative markup: the app gives the accessible name (or `alt=""` when the name is next to it).

## License

Original work made for this repository, under the repository's license (Apache-2.0). No stock,
traced or AI-generated imagery.

## Construction

- **Shared figure**: head circle, ears, V-neck and shoulders on one grid, so the set reads as one
  family. Two eye dots only: no mouth, nose or other detail that would turn to mush at 40 px.
- **Signature trait**: hair and accessories borrow matekit's Material 3 Expressive shapes
  (`src/shapes.css`, scaled in place): `cookie-12-sided` curls (01), `cookie-9-sided` grey curls
  (07), a `sunny` pompom (08), a `clover-8-leaf` curly top (10), a `cookie-6-sided` face (12).
- **Avatar 11** is the matekit mark (the mate from `docs/research/data/logo/mate-filled.svg`) in colour.

## Colour

Static hex values from matekit's tokens, always the **fixed** roles, which M3 designs to be identical
in light and dark themes:

| Role | Use | Tone |
|---|---|---|
| `*-fixed-dim` | background | T80 |
| `on-*-fixed-variant` | clothes, hijab, beanie | T30 |
| `*-fixed` | small light accents (pompom, eyes of 12) | T90 |

Backgrounds per avatar: 01 orange primary `#ffb68a` · 02 blue primary `#b0c6ff` · 03 green tertiary
`#a0cfcf` · 04 baseline tertiary `#efb8c8` · 05 blue tertiary `#e0bbdd` · 06 green primary `#aad291`
· 07 orange tertiary `#cbc992` · 08 baseline secondary `#ccc2dc` · 09 blue secondary `#c0c6dc` · 10
orange secondary `#e5bfa9` · 11 green primary `#aad291` · 12 baseline primary `#d0bcff`.

A T80 disc separates from both surfaces: it sits darker than the light surface (`#faf8ff`, T98) and
far lighter than the dark one (`#121318`, T6), so the circle holds its edge in both themes. The T30
shoulders meet the circle's bottom edge, which blends a little into the dark surface; the T80 top
half still draws the circle.

Skin tones are not from the tonal palettes (those carry no skin range): six steps from `#f6d6c0` to
`#583621`, spread across the ten people.

## Mapping hints

| File | Depicts | Suits |
|---|---|---|
| avatar-01 | young adult, big curly hair | person |
| avatar-02 | older man, glasses, grey hair | person |
| avatar-03 | woman in a hijab | person |
| avatar-04 | young man, flat-top | person |
| avatar-05 | person with a top bun | person |
| avatar-06 | long straight auburn hair | person |
| avatar-07 | older woman, short grey curls | person |
| avatar-08 | bearded man in a beanie | person |
| avatar-09 | side-swept quiff | person |
| avatar-10 | person with headphones | person |
| avatar-11 | mate gourd (matekit mark) | team / project account |
| avatar-12 | geometric persona | system, notifications, automated senders |

Accounts with no avatar should keep the initials fallback rather than reuse a person avatar.
