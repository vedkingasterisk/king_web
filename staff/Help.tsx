import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { CircleHelp } from "lucide-react";

const help: Record<string, string> = {
  Pageviews:
    "Each measured page or article view counts once, including repeat visits. Compare totals for similar date ranges.",
  Sessions:
    "Distinct browsing sessions with views estimate visits. Use this total as the inquiry conversion denominator.",
  "Estimated visitors":
    "Counts distinct browser identifiers with views. Compare reach across periods, allowing for shared devices and storage resets.",
  "Demo clicks":
    "Counts tracked demo link activations. Use this to assess interest before checking actual inquiries.",
  "WhatsApp clicks":
    "Counts recorded chat link activations, including historical events. A click does not confirm a conversation.",
  "Brochure clicks":
    "Counts tracked brochure clicks. Use this to gauge interest in downloadable material.",
  "Direct inquiries":
    "Counts submissions received in this period. Open Inquiries for the message and follow-up status.",
  Applications:
    "Counts career submissions received in this period. Open Applications to review résumés.",
  "Featured image":
    "Choose a ready image with useful alt text. The blog card, article cover and default social image use this file.",
  "Imported article HTML":
    "Edit the sanitized migrated body here. Preserve private media identifiers and inspect headings and links in the article preview.",
  Preview:
    "Save to generate a private 15-minute preview. Switch widths to inspect the layout. Revoke previews in Document to expire the links.",
  Image:
    "Choose a ready file, describe its content and check its crop in the article.",
  Gallery:
    "Add several ready images to show related screens together in the article. Check the shared label for accessibility.",
  Video:
    "Choose a processed MP4 and optionally a poster for the inline player. Check playback in preview.",
  YouTube:
    "Enter a YouTube ID or watch URL and a clear label. The published article links to that video.",
  CTA: "Use a short action and destination to guide readers to the next step. Theme controls placement.",
  Button:
    "Add a labeled link to the article body. Check that the destination matches the action.",
  FAQ: "Write a reader question in the label and its answer below. Expand it in preview to test.",
  Callout:
    "Give a short takeaway a heading and supporting text to highlight it within the article.",
  Related:
    "Link to a useful follow-up page and name the topic so readers know where the link leads.",
  "Site overview":
    "Compare current visits and inquiries with the previous period. Change the date range to check demand. These estimates are private to Admin.",
  "Traffic analytics":
    "Select dates and click a page path to narrow the metrics. Use the breakdowns to find how visitors arrive and what they read. Staff visits are excluded.",
  "Pages and sections":
    "Select a collection to edit its copy and inspect history. A dot means a draft differs in version from the live site. Save and preview the affected page before publishing.",
  "Site settings":
    "Choose navigation, languages, Sora or site defaults. Save a draft and review each affected page. Publishing a shared setting can change multiple pages.",
  "Inquiry inbox":
    "Open a contact request to assign follow-up, record progress or archive it. Notes stay inside Admin. Deletion permanently removes the submission.",
  "Career applications":
    "Open a candidate record and check its job and private résumé. Assign a reviewer before updating status. Deletion includes the attachment.",
  "Staff access":
    "Invite a colleague with the least access they need. Role changes revoke existing sessions. Only owners can manage other owners and reset MFA.",
  "Media library":
    "Upload an image or MP4, describe it and wait for Ready. Choose it in the editor to place it on an article. Files linked to revisions cannot be trashed.",
  Operations:
    "Review processing, storage and routing before retrying a failed job. Cache and redirect changes can affect public requests.",
  "Activity log":
    "Search for an actor or target to trace who changed a record. This read-only audit shows the latest 1,000 actions and stays internal.",
  "Editorial overview":
    "Open a status count to find its articles. Check drafts and review items before planning publication. Only live versions appear in the public archive.",
  posts:
    "Search by title, excerpt or path. Open a title to edit its draft. Trash archives a post so a publisher can restore it.",
  calendar:
    "Review scheduled revisions in your browser’s time zone. Open the post to cancel or change the time. Publishing requires a worker.",
  authors:
    "Add a byline, then enter the same name in Document to credit the author. A directory entry grants no login access.",
  categories:
    "Group articles by subject. Match the category in Document to make published articles easier to filter on the blog.",
  tags: "Add short, consistent labels and reuse them in Document. They link related stories and help organize the catalogue.",
  templates:
    "Save a starting layout or duplicate a preset. Choose it for a new article to reuse presentation settings without changing existing posts.",
  "SEO checks":
    "Open a flagged article and fix required issues before approval. Suggestions improve presentation and do not guarantee ranking.",
  "URL history":
    "Look up old paths to check where visitors go. Site redirects have a fixed destination. A withdrawn post has no live target.",
  "WordPress migration":
    "Expand a record to see missing files or links that prevent import. Held articles are excluded from publication until verified.",
  "Work email":
    "Use the invited address for sign-in or recovery. It identifies your private staff account.",
  Password:
    "Use your staff password to sign in or start authenticator setup. Never enter a customer password here.",
  "New password (12+ characters)":
    "Choose a unique password of at least 12 characters. Saving resets access to this staff account.",
  Code: "Enter the current authenticator code or one unused recovery code to verify this private sign-in.",
  "Invite email":
    "Enter a colleague’s work address and choose a role. Invitations create a private staff account and normally send a setup email.",
  Role: "Editors write, publishers approve and schedule, admins manage the site and owners control privileged accounts. Changes affect panel access.",
  Controls:
    "Revoke ends active sessions. Disable prevents login. Only reset MFA after verifying the colleague’s identity. These actions affect staff access.",
  "Assign to":
    "Choose an active admin or owner responsible for the next action. The assignment stays in this inbox.",
  "Internal notes":
    "Record the agreed next step and owner. Save to keep the notes on this private submission.",
  "Period in days":
    "Choose a reporting period or custom dates. The dashboard compares it with the preceding period of equal length.",
  From: "Choose the first day in the site time zone to set the start of this report.",
  Through:
    "Choose the last day to include in the report. Custom ranges support up to 180 days.",
  "Find page or source":
    "Type part of a path, device or channel to narrow the ranking tables. Select a path to filter the metrics.",
  "Daily pageviews":
    "Read individual daily totals to spot changes in page traffic. Expand the counts for exact values.",
  "Top pages":
    "Select a path to investigate its pageviews and conversions during this period.",
  "Most read posts":
    "Compare article views to identify topics visitors read most. Click a path to examine that article.",
  "Site landing pages":
    "See which page started each observed session across the site. Use this to review first impressions.",
  "Traffic sources":
    "Compare search, direct, internal and referral visits to understand how readers arrive.",
  "Device groups":
    "Compare phone, tablet and desktop views to prioritize responsive checks.",
  "Filter collections":
    "Type a section name or route to find a collection. Select it to load its draft and history.",
  "Preview page path":
    "Enter a site path that uses this collection, then preview the saved draft privately. Use a trailing slash.",
  History:
    "Compare saved versions and feedback. Restoring copies an earlier revision into a new draft and keeps the original history.",
  "Old path":
    "Enter an unused lowercase site path with leading and trailing slashes. A redirect preserves links to a moved page.",
  "Existing page path":
    "Enter the registered destination, such as /contact/. A saved redirect sends visitors there permanently.",
  Outbox:
    "Check queued and failed jobs by type to detect delays in delivery or media processing. Retry only after fixing the cause.",
  "Storage inventory":
    "Compare file counts and sizes by state to check upload progress. Open Media to inspect individual files.",
  "Upcoming publications":
    "Check which revision and time the worker would use. Manage the schedule in SEO Studio.",
  "Job history":
    "Inspect attempts and errors. Retry a failed job after investigating it. Real retries may repeat external work.",
  "Legacy article review":
    "Check how many older articles still need verification before readers can see them.",
  Redirects:
    "Map a retired path to an existing site page. Verify the destination carefully before saving a permanent redirect.",
  "Missing page reports":
    "Find requested paths that returned a missing page. Check inbound links before creating a redirect.",
  State:
    "Choose ready, unused, inventory, processing, failed or trash to inspect matching files. This only filters the library.",
  "Alternative text":
    "Describe what the image conveys for readers who cannot see it. The description travels with the uploaded asset.",
  "Alt text":
    "Describe the image’s purpose for screen readers. Save metadata to update the library for future renders.",
  Caption:
    "Add context or credit for editors. Set a visible story caption on its block in Write.",
  "Vertical focus %":
    "Choose the important vertical area, from top to bottom. Check the cover crop in preview.",
  Upload:
    "Choose a licensed image or MP4. Wait for processing before selecting it in a post. Replacing a file creates a separate version.",
  "Starting layout":
    "Choose the base style copied into this preset. Select the preset in Write to style an article.",
  "Article title":
    "Write the main headline. It becomes the article’s only H1 and supplies the initial slug, list title and sharing fallback.",
  Document:
    "Set the URL, byline, taxonomy and cover. Save a draft before previewing or submitting for review.",
  Theme:
    "Choose typography, colors and layout. Preview at several widths before saving the design as a reusable preset.",
  SEO: "Set the preferred URL, search snippet and social card. Preview uses noindex even when the public version would be indexable.",
  "Public path":
    "Use a unique lowercase path such as /blog/agent-routing/. Saving reserves the address. It opens publicly only after publication.",
  "Archive excerpt":
    "Summarize the reader’s takeaway. It appears on the article and blog cards and can supply a missing search description.",
  Author:
    "Use a name from Authors to link the byline. Enable byline under Theme to show it on the article.",
  Category:
    "Use the exact directory name to group the story under its main topic in blog listings.",
  "Additional categories":
    "Enter comma-separated secondary categories to include the post in other blog filters.",
  "Tags, comma separated":
    "Separate short topic names with commas to link this post to other articles and the Tags directory.",
  "Display date":
    "Choose the editorial date shown beside the byline. Scheduling and the actual publication timestamp are managed separately.",
  "Latest Updates (requires cover)":
    "Choose a cover and enable this to feature the article in homepage updates after publication.",
  "Review feedback":
    "Describe the revision the writer should make, then request changes. The note stays in editorial history.",
  "Primary topic":
    "Enter the focus keyword readers would search for. Studio uses this phrase to suggest internal paths.",
  "Secondary keywords":
    "Separate related phrases with commas. Use them as editorial guidance for the article, without adding hidden search tags.",
  "Search title":
    "Write a concise result headline. This supplies the browser title and suggested search title once published.",
  "Search description":
    "Summarize the answer in roughly 70 to 160 characters. Search engines may choose a different snippet.",
  "Canonical path":
    "Enter the preferred public path with both slashes, or leave blank to use this article. This consolidates duplicate URLs.",
  "Hide from search":
    "Enable noindex to ask crawlers to omit the published page. It remains accessible by URL.",
  Nofollow:
    "Enable to ask crawlers not to follow links from this article. This changes the robots metadata.",
  "Social title":
    "Write the headline for Open Graph sharing. Preview the wording below the controls.",
  "Social description":
    "Describe why someone should open the shared link. Published social cards use this summary.",
  "Social image":
    "Choose a ready image for link previews. The article cover is the fallback when no separate image is selected.",
  "Link suggestions":
    "Copy a matching internal path and attach it to relevant text. Check the destination in preview.",
  Preflight:
    "Resolve required issues and inspect suggested improvements. The checks cover content, links and search presentation before approval.",
  Formatting:
    "Select text, then choose alignment, color, links or emphasis. Use H2 for sections and H3 for their subsections in the article.",
  "Story blocks":
    "Add supporting media, answers or calls to action. Drag blocks to reorder them and preview the result below the article.",
  "Label or alt text":
    "Write a clear question, link label or image description. Readers and screen readers use this on the block.",
  "Caption or body":
    "Add the explanation shown below media, in a callout or inside an expanded FAQ.",
  URL: "Use a safe site path or HTTPS destination. For YouTube use a video ID or watch URL. Test the block in preview.",
  "Width %":
    "Set the figure’s width relative to the article column. Preview it on a phone as well.",
  "Focal point":
    "Choose the vertical area to keep visible in a cropped story image.",
  Decorative:
    "Use only for purely decorative art. This leaves alt text empty so screen readers skip the image.",
  template:
    "Choose a layout suited to the story. It changes the presentation of this article.",
  accent:
    "Choose a contrasting accent color for article links and highlights. Check readability in preview.",
  highlight:
    "Set the marker color for highlighted passages. Check its contrast against body text.",
  type: "Select the font family for article text and headings. Check long headings in preview.",
  coverStyle:
    "Choose a wide or inset cover, or hide it in the article while retaining the library asset.",
  spacing:
    "Adjust vertical spacing for the article. Compare the reading density in preview.",
  cta: "Place the article’s call to action at the top or bottom, or hide it.",
  date: "Show the editorial date in the article header to give readers time context.",
  byline:
    "Display the author in the header and credit the author in structured data.",
  sidebar:
    "Include a contents list generated from headings so readers can jump to a section.",
  related:
    "Allow related articles below the published story when matching content exists.",
  timezone:
    "Enter a valid time zone such as Asia/Kolkata. It determines reporting days and the schedule conversion shown to publishers.",
  "retention days":
    "Set 30 to 3650 days. The maintenance worker uses this to remove older archived submissions and their attachments.",
  notifications:
    "Set the team’s delivery preference. Review mail configuration separately in Operations before relying on alerts.",
  "default description":
    "Write a concise default meta description for pages without their own description. Check it in the page source.",
  "Website Guide":
    "Control Sora on public pages. Choose a target and language, edit the hint and check the local preview before saving.",
  "Enable Sora":
    "Toggle the guide across public pages. The assistant stays hidden in private previews.",
  "Automatic tips per session":
    "Limit introductions when a page opens. Choose zero to turn off both introductions and scroll hints.",
  "Seconds between tips":
    "Set a delay from 60 to 3600 seconds between page introductions.",
  "Section hints":
    "After a visitor stops scrolling, Sora points out demos, controls or headings in the current section. These visits are separate from page introductions. Reduced motion disables both.",
  Target:
    "Choose a control to personalize the hint beside it. Only visible and permitted targets can receive tips.",
  "Allow this target":
    "Include the selected control in automatic guidance or switch it off to prevent that hint.",
  Hint: "Select a language and enter up to 72 plain-text characters. Check the bubble below. Use default text to reset that translation.",
};
export function Help({ name, detail }: { name: string; detail?: string }) {
  const id = useId(),
    panel = useRef<HTMLSpanElement>(null);
  const content =
    detail ||
    help[name] ||
    (name.startsWith("Schedule")
      ? "Choose a future local time for an approved revision. Check the converted time before it enters the publishing calendar."
      : name.startsWith("New ")
        ? "Enter a unique " +
          name.slice(4) +
          " name. Save it here, then reuse it in the article editor to keep the directory consistent."
        : /^(Find|Search|Sort|Status|Updated|Date)/.test(name)
          ? "Narrow or reorder the current list to locate a record. Clear the filter to show the full list. This leaves stored records unchanged."
          : "Review this value in the selected collection. Save a draft and preview the affected page to check the result before publishing.");
  return (
    <>
      <button
        type="button"
        className="context-help"
        aria-label={"Help for " + name}
        aria-describedby={id}
        popoverTarget={id}
        onClick={(e) => {
          e.stopPropagation();
          const rect = e.currentTarget.getBoundingClientRect();
          if (panel.current)
            Object.assign(panel.current.style, {
              left:
                Math.max(10, Math.min(rect.left - 12, innerWidth - 318)) + "px",
              top:
                Math.max(10, Math.min(rect.bottom + 6, innerHeight - 192)) +
                "px",
            });
        }}
      >
        <CircleHelp size={15} />
      </button>
      {createPortal(
        <span ref={panel} id={id} popover="auto" className="help-pop">
          <strong>{name}</strong>
          {content}
        </span>,
        document.body,
      )}
    </>
  );
}
