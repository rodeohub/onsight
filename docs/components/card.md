# Card

## 1. Metadata
- Status: draft (first version, 0.6.0)
- Source: `components/card.css`, `react/Card.js`
- Origin: extracted from the Slackline Sport Hub (`src/ui/Card`) and adapted
- Live examples: `components/card.examples.html` (rendered in `dist/preview.html`)

## 2. Overview
A card groups what belongs to one thing (an event, an athlete, a course) and usually leads to its page. Cards sit in a card grid.

Not for: page layout sections (use plain sections), rows of comparable data (use a Table), or a single call to action (use a Button).

## 3. Anatomy
Optional media (image, 16:9; or a small avatar or icon at its own size), body with title, optional meta line, free content, and an optional footer for badges or one small button.

## 4. Tokens used
`surface.default`, `surface.muted` (media placeholder), `border.default`, `border.strong` (hover), `selected.fg`, `selected.bg`, `selected.border`, `text.default`, `text.muted`, `text.link`, `shadow.md`, `shadow.lg`, `radius.lg`, `space.2`, `space.4`. Component local: `--isa-card-size-min`.

## 5. API
HTML: `<article class="isa-card">` with `isa-card__media`, `isa-card__body`, `isa-card__title`, `isa-card__meta`, `isa-card__footer`.
- Clickable card: put `<a class="isa-card__link" href="...">` inside the title. The link covers the whole card; its text is the title only.
- Modifiers: `isa-card--horizontal` (media left, stacked where there is no room; see below), `isa-card--elevated` (shadow instead of border).
- Selected card: `aria-current="true"` on the link of the card that is open now. This gives the green border and background; there is no class for it.
- Small card: `isa-card--small`, in a grid with `isa-card-grid isa-card-grid--small`. For short items, such as the contests of an event. The small grid fits cards from 176px and keeps two per row on phones.
- Media modifier: `isa-card__media--natural`, only for avatars and icons. It shows them at their own size, with padding and no background. The avatar or icon needs a size: use the Avatar component, or set `width` and `height` on the icon (an SVG with only a `viewBox` can disappear). Not for a Next.js `fill` image, which has no size of its own.
- Put the media before the body: after it, a Next.js `fill` image covers the whole card.
- Grid: `<ul class="isa-card-grid">` with one `<li>` per card. It fits as many columns as there is room for (cards at least 280px wide) and one column on phones.

**Every picture fills the picture area; only avatars and icons do not.**
- Vertical and stacked cards crop the picture to 16:9, so there are never empty bars. There is no option to show the whole image.
- Side by side, the card grows with a tall picture instead of cropping it, so a portrait picture makes a very tall card. A wide picture beside a long text is cropped at the sides.
- People who upload pictures provide a wide 16:9 image, with the subject in the middle and no text near the edges. Say this next to the upload field.
- The Card does not detect avatars or icons. The developer sets `mediaFit="natural"` for that type of card (all athlete cards, for example), not the person who uploads, and not image by image.

When a horizontal card puts the media on the left:

| Where the card is | Media on the left |
| --- | --- |
| In a card grid, directly in the `<li>` | from 28rem (448px) card width, or 17rem (272px) with `--natural` media |
| Inside `<div class="isa-card-container">` | the same, for a card outside a grid |
| On its own | from a 640px screen, whatever the card width |

Put one card in each `isa-card-container`. The container takes its width from its parent, not from the card. It fills the parent, also in a flex row or with `justify-items: start`. Where the parent takes its width from its content (an `auto` grid column next to a `1fr` one, a table cell), set a width. The same goes for the `<li>` of a card grid you restyled that way, and for a whole card grid in a centred flex column (`width: 100%` on the grid). In columns that hold a wrapper around the container, use `minmax(0, 1fr)` instead of `1fr`, or `min-width: 0`, so three or more columns fit on a phone.

React: `import { Card, CardGrid } from "@slacklineinternational/onsight/react"`.

