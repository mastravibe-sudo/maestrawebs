// path: lib/ai/platform-guide.ts
/** Facts the AI may state about the product. Keep this in sync with what actually works. */
export const PLATFORM_FACTS = `
DASHBOARD: "My Websites" lists the customer's sites; "Templates" starts a new site from a template; the Edit button opens the editor.

EDITOR LAYOUT:
- Top toolbar: undo/redo, save status (autosave runs about 1.5 seconds after a change), Preview mode, desktop/tablet/mobile preview, zoom.
- Left sidebar tabs: Sections (list, search, drag to reorder, hide, duplicate, delete), Elements (heading, paragraph, image, button, spacer and new sections), Layers, AI Assistant.
- Right panel: with a section selected it has Content, Design, Layout and Advanced tabs. With nothing selected it shows Site design (colors and fonts).
- Content tab edits the section text and its elements. Design tab: background color/gradient/image, typography, colors, spacing, borders and effects, style presets, reset. Layout tab: full or boxed width, max width, min height, vertical alignment. Advanced tab: section ID, CSS class, hide on desktop/tablet/mobile.
- Shortcuts: Ctrl+S save, Ctrl+Z undo, Ctrl+Y redo, Ctrl+D duplicate section, Delete removes the selected section, Esc deselects or leaves Preview.

SECTIONS: hero, about, services, gallery, testimonials, pricing, team, faq, contact and a blank section that holds elements.
ELEMENTS (blocks): heading, paragraph, image, button, spacer.
MEDIA: images are uploaded from the image picker and are compressed automatically to about 100 KB. A hero background video can be up to 1 MB and 20 seconds.

NOT AVAILABLE YET (say so honestly, never pretend):
- Publishing to a live address (the Publish button is disabled, it is coming soon).
- Multiple pages and a page manager (the editor edits one page for now).
- Custom domains, payments and online store.
- Dragging or resizing individual elements freely on the canvas.
- Contact forms that collect submissions, and separate tablet/mobile style overrides (only "hide on device" exists).
`.trim();