"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncSources = void 0;
const https_1 = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const axios_1 = require("axios");
const fast_xml_parser_1 = require("fast-xml-parser");
const cheerio = require("cheerio");
const pipeline_1 = require("./pipeline");
const db = admin.firestore();
exports.syncSources = (0, https_1.onCall)({ timeoutSeconds: 540 }, async (request) => {
    try {
        const sourcesSnapshot = await db.collection('sources').where('isActive', '==', true).get();
        const results = [];
        for (const sourceDoc of sourcesSnapshot.docs) {
            const source = sourceDoc.data();
            const sourceId = sourceDoc.id;
            let newArticles = [];
            try {
                if (source.type === 'rss') {
                    newArticles = await scrapeRSS(source.url);
                }
                else if (source.type === 'web_url') {
                    newArticles = await scrapeWeb(source.url);
                }
                // Update lastSynced
                await sourceDoc.ref.update({ lastSynced: admin.firestore.FieldValue.serverTimestamp() });
                // Process each article through the pipeline
                for (const article of newArticles) {
                    // Check if article already exists to prevent duplicates based on link
                    const existing = await db.collection('processed_news').where('link', '==', article.link).limit(1).get();
                    if (existing.empty) {
                        const geodata = await (0, pipeline_1.processNewsLocation)(article.title + ' ' + article.summary);
                        if (geodata) {
                            await db.collection('processed_news').add({
                                title: article.title,
                                summary: article.summary,
                                link: article.link,
                                imageUrl: article.imageUrl || '',
                                sourceId: sourceId,
                                publishedAt: admin.firestore.FieldValue.serverTimestamp(),
                                geodata: geodata
                            });
                            results.push({ title: article.title, status: 'processed' });
                        }
                    }
                }
            }
            catch (err) {
                console.error(`Error processing source ${source.name}:`, err);
                results.push({ source: source.name, error: String(err) });
            }
        }
        return { success: true, processed: results };
    }
    catch (error) {
        console.error("Sync error:", error);
        throw new https_1.HttpsError('internal', 'Sync failed');
    }
});
async function scrapeRSS(url) {
    var _a, _b, _c;
    const { data } = await axios_1.default.get(url, { timeout: 10000 });
    const parser = new fast_xml_parser_1.XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });
    const parsed = parser.parse(data);
    const items = ((_b = (_a = parsed.rss) === null || _a === void 0 ? void 0 : _a.channel) === null || _b === void 0 ? void 0 : _b.item) || ((_c = parsed.feed) === null || _c === void 0 ? void 0 : _c.entry) || [];
    const articlesArray = Array.isArray(items) ? items : [items];
    return articlesArray.slice(0, 5).map((item) => {
        var _a;
        return ({
            title: item.title || '',
            summary: item.description || item.summary || '',
            link: item.link || '',
            imageUrl: ((_a = item['media:content']) === null || _a === void 0 ? void 0 : _a['@_url']) || ''
        });
    });
}
async function scrapeWeb(url) {
    const { data } = await axios_1.default.get(url, { timeout: 10000 });
    const $ = cheerio.load(data);
    const articles = [];
    // Heuristic agent: find articles
    $('article').slice(0, 5).each((_, el) => {
        const title = $(el).find('h1, h2, h3').first().text().trim();
        const link = $(el).find('a').first().attr('href') || url;
        const summary = $(el).find('p').first().text().trim() || title;
        const img = $(el).find('img').first().attr('src') || '';
        const fullLink = link.startsWith('http') ? link : new URL(link, url).href;
        const fullImg = img.startsWith('http') || img === '' ? img : new URL(img, url).href;
        if (title && fullLink) {
            articles.push({ title, summary: summary.substring(0, 200), link: fullLink, imageUrl: fullImg });
        }
    });
    return articles;
}
//# sourceMappingURL=scraper.js.map