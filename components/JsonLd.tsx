/* Structured data for one page, as a script tag in the head or the body; the builder is lib/jsonld.ts. */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so a value can never close the tag and start a script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
