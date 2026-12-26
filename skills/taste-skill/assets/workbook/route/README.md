# Route

Use Route when each chapter can stand on its own and readers may jump between chapters. The chosen index title moves to the reader. Each chapter keeps its scroll position until unmount. For a single essay with cross-chapter selection or native page search, keep a continuous document.

Load `route.css` and import `mount` from `route.mjs`. Give the `data-wb-route` root a unique ID. Inside `data-route-stage`, place a header with a hidden `data-route-back` button, a `data-route-index` nav of fragment links and one `data-route-page` article per link. Match each link to a unique, URL-safe article ID. Mark each link title and matching heading with `data-route-name`. Give each article a labelled, focusable `data-route-copy` body. The title, art and keys in the demo are optional. Keep link names accessible when reducing them to numbers.

Call `const dispose = mount(root)` and return `dispose` from your React effect. Call it before replacing content. Pass `{ history: true }` to own the page fragments and support direct links and browser history. Leave it off when another router owns fragments. Escape returns to the index.

Set `--route-height`, `--route-min`, `--route-gap` and `--route-rail` for your layout. Size the stage for the chapter count. Match the heading and link typefaces. The demo uses original fictional interviews and inline artwork. No analytics or storage.
