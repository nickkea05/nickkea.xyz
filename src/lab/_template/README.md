# Lab tool template

A tool is a self-contained React module that renders inside its own layer at `/lab/<slug>`.

## Add a tool in three steps

1. **Copy the folder.** Duplicate `src/lab/_template/` to `src/lab/<slug>/`, where `<slug>` is lowercase kebab-case (`color-picker`, not `ColorPicker`). Build the tool in `index.tsx`; its default export is the tool.
2. **Register it.** Add an entry to `content/lab.json`:

   ```json
   {
     "items": [
       {
         "slug": "<slug>",
         "title": "<title>",
         "description": "<one line>",
         "tags": [],
         "status": "wip",
         "visibility": "draft",
         "fullscreen": false
       }
     ]
   }
   ```

   `status` is `live`, `wip` or `archived`. Set `fullscreen: true` for tools that want the whole viewport. The schema in `src/lib/schemas.ts` validates this on `npm run dev` and `npm run build`.

3. **Publish it.** Check it at `/lab/<slug>` in `npm run dev` while it is a `draft`, then set `visibility` to `public` (listed) or `unlisted` (direct link only).

## Notes

- Folders starting with `_` are never registered in production builds. In dev, this template is reachable at `/__fixtures/lab/template`.
- The layer header already provides the title, copy link, expand and close controls. Don't add your own.
- Use the design tokens and the `pressable` utility. Motion components are `m.*` (see `AGENTS.md`).
