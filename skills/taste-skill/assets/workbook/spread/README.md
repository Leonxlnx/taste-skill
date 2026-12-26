# Spread

Use Spread when a shopper can fill a small box with repeated products of the same shape. Each press places a matching print in the first open slot. Removing a bar leaves its slot open. Undo restores the previous contents of that exact slot. Variable sizes and stock allocation need a different planner.

Load `spread.css` and import `mount` from `spread.mjs`. Follow the demo markup inside `[data-wb-spread]`.

- Each `button[data-item]` carries a unique product name and integer `data-cents`. Include an empty `[data-price]` and a noninteractive `[data-wrap]` with cloneable art. Keep IDs outside the art. Set `--spread-ratio` to match its dimensions.
- Provide an empty `ol[data-box]`, `[data-count]`, `[data-total]`, and `ul[data-lines]`. Use `[data-status]` as a polite live region.
- Mark editing groups with `data-building` and the summary with `data-receipt`. Keep the box outside both. Provide `data-undo`, `data-review`, and `data-edit` buttons. Use native buttons with `type="button"`.

`mount(root, options)` defaults to three slots and US dollars. Options include positive integer `capacity`, `locale`, a two-decimal `currency`, and `onReview(names, totalCents)`. Names follow slot order, including duplicates. Nothing is submitted or stored.

Return the cleanup function from a React effect or call it before replacing the markup. Repeated cleanup is safe.
