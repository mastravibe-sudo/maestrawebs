// path: lib/ai/platform-guide.ts
/** Facts the AI may state about the product. Keep this in sync with what actually works. */
export const PLATFORM_FACTS = `
DASHBOARD: "My Websites" lists the customer's sites; "Templates" starts a new site from a template; the Edit button opens the editor.

EDITOR LAYOUT:
- Top bar: back to the dashboard, site name, undo and redo, desktop/tablet/mobile preview, and a Save button. An "Unsaved changes" label shows when there is something to save. The editor does NOT autosave: the customer must press Save.
- Left column: a Page selector at the top (switch between the pages of the site), then tabs: Sections, Pages, Design, AI.
- Sections tab: the list of sections of the current page. Each section has a drag handle (drag to reorder), show/hide, duplicate, delete and expand. Expanding a section shows three tabs: Content (its texts and images), Style (its colors and look) and Blocks (elements inside the section).
- Pages tab: add a page by typing a name, rename a page, duplicate a page, delete a page (the first page is the home page and cannot be deleted). Each page gets its own address such as /about.
- Design tab: site-wide colors, fonts and color presets, plus extra palette colors.
- AI tab: this assistant.
- The large area on the right is the live preview of the current page.
- Shortcuts: Ctrl+Z undo, Ctrl+Y redo (they work when the cursor is not inside a text field).

SECTIONS: hero, about, services, gallery, testimonials, pricing, team, faq, contact and a blank section that holds elements.
ELEMENTS (blocks): heading, paragraph, image, button, spacer.
MEDIA: images are uploaded from the image picker and are compressed automatically to about 100 KB. A hero background video can be up to 1 MB and 20 seconds.
PAGES: a site can have several pages. Section edits always apply to the page that is currently selected in the Page selector. The first page is the home page.

NOT AVAILABLE YET (say so honestly, never pretend):
- Publishing to a live address, and linking pages together with a menu (coming soon). Pages exist in the editor and are saved with the draft.
- Custom domains, payments and online store.
- Dragging or resizing individual elements freely on the preview.
- Contact forms that collect submissions, and separate tablet/mobile style overrides.
- Autosave.
`.trim();