| Prop | Type | Default |
| --- | --- | --- |
| `title` | text | |
| `titleAs` | `h2` to `h6` | `h3` |
| `href` | makes the card clickable | |
| `linkAs` | link component (router Link) | `a` |
| `image` | `{ src, alt, ... }` | |
| `media` | your own media element instead of `image` | |
| `mediaFit` | `cover` (pictures: fills the area), `natural` (avatars and icons: own size) | `cover` |
| `meta` | small muted line | |
| `footer` | badges or a button | |
| `layout` | `vertical`, `horizontal` | `vertical` |
| `size` | `medium`, `small` (less padding, smaller title) | `medium` |
| `selected` | marks the card whose link is open now; needs `href` | false |
| `elevated` | boolean | false |

`CardGrid` wraps each child in a list item. `size="small"` fits small cards.

## 6. States
Default; hover and focus for clickable cards (stronger border and shadow, title underlined, focus ring around the whole card); selected (green border, light green background, green title).

## 7. Accessibility
- The title is a real heading. Choose the level that fits the page (`titleAs`).
- A clickable card has one link (the title), not a link wrapped around everything, so screen readers announce a short, clear link name.
- Cards with the same title need a link name that tells them apart. Add the difference as visually hidden text in the title ("Freestyle, Women").
- `selected` sets `aria-current="true"`, so screen readers announce the open card. Use it for one card in a grid. It is for links, not for choosing an answer in a form: use Radio there.
- Other links or buttons inside a clickable card still work. Keep it to one extra action at most.
- Images need alt text that says what is shown; use `alt=""` only for decoration.
- No movement on hover (the old card lifted up 4px).

## 8. Example
```html
<ul class="isa-card-grid">
  <li><article class="isa-card">
    <div class="isa-card__media"><img src="..." alt="Highliner above the Aare valley" loading="lazy"></div>
    <div class="isa-card__body">
      <h3 class="isa-card__title"><a class="isa-card__link" href="/events/42">Swiss Highline Open</a></h3>
      <p class="isa-card__meta">Bern, Switzerland · 14 to 16 August</p>
      <div class="isa-card__footer"><span class="isa-badge isa-badge--info">Upcoming</span></div>
    </div>
  </article></li>
</ul>
```
```jsx
<CardGrid>
  {events.map((e) => (
    <Card key={e.id} title={e.name} href={`/events/${e.id}`} linkAs={Link} image={{ src: e.photo, alt: e.photoAlt }} meta={e.place}
          footer={<Badge color="info">Upcoming</Badge>} />
  ))}
</CardGrid>
```

```jsx
{/* next/image: fill stays inside the picture area */}
<Card title="Swiss Highline Open" media={<Image src={photo} alt="Highliner above the Aare valley" fill sizes="20rem" />} />

{/* Avatar beside the name, by the width of the card */}
<div className="isa-card-container">
  <Card title="Athlete 1" meta="Switzerland" layout="horizontal" mediaFit="natural" media={<Avatar name="Athlete 1" size="large" decorative />} />
</div>
```

```jsx
{/* The contests of an event: the open one is selected */}
<CardGrid size="small">
  {contests.map((c) => (
    <Card key={c.id} size="small" title={c.discipline} href={`?contest=${c.id}`} selected={c.id === openId}
          media={<DisciplineIcon width={32} height={32} />} mediaFit="natural" meta={c.category} />
  ))}
</CardGrid>
```

## 9. Related
Changes from the Sport Hub version: the link is on the title and stretched over the card (before, the whole card was one link, so its link name was all of its text); `layout="content-only"` is gone (leave out the image); `shadow` (`none`, `subtle`, `elevated`) became a border by default plus `elevated`; no lift on hover; the grid has no `columns` and `gap` props, it fits columns by itself; `next/image` is not built in, pass it through `media`. Sport Hub's EventDetailsCard, FeaturedAthleteCard, FeaturedEventCard and StackedMediaCard stay in the Sport Hub and can be built on this Card.
