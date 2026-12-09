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

## Security implementation
- Cover-letter print output is built in `src/lib/cover-letter-print.ts`, with submitted text escaped before interpolation, so print documents have one safe construction path.
- Rate-limit identities come from the hosting runtime request IP, never caller-controlled forwarding headers, so visitors cannot choose another visitor's quota.
