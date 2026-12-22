# PCee Books cloud setup

## Preview

Upload the extracted files to the root of the GitHub repository. Render can redeploy the existing preview. The default blueprint remains free and temporary. Use fictional data until durable storage and operational readiness are established.

## Keeping records on Render

Render persistent disks require a paid service. Review the cost in your Render dashboard before choosing a plan. A disk holds the current SQLite database on one service instance.

1. Choose a paid instance for the existing web service and attach a persistent disk at /var/data.
2. Set PCEE_DATA_DIR to /var/data and PCEE_EPHEMERAL to 0 in the service environment. If the service is managed by a Blueprint, update the corresponding environment values in render.yaml so a sync preserves them.
3. Redeploy. Existing preview data may already have disappeared. Changing the storage location does not transfer it.
4. Establish and test a database backup and recovery process before accepting customer records.

This release uses SQLite. It does not connect to PostgreSQL or provide automatic migration between database systems.

## Operator desk

After persistent storage is ready, create the operator account in PCee Books. Set PCEE_OPERATOR_EMAIL to that account's email in the service environment, then sign in with that account and open Business centre, Subscription. The operator can set plan prices, update customer subscription records and record payments received elsewhere.

Subscriptions are administrative records. This release does not collect payments, automatically renew subscriptions or enforce plan limits. Configure a payment provider and complete billing workflows before selling automated subscriptions.

## Business centre

The centre includes a guided, rules-based accounting assistant, invoice branding and print-to-PDF, CSV bank matching, weighted-average stock movements, and a monthly tax review. Stock receipts credit the bank account and issues post cost of sales. Sales invoices are entered separately. Tax review displays posted amounts and requires professional verification. It does not submit returns to ZRA.

## Resource centre images
The included logos and publication images are credited in the Resource Centre under Image sources and usage. ZICA highlights refresh from the institution's homepage when available, with selected publications shown as a fallback. Other institutions' images are curated. Logo uploads are stored in the current browser. Confirm any necessary permissions before commercial publication.

The Zambia Resource Centre includes the ZICA Issue 34 article by Chansa Prince, with its title panel and author portrait. It also includes PACRA, ZRA, NAPSA and ZIHRM logos. Source links and image usage information appear in the Resource Centre.
