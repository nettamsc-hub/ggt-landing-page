<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Use `src/components/site.tsx` for the shared public navigation and footer so all content pages remain consistent.
- Keep public editorial data in `src/lib/ggt-content.ts` and define presentation styles in `src/styles.css` to avoid duplicated content and visual rules.
- Contact preparation is browser-only and must never claim a message was sent until a delivery service is configured.
- Keep page metadata and linked JSON-LD generation in `src/lib/seo.ts`, with each public route supplying its own path, title, description and page type; derive service data from the editorial source to keep search information consistent with visible content.
