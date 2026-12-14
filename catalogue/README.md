# Product catalogue

`products.csv` is the master list of every product the gift finder can recommend. The AI only ever
picks from this list, and the app checks every pick against it.

## Editing it

1. Open `products.csv` in Excel, Numbers or Google Sheets.
2. Edit, add or remove rows (one product per row). Keep the first row (the column names) as it is.
3. Save **as CSV** (in Google Sheets: File → Download → Comma-separated values).
4. Run `npm test`. If anything's wrong it tells you the row and what to fix, for example:
   `Row 14 (gin-tasting-set), vibe: "fancy" isn't allowed. Use practical, fun, thoughtful, treat.`
5. Commit and push.

The app reads the CSV directly; there's no conversion step. If the app is running, stop it
(`Ctrl + C`) and run `npm run dev` again to see your changes.

## Columns

| Column        | What to put                                                                  | Example                                  |
| ------------- | ---------------------------------------------------------------------------- | ---------------------------------------- |
| `id`          | Permanent code: lowercase, numbers, dashes. **Never change or reuse one.**   | `pour-over-coffee-kit`                   |
| `name`        | Product name as shown to users                                               | `Pour-over coffee kit`                   |
| `image`       | `/catalogue/…` for a file in `public/catalogue/`, or a full `https://` link  | `/catalogue/placeholder.svg`             |
| `url`         | Where to buy it, a full `https://` link. **Plain link, no affiliate tag.**   | `https://www.amazon.co.uk/dp/…`          |
| `priceBand`   | One of `under-15`, `15-30`, `30-60`, `60+` (shown as "Under £15" etc.)       | `30-60`                                  |
| `interests`   | One or more tags, separated by `\|`                                          | `coffee\|home`                           |
| `ageRange`    | One or more of `child`, `teen`, `20s`, `30s`, `40s`, `50s`, `60+`, or `all`   | `20s\|30s\|40s`                          |
| `vibe`        | One or more of `practical`, `fun`, `thoughtful`, `treat`                     | `practical\|treat`                       |
| `suitableFor` | One or more relationships, or `all` (see below)                              | `partner\|parent`                        |
| `placeholder` | `yes` for made-up products, `no` for real ones                               | `no`                                     |

**Interest tags:** art, baking, coffee, cooking, crafts, drinks, fashion, film, fitness, gaming,
gardening, home, music, outdoors, pets, photography, reading, running, skincare, sport, tea, tech,
travel, wellbeing. (To add a tag, it must also be added to `INTEREST_TAGS` in
`lib/catalogue/types.ts`.)

**Relationships:** partner, parent, sibling, child, grandparent, friend, colleague, other.

## Rules the checker enforces

- Every `id` is unique.
- Every value comes from the allowed lists above.
- `image` and `url` are valid; links must be `https://`.
- Anything tagged `drinks` (alcohol) can't include `child` or `teen` in `ageRange`.

## Good to know

- **Prices:** only bands, never exact prices (Amazon doesn't allow showing out-of-date prices).
- **Affiliate links:** don't add tags to `url`. The tag is added automatically, in one place
  (`lib/config.ts`), once we join Amazon Associates.
- **Placeholders:** the current 110 products are made up (`placeholder = yes`) and link to
  `example.com`. Replace them with real products over time.
- **Quotes and commas:** if a name contains a comma, the spreadsheet wraps it in quotes
  automatically (e.g. `"1,000-piece jigsaw puzzle"`). That's fine.
