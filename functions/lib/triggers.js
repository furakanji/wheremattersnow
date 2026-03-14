"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCountryStats = void 0;
const firestore_1 = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");
const db = admin.firestore();
exports.updateCountryStats = (0, firestore_1.onDocumentCreated)('processed_news/{docId}', async (event) => {
    const snap = event.data;
    if (!snap)
        return;
    const data = snap.data();
    if (!data || !data.geodata || !data.geodata.isoCode)
        return;
    const isoCode = data.geodata.isoCode;
    const statsRef = db.collection('country_stats').doc(isoCode);
    try {
        await db.runTransaction(async (transaction) => {
            const statsDoc = await transaction.get(statsRef);
            if (!statsDoc.exists) {
                transaction.set(statsRef, {
                    newsCount: 1,
                    lastUpdate: admin.firestore.FieldValue.serverTimestamp()
                });
            }
            else {
                transaction.update(statsRef, {
                    newsCount: admin.firestore.FieldValue.increment(1),
                    lastUpdate: admin.firestore.FieldValue.serverTimestamp()
                });
            }
        });
    }
    catch (error) {
        console.error(`Error updating country_stats for ${isoCode}:`, error);
    }
});
//# sourceMappingURL=triggers.js.map