// Service SEO generator/auditor.
// Run: npm run seo:services   (or: node --env-file=.env.local scripts/generate-service-seo.cjs --json)
//
// The public site generates the same tags live from the current service
// and subtopic names, so this script is the audit view: it prints every
// service's title, description, keywords, canonical and coverage flags.
const { MongoClient } = require("mongodb");

(async () => {
  const { site, services: seedServices, WA_NUMBER } = await import("../data/site.js");
  const { buildSeoReport } = await import("../lib/service-seo.js");

  let services = [];
  let overrides = {};
  let source = "site.js seed";
  if (process.env.MONGODB_URI) {
    const client = new MongoClient(process.env.MONGODB_URI);
    try {
      await client.connect();
      const db = client.db(process.env.MONGODB_DB);
      const doc = await db.collection("site_content").findOne({ _id: "services" });
      if (Array.isArray(doc?.services) && doc.services.length) {
        services = doc.services;
        source = "MongoDB";
      }
      const seoDoc = await db.collection("site_content").findOne({ _id: "serviceSeo" });
      overrides = seoDoc?.keywords || {};
    } catch (err) {
      console.error(`Could not read MongoDB (${err.message}); using the seed services.`);
    } finally {
      await client.close();
    }
  }
  if (!services.length) services = seedServices;

  const report = buildSeoReport(services, site, {
    phone: WA_NUMBER,
    keywordOverrides: overrides
  });
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log(`Service SEO — ${report.summary.services} services, ${report.summary.subtopics} subtopics (${source})`);
  if (report.summary.missingImages || report.summary.missingDescriptions) {
    console.log(
      `Missing: ${report.summary.missingImages} image(s), ${report.summary.missingDescriptions} description(s)`
    );
  }
  console.log("");
  for (const item of report.services) {
    console.log(`● ${item.title}  [${item.slug}]`);
    console.log(`  Title (${item.titleLength}): ${item.metaTitle}`);
    console.log(`  Description (${item.descriptionLength}): ${item.description}`);
    console.log(`  Keywords: ${item.keywords.join(", ")}`);
    console.log(
      `  Checks: image ${item.checks.image ? "yes" : "NO"}, description ${item.checks.blurb ? "yes" : "NO"}, ${item.subtopicCount} subtopics`
    );
    console.log("");
  }
})().catch((err) => {
  console.error("Service SEO script failed:", err);
  process.exitCode = 1;
});
